/**
 * Sicherheits-Header – eine Quelle für next.config.ts (alle Seiten) und den eigenen Worker-Einstieg
 * (worker/index.ts: Bestell-API und 404 ohne Next-Server). Rein, ohne Abhängigkeiten.
 */
const dev = process.env.NODE_ENV === "development";

/**
 * Content-Security-Policy.
 * 'unsafe-inline' bei script-src ist ein dokumentiertes Restrisiko: Next.js bettet auf
 * vorgerenderten Seiten Inline-Skripte ein, Nonces würden dynamisches Rendern jeder Seite erzwingen.
 * Es gibt keine Drittanbieter-Quellen, keine Formularziele und kein Framing. Siehe docs/SECURITY-AUDIT.md.
 */
export const csp = [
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
