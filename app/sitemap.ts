import type { MetadataRoute } from "next";
import { catalogue } from "@/lib/catalogue";
import { categories } from "@/data/categories";
import { collections } from "@/data/collections";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Nur kanonische, indexierbare Seiten. Bewusst nicht enthalten: /merkliste/ (noindex), Filter- und Such-URLs,
 * Weiterleitungen, deaktivierte Funktionen. `priority` und `changefreq` fehlen absichtlich – Google ignoriert sie.
 * `lastModified` wird nur gesetzt, wo ein belegbares Datum existiert: beim Katalog das Gültigkeitsdatum der Preisliste.
 */
export const SITEMAP_PAGES = ["/", "/sortiment/", "/auswahl/", "/privatkunden/", "/firmen-gastronomie/", "/veranstaltungen/", "/liefergebiet/", "/ueber-uns/", "/kontakt/", "/impressum/", "/datenschutz/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const priceList = new Date(`${catalogue.meta().validFrom}T00:00:00Z`);
  return [
    ...SITEMAP_PAGES.map((p) => ({ url: absoluteUrl(p), ...(p === "/sortiment/" ? { lastModified: priceList } : {}) })),
    ...categories.map((c) => ({ url: absoluteUrl(`/sortiment/${c.slug}/`), lastModified: priceList })),
    ...collections.map((c) => ({ url: absoluteUrl(`/auswahl/${c.slug}/`) })),
    ...catalogue.all().map((v) => ({ url: absoluteUrl(`/sortiment/${v.slug}/`), lastModified: priceList })),
  ];
}
