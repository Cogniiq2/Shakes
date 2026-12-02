/**
 * Umgebungs- und Domain-Konfiguration – einzige Stelle, an der der öffentliche Ursprung (Origin) festgelegt wird.
 *
 * NEXT_PUBLIC_SITE_ENV   "production" nur auf dem freigegebenen Livesystem. Alles andere gilt als Vorschau (noindex).
 * NEXT_PUBLIC_SITE_URL   Bestätigte Produktionsadresse, z. B. "https://www.example.de". Pflicht für Produktion.
 *
 * Der Origin wird nie aus dem HTTP-Host-Header abgeleitet. Eine geratene Domain kann so nicht in Canonicals,
 * Sitemap oder strukturierte Daten gelangen: Ohne gültige Angabe bricht der Produktions-Build ab.
 * Umlaut-Domains (IDN) dürfen in Unicode angegeben werden; technisch wird die Punycode-Form verwendet.
 */
export class SiteConfigError extends Error {}

export function parseSiteOrigin(raw: string | undefined, production: boolean): string {
  const value = (raw ?? "").trim();
  if (!value) {
    if (production) throw new SiteConfigError("NEXT_PUBLIC_SITE_URL fehlt: Für einen Produktions-Build muss die bestätigte Domain gesetzt sein.");
    return "http://localhost:3000";
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new SiteConfigError(`NEXT_PUBLIC_SITE_URL ist keine gültige URL: "${value}"`);
  }
  if (url.username || url.password) throw new SiteConfigError("NEXT_PUBLIC_SITE_URL darf keine Zugangsdaten enthalten.");
  if (url.pathname !== "/" || url.search || url.hash) throw new SiteConfigError("NEXT_PUBLIC_SITE_URL muss ein reiner Origin sein (ohne Pfad, Query oder Fragment).");
  if (url.protocol !== "https:" && !(url.protocol === "http:" && !production && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new SiteConfigError("NEXT_PUBLIC_SITE_URL muss https verwenden.");
  }
  if (production && (!url.hostname.includes(".") || /\.(invalid|test|example|localhost|local)$/.test(url.hostname) || /workers\.dev$|pages\.dev$/.test(url.hostname))) {
    throw new SiteConfigError(`NEXT_PUBLIC_SITE_URL "${url.hostname}" ist keine zulässige Produktionsdomain.`);
  }
  if (url.port && production) throw new SiteConfigError("NEXT_PUBLIC_SITE_URL darf in Produktion keinen Port enthalten.");
  return url.origin; // URL normalisiert Großschreibung und wandelt IDN in Punycode
}

export const isProduction = process.env.NEXT_PUBLIC_SITE_ENV === "production";

/** Normalisierter Origin ohne abschließenden Schrägstrich, z. B. "https://www.example.de" */
export const siteOrigin = parseSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL, isProduction);

/** Absolute URL für einen internen Pfad (Canonical, Sitemap, strukturierte Daten). */
export function absoluteUrl(path = "/"): string {
  if (!path.startsWith("/") || path.startsWith("//")) throw new SiteConfigError(`absoluteUrl erwartet einen internen Pfad, erhalten: "${path}"`);
  return `${siteOrigin}${path}`;
}
