// Erzeugt alle Logo-Ableitungen aus der Vektor-Reinzeichnung des Kunden.
// Quelle: assets/brand/schake-volz-logo-master.ai (PDF-kompatibel) → per `pdftocairo -svg` nach
//         assets/brand/schake-volz-logo-master.svg (27 Pfade, eine Farbe, kein Hintergrund).
// Die Glyphen werden nicht verändert: nur Koordinaten gerundet, Pfade gruppiert und neu positioniert.
// Aufruf: npm run brand
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import sharp from "sharp";

const src = readFileSync("assets/brand/schake-volz-logo-master.svg", "utf8");
const raw = [...src.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]);
if (raw.length !== 27) throw new Error(`Erwartet 27 Pfade, gefunden ${raw.length}`);

const ORIGINAL = "#363A17"; // Farbe der Reinzeichnung: rgb(21.2%, 22.7%, 9.0%)

/** Koordinaten um (dx, dy) verschieben, auf 1 Nachkommastelle runden, kompakt schreiben */
const compact = (d, dx = 0, dy = 0) => {
  let i = 0;
  return d
    .replace(/-?\d+\.?\d*/g, (n) => {
      const v = Number(n) + (i++ % 2 === 0 ? dx : dy);
      return String(Math.round(v * 10) / 10);
    })
    .replace(/\s*([MLCZ])\s*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
};
const bbox = (ds) => {
  const xs = [], ys = [];
  for (const d of ds) { const n = (d.match(/-?\d+\.?\d*/g) ?? []).map(Number); n.forEach((v, k) => (k % 2 ? ys : xs).push(v)); }
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

// Gruppen nach Lage in der Reinzeichnung
const withBox = raw.map((d) => ({ d, b: bbox([d]) }));
const word = withBox.filter((p) => p.b.y1 < 360);                 // SCHAKE & VOLZ
const rule = withBox.filter((p) => p.b.y0 > 380 && p.b.y1 < 420); // Linie
const sub = withBox.filter((p) => p.b.y0 > 440);                  // GETRANKESERVICE
if (word.length !== 11 || rule.length !== 1 || sub.length !== 15) throw new Error("Unerwartete Logo-Struktur");

const all = bbox(raw);
const ox = Math.floor(all.x0), oy = Math.floor(all.y0);
const W = Math.ceil(all.x1) - ox, H = Math.ceil(all.y1) - oy;
const wb = bbox(word.map((p) => p.d));
const WH = Math.ceil(wb.y1) - oy;

const join = (ps) => ps.map((p) => compact(p.d, -ox, -oy)).join("");
const wordD = join(word), ruleD = join(rule), subD = join(sub);

// Monogramm S & V aus den Original-Glyphen (für Favicon)
const glyph = (x0) => word.find((p) => Math.abs(p.b.x0 - x0) < 6);
const [gS, gAmp, gV] = [glyph(47), glyph(1179), glyph(1426)];
if (!gS || !gAmp || !gV) throw new Error("Monogramm-Glyphen nicht gefunden");
const gap = 26;
let cx = 0;
const mono = [gS, gAmp, gV].map((g) => { const d = compact(g.d, cx - g.b.x0, -wb.y0); cx += g.b.x1 - g.b.x0 + gap; return d; }).join("");
const monoW = cx - gap, monoH = wb.y1 - wb.y0;

// 1) TypeScript-Modul für das Inline-Sprite
mkdirSync("components/brand", { recursive: true });
writeFileSync(
  "components/brand/logo-paths.ts",
  `// Automatisch erzeugt von scripts/build-brand.mjs – nicht von Hand bearbeiten.
// Quelle: assets/brand/schake-volz-logo-master.ai (Reinzeichnung des Kunden).
export const LOGO = {
  /** Gesamtes Logo: Wortmarke, Linie, Unterzeile */
  full: { w: ${W}, h: ${H} },
  /** Nur die Wortmarke „SCHAKE & VOLZ“ */
  word: { w: ${W}, h: ${WH} },
  original: "${ORIGINAL}",
  wordD: "${wordD}",
  ruleD: "${ruleD}",
  subD: "${subD}",
} as const;
`,
);

// 2) Eigenständige SVG-Dateien (Originalfarbe und Weiß) + PNG für strukturierte Daten / Presse
const svgFile = (fill, w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><title>Schake &amp; Volz Getränkeservice</title><g fill="${fill}">${body}</g></svg>\n`;
const fullBody = `<path d="${wordD}"/><path d="${ruleD}"/><path d="${subD}"/>`;
mkdirSync("public/brand", { recursive: true });
writeFileSync("public/brand/schake-volz-logo.svg", svgFile(ORIGINAL, W, H, fullBody));
writeFileSync("public/brand/schake-volz-logo-white.svg", svgFile("#FFFFFF", W, H, fullBody));
await sharp(Buffer.from(svgFile(ORIGINAL, W, H, fullBody)), { density: 144 })
  .resize({ width: 1200 })
  .extend({ top: 60, bottom: 60, left: 60, right: 60, background: { r: 255, g: 255, b: 255, alpha: 1 } })
  .flatten({ background: "#FFFFFF" })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/schake-volz-logo.png");
// Weißes Logo für das OG-Bild (transparent)
await sharp(Buffer.from(svgFile("#F6F3ED", W, H, fullBody)), { density: 144 }).resize({ width: 1200 }).png().toFile("assets/brand/logo-ivory-1200.png");

// 3) Favicon: Monogramm S&V in Elfenbein auf Flaschengrün, wie die dunklen Flächen der Website
const tile = 512, pad = 66, s = (tile - 2 * pad) / monoW, mh = monoH * s;
writeFileSync(
  "app/icon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tile} ${tile}"><rect width="${tile}" height="${tile}" rx="112" fill="#102A23"/><g fill="#F6F3ED" transform="translate(${pad} ${((tile - mh) / 2).toFixed(1)}) scale(${s.toFixed(4)})"><path d="${mono}"/></g></svg>\n`,
);

console.log(`Logo ${W}×${H}, Wortmarke ${W}×${WH}; Pfaddaten ${(wordD.length + ruleD.length + subD.length) / 1000} KB`);
