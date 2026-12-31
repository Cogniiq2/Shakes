/**
 * POST /api/bestellung – nimmt eine Bestellanfrage aus der Merkliste an und übergibt sie an den Webhook.
 *
 * Schutz: nur gleiche Herkunft (Origin), JSON mit Größenlimit, Honigtopf- und Zeitprüfung, einfache
 * Drosselung je Isolate, vollständige serverseitige Prüfung. Preise, Pfand und Liefergebühr werden aus dem
 * Katalog neu berechnet. Personenbezogene Daten werden nicht gespeichert und nicht protokolliert.
 *
 * Phase 1 „E-Mail direkt“: genau EIN Aufruf des n8n-Workflows je Absenden, keine automatische Wiederholung,
 * keine Warteschlange. Erfolg nur, wenn n8n die SMTP-Annahme mit 2xx bestätigt.
 */
import { catalogue, materialLabel, packLabel, toSummary } from "@/lib/catalogue";
import { isProduction, site } from "@/lib/site";
import { buildOrder, LIMITS, orderId, PAYMENT_METHODS, validateRequest } from "@/lib/order/model";
import { orderSubject, renderOrderHtml, renderOrderText } from "@/lib/order/email";
import { classify, deliver, webhookConfig, type WebhookPayload } from "@/lib/order/webhook";

const byId = new Map(catalogue.all().map((v) => [v.id, toSummary(v)]));

/** Drosselung je Isolate: höchstens 5 Anfragen in 10 Minuten je IP (ergänzt Origin- und Honigtopf-Prüfung) */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();
function limited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const json = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });

export async function POST(request: Request): Promise<Response> {
  const now = Date.now();
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return json(403, { ok: false, error: "origin" });
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) return json(415, { ok: false, error: "content-type" });

  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip, now)) return json(429, { ok: false, error: "rate-limit" });

  const raw = await request.text();
  if (raw.length > LIMITS.maxBody) return json(413, { ok: false, error: "too-large" });
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return json(400, { ok: false, error: "json" }); }

  const result = validateRequest(data, byId, now);
  // Verdacht auf Bot: freundlich bestätigen, aber nichts weitergeben
  if (result.spam) return json(200, { ok: true, id: null });
  if (Object.keys(result.errors).length) return json(422, { ok: false, error: "validation", fields: result.errors });
  if (result.tooFast) return json(400, { ok: false, error: "too-fast" });

  // Fail closed: ohne gültige URL UND starkes Geheimnis keine Annahme (Kontakt-Alternative im Browser)
  const cfg = webhookConfig(process.env);
  if (!cfg) return json(503, { ok: false, error: "not-configured" });

  const created = new Date(now);
  const order = buildOrder(result.request, byId, { id: orderId(created, crypto.getRandomValues(new Uint8Array(4))), createdAt: created, priceListValidFrom: site.priceList.validFromLabel });
  const environment = isProduction ? "production" : process.env.NODE_ENV === "development" ? "development" : "staging";
  const payload: WebhookPayload = {
    type: "order.request",
    version: 1,
    id: order.id,
    createdAt: order.createdAt,
    environment,
    email: { subject: orderSubject(order), html: renderOrderHtml(order, { environment }), text: renderOrderText(order, { environment }), replyTo: order.customer.email || null },
    order: {
      customer: order.customer,
      payment: { method: order.customer.payment, label: order.customer.payment ? PAYMENT_METHODS[order.customer.payment].label : "nicht angegeben" },
      items: order.summary.lines.map((l) => ({
        id: l.variant.id,
        articleNumber: l.variant.articleNumber,
        name: l.variant.name,
        brand: l.variant.brand,
        pack: packLabel(l.variant).replace(/\u00a0/g, " "),
        packaging: materialLabel(l.variant),
        unitType: l.variant.unitType,
        bottlesPerUnit: l.variant.quantity,
        volumeMl: l.variant.volumeMl,
        quantity: l.qty,
        unitPriceCents: l.variant.priceCents,
        unitDepositCents: l.variant.depositCents,
        lineCents: l.goodsCents,
        lineDepositCents: l.depositCents,
      })),
      totals: { goodsCents: order.summary.goodsCents, depositCents: order.summary.depositCents, deliveryFeeCents: order.delivery.feeCents, totalCents: order.totalCents, currency: "EUR" },
      delivery: { ...order.delivery, crates: order.crates, belowMinimum: order.belowMinimum },
      priceListValidFrom: order.priceListValidFrom,
    },
  };

  const outcome = classify(await deliver(cfg, payload));
  if (outcome === "sent") return json(200, { ok: true, id: order.id, totalCents: order.totalCents, deliveryFeeCents: order.delivery.feeCents });
  // Nur Vorgangsnummer und Ergebnis protokollieren, keine personenbezogenen Daten
  if (outcome !== "busy") console.error(`Bestellanfrage ${order.id}: ${outcome}`);
  const status = { "not-sent": 502, uncertain: 504, busy: 429, unavailable: 503, config: 502 }[outcome];
  return json(status, { ok: false, error: outcome, id: outcome === "uncertain" ? order.id : null });
}

export function GET(): Response {
  return json(405, { ok: false, error: "method" });
}
