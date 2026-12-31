import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { catalogue, toSummary } from "@/lib/catalogue";
import { buildOrder, deliveryQuote, LIMITS, normalizeCustomer, normalizeItems, orderId, validateCustomer, validateRequest, type OrderCustomer } from "@/lib/order/model";
import { esc, orderSubject, renderOrderHtml, renderOrderText } from "@/lib/order/email";
import { classify, deliver, webhookConfig, type WebhookPayload } from "@/lib/order/webhook";

const byId = new Map(catalogue.all().map((v) => [v.id, toSummary(v)]));
const customer: OrderCustomer = { name: "Erika Muster", company: "", street: "Maximilianstraße 1", postalCode: "95444", city: "Bayreuth", phone: "0921 123456", email: "erika@example.de", message: "Bitte in den Keller.\nKlingel: Muster", payment: "rechnung" };
const meta = { id: "SV-270105-ABCD", createdAt: new Date("2027-01-05T09:30:00Z"), priceListValidFrom: "01.01.2027" };

describe("Bestellanfrage: Eingaben", () => {
  it("Zahlungsart ist Pflicht: nur „bar“ oder „rechnung“, keine Vorauswahl", () => {
    expect(normalizeCustomer({ payment: "bar" }).payment).toBe("bar");
    expect(normalizeCustomer({ payment: "rechnung" }).payment).toBe("rechnung");
    for (const bad of [undefined, "", "karte", "BAR", "__proto__", "toString", 1]) expect(normalizeCustomer({ payment: bad }).payment, String(bad)).toBe("");
    expect(validateCustomer({ ...customer, payment: "" }).payment).toMatch(/bar oder auf Rechnung/);
    expect(validateCustomer({ ...customer, payment: "bar" })).toEqual({});
  });

  it("Zahlungsart steht in Betreff, HTML- und Textfassung der E-Mail", () => {
    for (const [payment, label, short] of [["bar", "Barzahlung bei Lieferung", "Bar bei Lieferung"], ["rechnung", "Auf Rechnung", "Rechnung"]] as const) {
      const o = buildOrder({ items: [{ id: "sb-5425", qty: 3 }], customer: { ...customer, payment } }, byId, meta);
      expect(orderSubject(o)).toMatch(new RegExp(`· ${short}$`));
      expect(renderOrderHtml(o, { environment: "staging" })).toContain(label);
      expect(renderOrderText(o, { environment: "staging" })).toContain(`Zahlung: ${label}`);
    }
  });

  it("bereinigt Steuerzeichen, kürzt auf Höchstlängen und behält Zeilen nur in der Nachricht", () => {
    const c = normalizeCustomer({ name: "  Erika\u0000 \t Muster\r\nX ", postalCode: " 954 44", email: " Erika@Example.DE ", message: "a\r\n\r\n\r\n\r\nb", phone: 5, street: "x".repeat(500) });
    expect(c.name).toBe("Erika Muster X");
    expect(c.postalCode).toBe("95444");
    expect(c.email).toBe("erika@example.de");
    expect(c.message).toBe("a\n\nb");
    expect(c.phone).toBe("");
    expect(c.street).toHaveLength(LIMITS.street);
  });
  it("verlangt Name, Straße mit Hausnummer, PLZ, Ort und Telefon; E-Mail ist optional, aber gültig", () => {
    expect(validateCustomer(customer)).toEqual({});
    expect(Object.keys(validateCustomer({ ...customer, name: "", street: "Hauptstraße", postalCode: "9544", city: "", phone: "abc" })).sort()).toEqual(["city", "name", "phone", "postalCode", "street"]);
    expect(validateCustomer({ ...customer, email: "" })).toEqual({});
    expect(validateCustomer({ ...customer, email: "erika@" }).email).toBeDefined();
    expect(validateCustomer({ ...customer, phone: "+49 (921) 80025432" })).toEqual({});
  });
  it("Positionen: nur gültige IDs, Mengen 1–99, keine Dubletten", () => {
    expect(normalizeItems([{ id: "sb-5425", qty: 2 }, { id: "sb-5425", qty: 3 }, { id: "<x>", qty: 1 }, { id: "sb-1014", qty: 0 }, { id: "sb-1013", qty: 100 }, { id: "sb-1015", qty: 1.5 }, null, "x"])).toEqual([{ id: "sb-5425", qty: 2 }]);
    expect(normalizeItems("nope")).toEqual([]);
  });
});

describe("Bestellanfrage: Prüfung auf dem Server", () => {
  const now = Date.parse("2027-01-05T09:30:00Z");
  const body = { items: [{ id: "sb-5425", qty: 3 }, { id: "sb-gibt-es-nicht", qty: 1 }], customer, website: "", startedAt: now - 60_000 };
  it("nimmt eine vollständige Anfrage an und verwirft unbekannte Artikel", () => {
    const r = validateRequest(body, byId, now);
    expect(r.ok).toBe(true);
    expect(r.request.items).toEqual([{ id: "sb-5425", qty: 3 }]);
  });
  it("Honigtopf = still verwerfen; zu schnell oder ohne Zeitstempel = um erneutes Senden bitten", () => {
    expect(validateRequest({ ...body, website: "https://spam" }, byId, now)).toMatchObject({ ok: false, spam: true });
    expect(validateRequest({ ...body, startedAt: now - 500 }, byId, now)).toMatchObject({ ok: false, spam: false, tooFast: true });
    expect(validateRequest({ ...body, startedAt: undefined }, byId, now)).toMatchObject({ ok: false, tooFast: true });
  });
  it("leere Merkliste oder ungültige Kontaktdaten werden mit Feldfehlern abgelehnt", () => {
    const r = validateRequest({ ...body, items: [], customer: { ...customer, phone: "" } }, byId, now);
    expect(r.ok).toBe(false);
    expect(Object.keys(r.errors).sort()).toEqual(["items", "phone"]);
    expect(validateRequest(null, byId, now).ok).toBe(false);
  });
});

describe("Bestellanfrage: Beträge und Liefergebühr laut Preisliste 01/2027", () => {
  it("Liefergebühr nach PLZ: Bayreuth 2,50 €, bis 10 km 5 €, sonst auf Anfrage", () => {
    expect(deliveryQuote("95444")).toMatchObject({ zone: "city", feeCents: 250 });
    expect(deliveryQuote("95463")).toMatchObject({ zone: "near", feeCents: 500, places: ["Bindlach"] });
    expect(deliveryQuote("95473")).toMatchObject({ zone: "on-request", feeCents: null });
    expect(deliveryQuote("80331")).toMatchObject({ zone: "on-request", feeCents: null, places: [] });
  });
  it("rechnet ausschließlich mit Katalogpreisen; Pfand und Liefergebühr getrennt", () => {
    const o = buildOrder({ items: [{ id: "sb-5425", qty: 2 }, { id: "sb-1014", qty: 1 }], customer }, byId, meta);
    // 2 × 25,00 + 13,00 = 63,00 €; Pfand 2 × 3,10 + 3,30 = 9,50 €; Bayreuth 2,50 €
    expect([o.summary.goodsCents, o.summary.depositCents, o.delivery.feeCents, o.totalCents]).toEqual([6300, 950, 250, 7500]);
    expect(o.crates).toBe(3);
    expect(o.belowMinimum).toBe(false);
  });
  it("Einzelflaschen (Wein) zählen nicht als Kasten; unter drei Kästen wird markiert", () => {
    const wine = catalogue.all().find((v) => v.unitType === "flasche")!;
    const o = buildOrder({ items: [{ id: wine.id, qty: 6 }, { id: "sb-5425", qty: 1 }], customer }, byId, meta);
    expect(o.crates).toBe(1);
    expect(o.belowMinimum).toBe(true);
  });
  it("Vorgangsnummer: Datum in Berlin, vier eindeutige Zeichen", () => {
    expect(orderId(new Date("2027-01-04T23:30:00Z"), new Uint8Array([0, 1, 31, 32]))).toBe("SV-270105-AB9A");
  });
});

describe("Bestellanfrage: E-Mail an die Inhaber", () => {
  const evil: OrderCustomer = { ...customer, name: '<script>alert(1)</script> "Erika"', message: "<img src=x onerror=alert(1)>\nZeile 2", company: "A & B" };
  const o = buildOrder({ items: [{ id: "sb-5425", qty: 2 }, { id: "sb-1014", qty: 1 }], customer: evil }, byId, meta);
  const html = renderOrderHtml(o, { environment: "production" });
  it("maskiert jede Eingabe (kein HTML aus dem Formular in der E-Mail)", () => {
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &quot;Erika&quot;");
    expect(html).toContain("A &amp; B");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;<br>Zeile 2");
    expect(esc(`<a href="x">'`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;");
  });
  it("enthält alle Positionen, Beträge, Kontaktlinks und den Hinweis auf die ausstehende Bestätigung", () => {
    for (const s of ["Bayreuther Hell", "Art.-Nr. 5425", "Adelholzener Sanft", "63,00", "9,50", "2,50", "75,00", "tel:0921123456", "mailto:erika@example.de", "google.com/maps", "SV-270105-ABCD", "noch nicht bestätigt"]) expect(html, s).toContain(s);
    expect(html).not.toContain("Testsystem");
    expect(renderOrderHtml(o, { environment: "staging" })).toContain("Testsystem (staging)");
  });
  it("Betreff ohne Zeilenumbrüche, Textfassung vollständig", () => {
    const subject = orderSubject(o);
    expect(subject).toMatch(/^Bestellanfrage SV-270105-ABCD · .+ · 3 Kästen · 75,00 € · Rechnung$/);
    expect(subject).not.toMatch(/[\r\n]/);
    const text = renderOrderText(o, { environment: "production" });
    for (const s of ["2 × Bayreuther Hell", "Liefergebühr (Stadtgebiet Bayreuth): 2,50", "Gesamt, voraussichtlich: 75,00", "Zeile 2"]) expect(text, s).toContain(s);
  });
  it("ohne feste Liefergebühr: deutlicher Hinweis statt erfundenem Betrag", () => {
    const far = buildOrder({ items: [{ id: "sb-5425", qty: 3 }], customer: { ...customer, postalCode: "91289", city: "Schnabelwaid" } }, byId, meta);
    const h = renderOrderHtml(far, { environment: "production" });
    expect(h).toContain("Liefergebühr klären");
    expect(h).toContain("Gesamt ohne Liefergebühr");
    expect(far.totalCents).toBe(far.summary.goodsCents + far.summary.depositCents);
  });
});

const SECRET = "a".repeat(64);
const hook = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })) as unknown as typeof fetch;

describe("Bestellanfrage: n8n „E-Mail direkt“ (Phase 1)", () => {
  it("Weiterleitung des Webhooks wird nicht verfolgt und gilt als Konfigurationsfehler, nicht als unklar", async () => {
    const cfg = { url: "https://n8n.example.org/webhook/x", secret: "s".repeat(40) };
    const p = { type: "order.request", version: 1, id: "SV-270105-ABCD", createdAt: "2027-01-05T09:30:00.000Z", environment: "staging", email: { subject: "x", html: "x", text: "x", replyTo: null }, order: {} } as unknown as WebhookPayload;
    let seen: RequestInit | undefined;
    const redirecting = (async (_u: unknown, init?: RequestInit) => { seen = init; throw new TypeError("Fetch API cannot load: redirect mode is set to error"); }) as typeof fetch;
    const r = await deliver(cfg, p, redirecting);
    expect(seen?.redirect).toBe("error");
    expect(r).toEqual({ status: 0, reason: "redirect", ok: false });
    expect(classify(r)).toBe("config");
    const timeout = (async () => { throw new DOMException("timed out", "TimeoutError"); }) as typeof fetch;
    expect(classify(await deliver(cfg, p, timeout))).toBe("uncertain");
  });
  it("fail closed: URL UND starkes Geheimnis (≥ 32 Zeichen) sind Pflicht, nur https, keine Zugangsdaten in der URL", () => {
    expect(webhookConfig({})).toBeNull();
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "https://n8n.example.com/webhook/x" })).toBeNull();
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "https://n8n.example.com/webhook/x", ORDER_WEBHOOK_SECRET: "zu-kurz" })).toBeNull();
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "https://n8n.example.com/webhook/x", ORDER_WEBHOOK_SECRET: "a b".repeat(20) })).toBeNull();
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "http://n8n.example.com/webhook/x", ORDER_WEBHOOK_SECRET: SECRET })).toBeNull();
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "https://u:p@n8n.example.com/webhook/x", ORDER_WEBHOOK_SECRET: SECRET })).toBeNull();
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "https://n8n.example.com/webhook/x", ORDER_WEBHOOK_SECRET: ` ${SECRET} ` })).toEqual({ url: "https://n8n.example.com/webhook/x", secret: SECRET });
    expect(webhookConfig({ ORDER_WEBHOOK_URL: "http://localhost:9999/x", ORDER_WEBHOOK_SECRET: SECRET })?.url).toBe("http://localhost:9999/x");
  });
  it("sendet X-SV-Webhook-Token (Header Auth), die bisherigen Ereignis-/Vorgangs-Header und die HMAC-Signatur, ohne Weiterleitungen", async () => {
    let seen: RequestInit | null = null;
    const fake = (async (_u: string, init: RequestInit) => { seen = init; return Response.json({ ok: true, status: "smtp_accepted", id: "SV-270105-ABCD" }); }) as unknown as typeof fetch;
    const payload = { type: "order.request", version: 1, id: "SV-270105-ABCD" } as unknown as WebhookPayload;
    expect(await deliver({ url: "https://n8n.example.com/webhook/x", secret: SECRET }, payload, fake)).toEqual({ status: 200, reason: "smtp_accepted", ok: true });
    const h = seen!.headers as Record<string, string>;
    expect(h["x-sv-webhook-token"]).toBe(SECRET);
    expect([h["x-sv-event"], h["x-sv-delivery"], h["idempotency-key"]]).toEqual(["order.request", "SV-270105-ABCD", "SV-270105-ABCD"]);
    expect(h["x-sv-signature"]).toBe(`sha256=${createHmac("sha256", SECRET).update(seen!.body as string).digest("hex")}`);
    expect(seen!.redirect).toBe("error");
  });
  it("Erfolg nur bei 2xx mit ok:true für genau diese Nummer (= SMTP hat angenommen)", async () => {
    const p = { id: "SV-270105-ABCD" } as WebhookPayload;
    const cfg = { url: "https://n8n.example.com/webhook/x", secret: SECRET };
    expect(classify(await deliver(cfg, p, hook(200, { ok: true, status: "smtp_accepted", id: "SV-270105-ABCD" })))).toBe("sent");
    expect(classify(await deliver(cfg, p, hook(200, { ok: true, id: "SV-270105-WXYZ" })))).toBe("uncertain");
    expect(classify(await deliver(cfg, p, hook(200, { ok: false })))).toBe("uncertain");
    expect(classify(await deliver(cfg, p, hook(502, { ok: false, status: "smtp_failed_or_uncertain" })))).toBe("not-sent");
    expect(classify(await deliver(cfg, p, hook(422, { ok: false, status: "invalid_request_or_configuration" })))).toBe("config");
    expect(classify(await deliver(cfg, p, hook(403, { message: "Authorization data is wrong!" })))).toBe("config");
    expect(classify(await deliver(cfg, p, hook(429, {})))).toBe("busy");
    expect(classify(await deliver(cfg, p, hook(404, {})))).toBe("unavailable");
  });
  it("Zeitüberschreitung oder Verbindungsabbruch = Ausgang unklar (die E-Mail kann trotzdem versendet worden sein)", async () => {
    const down = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    const r = await deliver({ url: "https://n8n.example.com/webhook/x", secret: SECRET }, { id: "x" } as WebhookPayload, down);
    expect(r).toEqual({ status: 0, reason: null, ok: false });
    expect(classify(r)).toBe("uncertain");
    const slow = ((_u: string, init: RequestInit) => new Promise((_, reject) => init.signal!.addEventListener("abort", () => reject(new Error("abort"))))) as unknown as typeof fetch;
    expect(classify(await deliver({ url: "https://n8n.example.com/webhook/x", secret: SECRET }, { id: "x" } as WebhookPayload, slow, 50))).toBe("uncertain");
  });
});
