import type { NextConfig } from "next";
import imageMap from "./data/catalogue/image-map.json";
import variants from "./data/catalogue/variants.json";

/**
 * Standard-Build: Cloudflare Workers via OpenNext (`npm run cf:build`).
 * Optional: `npm run build:static` erzeugt einen statischen Export in /out
 * (dort greifen redirects()/headers() nicht – siehe public/_headers und docs/ARCHITECTURE.md).
 */
const staticExport = process.env.NEXT_STATIC_EXPORT === "1";
const dev = process.env.NODE_ENV === "development";

/**
 * Content-Security-Policy.
 * 'unsafe-inline' bei script-src ist ein dokumentiertes Restrisiko: Next.js bettet auf
 * vorgerenderten Seiten Inline-Skripte ein, Nonces würden dynamisches Rendern jeder Seite erzwingen.
 * Es gibt keine Drittanbieter-Quellen, keine Formularziele und kein Framing. Siehe docs/SECURITY-AUDIT.md.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  // Stylesheets nur von der eigenen Domain; Inline-<style>-Elemente sind verboten. Erlaubt bleiben style-Attribute,
  // die die Animationsbibliothek setzt (kein Skript-Risiko, nur Darstellung).
  `style-src 'self'${dev ? " 'unsafe-inline'" : ""}`,
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Bewusst ohne includeSubDomains/preload: Subdomains und E-Mail-Dienste der Domain sind nicht geprüft.
  { key: "Strict-Transport-Security", value: "max-age=15552000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

/** Frühere Prototyp-Adressen (/sortiment/<bildname>) → aktuelle Artikelseite */
const prototypeSlugs = Object.entries(imageMap as Record<string, string>).filter(([k]) => !k.startsWith("_")).flatMap(([article, asset]) => {
  const v = (variants as Array<{ articleNumber: string; slug: string }>).find((x) => x.articleNumber === article);
  return v && v.slug !== asset ? [{ source: `/sortiment/${asset}`, destination: `/sortiment/${v.slug}/`, permanent: true }] : [];
}).filter((r, i, a) => a.findIndex((x) => x.source === r.source) === i);

const priceList = "/downloads/schakes-bier-preisliste-2026-03.pdf";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const } : {}),
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  ...(staticExport
    ? {}
    : {
        async headers() {
          const noindex = process.env.NEXT_PUBLIC_SITE_ENV === "production" ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
          return [
            { source: "/:path*", headers: [...securityHeaders, ...noindex] },
            { source: "/downloads/:file*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
          ];
        },
        async redirects() {
          return [
            // Phase 1 hat keine Bestellstrecke: frühere Prototyp-Routen dürfen nichts mehr ausliefern
            { source: "/warenkorb/:path*", destination: "/sortiment/", permanent: true },
            { source: "/bestellen/:path*", destination: "/kontakt/", permanent: true },
            { source: "/konto/:path*", destination: "/", permanent: true },
            // Adressen der bisherigen Website schakesbier.de (Jimdo)
            { source: "/unser-service", destination: "/privatkunden/", permanent: true },
            { source: "/kontakt-impressum", destination: "/kontakt/", permanent: true },
            { source: "/kontakt-impressum/impressum-datenschutzhinweis", destination: "/datenschutz/", permanent: true },
            { source: "/kontakt-impressum/impressum-datenschutzhinweis/impressum", destination: "/impressum/", permanent: true },
            { source: "/kontakt-impressum/links", destination: "/", permanent: true },
            { source: "/kontakt-impressum/:rest*", destination: "/kontakt/", permanent: true },
            { source: "/sitemap", destination: "/sortiment/", permanent: true },
            { source: "/app/download/:id/:file*", destination: priceList, permanent: false },
            ...prototypeSlugs,
          ];
        },
      }),
};

export default nextConfig;
