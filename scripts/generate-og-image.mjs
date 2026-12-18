// Erzeugt public/og.jpg (1200×630) aus echten Produktfotos. Aufruf: npm run og
import sharp from "sharp";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("data/product-images.json", "utf8"));
const bottles = ["adelholzener-classic", "maisels-weisse-original", "bayreuther-hell", "kulmbacher-lager-hell", "spezi-original"].filter((k) => manifest[k]);
const W = 1200, H = 630;

const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="g" cx="74%" cy="46%" r="46%"><stop offset="0" stop-color="#C88A38" stop-opacity=".5"/><stop offset="1" stop-color="#C88A38" stop-opacity="0"/></radialGradient></defs>
  <rect width="100%" height="100%" fill="#102A23"/><rect width="100%" height="100%" fill="url(#g)"/>
  <rect x="0" y="548" width="${W}" height="82" fill="#0B1F19"/>
  <text x="72" y="118" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="20" font-weight="700" letter-spacing="5" fill="#D9A04E">GETRÄNKESERVICE BAYREUTH</text>
  <text x="70" y="250" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="50" font-weight="700" letter-spacing="-1.5" fill="#F6F3ED">Persönlich geliefert.</text>
  <text x="70" y="316" font-family="DejaVu Serif, Liberation Serif, serif" font-size="48" font-style="italic" fill="#D9A04E">Bis an den Wunschort.</text>
  <text x="1128" y="598" text-anchor="end" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="24" font-weight="700" fill="#F6F3ED">0921 80025432</text>
</svg>`);

const heights = [300, 338, 364, 338, 300];
const layers = [];
let x = 700;
for (const [i, key] of bottles.entries()) {
  const h = heights[i] ?? 340;
  const img = await sharp(`public${manifest[key].src}`).resize({ height: h }).toBuffer({ resolveWithObject: true });
  layers.push({ input: img.data, left: Math.round(x), top: 552 - h });
  x += img.info.width * 0.86;
}
// Offizielles Logo (aus scripts/build-brand.mjs) in der Fußleiste
const logo = await sharp("assets/brand/logo-ivory-1200.png").resize({ height: 54 }).toBuffer();
layers.push({ input: logo, left: 72, top: 562 });
await sharp(bg).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toFile("public/og.jpg");
console.log("public/og.jpg geschrieben");
