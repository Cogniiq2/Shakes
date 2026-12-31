import { expect, test } from "@playwright/test";

const KEY = "schakes-merkliste:v1";

test.describe("Warenkorb", () => {
  test("Besuch ohne Hinzufügen speichert nichts; In den Warenkorb, Bestätigung, Mengen, Summen, Leeren", async ({ page }) => {
    await page.goto("/sortiment/bayreuther-hell-20x0-5l/", { waitUntil: "networkidle" });
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();

    await page.getByRole("button", { name: "In den Warenkorb" }).click();
    // sichtbare Bestätigung mit direktem Weg zur Bestellung
    await expect(page.getByText("liegt im Warenkorb")).toBeVisible();
    await expect(page.getByRole("link", { name: "Bestellen", exact: true })).toHaveAttribute("href", "/warenkorb/");
    await page.getByRole("button", { name: "Menge erhöhen" }).click();
    await expect(page.getByRole("link", { name: /Warenkorb, 2 Gebinde/ })).toBeVisible();
    expect(JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY))!)).toEqual([{ id: "sb-5425", qty: 2, p: 2500 }]);

    await page.goto("/sortiment/adelholzener-sanft-12x0-75l/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "In den Warenkorb" }).click();
    await page.getByRole("main").getByRole("link", { name: "Zum Warenkorb & bestellen" }).click();
    await expect(page).toHaveURL(/\/warenkorb\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ihr Warenkorb.");
    await expect(page.getByRole("list", { name: "Bestellung in drei Schritten" })).toContainText("Adresse & Zahlung");

    const main = page.locator("main");
    await expect(main).toContainText("Ihr Warenkorb ist in diesem Browser gespeichert.");
    await expect(main).toContainText("Bayreuther Hell");
    // Preisliste 01/2027: 2 × 25,00 + 1 × 13,00 = 63,00 €; Pfand 2 × 3,10 + 3,30 = 9,50 €
    const summary = page.getByRole("complementary", { name: "Zusammenfassung" });
    await expect(summary).toContainText("63,00 €");
    await expect(summary).toContainText("9,50 €");
    await expect(summary).toContainText("Bayreuth 2,50 € · bis 10 km 5 €");
    await expect(summary.getByRole("link", { name: "Jetzt bestellen" })).toHaveAttribute("href", "/bestellung/");

    page.once("dialog", (d) => void d.accept());
    await page.getByRole("button", { name: "Warenkorb leeren" }).click();
    await expect(main).toContainText("Ihr Warenkorb ist leer.");
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  });

  test("gespeicherte Auswahl bleibt nach dem Neuladen; unbekannte und manipulierte Einträge werden ignoriert", async ({ page }) => {
    await page.goto("/warenkorb/");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: "sb-1014", qty: 3, p: 1100 }, { id: "sb-gibt-es-nicht", qty: 2, p: 5 }, { id: "<img src=x onerror=alert(1)>", qty: 1 }])), KEY);
    let dialog = false;
    page.on("dialog", (d) => { dialog = true; void d.dismiss(); });
    await page.reload({ waitUntil: "networkidle" });
    const main = page.locator("main");
    await expect(main).toContainText("Adelholzener Sanft");
    await expect(main).toContainText("1 Artikel aus Ihrem Warenkorb sind nicht mehr im aktuellen Sortiment");
    await expect(main).toContainText("Preis geändert: beim Hinzufügen 11,00 €, jetzt 13,00 €");
    await expect(page.getByRole("complementary", { name: "Zusammenfassung" })).toContainText("39,00 €");
    expect(dialog).toBe(false);
  });
});

test.describe("Bestellanfrage", () => {
  const fill = async (page: import("@playwright/test").Page, opts: { payment?: boolean } = {}) => {
    const form = page.locator("main form");
    await form.getByLabel("Vor- und Nachname").fill("Erika Muster");
    await form.getByLabel("Straße und Hausnummer").fill("Maximilianstraße 1");
    await form.getByLabel("Postleitzahl").fill("95444");
    await form.getByLabel("Ort").fill("Bayreuth");
    await form.getByLabel("Telefon").fill("0921 123456");
    await form.getByLabel("E-Mail").fill("erika@example.de");
    await form.getByLabel("Lieferhinweise und Sonderwünsche").fill("Bitte in den Keller, Klingel Muster.");
    if (opts.payment !== false) await form.getByRole("radio", { name: /Auf Rechnung/ }).check();
  };

  test("Warenkorb → Formular: Pflichtfelder, Liefergebühr nach PLZ, Versand ohne Preise vom Browser, Erfolg leert den Warenkorb", async ({ page }) => {
    await page.goto("/warenkorb/");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: "sb-5425", qty: 2, p: 2500 }, { id: "sb-1014", qty: 1, p: 1300 }])), KEY);
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("complementary", { name: "Zusammenfassung" }).getByRole("link", { name: "Jetzt bestellen" }).click();
    await expect(page).toHaveURL(/\/bestellung\/$/);

    const aside = page.getByRole("complementary", { name: "Ihre Bestellung" });
    await expect(aside).toContainText("Bayreuther Hell");
    await expect(aside).toContainText("63,00 €");
    await expect(aside).toContainText("nach PLZ");

    let posted: Record<string, unknown> | null = null;
    await page.route("**/api/bestellung/", async (route) => {
      posted = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, id: "SV-270105-TEST" }) });
    });

    await page.getByRole("button", { name: "Bestellanfrage senden" }).click();
    await expect(page.locator("main")).toContainText("Bitte geben Sie Ihren Namen an.");
    await expect(page.getByLabel("Vor- und Nachname")).toBeFocused();
    expect(posted).toBeNull();

    await fill(page, { payment: false });
    await expect(page.locator("main")).toContainText("Stadtgebiet Bayreuth: Liefergebühr 2,50 €");
    // Zahlungsart ist Pflicht und nicht vorausgewählt
    await expect(page.getByRole("radio", { name: /Barzahlung bei Lieferung/ })).not.toBeChecked();
    await expect(page.getByRole("radio", { name: /Auf Rechnung/ })).not.toBeChecked();
    await page.getByRole("button", { name: "Bestellanfrage senden" }).click();
    await expect(page.locator("main")).toContainText("Bitte wählen Sie, ob Sie bar oder auf Rechnung zahlen möchten.");
    await expect(page.getByRole("radio", { name: /Barzahlung bei Lieferung/ })).toBeFocused();
    expect(posted).toBeNull();
    await page.getByRole("radio", { name: /Auf Rechnung/ }).check();
    await expect(aside).toContainText("Rechnung");
    // 63,00 + 9,50 Pfand + 2,50 Liefergebühr
    await expect(aside).toContainText("75,00 €");

    await page.getByRole("button", { name: "Bestellanfrage senden" }).click();
    await expect(page.getByRole("heading", { name: "Vielen Dank, Erika." })).toBeVisible();
    await expect(page.locator("main")).toContainText("Vorgang SV-270105-TEST");
    expect(posted).toMatchObject({ items: [{ id: "sb-5425", qty: 2 }, { id: "sb-1014", qty: 1 }], customer: { name: "Erika Muster", postalCode: "95444", phone: "0921 123456", payment: "rechnung" }, website: "" });
    expect(JSON.stringify(posted)).not.toMatch(/priceCents|goodsCents|"p":/);
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  });

  test("Doppelklick sendet genau einmal; unklarer Ausgang wird ehrlich gemeldet und nicht automatisch wiederholt", async ({ page }) => {
    await page.goto("/warenkorb/");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: "sb-5425", qty: 3, p: 2500 }])), KEY);
    await page.goto("/bestellung/", { waitUntil: "networkidle" });
    await fill(page);
    let calls = 0;
    await page.route("**/api/bestellung/", async (route) => {
      calls++;
      await new Promise((r) => setTimeout(r, 400));
      await route.fulfill({ status: 504, contentType: "application/json", body: JSON.stringify({ ok: false, error: "uncertain", id: "SV-270105-UNKL" }) });
    });
    await page.getByRole("button", { name: "Bestellanfrage senden" }).dblclick();
    const alert = page.getByRole("complementary", { name: "Ihre Bestellung" }).getByRole("alert");
    await expect(alert).toContainText("sie wurde möglicherweise zugestellt");
    await expect(alert).toContainText("Vorgang SV-270105-UNKL");
    await expect(alert.getByRole("link", { name: /0921/ })).toBeVisible();
    expect(calls).toBe(1);
    // Erneutes Absenden fragt nach; Abbrechen sendet nichts
    page.once("dialog", (d) => { expect(d.message()).toContain("möglicherweise schon bei uns angekommen"); void d.dismiss(); });
    await page.getByRole("button", { name: "Bestellanfrage senden" }).click();
    await page.waitForTimeout(600);
    expect(calls).toBe(1);
    await expect(page.getByLabel("Vor- und Nachname")).toHaveValue("Erika Muster");
  });

  test("SMTP nicht angenommen: klare Meldung, Angaben bleiben, kein Erfolg", async ({ page }) => {
    await page.goto("/warenkorb/");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: "sb-5425", qty: 3, p: 2500 }])), KEY);
    await page.goto("/bestellung/", { waitUntil: "networkidle" });
    await fill(page);
    await page.route("**/api/bestellung/", (route) => route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ ok: false, error: "not-sent", id: null }) }));
    await page.getByRole("button", { name: "Bestellanfrage senden" }).click();
    await expect(page.getByRole("complementary", { name: "Ihre Bestellung" }).getByRole("alert")).toContainText("konnte nicht per E-Mail an uns zugestellt werden");
    await expect(page.getByRole("heading", { name: /Vielen Dank/ })).toHaveCount(0);
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).not.toBeNull();
  });

  test("Außerhalb von 10 km: Liefergebühr auf Anfrage; ohne eingerichteten Webhook bleiben die Angaben erhalten", async ({ page }, info) => {
    // Eigene Client-IP je Test: Die Drosselung (5 Anfragen / 10 min / IP) soll Tests nicht gegenseitig beeinflussen
    await page.setExtraHTTPHeaders({ "cf-connecting-ip": `203.0.113.${10 + info.parallelIndex}-${info.project.name}` });
    await page.goto("/warenkorb/");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: "sb-5425", qty: 3, p: 2500 }])), KEY);
    await page.goto("/bestellung/", { waitUntil: "networkidle" });
    await fill(page);
    await page.getByLabel("Postleitzahl").fill("91289");
    await expect(page.locator("main")).toContainText("die Liefergebühr nennen wir Ihnen bei der Bestätigung");
    await expect(page.getByRole("complementary", { name: "Ihre Bestellung" })).toContainText("Gesamt ohne Liefergebühr");
    await page.waitForTimeout(2200);
    await page.getByRole("button", { name: "Bestellanfrage senden" }).click();
    const alert = page.getByRole("complementary", { name: "Ihre Bestellung" }).getByRole("alert");
    await expect(alert).toContainText("Das Online-Formular ist gerade nicht verfügbar");
    await expect(alert.getByRole("link", { name: /0921/ })).toHaveAttribute("href", "tel:+4992180025432");
    await expect(page.getByLabel("Vor- und Nachname")).toHaveValue("Erika Muster");
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).not.toBeNull();
  });

  test("Schnittstelle: gleiche Herkunft, JSON, Prüfung, Honigtopf, Drosselung, nur POST", async ({ request, baseURL }, info) => {
    const origin = new URL(baseURL!).origin;
    const ip = `198.51.100.${info.project.name === "mobile" ? 2 : 1}-${Date.now()}`;
    const ok = { items: [{ id: "sb-5425", qty: 3 }], customer: { name: "Erika Muster", street: "Maximilianstraße 1", postalCode: "95444", city: "Bayreuth", phone: "0921 123456", payment: "bar" }, website: "", startedAt: Date.now() - 60_000 };
    expect((await request.post("/api/bestellung/", { data: ok })).status()).toBe(403);
    expect((await request.post("/api/bestellung/", { data: ok, headers: { origin: "https://evil.example", "cf-connecting-ip": ip } })).status()).toBe(403);
    expect((await request.post("/api/bestellung/", { data: "x=1", headers: { origin, "cf-connecting-ip": ip, "content-type": "application/x-www-form-urlencoded" } })).status()).toBe(415);
    const invalid = await request.post("/api/bestellung/", { data: { ...ok, customer: { ...ok.customer, phone: "", payment: "karte" } }, headers: { origin, "cf-connecting-ip": ip } });
    expect(invalid.status()).toBe(422);
    expect(Object.keys((await invalid.json()).fields).sort()).toEqual(["payment", "phone"]);
    const bot = await request.post("/api/bestellung/", { data: { ...ok, website: "spam" }, headers: { origin, "cf-connecting-ip": ip } });
    expect(await bot.json()).toEqual({ ok: true, id: null });
    expect((await request.post("/api/bestellung/", { data: { ...ok, startedAt: Date.now() }, headers: { origin, "cf-connecting-ip": ip } })).status()).toBe(400);
    const notConfigured = await request.post("/api/bestellung/", { data: ok, headers: { origin, "cf-connecting-ip": ip } });
    expect(notConfigured.status()).toBe(503);
    expect(notConfigured.headers()["cache-control"]).toBe("no-store");
    // 5 gezählte Anfragen sind verbraucht (422, Bot, zu schnell, 503 + diese): die nächste wird gedrosselt
    expect((await request.post("/api/bestellung/", { data: ok, headers: { origin, "cf-connecting-ip": ip } })).status()).toBe(503);
    expect((await request.post("/api/bestellung/", { data: ok, headers: { origin, "cf-connecting-ip": ip } })).status()).toBe(429);
    expect((await request.get("/api/bestellung/")).status()).toBe(405);
  });
});

test.describe("Sortiment: Liste, Vergleich, geteilte Links", () => {
  test("Listenansicht steht in der URL und zeigt Preis, Pfand und Literpreis je Zeile", async ({ page }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Ansicht: Liste" }).first().click();
    await expect(page).toHaveURL(/ansicht=liste/);
    const first = page.locator("main [data-shop-results] li").first();
    await expect(first).toContainText("Art.-Nr.");
    await expect(first).toContainText("Pfand");
    await expect(first).toContainText("/ L");
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: "Ansicht: Liste" }).first()).toHaveAttribute("aria-pressed", "true");
  });

  test("Vergleich von zwei Artikeln mit hervorgehobenem Literpreis", async ({ page }) => {
    await page.goto("/sortiment/?ansicht=liste&kategorie=wasser", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Adelholzener Classic vergleichen/ }).first().click();
    await page.getByRole("button", { name: /Plose Naturale vergleichen/ }).first().click();
    await page.getByRole("button", { name: "Vergleichen", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Vergleich" });
    await expect(dialog).toBeVisible();
    for (const row of ["Marke", "Gebinde", "Inhalt gesamt", "Preis je Liter", "Pfand", "Material", "Pfandart"]) await expect(dialog.getByRole("rowheader", { name: row, exact: true })).toBeVisible();
    await expect(dialog).toContainText("1,44 € / L");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("geteilter Filter-Link zeigt nie die ungefilterte Liste", async ({ page }) => {
    // Vor jeder Skriptausführung der Seite beobachten: Ist „Adelholzener“ jemals sichtbar, obwohl nach Bier gefiltert ist?
    await page.addInitScript(() => {
      (window as unknown as { leaked: boolean }).leaked = false;
      const check = () => {
        const list = document.querySelector("[data-shop-results]");
        if (list && getComputedStyle(list).visibility !== "hidden" && list.textContent?.includes("Adelholzener Classic")) (window as unknown as { leaked: boolean }).leaked = true;
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
    await page.goto("/sortiment/?kategorie=bier");
    await expect(page.getByRole("status").filter({ hasText: "Artikel" })).toContainText("49 Artikel in Bier");
    await expect(page.locator("[data-shop-results]")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { leaked: boolean }).leaked)).toBe(false);
  });

  test("Zurück-Taste stellt die vorherige Kategorie wieder her", async ({ page }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation", { name: "Kategorien" });
    await nav.getByRole("button", { name: "Wasser", exact: true }).click();
    await nav.getByRole("button", { name: "Bier", exact: true }).click();
    await expect(page).toHaveURL(/kategorie=bier/);
    await page.goBack();
    await expect(page).toHaveURL(/kategorie=wasser/);
    await expect(nav.getByRole("button", { name: "Wasser", exact: true })).toHaveAttribute("aria-pressed", "true");
  });

  test("Tippfehler in der Suche finden den gemeinten Artikel", async ({ page }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    await page.getByRole("searchbox").fill("Bayreuhter");
    await expect(page.locator("main [data-shop-results] li").first()).toContainText("Bayreuther");
  });
});

test.describe("Zusammenstellungen und Geschäftskunden", () => {
  test("Zusammenstellung zeigt echte Artikel und kennzeichnet sich als Empfehlung", async ({ page }) => {
    await page.goto("/auswahl/fuers-buero/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fürs Büro");
    await expect(page.locator("main article")).toHaveCount(6);
    await expect(page.locator("main")).toContainText("Empfehlung, kein Paket");
  });

  test("Geschäftskundenanfrage erzeugt einen Entwurf und sendet nichts", async ({ page }) => {
    await page.goto("/firmen-gastronomie/", { waitUntil: "networkidle" });
    const form = page.locator("main form").last();
    await form.getByLabel("Art des Betriebs").selectOption("Gastronomie");
    await form.getByText("Bier", { exact: true }).click();
    await form.getByLabel("Firma / Betrieb").fill("Muster Wirtshaus");
    const requests: string[] = [];
    page.on("request", (r) => { if (r.method() !== "GET") requests.push(r.url()); });
    await form.getByRole("button", { name: "E-Mail-Entwurf öffnen" }).click();
    await page.waitForTimeout(300);
    expect(requests).toEqual([]);
    await expect(page.locator("main")).toContainText("Über diese Website wird nichts gesendet");
  });
});
