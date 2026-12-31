/**
 * Build-Wächter für Cloudflare Workers Builds (läuft vor jedem `next build`, auch innerhalb von
 * `opennextjs-cloudflare build`). Erzwingt die Trennung Staging/Produktion im Repository selbst –
 * unabhängig davon, welche Branches im Cloudflare-Dashboard für welchen Worker eingestellt sind:
 *
 *   Produktions-Build (NEXT_PUBLIC_SITE_ENV=production)  → nur aus Branch "release", nur für die echte Domain
 *   Jeder andere Build auf Branch "release"              → abgebrochen (Staging baut nie den Release-Stand)
 *
 * Außerhalb von Workers Builds (lokal, Tests) prüft er nur die Produktions-URL.
 * Cloudflare setzt WORKERS_CI=1 und WORKERS_CI_BRANCH automatisch:
 * https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
 */
import { writeFileSync } from "node:fs";

const PROD_BRANCH = "release";
const PROD_URL = "https://getraenkeservice-bayreuth.de";

const env = process.env;
const ci = env.WORKERS_CI === "1";
const branch = env.WORKERS_CI_BRANCH ?? "";
const production = env.NEXT_PUBLIC_SITE_ENV === "production";

function stop(msg) {
  console.error(`\n✖ Build abgebrochen (scripts/guard-build.mjs): ${msg}\n`);
  process.exit(1);
}

if (production && (env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "") !== PROD_URL) stop(`Produktions-Build braucht NEXT_PUBLIC_SITE_URL=${PROD_URL}.`);
if (ci) {
  if (!branch) stop("WORKERS_CI_BRANCH fehlt – Branch unbekannt, Build wird vorsichtshalber nicht ausgeführt.");
  if (production && branch !== PROD_BRANCH) stop(`Produktion („shakes“) baut nur aus „${PROD_BRANCH}“, nicht aus „${branch}“. Im Dashboard: Worker shakes → Settings → Build → Production branch = ${PROD_BRANCH}, Non-production branch builds aus.`);
  if (!production && branch === PROD_BRANCH) stop(`Branch „${PROD_BRANCH}“ ist nur für den Produktions-Worker (NEXT_PUBLIC_SITE_ENV=production).`);
}
// Für den eigenen Worker-Einstieg (worker/index.ts): NEXT_PUBLIC_* gibt es nur zur Build-Zeit
writeFileSync(new URL("../worker/build-env.generated.json", import.meta.url), JSON.stringify({ siteEnv: production ? "production" : "staging", siteUrl: env.NEXT_PUBLIC_SITE_URL ?? null, builtFrom: branch || null }, null, 2) + "\n");
console.log(`✓ Build-Wächter: ${production ? "Produktion" : "Staging/Entwicklung"}${ci ? ` aus Branch „${branch}“` : " (lokal)"}`);
