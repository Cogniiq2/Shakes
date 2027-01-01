import { expect, test } from "@playwright/test";

test.describe("Sortiment", () => {
  test("zeigt 276 Artikel seitenweise und lädt weitere nach", async ({ page }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    await expect(page.getByRole("status").filter({ hasText: "Artikel" })).toContainText("276");
    await expect(page.locator("main ul li article")).toHaveCount(24);
    await page.getByRole("button", { name: /Weitere 24 anzeigen/ }).click();
    await expect(page.locator("main ul li article")).toHaveCount(48);
  });

  test("Suche nach Artikelnummer, Marke und Umlaut-Varianten", async ({ page }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    const search = page.getByRole("searchbox");
    await search.fill("5425");
    await expect(page.locator("main article").first()).toContainText("Bayreuther Hell");
    await expect(page).toHaveURL(/q=5425/);
    for (const q of ["Mönchshof", "moenchshof", "monchshof"]) {
      await search.fill(q);
      await expect(page.locator("main article").first()).toContainText("Mönchshof");
    }
    await search.fill("gibtesnichtxyz");
    await expect(page.getByRole("heading", { name: /Kein Treffer/ })).toBeVisible();
  });

  test("Filterzustand steht in der URL und überlebt das Neuladen", async ({ page, isMobile }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    await page.getByRole("navigation", { name: "Kategorien" }).getByRole("button", { name: "Wasser", exact: true }).click();
    if (isMobile) await page.getByRole("button", { name: /^Filter/ }).click();
    const scope = isMobile ? page.getByRole("dialog", { name: "Filter" }) : page.getByRole("complementary", { name: "Filter" });
    await scope.getByRole("button", { name: "Glas / PET" }).click();
    await scope.getByText("PET", { exact: true }).click();
    if (isMobile) await scope.getByRole("button", { name: /Artikel anzeigen/ }).click();
    await expect(page).toHaveURL(/kategorie=wasser/);
    await expect(page).toHaveURL(/material=pet/);
    const count = await page.getByRole("status").filter({ hasText: "Artikel" }).innerText();
    await page.reload();
    await expect(page.getByRole("status").filter({ hasText: "Artikel" })).toHaveText(count);
    await expect(page.getByRole("button", { name: /Filter entfernen: PET/ })).toBeVisible();
  });

  test("geteilter Link öffnet den gefilterten Zustand", async ({ page }) => {
    await page.goto("/sortiment/?kategorie=bier&sort=preis-auf&alkoholfrei=1");
    await expect(page.getByRole("navigation", { name: "Kategorien" }).getByRole("button", { name: "Bier", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /Filter entfernen: Ohne Alkohol/ })).toBeVisible();
  });

  test("mobiles Filter-Sheet: Fokus, Escape, Fokus-Rückgabe", async ({ page, isMobile }) => {
    test.skip(!isMobile, "nur mobil");
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: /^Filter/ });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Filter" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Filter schließen" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("Preisliste ist als PDF herunterladbar", async ({ page, request }) => {
    await page.goto("/sortiment/", { waitUntil: "networkidle" });
    const href = await page.getByRole("link", { name: /Preisliste \(PDF\)/ }).first().getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });
});

test.describe("Produktseite", () => {
  test("zeigt Preis, Pfand, Grundpreis, Artikelnummer, Warenkorb und Kontakt-CTAs", async ({ page }) => {
    await page.goto("/sortiment/adelholzener-sanft-12x0-75l/");
    const main = page.locator("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText("Adelholzener Sanft");
    await expect(main).toContainText("13,00 €");
    await expect(main).toContainText("zzgl. 3,30 € Pfand");
    await expect(main).toContainText("1,44 € / L");
    await expect(main).toContainText("1014");
    await expect(main.getByRole("link", { name: "Telefonisch bestellen" })).toHaveAttribute("href", "tel:+4992180025432");
    const mail = await main.getByRole("link", { name: "Per E-Mail anfragen" }).first().getAttribute("href");
    expect(mail).toMatch(/^mailto:info@schakesbier\.de\?subject=/);
    expect(decodeURIComponent(mail!)).toContain("Art.-Nr. 1014");
    await expect(main.getByRole("button", { name: "In den Warenkorb" })).toBeVisible();
  });
  test("Wein ohne ausgewiesenes Pfand zeigt kein 0-€-Pfand", async ({ page }) => {
    await page.goto("/sortiment/?kategorie=wein-spirituosen");
    await expect(page.getByRole("status").filter({ hasText: "Artikel" })).toContainText("26 Artikel in Wein & Spirituosen");
    await page.locator("main article a").first().click();
    await expect(page.locator("main")).toContainText("kein Pfand ausgewiesen");
    await expect(page.locator("main")).toContainText("Kein Verkauf alkoholischer Getränke an Minderjährige");
    await expect(page.locator("main")).not.toContainText("0,00 €");
  });
  test("Gebinde-Varianten sind verlinkt", async ({ page }) => {
    await page.goto("/sortiment/bayreuther-hell-20x0-5l/");
    await page.getByRole("link", { name: /20 × 0,33 L/ }).click();
    await expect(page).toHaveURL(/bayreuther-hell-20x0-33l/);
  });
});

test.describe("Getränke-Karussell", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.locator('section[aria-roledescription="Karussell"]').scrollIntoViewIfNeeded();
  });
  const title = (page: import("@playwright/test").Page) => page.locator('section[aria-roledescription="Karussell"] h3');

  test("Buttons, Pfeiltasten, direkte Auswahl und Umlauf", async ({ page }) => {
    await expect(title(page)).toHaveText("Bayreuther Hell");
    await page.getByRole("button", { name: "Nächstes Getränk" }).click();
    await expect(title(page)).toHaveText("Adelholzener Classic");
    await expect(page.getByRole("tab", { selected: true })).toContainText("Adelholzener Classic");
    await page.getByRole("tab", { selected: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(title(page)).toHaveText("Maisel's Weisse Original");
    await expect(page.getByRole("tab", { selected: true })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(title(page)).toHaveText("Adelholzener Classic");
    await page.keyboard.press("End");
    await expect(title(page)).toHaveText("Fritz-Kola");
    await page.getByRole("button", { name: "Nächstes Getränk" }).click();
    await expect(title(page)).toHaveText("Bayreuther Hell");
    await page.getByRole("button", { name: "Vorheriges Getränk" }).click();
    await expect(title(page)).toHaveText("Fritz-Kola");
  });

  test("Ziehen wechselt das Getränk, ohne die Seite zu verschieben", async ({ page }) => {
    const stage = page.locator('section[aria-roledescription="Karussell"] .cursor-grab');
    // Erst ziehen, wenn die Seite hydriert ist und die Einblend-Animation steht (sonst greift die Geste ins Leere)
    await page.waitForLoadState("networkidle");
    let box = (await stage.boundingBox())!;
    await expect.poll(async () => { const b = (await stage.boundingBox())!; const same = Math.abs(b.y - box.y) < 0.5 && Math.abs(b.x - box.x) < 0.5; box = b; return same; }, { intervals: [150] }).toBe(true);
    const y0 = await page.evaluate(() => window.scrollY);
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.25, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(title(page)).toHaveText("Adelholzener Classic");
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y0)).toBeLessThan(4);
    expect(await stage.evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");
  });

  test("schnelle, sich überholende Eingaben enden im richtigen Zustand", async ({ page }) => {
    const next = page.getByRole("button", { name: "Nächstes Getränk" });
    await next.click(); await next.click(); await next.click();
    await page.getByRole("button", { name: "Vorheriges Getränk" }).click();
    await expect(title(page)).toHaveText("Maisel's Weisse Original");
    await expect(page.getByRole("tab", { selected: true })).toContainText("Maisel's Weisse Original");
    // Nach Abschluss der Übergänge steht genau eine Flasche auf der Bühne
    await page.waitForTimeout(1400);
    await expect(page.locator('section[aria-roledescription="Karussell"] .cursor-grab img')).toHaveCount(1);
  });

  test("überwiegend vertikale Geste wechselt das Getränk nicht", async ({ page }) => {
    const stage = page.locator('section[aria-roledescription="Karussell"] .cursor-grab');
    // Erst ziehen, wenn die Seite hydriert ist und die Einblend-Animation steht (sonst greift die Geste ins Leere)
    await page.waitForLoadState("networkidle");
    let box = (await stage.boundingBox())!;
    await expect.poll(async () => { const b = (await stage.boundingBox())!; const same = Math.abs(b.y - box.y) < 0.5 && Math.abs(b.x - box.x) < 0.5; box = b; return same; }, { intervals: [150] }).toBe(true);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 70, box.y + box.height * 0.3 + 160, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(600);
    await expect(title(page)).toHaveText("Bayreuther Hell");
  });

  test("läuft nicht von allein (kein Autoplay)", async ({ page }) => {
    await page.waitForTimeout(6000);
    await expect(title(page)).toHaveText("Bayreuther Hell");
  });

  test("„Produkt ansehen“ führt zur Produktseite", async ({ page }) => {
    await page.locator('section[aria-roledescription="Karussell"]').getByRole("link", { name: "Produkt ansehen" }).click();
    await expect(page).toHaveURL(/\/sortiment\/bayreuther-hell-20x0-5l\/$/);
  });
});

test("Karussell bei reduzierter Bewegung: bedienbar, ohne Ziehen", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  const section = page.locator('section[aria-roledescription="Karussell"]');
  await section.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Nächstes Getränk" }).click();
  await expect(section.locator("h3")).toHaveText("Adelholzener Classic");
  await ctx.close();
});

test.describe("Liefergebiet", () => {
  for (const [plz, text] of [["95444", "Bayreuth: Liefergebühr 2,50 €, ab 3 Kästen."], ["95463", "Bindlach liegt im Umkreis bis 10 km"], ["95473", "Das prüfen wir für Sie"], ["80331", "Diese Postleitzahl prüfen wir gern für Sie"], ["12", "fünfstellige Postleitzahl"]]) {
    test(`PLZ ${plz} → „${text}“`, async ({ page }) => {
      await page.goto("/liefergebiet/");
      await page.getByLabel("Postleitzahl prüfen").fill(plz);
      await page.getByRole("button", { name: "Prüfen" }).click();
      await expect(page.locator("main")).toContainText(text);
      await expect(page.locator("main")).toContainText("Unverbindliche Orientierung");
    });
  }
  test("Karte hat eine Textalternative und hebt den Ort hervor", async ({ page }) => {
    await page.goto("/liefergebiet/");
    await expect(page.getByRole("img", { name: /Karte des Liefergebiets/ })).toBeVisible();
    await page.getByRole("button", { name: /Bindlach/ }).click();
    await expect(page.getByRole("button", { name: /Bindlach/ })).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("Suche im Kopfbereich", () => {
  test("öffnet, findet Artikel, schließt mit Escape und gibt den Fokus zurück", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Sortiment durchsuchen" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Sortiment durchsuchen" });
    await expect(dialog.getByRole("searchbox")).toBeFocused();
    await dialog.getByRole("searchbox").fill("spezi");
    await expect(dialog.getByRole("link", { name: /Spezi Original/ }).first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("Kontakt", () => {
  test("E-Mail-Assistent erzeugt einen mailto-Entwurf und behauptet keinen Versand", async ({ page }) => {
    await page.goto("/kontakt/");
    await page.getByLabel("Name").fill("Erika Muster");
    await page.getByLabel("Ihre Nachricht").fill("2 Kästen Bayreuther Hell");
    await expect(page.locator("main")).toContainText("Über diese Website wird nichts gesendet");
    const requests: string[] = [];
    page.on("request", (r) => { if (r.method() !== "GET") requests.push(r.url()); });
    await page.evaluate(() => { document.querySelector("main form:not([role=search])")!.addEventListener("submit", () => ((window as unknown as { submitted: boolean }).submitted = true)); });
    await page.getByRole("button", { name: "E-Mail-Entwurf öffnen" }).click();
    await page.waitForTimeout(400);
    expect(requests).toEqual([]);
    const text = (await page.locator("main").innerText()).toLowerCase();
    for (const word of ["gesendet!", "vielen dank", "erfolgreich"]) expect(text).not.toContain(word);
  });
  test("Kontaktdaten entsprechen den bestätigten Angaben, alte Daten sind entfernt", async ({ page }) => {
    await page.goto("/kontakt/");
    const main = page.locator("main");
    await expect(main.locator('a[href="tel:+4992180025432"]').first()).toBeVisible();
    await expect(main).toContainText("info@schakesbier.de");
    await expect(main).toContainText("Esbachgraben 3");
    await expect(main).toContainText("Mo–Do 8:00–16:00 · Fr 8:00–14:00 Uhr");
    const text = await page.locator("body").innerText();
    expect(text).not.toContain("info@getraenkeservice-bayreuth.de");
    for (const old of ["Teichweg", "08:00–18:00", "Instagram", "7:30"]) expect(text).not.toContain(old);
  });
  test("Wunschgetränk: Entwurf ohne Versand, keine Vorrats-Zusage", async ({ page }) => {
    await page.goto("/kontakt/#wunschgetraenk");
    const box = page.locator("#wunschgetraenk");
    await expect(box).toContainText("Bis dahin ist nichts reserviert oder bestellt");
    await expect(box).toContainText("Wir prüfen gerne, ob Ihr Wunschgetränk verfügbar ist");
    await box.getByLabel(/Getränk oder Marke/).fill("Schlenkerla Rauchbier");
    await expect(box.getByRole("button", { name: /Anfrage per E-Mail vorbereiten/ })).toBeEnabled();
  });
});

test("Tastatur: Sprunglink führt zum Inhalt", async ({ page, isMobile }) => {
  test.skip(isMobile, "Tastaturtest am Desktop");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Zum Inhalt springen" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
});

test.describe("Beschaffung und Impressum (Kundenkorrektur 2026-12-16)", () => {
  // Der Betrieb kann nicht jedes Getränk beziehen: keine pauschalen Beschaffungs- oder Verfügbarkeitszusagen
  const forbidden = [/jedes (in Deutschland erhältliche )?Getränk (besorgen|beschaffen)/i, /wir besorgen/i, /besorgen wir/i, /in Deutschland (erhältlich|im Handel|zu kaufen)/i, /fast alles/i, /internationale (Spezialitäten|Getränke|Produkte) auf Anfrage/i];
  for (const route of ["/", "/sortiment/", "/sortiment/?q=xyzunbekannt", "/kontakt/", "/ueber-uns/", "/veranstaltungen/", "/privatkunden/", "/firmen-gastronomie/"]) {
    test(`keine Beschaffungsgarantie auf ${route}`, async ({ page }) => {
      await page.goto(route);
      const text = (await page.locator("body").innerText()) + (await page.locator("head").innerHTML());
      for (const re of forbidden) expect(text, String(re)).not.toMatch(re);
    });
  }
  test("Impressum: ohne zugeteilte USt-IdNr. keine USt-IdNr.-Angabe, keine Steuernummer", async ({ page }) => {
    await page.goto("/impressum/");
    const main = page.locator("main");
    await expect(main).toContainText("HRB 8755");
    await expect(main.getByRole("heading", { name: /Umsatzsteuer-Identifikationsnummer/ })).toHaveCount(0);
    await expect(main).not.toContainText(/Steuernummer/);
  });
});

test.describe("Logo", () => {
  test("offizielles Logo: ein Sprite, kein Hintergrund, zugänglicher Name, Datei erreichbar", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator("#sv-p-word")).toHaveCount(1);
    const home = page.getByRole("link", { name: /Schake & Volz Getränkeservice – zur Startseite/ }).first();
    await expect(home).toBeVisible();
    const box = await home.locator("svg:visible").first().boundingBox();
    expect(box!.width).toBeGreaterThan(140);
    // currentColor statt eingebrannter Farbe oder Hintergrundfläche
    expect(await home.locator("svg:visible").first().getAttribute("fill")).toBe("currentColor");
    expect((await request.get("/brand/schake-volz-logo.png")).status()).toBe(200);
    expect((await request.get("/brand/schake-volz-logo.svg")).status()).toBe(200);
  });
});

test.describe("Finale Bildfreigaben und fritz-Anfragesorten (2026-12-30)", () => {
  test("Limonaden & Cola: drei fritz-Sorten nur auf Anfrage – ohne Preis, nicht in den Warenkorb", async ({ page }) => {
    await page.goto("/sortiment/limonaden-cola/");
    const box = page.getByTestId("request-items");
    await expect(box.getByRole("heading", { name: "Weitere Sorten von fritz-kola" })).toBeVisible();
    await expect(box.locator("li")).toHaveCount(3);
    for (const name of ["mischmasch kola + orange", "fritz-limo honigmelone", "fritz-limo apfel-kirsch-holunder"]) await expect(box).toContainText(name);
    await expect(box).not.toContainText("€");
    await expect(box.getByText("Preis auf Anfrage")).toHaveCount(3);
    await expect(box.getByRole("button")).toHaveCount(0);
    await expect(box.locator('a[href^="mailto:"]')).toHaveCount(3);
    for (const img of await box.locator("img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    }
    // nicht in der Artikelsuche
    const index = await (await page.request.get("/search-index.json")).text();
    expect(index).not.toMatch(/honigmelone|mischmasch|apfel-kirsch-holunder/i);
  });

  test("fritz-kola Classic Light (3428): neues Foto, Preis unverändert, Anfrage-Sorten sichtbar", async ({ page }) => {
    await page.goto("/sortiment/fritz-kola-ohne-zucker-24x0-33l/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fritz-Kola Classic Light");
    await expect(page.getByText("31,00 €").first()).toBeVisible();
    await expect(page.getByText("Bezeichnung dort: „Fritz-Kola Ohne Zucker 24x0,33“")).toBeVisible();
    await expect(page.getByTestId("request-items").locator("li")).toHaveCount(3);
  });

  test("Frankenbrunnen Gold (3904): PET Mehrweg, Preis und Pfand laut Preisliste", async ({ page }) => {
    await page.goto("/sortiment/frankenbrunnen-gold-20x0-5l/");
    await expect(page.getByText("20 × 0,5 L · PET Mehrweg")).toBeVisible();
    await expect(page.getByText("16,00 €").first()).toBeVisible();
    await expect(page.getByText("zzgl. 3,10 € Pfand")).toBeVisible();
    await expect(page.getByText(/Material und Verpackung gegenüber der Preisliste korrigiert/)).toBeVisible();
    await expect(page.getByTestId("request-items")).toHaveCount(0);
  });

  test("Bildhinweise: Gruppenmotiv 2046; Harfensekt 101 ohne Abweichungshinweis (bestätigt)", async ({ page }) => {
    await page.goto("/sortiment/bad-brambacher-plus-lemon-12x0-7l/");
    await expect(page.getByText(/Dieser Artikel ist die rechte 0,7-l-Glasflasche/)).toBeVisible();
    await page.goto("/sortiment/schmitt-harfensekt-0-75l/");
    await expect(page.getByText(/Blauer Silvaner Sekt extra brut/)).toHaveCount(0);
    await page.goto("/sortiment/schmitt-scheurebe-kabinett-halbtrocken-0-75l/");
    await expect(page.getByText(/Flaschenform laut Preisliste \(„Bocksbeutel“\) wird noch geprüft/)).toBeVisible();
  });
});
