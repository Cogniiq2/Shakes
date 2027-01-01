/**
 * Übergabe einer Bestellanfrage an den n8n-Workflow „E-Mail direkt“ (Phase 1, ohne Datenbank), der sie per SMTP
 * an die Inhaber sendet und erst NACH der SMTP-Annahme mit 2xx antwortet. Läuft ausschließlich auf dem Server.
 *
 * Konfiguration (Cloudflare → Worker → Settings → Variables and Secrets, Typ „Secret“) – BEIDE Pflicht:
 *   ORDER_WEBHOOK_URL     Production-URL des n8n-Webhooks der jeweiligen Umgebung (https).
 *   ORDER_WEBHOOK_SECRET  Starker Zufallswert (≥ 32 Zeichen) = Wert des n8n-Header-Auth-Credentials.
 *                         Gesendet als „X-SV-Webhook-Token“ (n8n prüft ihn), zusätzlich bleibt die HMAC-Signatur
 *                         „X-SV-Signature“ über die exakten Bytes erhalten (Kompatibilität, wird von n8n nicht geprüft).
 * Fehlt eines davon oder ist es ungültig, nimmt die Website keine Bestellanfragen an (fail closed) und zeigt
 * Telefon und E-Mail. Es gibt keine Warteschlange und keine automatische Wiederholung.
 *
 * Nutzlast (JSON, Version 1): siehe docs/ORDER-WEBHOOK.md.
 */
import type { Order } from "./model";

export interface WebhookPayload {
  type: "order.request";
  version: 1;
  id: string;
  createdAt: string;
  environment: "production" | "staging" | "development";
  email: { subject: string; html: string; text: string; replyTo: string | null };
  /**
   * Eingangsbestätigung an die Kundin/den Kunden – nur mit angegebener E-Mail-Adresse, sonst null.
   * n8n sendet sie erst NACH der bestätigten Inhaber-E-Mail; ein Fehler dabei ändert die Antwort an die Website nicht.
   */
  customerEmail: { to: string; subject: string; html: string; text: string; replyTo: string } | null;
  order: {
    customer: Order["customer"];
    /** Zahlungsart als Kennung und Klartext (zusätzlich in customer.payment) */
    payment: { method: Order["customer"]["payment"]; label: string };
    items: Array<{
      id: string; articleNumber: string; name: string; brand: string; pack: string; packaging: string;
      unitType: "kasten" | "gebinde" | "flasche"; bottlesPerUnit: number; volumeMl: number;
      quantity: number; unitPriceCents: number; unitDepositCents: number | null; lineCents: number; lineDepositCents: number | null;
    }>;
    totals: { goodsCents: number; depositCents: number; deliveryFeeCents: number | null; totalCents: number; currency: "EUR" };
    delivery: Order["delivery"] & { crates: number; belowMinimum: boolean };
    priceListValidFrom: string;
  };
}

export type WebhookConfig = { url: string; secret: string };
export const MIN_SECRET_LENGTH = 32;
/** n8n-Workflow bricht nach 30 s ab; SMTP-Annahme dauert meist wenige Sekunden */
export const WEBHOOK_TIMEOUT_MS = 25_000;

/** Liest die Konfiguration; nur https-Ziele (lokal auch http://localhost für Tests), nur mit starkem Geheimnis */
export function webhookConfig(env: Record<string, string | undefined>): WebhookConfig | null {
  const raw = (env.ORDER_WEBHOOK_URL ?? "").trim();
  if (!raw) return null;
  let url: URL;
  try { url = new URL(raw); } catch { return null; }
  const local = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !local) return null;
  if (url.username || url.password) return null;
  const secret = (env.ORDER_WEBHOOK_SECRET ?? "").trim();
  if (secret.length < MIN_SECRET_LENGTH || /\s/.test(secret)) return null;
  return { url: url.toString(), secret };
}

async function hmacHex(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Antwort des Workflows: 200 = SMTP hat die E-Mail für alle Empfänger angenommen; 502 = SMTP-Fehler oder unklar;
 * 422 = Anfrage oder Workflow-Konfiguration ungültig; 401/403 = Token falsch; 0 = keine Antwort (Ausgang unklar).
 */
export interface DeliveryResult {
  status: number;
  /** „status“-Feld der Antwort, z. B. "smtp_accepted", "smtp_failed_or_uncertain" */
  reason: string | null;
  /** true nur bei 2xx UND ok:true für genau diese Vorgangsnummer */
  ok: boolean;
}

/** Exakte Bytes, die gesendet werden */
export const serialize = (payload: WebhookPayload) => JSON.stringify(payload);

export async function deliver(cfg: WebhookConfig, payload: WebhookPayload, fetchImpl: typeof fetch = fetch, timeoutMs = WEBHOOK_TIMEOUT_MS): Promise<DeliveryResult> {
  const body = serialize(payload);
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "user-agent": "SchakeVolz-Website/1 (+order-webhook)",
    "x-sv-event": payload.type,
    "x-sv-delivery": payload.id,
    "idempotency-key": payload.id,
    "x-sv-webhook-token": cfg.secret,
    "x-sv-signature": `sha256=${await hmacHex(cfg.secret, body)}`,
  };
  try {
    const res = await fetchImpl(cfg.url, { method: "POST", headers, body, redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
    let data: Record<string, unknown> = {};
    try { data = (await res.json()) as Record<string, unknown>; } catch { /* Körper ohne JSON */ }
    const reason = typeof data.status === "string" ? data.status.slice(0, 40) : null;
    const ok = res.status >= 200 && res.status < 300 && data.ok === true && (data.id === undefined || data.id === payload.id);
    return { status: res.status, reason, ok };
  } catch (e) {
    // redirect: "error" (Flag fetch_redirect_error): Das Ziel hat umgeleitet, der Workflow lief nicht –
    // Konfigurationsfehler, kein unklarer Ausgang. Zeitüberschreitung und Abbruch bleiben „unklar“.
    const redirect = e instanceof TypeError && /redirect/i.test(e.message);
    return { status: 0, reason: redirect ? "redirect" : null, ok: false };
  }
}

/** Ergebnis für die Website: gesendet, sicher nicht gesendet, Ausgang unklar, nicht verfügbar oder Konfigurationsfehler */
export type DeliveryOutcome = "sent" | "not-sent" | "uncertain" | "busy" | "unavailable" | "config";

export function classify(r: DeliveryResult): DeliveryOutcome {
  if (r.ok) return "sent";
  if (r.status === 0 && r.reason === "redirect") return "config";
  // 2xx ohne ok:true für diese Nummer: Annahme nicht nachweisbar
  if (r.status >= 200 && r.status < 300) return "uncertain";
  if (r.status === 0 || r.status === 504 || r.status === 524) return "uncertain";
  if (r.status === 502) return "not-sent";
  if (r.status === 429) return "busy";
  if (r.status === 401 || r.status === 403 || r.status === 422) return "config";
  return "unavailable";
}

export { hmacHex };
