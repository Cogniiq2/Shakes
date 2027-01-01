import { describe, expect, it } from "vitest";
import { catalogue, toSummary } from "@/lib/catalogue";
import { buildOrder, type OrderCustomer } from "@/lib/order/model";
import { customerSubject, looksLikeLink, renderCustomerHtml, renderCustomerText } from "@/lib/order/customer-email";
import { renderOrderHtml, renderOrderText } from "@/lib/order/email";
import { handleOrderPost } from "@/lib/order/handler";

const byId = new Map(catalogue.all().map((v) => [v.id, toSummary(v)]));
const customer: OrderCustomer = { name: "Erika Muster", company: "", street: "Maximilianstraße 1", postalCode: "95444", city: "Bayreuth", phone: "0921 123456", email: "erika@example.de", message: "Bitte klingeln: https://spam.example", payment: "bar" };
const meta = { id: "SV-270105-ABCD", createdAt: new Date("2027-01-05T09:30:00Z"), priceListValidFrom: "01.01.2027" };
const order = buildOrder({ items: [{ id: "sb-5425", qty: 3 }, { id: "sb-608", qty: 1 }], customer }, byId, meta);

describe("Eingangsbestätigung an die Kundin/den Kunden", () => {
  const html = renderCustomerHtml(order, { environment: "production" });
  const text = renderCustomerText(order, { environment: "production" });

  it("sagt klar: unverbindliche Bestellanfrage, noch keine bestätigte Bestellung", () => {
    for (const t of [html, text]) {
      expect(t).toMatch(/noch keine verbindliche bestellung/i);
      expect(t).toMatch(/unverbindlichen Bestellanfrage/);
      expect(t).toMatch(/Erst mit unserer\s+(<br>)?Best.tigung kommt ein Kaufvertrag zustande/);
    }
    expect(customerSubject(order)).toBe("Ihre Bestellanfrage SV-270105-ABCD bei Schake & Volz – noch unverbindlich");
  });

  it("enthält Vorgang, Artikel, Mengen, Preise, Pfand, Liefergebühr, Summe und Zahlungsart aus der Server-Berechnung", () => {
    // 3 × 25,00 + 1 × 8,00 = 83,00; Pfand 3 × 3,10 = 9,30; Liefergebühr 2,50; Summe 94,80
    expect(order.totalCents).toBe(9480);
    for (const s of ["SV-270105-ABCD", "Bayreuther Hell", "3 ×", "75,00", "9,30", "2,50", "94,80", "Barzahlung bei Lieferung", "kein Pfand"]) {
      expect(html.replace(/\u00a0/g, " "), s).toContain(s);
      expect(text.replace(/\u00a0/g, " "), s).toContain(s);
    }
    expect(text).toContain("Gesamt, voraussichtlich");
  });

  it("enthält die freie Nachricht nicht und lässt linkartige Felder weg", () => {
    expect(html).not.toContain("spam.example");
    expect(text).not.toContain("spam.example");
    const tricky = buildOrder({ items: [{ id: "sb-5425", qty: 3 }], customer: { ...customer, name: "Gewinn auf www.betrug.example", street: "http://x.example 1" } }, byId, meta);
    const t = renderCustomerText(tricky, { environment: "production" });
    expect(t).toContain("Guten Tag,");
    expect(t).not.toMatch(/betrug|x\.example/);
    expect(["Erika Muster", "Maximilianstraße 1", "95444 Bayreuth", "Dr. Hans-Peter Müller", "St. Georgen 3"].map(looksLikeLink)).toEqual([false, false, false, false, false]);
    expect(["www.a.de", "http://a", "a@b.de", "evil.example/x", "klick.me"].map(looksLikeLink)).toEqual([true, true, true, true, true]);
  });

  it("ist HTML-sicher und auf Staging als Test gekennzeichnet", () => {
    const x = buildOrder({ items: [{ id: "sb-5425", qty: 3 }], customer: { ...customer, name: "<b>Eri</b>" } }, byId, meta);
    expect(renderCustomerHtml(x, { environment: "production" })).toContain("&lt;b&gt;Eri&lt;/b&gt;");
    expect(renderCustomerHtml(order, { environment: "staging" })).toContain("TESTSYSTEM");
    expect(html).not.toContain("TESTSYSTEM");
  });

  it("Produktion: keine Testkennzeichnung in Inhaber-E-Mail und Bestätigung (Staging schon)", () => {
    const prod = [renderOrderHtml(order, { environment: "production" }), renderOrderText(order, { environment: "production" }), html, text, customerSubject(order)];
    for (const t of prod) expect(t).not.toMatch(/testsystem|\[test\]/i);
    expect(renderOrderHtml(order, { environment: "staging" })).toMatch(/Testsystem/);
    expect(renderOrderText(order, { environment: "staging" })).toMatch(/TESTSYSTEM/);
  });

  it("Inhaber-E-Mail bleibt unverändert (keine Kundentexte darin)", () => {
    const owner = renderOrderHtml(order, { environment: "production" });
    expect(owner).toContain("Neue Bestellanfrage");
    expect(owner).not.toContain("Eingangsbestätigung");
  });

  it("Payload: customerEmail nur mit angegebener Adresse, Antwort an info@schakesbier.de", async () => {
    const sent: Array<{ customerEmail: { to: string; replyTo: string } | null }> = [];
    const fetchImpl = (async (_u: unknown, init?: RequestInit) => { const p = JSON.parse(String(init?.body)); sent.push(p); return Response.json({ ok: true, id: p.id }); }) as typeof fetch;
    const mk = (email: string, ip: string) => new Request("https://getraenkeservice-bayreuth.de/api/bestellung/", { method: "POST", headers: { origin: "https://getraenkeservice-bayreuth.de", "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify({ items: [{ id: "sb-5425", qty: 3 }], customer: { ...customer, email }, website: "", startedAt: Date.now() - 60_000 }) });
    const env = { ORDER_WEBHOOK_URL: "https://n8n.example.org/webhook/x", ORDER_WEBHOOK_SECRET: "s".repeat(40) };
    await handleOrderPost(mk("erika@example.de", "198.51.100.40"), { env, environment: "production", fetchImpl });
    await handleOrderPost(mk("", "198.51.100.41"), { env, environment: "production", fetchImpl });
    expect(sent[0].customerEmail).toMatchObject({ to: "erika@example.de", replyTo: "info@schakesbier.de" });
    expect(sent[1].customerEmail).toBeNull();
  });
});
