import type { Page } from "@playwright/test";

export const ROUTES = ["/", "/sortiment/", "/sortiment/bayreuther-hell-20x0-5l/", "/privatkunden/", "/firmen-gastronomie/", "/liefergebiet/", "/ueber-uns/", "/kontakt/", "/impressum/", "/datenschutz/"];

/** Sammelt Konsolenfehler und fehlgeschlagene Anfragen einer Seite */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

/** Scrollt die Seite einmal durch, damit Scroll-Einblendungen ausgelöst sind */
export async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(60); }
  await page.waitForTimeout(900);
}
