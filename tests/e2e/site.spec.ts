import { expect, test } from "@playwright/test";
import { ROUTES, scrollThrough, watchErrors } from "./helpers";

for (const route of ROUTES) {
  test(`${route} lädt fehlerfrei, hat genau eine H1 und kein horizontales Scrollen`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(route, { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.title()).toMatch(/Schake's Bier/);
    await scrollThrough(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    // Nichts darf nach dem Durchscrollen unsichtbar bleiben
    const hidden = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).opacity === "0" && e.textContent!.trim() && e.getBoundingClientRect().height > 0 && !e.closest("[aria-hidden]")).length);
    expect(hidden).toBe(0);
    expect(errors).toEqual([]);
  });
}

test.describe("Kein simulierter Handel in Phase 1", () => {
  for (const [from, to] of [["/warenkorb/", "/sortiment/"], ["/bestellen/", "/kontakt/"], ["/konto/", "/"], ["/warenkorb", "/sortiment/"], ["/bestellen/danke", "/kontakt/"]]) {
    test(`${from} leitet nach ${to} weiter`, async ({ page }) => {
      await page.goto(from);
      expect(new URL(page.url()).pathname).toBe(to);
    });
  }
  for (const route of ROUTES) {
    test(`${route} enthält keine Warenkorb-, Checkout- oder Konto-Elemente`, async ({ page }) => {
      await page.goto(route);
      const text = (await page.locator("body").innerText()).toLowerCase();
      for (const word of ["warenkorb", "zur kasse", "checkout", "kundenkonto anlegen", "anmelden", "in den warenkorb", "jetzt kaufen", "bestellung abgeschickt", "nachricht gesendet"]) expect(text, word).not.toContain(word);
      await expect(page.locator('a[href*="warenkorb"], a[href*="/bestellen"], a[href*="/konto"]')).toHaveCount(0);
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
  test("Sitemap listet Startseite und alle 274 Artikel mit kanonischen URLs", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.filter((l) => /\/sortiment\/[^/]+\/$/.test(l))).toHaveLength(274);
    expect(locs.every((l) => l.startsWith("https://www.schakesbier.de/") && l.endsWith("/"))).toBe(true);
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
