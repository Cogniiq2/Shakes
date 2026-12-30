import type { Page } from "@playwright/test";

export const ROUTES = ["/", "/sortiment/", "/sortiment/bier/", "/sortiment/wein-spirituosen/", "/sortiment/bayreuther-hell-20x0-5l/", "/auswahl/", "/auswahl/fraenkische-klassiker/", "/merkliste/", "/bestellung/", "/privatkunden/", "/firmen-gastronomie/", "/veranstaltungen/", "/liefergebiet/", "/ueber-uns/", "/kontakt/", "/impressum/", "/datenschutz/"];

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
  // Bis zum tatsächlichen Seitenende scrollen: Mit content-visibility wächst die Dokumenthöhe erst beim Scrollen
  for (let i = 0; i < 120; i++) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
    if (await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)) break;
  }
  await page.waitForTimeout(900);
}
