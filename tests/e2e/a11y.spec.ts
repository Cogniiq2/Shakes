import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ROUTES, scrollThrough } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const route of [...ROUTES, "/sortiment/?kategorie=wein-spirituosen"]) {
  test(`axe (WCAG 2.2 AA): ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: "networkidle" });
    await scrollThrough(page);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}× ${v.nodes[0].target.join(" ")} — ${v.nodes[0].failureSummary?.split("\n")[1] ?? ""}`)).toEqual([]);
  });
}

test("axe: Karussell in allen fünf Farbwelten", async ({ page }) => {
  await page.goto("/");
  const section = page.locator('section[aria-roledescription="Karussell"]');
  await section.scrollIntoViewIfNeeded();
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(1100);
    const results = await new AxeBuilder({ page }).include('section[aria-roledescription="Karussell"]').withTags(TAGS).analyze();
    expect(results.violations.map((v) => `Slide ${i + 1} ${v.id}: ${v.nodes[0].target.join(" ")} — ${v.nodes[0].failureSummary?.split("\n")[1] ?? ""}`)).toEqual([]);
    await page.getByRole("button", { name: "Nächstes Getränk" }).click();
  }
});

test("axe: geöffnete Suche und mobiles Menü", async ({ page, isMobile }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sortiment durchsuchen" }).click();
  await page.getByRole("dialog").getByRole("searchbox").fill("hell");
  await page.waitForTimeout(700);
  let results = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`)).toEqual([]);
  await page.keyboard.press("Escape");
  if (!isMobile) return;
  await page.getByRole("button", { name: /Menü/ }).click();
  await page.waitForTimeout(700);
  results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`)).toEqual([]);
});

test("Tap-Ziele im Kopfbereich sind mindestens 44 px groß", async ({ page, isMobile }) => {
  test.skip(!isMobile, "nur mobil");
  await page.goto("/");
  for (const box of await page.locator("header button, header a").evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, label: e.getAttribute("aria-label") ?? e.textContent }; }))) {
    expect(Math.min(box.w, box.h), String(box.label)).toBeGreaterThanOrEqual(44);
  }
});

for (const width of [320, 360, 390, 412, 430, 480]) {
  test(`Kopfzeile bei ${width} px: alle Bedienelemente liegen im sichtbaren Bereich`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const boxes = await page.locator("header a, header button").evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, label: e.getAttribute("aria-label") ?? e.textContent }; }));
    for (const b of boxes) { expect(b.l, String(b.label)).toBeGreaterThanOrEqual(0); expect(b.r, String(b.label)).toBeLessThanOrEqual(width); }
    await ctx.close();
  });
}
