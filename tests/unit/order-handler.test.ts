import { describe, expect, it } from "vitest";
import { handleOrderPost, methodNotAllowed } from "@/lib/order/handler";

const SECRET = "x".repeat(40);
const ORIGIN = "https://getraenkeservice-bayreuth.de";
const body = (over: Record<string, unknown> = {}) => JSON.stringify({
  items: [{ id: "sb-5425", qty: 3 }],
  customer: { name: "Test Kundin", street: "Teststraße 1", postalCode: "95444", city: "Bayreuth", phone: "0921 000000", email: "", payment: "bar" },
  website: "",
  startedAt: Date.now() - 60_000,
  ...over,
});
const req = (b: string, ip: string, origin = ORIGIN) =>
  new Request(`${ORIGIN}/api/bestellung/`, { method: "POST", body: b, headers: { origin, "content-type": "application/json", "cf-connecting-ip": ip } });

describe("Bestell-Handler (gemeinsam für Worker-Einstieg und Next-Route)", () => {
  it("übergibt die Umgebung aus dem Build, rechnet serverseitig und meldet Erfolg erst nach ok:true", async () => {
    let sent: { environment?: string; order?: { totals?: { totalCents?: number } } } = {};
    const fetchImpl = (async (_u: unknown, init?: RequestInit) => {
      sent = JSON.parse(String(init?.body));
      return Response.json({ ok: true, id: (sent as { id: string }).id });
    }) as typeof fetch;
    const res = await handleOrderPost(req(body(), "198.51.100.10"), { env: { ORDER_WEBHOOK_URL: "https://n8n.example.org/webhook/x", ORDER_WEBHOOK_SECRET: SECRET }, environment: "production", fetchImpl });
    expect(res.status).toBe(200);
    expect(sent.environment).toBe("production");
    // 3 × 25,00 € + 3 × 3,10 € Pfand + 2,50 € Liefergebühr Bayreuth
    expect(sent.order?.totals?.totalCents).toBe(7500 + 930 + 250);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("ohne Konfiguration 503, fremde Herkunft 403, GET 405 mit Allow", async () => {
    expect((await handleOrderPost(req(body(), "198.51.100.11"), { env: {}, environment: "staging" })).status).toBe(503);
    expect((await handleOrderPost(req(body(), "198.51.100.12", "https://evil.example"), { env: {}, environment: "staging" })).status).toBe(403);
    const m = methodNotAllowed();
    expect([m.status, m.headers.get("allow")]).toEqual([405, "POST"]);
  });

  it("vom Browser gesendete Preise werden ignoriert", async () => {
    let total = 0;
    const fetchImpl = (async (_u: unknown, init?: RequestInit) => {
      const p = JSON.parse(String(init?.body));
      total = p.order.totals.totalCents;
      return Response.json({ ok: true, id: p.id });
    }) as typeof fetch;
    const tampered = body({ items: [{ id: "sb-5425", qty: 3, priceCents: 1, p: 1 }], totalCents: 1 });
    await handleOrderPost(req(tampered, "198.51.100.13"), { env: { ORDER_WEBHOOK_URL: "https://n8n.example.org/webhook/x", ORDER_WEBHOOK_SECRET: SECRET }, environment: "staging", fetchImpl });
    expect(total).toBe(8680);
  });

  it("übergroßer Körper wird schon am Content-Length abgelehnt", async () => {
    const big = new Request(`${ORIGIN}/api/bestellung/`, { method: "POST", body: "x", headers: { origin: ORIGIN, "content-type": "application/json", "content-length": "999999", "cf-connecting-ip": "198.51.100.14" } });
    expect((await handleOrderPost(big, { env: {}, environment: "staging" })).status).toBe(413);
  });
});
