// Erzeugt einen ENTWURF der Preisliste im neuen Erscheinungsbild (docs/drafts/, nicht öffentlich).
// Daten: data/catalogue/variants.json (aus der Preisliste vom 01.03.2026), Firmendaten wie lib/business.ts.
// Aufruf: node scripts/generate-pricelist.mjs   (nutzt das installierte Playwright-Chromium)
// Das historische Original unter public/downloads/ bleibt unverändert.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";

const variants = JSON.parse(readFileSync("data/catalogue/variants.json", "utf8")).filter((v) => v.published);
const out = "docs/drafts";
const logoSvg = readFileSync("public/brand/schake-volz-logo.svg", "utf8").replace(/<title>.*?<\/title>/, "");
mkdirSync(out, { recursive: true });

const eur = (c) => (c / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Reihenfolge und Gruppen wie in der Original-Preisliste
const groups = [];
for (const v of variants) {
  let g = groups.find((x) => x.name === v.sourceCategory);
  if (!g) groups.push((g = { name: v.sourceCategory, items: [] }));
  g.items.push(v);
}

const rows = groups
  .map(
    (g) => `<section><h2>${esc(g.name)} <span>${g.items.length}</span></h2><table>
<thead><tr><th>Art.-Nr.</th><th>Artikel</th><th>Gebinde</th><th class="r">Preis</th><th class="r">Pfand</th></tr></thead><tbody>
${g.items
  .map(
    (v) =>
      `<tr><td class="n">${esc(v.articleNumber)}</td><td>${esc(v.officialName)}${v.preorderOnly ? ' <em>Vorbestellung</em>' : ""}</td><td>${esc(v.packCode ?? "")}</td><td class="r">${eur(v.priceCents)}</td><td class="r">${v.depositCents === null ? "–" : eur(v.depositCents)}</td></tr>`,
  )
  .join("\n")}
</tbody></table></section>`,
  )
  .join("\n");

const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Preisliste – Entwurf</title><style>
@page { size: A4; margin: 16mm 14mm 18mm; }
* { box-sizing: border-box; }
body { font: 9pt/1.35 "DejaVu Sans", "Liberation Sans", sans-serif; color: #102A23; margin: 0; }
.wm { position: fixed; top: 42%; left: 0; right: 0; text-align: center; transform: rotate(-30deg); font-size: 78pt; font-weight: 700; color: #C88A38; opacity: .13; letter-spacing: 6px; }
header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #102A23; padding-bottom: 8px; }
.k { font-size: 7pt; font-weight: 700; letter-spacing: 3px; color: #8A5918; }
.brand { font: 24pt/1 "DejaVu Serif", serif; margin-top: 3px; }
.brand i { color: #C88A38; }
.logo svg { display: block; width: 62mm; height: auto; }
.nap { text-align: right; font-size: 8.5pt; }
.terms { margin: 10px 0 4px; padding: 8px 10px; background: #F3EFE6; border-radius: 4px; font-size: 8.5pt; }
.draft { margin: 6px 0 10px; font-size: 8pt; color: #8A5918; font-weight: 700; }
h2 { font-size: 11pt; margin: 14px 0 4px; break-after: avoid; }
h2 span { font-size: 8pt; color: #6b7a74; font-weight: 400; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-size: 7.5pt; color: #6b7a74; border-bottom: 1px solid #102A23; padding: 3px 4px; }
td { padding: 2.5px 4px; border-bottom: 1px solid #e4e0d6; vertical-align: top; }
tr { break-inside: avoid; }
.r { text-align: right; white-space: nowrap; }
.n { color: #6b7a74; font-variant-numeric: tabular-nums; }
em { font-style: normal; font-size: 7pt; color: #8A5918; }
footer { margin-top: 14px; font-size: 7.5pt; color: #6b7a74; }
</style></head><body>
<div class="wm">ENTWURF</div>
<header>
  <div class="logo">${logoSvg}</div>
  <div class="nap">Esbachgraben 3 · 95463 Bindlach<br>Telefon 0921 80025432<br>info@getraenkeservice-bayreuth.de · getraenkeservice-bayreuth.de</div>
</header>
<p class="draft">ENTWURF zur Freigabe durch die Geschäftsführung – nicht veröffentlicht. Preise unverändert aus der Preisliste gültig ab 01.03.2026.</p>
<div class="terms"><strong>Preisliste gültig ab 01.03.2026.</strong> Alle Preise inkl. MwSt., zzgl. Pfand.
Lieferung ab 2 Kästen: in Bayreuth ohne Liefergebühr, im Umland (ca. 15 km) 5–15 € je nach Entfernung.
Montag bis Freitag, 7:30–16:00 Uhr, in der Regel innerhalb von maximal zwei Tagen. Wir tragen die Kästen an den Wunschort
und nehmen Leergut aus unserem Sortiment mit. Zahlung bar oder auf Rechnung. Weitere Getränke auf Anfrage: Wir prüfen gerne, ob wir Ihr Wunschgetränk über unsere Lieferanten beziehen können.</div>
${rows}
<footer>Getränkeservice Schake und Volz GmbH · Amtsgericht Bayreuth HRB 8755 · Geschäftsführer: Achim Schake, Markus Volz.
Irrtümer, Preisänderungen und Lieferengpässe vorbehalten. Kein Verkauf alkoholischer Getränke an Minderjährige.
${variants.length} Artikel.</footer>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
await page.pdf({ path: `${out}/preisliste-2026-03-ENTWURF.pdf`, format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: '<div style="font-size:7pt;width:100%;text-align:center;color:#6b7a74">ENTWURF · Seite <span class="pageNumber"></span> / <span class="totalPages"></span></div>', margin: { top: "16mm", bottom: "18mm", left: "14mm", right: "14mm" } });
await browser.close();
console.log(`${out}/preisliste-2026-03-ENTWURF.pdf geschrieben (${variants.length} Artikel)`);
