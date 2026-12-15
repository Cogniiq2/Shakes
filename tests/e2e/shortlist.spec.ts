import { expect, test } from "@playwright/test";

const KEY = "schakes-merkliste:v1";

test.describe("Merkliste", () => {
  test("Besuch ohne Merken speichert nichts; Merken, Mengen, Summen, Leeren", async ({ page }) => {
    await page.goto("/sortiment/bayreuther-hell-20x0-5l/", { waitUntil: "networkidle" });
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();

    await page.getByRole("button", { name: "Auf die Merkliste" }).click();
    await page.getByRole("button", { name: "Menge erhöhen" }).click();
    await expect(page.getByRole("link", { name: /Merkliste, 2 Gebinde/ })).toBeVisible();
    expect(JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY))!)).toEqual([{ id: "sb-5425", qty: 2, p: 2400 }]);

    await page.goto("/sortiment/adelholzener-sanft-12x0-75l/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Auf die Merkliste" }).click();
    await page.getByRole("main").getByRole("link", { name: "Zur Merkliste" }).click();
    await expect(page).toHaveURL(/\/merkliste\/$/);

    const main = page.locator("main");
    await expect(main).toContainText("Dies ist eine unverbindliche Merkliste. Es wurde noch keine Bestellung übermittelt.");
    await expect(main).toContainText("Bayreuther Hell");
    // 2 × 24,00 + 1 × 12,00 = 60,00 €; Pfand 2 × 3,10 + 3,30 = 9,50 €
    const summary = page.getByRole("complementary", { name: "Zusammenfassung" });
    await expect(summary).toContainText("60,00 €");
    await expect(summary).toContainText("9,50 €");
    const mail = await summary.getByRole("link", { name: "E-Mail-Entwurf öffnen" }).getAttribute("href");
    expect(decodeURIComponent(mail!)).toContain("2 × Bayreuther Hell, 20 × 0,5 L (Art.-Nr. 5425)");
    expect(mail).toMatch(/^mailto:info@getraenkeservice-bayreuth\.de\?subject=/);

    const text = (await main.innerText()).toLowerCase();
    for (const word of ["bestellnummer", "bestellung abgeschickt", "vielen dank für ihre bestellung", "zur kasse", "bezahlen"]) expect(text).not.toContain(word);

    page.once("dialog", (d) => void d.accept());
    await page.getByRole("button", { name: "Merkliste leeren" }).click();
    await expect(main).toContainText("Ihre Merkliste ist leer.");
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  });

  test("gespeicherte Auswahl bleibt nach dem Neuladen; unbekannte und manipulierte Einträge werden ignoriert", async ({ page }) => {
    await page.goto("/merkliste/");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: "sb-1014", qty: 3, p: 1100 }, { id: "sb-gibt-es-nicht", qty: 2, p: 5 }, { id: "<img src=x onerror=alert(1)>", qty: 1 }])), KEY);
    let dialog = false;
    page.on("dialog", (d) => { dialog = true; void d.dismiss(); });
    await page.reload({ waitUntil: "networkidle" });
    const main = page.locator("main");
    await expect(main).toContainText("Adelholzener Sanft");
    await expect(main).toContainText("1 gemerkte Artikel sind nicht mehr im aktuellen Sortiment");
    await expect(main).toContainText("Preis geändert: beim Merken 11,00 €, jetzt 12,00 €");
    await expect(page.getByRole("complementary", { name: "Zusammenfassung" })).toContainText("36,00 €");
    expect(dialog).toBe(false);
  });

  test("lange Auswahl: kein mailto-Link, stattdessen Kopieren", async ({ page }) => {
    await page.goto("/merkliste/");
    const ids = await page.evaluate(async () => ((await (await fetch("/search-index.json")).json()) as Array<{ id: string; priceCents: number }>).slice(0, 40).map((v) => ({ id: v.id, qty: 2, p: v.priceCents })));
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(ids)] as const);
    await page.reload({ waitUntil: "networkidle" });
    const summary = page.getByRole("complementary", { name: "Zusammenfassung" });
    await expect(summary).toContainText("für einen E-Mail-Link zu lang");
    await expect(summary.getByRole("link", { name: "E-Mail-Entwurf öffnen" })).toHaveCount(0);
    await expect(summary.getByRole("button", { name: "Auswahl kopieren" })).toBeVisible();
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
    await expect(dialog).toContainText("1,33 € / L");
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
