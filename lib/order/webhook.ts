/**
 * Übergabe einer Bestellanfrage an den Webhook (z. B. Make, n8n, Zapier oder eine eigene Funktion), der die
 * E-Mail an die Inhaber zustellt. Läuft ausschließlich auf dem Server.
 *
 * Konfiguration (Cloudflare → Worker → Settings → Variables and Secrets, Typ „Secret“):
 *   ORDER_WEBHOOK_URL     Ziel-URL (https). Ohne Angabe nimmt die Website keine Bestellanfragen an und
 *                         zeigt stattdessen Telefon und E-Mail.
 *   ORDER_WEBHOOK_SECRET  optional: Schlüssel für die Signatur im Header „X-SV-Signature“ (HMAC-SHA256 über den
 *                         Rohtext des Körpers, hex). Der Empfänger kann damit prüfen, dass die Anfrage von der
 *                         Website stammt.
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
  order: {
    customer: Order["customer"];
    items: Array<{ id: string; articleNumber: string; name: string; pack: string; quantity: number; unitPriceCents: number; unitDepositCents: number | null; lineCents: number; lineDepositCents: number | null }>;
    totals: { goodsCents: number; depositCents: number; deliveryFeeCents: number | null; totalCents: number; currency: "EUR" };
    delivery: Order["delivery"] & { crates: number; belowMinimum: boolean };
    priceListValidFrom: string;
  };
}

export type WebhookConfig = { url: string; secret: string | null };

/** Liest die Konfiguration; nur https-Ziele (lokal auch http://localhost für Tests) */
export function webhookConfig(env: Record<string, string | undefined>): WebhookConfig | null {
  const raw = (env.ORDER_WEBHOOK_URL ?? "").trim();
  if (!raw) return null;
  let url: URL;
  try { url = new URL(raw); } catch { return null; }
  const local = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !local) return null;
  const secret = (env.ORDER_WEBHOOK_SECRET ?? "").trim();
  return { url: url.toString(), secret: secret || null };
}

async function hmacHex(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function deliver(cfg: WebhookConfig, payload: WebhookPayload, fetchImpl: typeof fetch = fetch): Promise<{ ok: boolean; status: number }> {
  const body = JSON.stringify(payload);
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "user-agent": "SchakeVolz-Website/1 (+order-webhook)",
    "x-sv-event": payload.type,
    "x-sv-delivery": payload.id,
    "idempotency-key": payload.id,
  };
  if (cfg.secret) headers["x-sv-signature"] = `sha256=${await hmacHex(cfg.secret, body)}`;
  try {
    const res = await fetchImpl(cfg.url, { method: "POST", headers, body, redirect: "error", signal: AbortSignal.timeout(10_000) });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

export { hmacHex };
