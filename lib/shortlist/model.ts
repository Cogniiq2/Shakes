import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, packLabel } from "@/lib/catalogue/format";

/**
 * Merkliste: eine unverbindliche Auswahl von Katalogartikeln für eine Anfrage per Telefon oder E-Mail.
 * Bewusst KEIN Warenkorb und keine Bestellung. Phase 2 kann dieselben Katalog-IDs für echte Bestellpositionen
 * verwenden; eine Merkliste wird dort nie automatisch zu einer Bestellung.
 */
export interface ShortlistEntry {
  /** Stabile Katalog-ID der Variante */
  id: string;
  /** Anzahl Gebinde (Kästen/Flaschen) */
  qty: number;
  /** Preis je Gebinde in Cent zum Zeitpunkt des Merkens – nur um Preisänderungen ehrlich anzuzeigen */
  p: number;
}

export const STORAGE_KEY = "schakes-merkliste:v1";
export const MAX_ENTRIES = 60;
export const MAX_QTY = 99;
/** Oberhalb dieser Länge sind mailto-Links in gängigen Programmen nicht mehr zuverlässig */
export const MAILTO_MAX_LENGTH = 1900;

const clampQty = (n: unknown) => (Number.isInteger(n) ? Math.min(MAX_QTY, Math.max(1, n as number)) : 1);

/** Liest gespeicherte Daten defensiv ein: Unbekannte Formen, doppelte IDs und unsinnige Mengen werden verworfen. */
export function parseStored(raw: string | null): ShortlistEntry[] {
  if (!raw || raw.length > 20_000) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  const out: ShortlistEntry[] = [];
  for (const item of data) {
    if (!item || typeof item !== "object") continue;
    const { id, qty, p } = item as Record<string, unknown>;
    if (typeof id !== "string" || !/^[a-z0-9-]{1,80}$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, qty: clampQty(qty), p: Number.isInteger(p) && (p as number) > 0 ? (p as number) : 0 });
    if (out.length >= MAX_ENTRIES) break;
  }
  return out;
}

export function addEntry(list: ShortlistEntry[], v: Pick<VariantSummary, "id" | "priceCents">, qty = 1): ShortlistEntry[] {
  const existing = list.find((e) => e.id === v.id);
  if (existing) return list.map((e) => (e.id === v.id ? { ...e, qty: clampQty(e.qty + qty) } : e));
  if (list.length >= MAX_ENTRIES) return list;
  return [...list, { id: v.id, qty: clampQty(qty), p: v.priceCents }];
}
export const setEntryQty = (list: ShortlistEntry[], id: string, qty: number) => list.map((e) => (e.id === id ? { ...e, qty: clampQty(qty) } : e));
export const removeEntry = (list: ShortlistEntry[], id: string) => list.filter((e) => e.id !== id);

export interface ShortlistLine {
  variant: VariantSummary;
  qty: number;
  goodsCents: number;
  /** null = für diesen Artikel ist in der Preisliste kein Pfand ausgewiesen */
  depositCents: number | null;
  /** Preis hat sich seit dem Merken geändert (alter Preis je Gebinde) */
  priceChangedFrom: number | null;
}
export interface ShortlistSummary {
  lines: ShortlistLine[];
  /** IDs, die es im aktuellen Katalog nicht mehr gibt */
  missing: string[];
  units: number;
  goodsCents: number;
  depositCents: number;
  linesWithoutDeposit: number;
}

/** Verknüpft die Merkliste mit dem aktuellen Katalog. Gerechnet wird ausschließlich in ganzen Cent mit aktuellen Preisen. */
export function summarize(entries: ShortlistEntry[], catalogue: Map<string, VariantSummary>): ShortlistSummary {
  const lines: ShortlistLine[] = [];
  const missing: string[] = [];
  for (const e of entries) {
    const variant = catalogue.get(e.id);
    if (!variant) { missing.push(e.id); continue; }
    lines.push({
      variant,
      qty: e.qty,
      goodsCents: variant.priceCents * e.qty,
      depositCents: variant.depositCents === null ? null : variant.depositCents * e.qty,
      priceChangedFrom: e.p > 0 && e.p !== variant.priceCents ? e.p : null,
    });
  }
  return {
    lines,
    missing,
    units: lines.reduce((n, l) => n + l.qty, 0),
    goodsCents: lines.reduce((n, l) => n + l.goodsCents, 0),
    depositCents: lines.reduce((n, l) => n + (l.depositCents ?? 0), 0),
    linesWithoutDeposit: lines.filter((l) => l.depositCents === null).length,
  };
}

/** Reiner Text für E-Mail und Zwischenablage. Enthält keine personenbezogenen Daten. */
export function toText(s: ShortlistSummary, priceListDate: string): string {
  const rows = s.lines.map((l) => `${l.qty} × ${l.variant.name}, ${packLabel(l.variant)} (Art.-Nr. ${l.variant.articleNumber}) – ${formatCents(l.goodsCents)}${l.depositCents !== null ? ` zzgl. ${formatCents(l.depositCents)} Pfand` : ""}`);
  return [
    "Guten Tag,",
    "",
    "ich interessiere mich für folgende Getränke (unverbindliche Anfrage):",
    "",
    ...rows,
    "",
    `Warenwert laut Preisliste (Stand ${priceListDate}): ${formatCents(s.goodsCents)}`,
    `Pfand: ${formatCents(s.depositCents)}${s.linesWithoutDeposit ? " (ohne Artikel, für die kein Pfand ausgewiesen ist)" : ""}`,
    "",
    "Lieferadresse (Straße, PLZ, Ort): ",
    "Wunschtermin: ",
    "Telefon für Rückfragen: ",
    "",
    "Freundliche Grüße",
    "",
  ].join("\n");
}

/** mailto-Link oder null, wenn der Entwurf für einen zuverlässigen mailto-Link zu lang wäre (dann: Text kopieren). */
export function mailtoHref(email: string, subject: string, body: string): string | null {
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return href.length > MAILTO_MAX_LENGTH ? null : href;
}
