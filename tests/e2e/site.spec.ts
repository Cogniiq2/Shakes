import { expect, test } from "@playwright/test";
import { ROUTES, scrollThrough, watchErrors } from "./helpers";

for (const route of ROUTES) {
  test(`${route} lädt fehlerfrei, hat genau eine H1 und kein horizontales Scrollen`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(route, { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.title()).toMatch(/Schake & Volz/);
    await scrollThrough(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    // Nichts darf nach dem Durchscrollen unsichtbar bleiben
    const hidden = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).opacity === "0" && e.textContent!.trim() && e.getBoundingClientRect().height > 0 && !e.closest("[aria-hidden]")).length);
    expect(hidden).toBe(0);
    expect(errors).toEqual([]);
  });
}

test.describe("Alte Pfade: Merkliste → Warenkorb, keine Kasse, kein Kundenkonto", () => {
  for (const [from, to] of [["/merkliste/", "/warenkorb/"], ["/bestellen/", "/bestellung/"], ["/konto/", "/"], ["/merkliste", "/warenkorb/"], ["/bestellen/danke", "/bestellung/"]]) {
    test(`${from} leitet nach ${to} weiter`, async ({ page }) => {
      await page.goto(from);
      expect(new URL(page.url()).pathname).toBe(to);
    });
  }
  for (const route of ROUTES) {
    // Seit 31.12.2026 heißt die Auswahl „Warenkorb“. Abgeschickt wird weiter eine unverbindliche Bestellanfrage:
    // keine Kasse, kein Konto, kein „zahlungspflichtig bestellen“ / „jetzt kaufen“ (§ 312j BGB greift nicht).
    test(`${route} enthält keine Checkout- oder Konto-Elemente`, async ({ page }) => {
      await page.goto(route);
      const text = (await page.locator("body").innerText()).toLowerCase();
      for (const word of ["zur kasse", "checkout", "kundenkonto anlegen", "anmelden", "jetzt kaufen", "zahlungspflichtig", "bestellung abgeschickt", "nachricht gesendet"]) expect(text, word).not.toContain(word);
      await expect(page.locator('a[href*="/bestellen"], a[href*="/konto"], a[href*="/kasse"], a[href*="checkout"]')).toHaveCount(0);
    });
  }
});

test.describe("Weiterleitungen der bisherigen Website", () => {
  for (const [from, to] of [["/unser-service/", "/privatkunden/"], ["/kontakt-impressum/", "/kontakt/"], ["/kontakt-impressum/öffnungszeiten/", "/kontakt/"], ["/kontakt-impressum/links/", "/"], ["/kontakt-impressum/impressum-datenschutzhinweis/", "/datenschutz/"], ["/kontakt-impressum/impressum-datenschutzhinweis/impressum/", "/impressum/"], ["/sitemap/", "/sortiment/"], ["/sortiment/bayreuther-hell/", "/sortiment/bayreuther-hell-20x0-5l/"]]) {
    test(`${from} → ${to}`, async ({ request }) => {
      const res = await request.get(encodeURI(from), { maxRedirects: 0 });
      expect(res.status()).toBe(308);
      const res2 = await request.get(encodeURI(from));
      expect(res2.status()).toBe(200);
      expect(new URL(res2.url()).pathname).toBe(to);
    });
  }
  test("alter Preislisten-Download führt zur aktuellen PDF", async ({ request }) => {
    const res = await request.get("/app/download/12755728/Preisliste+0326.pdf");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });
});

test.describe("Sicherheit und Indexierung", () => {
  test("HTML-Antworten tragen die Sicherheits-Header", async ({ request }) => {
    const h = (await request.get("/")).headers();
    expect(h["content-security-policy"]).toContain("default-src 'self'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["content-security-policy"]).toContain("object-src 'none'");
    expect(h["content-security-policy"]).toMatch(/style-src 'self';/);
    expect(h["strict-transport-security"]).toBe("max-age=15552000");
    expect(h["strict-transport-security"]).not.toMatch(/preload|includeSubDomains/i);
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toContain("geolocation=()");
    expect(h["x-powered-by"]).toBeUndefined();
  });
  test("es werden keine Drittanbieter-Ressourcen geladen und keine Cookies gesetzt", async ({ page, context, baseURL }) => {
    const foreign: string[] = [];
    page.on("request", (r) => { if (!r.url().startsWith(baseURL!) && !r.url().startsWith("data:")) foreign.push(r.url()); });
    for (const route of ["/", "/sortiment/", "/kontakt/"]) { await page.goto(route, { waitUntil: "networkidle" }); await scrollThrough(page); }
    expect(foreign).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  });
  test("Vorschau-Build ist nicht indexierbar (robots, Meta, Header)", async ({ page, request }) => {
    test.skip(process.env.NEXT_PUBLIC_SITE_ENV === "production", "gilt nur für Vorschau/Staging");
    expect(await (await request.get("/robots.txt")).text()).toMatch(/Disallow: \/\s*$/m);
    expect((await request.get("/")).headers()["x-robots-tag"]).toContain("noindex");
    await page.goto("/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
  test("Sitemap listet nur kanonische Seiten: 276 Artikel, 7 Kategorien, 6 Zusammenstellungen", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.filter((l) => /\/sortiment\/[^/]+\/$/.test(l))).toHaveLength(276 + 7);
    expect(locs.filter((l) => /\/auswahl\/[^/]+\/$/.test(l))).toHaveLength(6);
    expect(locs.some((l) => /merkliste|warenkorb|bestellung|getraenkeplaner|\?/.test(l))).toBe(false);
    const origin = new URL(locs[0]).origin;
    expect(locs.every((l) => l.startsWith(`${origin}/`) && l.endsWith("/"))).toBe(true);
    expect(new Set(locs).size).toBe(locs.length);
  });
  test("strukturierte Daten enthalten keine Bewertungen", async ({ page }) => {
    for (const route of ["/", "/sortiment/bayreuther-hell-20x0-5l/"]) {
      await page.goto(route);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length).toBeGreaterThan(0);
      for (const b of blocks) { JSON.parse(b); expect(b).not.toMatch(/aggregateRating|ratingValue|"review"/); }
    }
  });
});

test("404-Seite antwortet mit Status 404 und führt zurück", async ({ page }) => {
  const res = await page.goto("/gibt-es-nicht/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("leider leer");
  await expect(page.getByRole("link", { name: "Sortiment entdecken" }).first()).toBeVisible();
  expect((await page.goto("/sortiment/unbekannter-artikel/"))?.status()).toBe(404);
});

test("alle internen Links der Hauptseiten sind erreichbar", async ({ page, request }) => {
  test.setTimeout(120_000);
  const seen = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    for (const href of await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!))) {
      if (href.startsWith("/") && !href.startsWith("//")) seen.add(href.split("#")[0]);
    }
  }
  expect(seen.size).toBeGreaterThan(30);
  const broken: string[] = [];
  for (const href of seen) { const r = await request.get(href); if (r.status() !== 200) broken.push(`${r.status()} ${href}`); }
  expect(broken).toEqual([]);
});

test("URL-Parameter werden nicht als HTML ausgeführt", async ({ page }) => {
  let dialog = false;
  page.on("dialog", (d) => { dialog = true; void d.dismiss(); });
  const payload = `"><img src=x onerror=alert(1)><script>alert(2)</script>`;
  await page.goto(`/sortiment/?q=${encodeURIComponent(payload)}&kategorie=${encodeURIComponent(payload)}&marke=${encodeURIComponent(payload)}&sort=${encodeURIComponent(payload)}`, { waitUntil: "networkidle" });
  await expect(page.getByRole("searchbox")).toHaveValue(payload.slice(0, 80));
  await expect(page.locator("main img[src='x']")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Kein Treffer/ })).toBeVisible();
  expect(dialog).toBe(false);
});

test.describe("SEO-Architektur", () => {
  test("jede Sitemap-URL antwortet mit 200, ist selbst-kanonisch und hat einen eindeutigen Titel", async ({ request }) => {
    test.setTimeout(240_000);
    const xml = await (await request.get("/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    const titles = new Map<string, string>();
    const problems: string[] = [];
    for (const path of paths) {
      const res = await request.get(path, { maxRedirects: 0 });
      if (res.status() !== 200) { problems.push(`${res.status()} ${path}`); continue; }
      const html = await res.text();
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
      if (!canonical || new URL(canonical).pathname !== path) problems.push(`canonical ${path} → ${canonical}`);
      const title = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? "";
      if (!title) problems.push(`kein Titel ${path}`);
      if (titles.has(title)) problems.push(`Titel doppelt: ${path} und ${titles.get(title)}`);
      titles.set(title, path);
      if (!/<meta name="description" content="[^"]{50,}/.test(html)) problems.push(`Beschreibung fehlt/zu kurz ${path}`);
    }
    expect(problems).toEqual([]);
  });

  test("alle 276 Artikel sind ohne JavaScript über Kategorieseiten verlinkt", async ({ request }) => {
    const found = new Set<string>();
    for (const cat of ["wasser", "limonaden-cola", "saefte-schorlen", "bier", "alkoholfrei-malz", "wein-spirituosen", "gastro"]) {
      const html = await (await request.get(`/sortiment/${cat}/`)).text();
      for (const m of html.matchAll(/href="\/sortiment\/([a-z0-9-]+)\/?"/g)) found.add(m[1]);
    }
    const xml = await (await request.get("/sitemap.xml")).text();
    const products = [...xml.matchAll(/<loc>[^<]+\/sortiment\/([^/<]+)\/<\/loc>/g)].map((m) => m[1]).filter((s) => !["wasser", "limonaden-cola", "saefte-schorlen", "bier", "alkoholfrei-malz", "wein-spirituosen", "gastro"].includes(s));
    expect(products).toHaveLength(276);
    expect(products.filter((p) => !found.has(p))).toEqual([]);
  });

  test("Filter-URLs zeigen kanonisch auf /sortiment/, Warenkorb ist noindex, alter Planer-Pfad leitet um", async ({ page, request }) => {
    await page.goto("/sortiment/?kategorie=bier&marke=Jever");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/sortiment\/$/);
    await page.goto("/warenkorb/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const r = await request.get("/getraenkeplaner/", { maxRedirects: 0 });
    expect(r.status()).toBe(308);
    expect(r.headers()["location"]).toMatch(/\/veranstaltungen\/#planer$/);
  });

  test("Kategorieseite: H1, Einleitung, strukturierte Liste, Links zu Filter und Lieferung", async ({ page }) => {
    await page.goto("/sortiment/wasser/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mineralwasser liefern lassen in Bayreuth");
    await expect(page.locator("main")).toContainText("71 Artikel");
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.some((b) => JSON.parse(b)["@type"] === "ItemList" && JSON.parse(b).numberOfItems === 71)).toBe(true);
    await expect(page.getByRole("link", { name: "Suchen und filtern" })).toHaveAttribute("href", /kategorie=wasser/);
  });
});
