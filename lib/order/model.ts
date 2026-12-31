/**
 * Bestellanfrage aus der Merkliste.
 *
 * Ablauf: Die Merkliste (nur Katalog-IDs und Mengen, im Browser gespeichert) wird zusammen mit Name, Adresse,
 * Telefon und einer Nachricht an /api/bestellung gesendet. Der Server rechnet Preise, Pfand und Liefergebühr
 * ausschließlich aus dem eigenen Katalog neu (nichts vom Browser wird übernommen), erzeugt daraus die
 * HTML-E-Mail für die Inhaber und übergibt sie an einen Webhook, der sie zustellt.
 *
 * Rechtlich eine Bestellanfrage: Der Vertrag kommt erst mit der Bestätigung durch Schake & Volz zustande
 * (siehe Impressum). Dieses Modul ist rein (keine Ein-/Ausgabe) und wird in Browser und Server gleich verwendet.
 */
import type { VariantSummary } from "@/lib/catalogue/types";
import { checkPostcode, deliveryTerms, type PostcodeResult } from "@/lib/delivery";
import { MAX_ENTRIES, MAX_QTY, summarize, type ShortlistEntry, type ShortlistSummary } from "@/lib/shortlist/model";

export const LIMITS = {
  name: 80,
  company: 100,
  street: 100,
  postalCode: 5,
  city: 60,
  phone: 30,
  email: 120,
  message: 1500,
  /** Mindestzeit zwischen Anzeigen des Formulars und Absenden – Bots sind schneller */
  minFillMs: 2000,
  /** Größe des Anfragekörpers in Byte */
  maxBody: 24_000,
} as const;

/** Zahlungsart, die die Kundin bzw. der Kunde wählt – Pflichtangabe, keine Vorauswahl */
export const PAYMENT_METHODS = {
  bar: { label: "Barzahlung bei Lieferung", short: "Bar bei Lieferung" },
  rechnung: { label: "Auf Rechnung", short: "Rechnung" },
} as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;
export const isPaymentMethod = (v: unknown): v is PaymentMethod => typeof v === "string" && Object.hasOwn(PAYMENT_METHODS, v);

export interface OrderCustomer {
  name: string;
  company: string;
  street: string;
  postalCode: string;
  city: string;
  phone: string;
  email: string;
  message: string;
  /** Leer, bis eine Zahlungsart gewählt ist */
  payment: PaymentMethod | "";
}

export interface OrderRequest {
  items: Array<{ id: string; qty: number }>;
  customer: OrderCustomer;
  /** Honigtopf-Feld: Menschen sehen es nicht und lassen es leer */
  website: string;
  /** Zeitpunkt, zu dem das Formular angezeigt wurde (ms seit Epoche) */
  startedAt: number;
}

export type FieldErrors = Partial<Record<keyof OrderCustomer | "items", string>>;

/** Steuerzeichen entfernen, Leerraum normalisieren; Zeilenumbrüche nur, wo sie erlaubt sind */
export const cleanLine = (s: unknown, max: number) => (typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
export const cleanBlock = (s: unknown, max: number) =>
  typeof s === "string" ? s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max) : "";

// Gleiche Grenzen wie der n8n-Workflow (Endung nur Buchstaben), damit gültige Eingaben dort nicht scheitern
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/i;
const PHONE = /^\+?[0-9][0-9 ()/\-.]{4,28}[0-9]$/;

export function normalizeCustomer(raw: unknown): OrderCustomer {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    name: cleanLine(r.name, LIMITS.name),
    company: cleanLine(r.company, LIMITS.company),
    street: cleanLine(r.street, LIMITS.street),
    postalCode: cleanLine(r.postalCode, 10).replace(/\s/g, ""),
    city: cleanLine(r.city, LIMITS.city),
    phone: cleanLine(r.phone, LIMITS.phone),
    email: cleanLine(r.email, LIMITS.email).toLowerCase(),
    message: cleanBlock(r.message, LIMITS.message),
    payment: isPaymentMethod(r.payment) ? r.payment : "",
  };
}

export function validateCustomer(c: OrderCustomer): FieldErrors {
  const e: FieldErrors = {};
  if (c.name.length < 2) e.name = "Bitte geben Sie Ihren Namen an.";
  if (c.street.length < 3 || !/\d/.test(c.street)) e.street = "Bitte geben Sie Straße und Hausnummer an.";
  if (!/^\d{5}$/.test(c.postalCode)) e.postalCode = "Bitte geben Sie eine fünfstellige Postleitzahl an.";
  if (c.city.length < 2) e.city = "Bitte geben Sie den Ort an.";
  if (!PHONE.test(c.phone)) e.phone = "Bitte geben Sie eine Telefonnummer für Rückfragen an.";
  if (c.email && !EMAIL.test(c.email)) e.email = "Diese E-Mail-Adresse sieht nicht vollständig aus.";
  if (!c.payment) e.payment = "Bitte wählen Sie, ob Sie bar oder auf Rechnung zahlen möchten.";
  return e;
}

/** Positionen defensiv einlesen: nur gültige IDs, ganze Mengen 1–99, keine Dubletten, höchstens 60 Positionen */
export function normalizeItems(raw: unknown): Array<{ id: string; qty: number }> {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Array<{ id: string; qty: number }> = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const { id, qty } = item as Record<string, unknown>;
    if (typeof id !== "string" || !/^[a-z0-9-]{1,80}$/.test(id) || seen.has(id)) continue;
    if (!Number.isInteger(qty) || (qty as number) < 1 || (qty as number) > MAX_QTY) continue;
    seen.add(id);
    out.push({ id, qty: qty as number });
    if (out.length >= MAX_ENTRIES) break;
  }
  return out;
}

/* ——— Liefergebühr laut Preisliste ——— */

export interface DeliveryQuote {
  zone: "city" | "near" | "on-request";
  /** null = laut Preisliste keine feste Gebühr, wird bei der Bestätigung genannt */
  feeCents: number | null;
  label: string;
  places: string[];
}

export function deliveryQuote(postalCode: string): DeliveryQuote {
  const r: PostcodeResult = checkPostcode(postalCode);
  if (r.status === "city") return { zone: "city", feeCents: deliveryTerms.city.feeCents, label: `Stadtgebiet ${deliveryTerms.city.name}`, places: [deliveryTerms.city.name] };
  if (r.status === "surrounding") return { zone: "near", feeCents: deliveryTerms.feeTable[0].feeCents, label: `Umkreis bis ${deliveryTerms.feeTable[0].upToKm} km`, places: r.places.map((p) => p.name) };
  return { zone: "on-request", feeCents: null, label: `außerhalb ${deliveryTerms.feeTable[0].upToKm} km`, places: r.status === "unconfirmed" ? r.places.map((p) => p.name) : [] };
}

/* ——— Bestellung ——— */

export interface Order {
  id: string;
  createdAt: string;
  customer: OrderCustomer;
  summary: ShortlistSummary;
  /** Kästen/Gebinde ohne Einzelflaschen (Wein, Spirituosen) – maßgeblich für „ab drei Kästen“ */
  crates: number;
  belowMinimum: boolean;
  delivery: DeliveryQuote;
  /** Ware + Pfand + Liefergebühr (sofern feststehend) */
  totalCents: number;
  priceListValidFrom: string;
}

export function crateCount(s: ShortlistSummary): number {
  return s.lines.reduce((n, l) => n + (l.variant.unitType === "flasche" ? 0 : l.qty), 0);
}

export function buildOrder(input: { items: ShortlistEntry[] | Array<{ id: string; qty: number }>; customer: OrderCustomer }, catalogue: Map<string, VariantSummary>, meta: { id: string; createdAt: Date; priceListValidFrom: string }): Order {
  // Preis beim Merken wird bewusst ignoriert: gerechnet wird ausschließlich mit dem aktuellen Katalog
  const summary = summarize(input.items.map((i) => ({ id: i.id, qty: i.qty, p: 0 })), catalogue);
  const delivery = deliveryQuote(input.customer.postalCode);
  const crates = crateCount(summary);
  return {
    id: meta.id,
    createdAt: meta.createdAt.toISOString(),
    customer: input.customer,
    summary,
    crates,
    belowMinimum: crates < deliveryTerms.minCrates,
    delivery,
    totalCents: summary.goodsCents + summary.depositCents + (delivery.feeCents ?? 0),
    priceListValidFrom: meta.priceListValidFrom,
  };
}

/** Kurze, gut vorlesbare Vorgangsnummer, z. B. „SV-270105-K7QM“ (ohne verwechselbare Zeichen) */
export function orderId(now: Date, random: Uint8Array): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from(random.slice(0, 4), (b) => alphabet[b % alphabet.length]).join("");
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "2-digit", month: "2-digit", day: "2-digit" }).format(now).replace(/-/g, "");
  return `SV-${d}-${code}`;
}

export interface ValidationResult {
  ok: boolean;
  errors: FieldErrors;
  /** Honigtopf ausgefüllt: still verwerfen */
  spam: boolean;
  /** Schneller abgeschickt, als ein Mensch tippt (oder veralteter Zeitstempel): sichtbar um erneutes Senden bitten */
  tooFast: boolean;
  request: { items: Array<{ id: string; qty: number }>; customer: OrderCustomer };
}

/** Prüft eine eingehende Anfrage vollständig. `now` wird übergeben, damit die Prüfung testbar bleibt. */
export function validateRequest(raw: unknown, catalogue: Map<string, VariantSummary>, now: number): ValidationResult {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const customer = normalizeCustomer(r.customer);
  const items = normalizeItems(r.items).filter((i) => catalogue.has(i.id));
  const errors = validateCustomer(customer);
  if (!items.length) errors.items = "Ihre Merkliste ist leer oder enthält keine aktuellen Artikel.";
  const startedAt = typeof r.startedAt === "number" ? r.startedAt : 0;
  const spam = typeof r.website === "string" && r.website.trim() !== "";
  const tooFast = !startedAt || now - startedAt < LIMITS.minFillMs || now - startedAt > 1000 * 60 * 60 * 24;
  return { ok: Object.keys(errors).length === 0 && !spam && !tooFast, errors, spam, tooFast, request: { items, customer } };
}
