import type { MetadataRoute } from "next";
import { catalogue } from "@/lib/catalogue";
import { site } from "@/lib/site";

export const dynamic = "force-static";

/** Kanonische URLs mit abschließendem Schrägstrich (trailingSlash: true). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/sortiment/", "/privatkunden/", "/firmen-gastronomie/", "/liefergebiet/", "/ueber-uns/", "/kontakt/", "/impressum/", "/datenschutz/"];
  const lastModified = new Date(`${catalogue.meta().validFrom}T00:00:00Z`);
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly" as const, priority: p === "/" ? 1 : p === "/sortiment/" ? 0.9 : 0.6 })),
    ...catalogue.all().map((v) => ({ url: `${site.url}/sortiment/${v.slug}/`, lastModified, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
