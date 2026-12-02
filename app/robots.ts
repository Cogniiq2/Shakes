import type { MetadataRoute } from "next";
import { isProduction, site } from "@/lib/site";

export const dynamic = "force-static";

/** Nur das freigegebene Produktivsystem (NEXT_PUBLIC_SITE_ENV=production) ist für Suchmaschinen offen. */
export default function robots(): MetadataRoute.Robots {
  if (!isProduction) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${site.url}/sitemap.xml`, host: site.url };
}
