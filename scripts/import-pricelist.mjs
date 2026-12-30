/**
 * Importiert eine offizielle Schake's-Bier-Preisliste (PDF → Text → strukturierte Katalogdaten).
 *
 * Aufruf:
 *   npm run catalogue:import                       (Standard: Preisliste 01/2027)
 *   node scripts/import-pricelist.mjs --pdf <datei.pdf> --version 2026-09 --valid-from 2026-09-01
 *
 * Ausgabe:
 *   data/catalogue/variants.json      – jede verkaufbare Gebindevariante
 *   data/catalogue/import-report.json – Abgleich Quelle ↔ Import (Zeilen, Dubletten, offene Punkte)
 *
 * Grundsätze: Preise/Pfand werden nie geschätzt. Jede Quellzeile, die wie ein Artikel aussieht,
 * muss importiert werden – sonst bricht der Import mit Fehler ab.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith("--") ? [...a, [v.slice(2), arr[i + 1]]] : a), []));
const PDF = args.pdf ?? "sources/schakesbier.de/Preisliste-0127.pdf";
const VERSION = args.version ?? "2027-01";
const VALID_FROM = args["valid-from"] ?? "2027-01-01";
// Vom Kunden direkt übergeben (Dezember 2026), auf der Website unter /downloads veröffentlicht
const SOURCE_URL = args.url ?? "/downloads/schake-volz-preisliste-2027-01.pdf";
const TXT = PDF.replace(/\.pdf$/, ".layout.txt");
const OUT = "data/catalogue";

let text;
try {
  text = execFileSync("pdftotext", ["-layout", PDF, "-"], { encoding: "utf8" });
  fs.writeFileSync(TXT, text);
} catch {
  // Ohne poppler: zuvor extrahierten Text verwenden (liegt im Repository)
  text = fs.readFileSync(TXT, "utf8");
  console.warn(`pdftotext nicht verfügbar – verwende ${TXT}`);
}

/* ——— Kategorien: Quell-Überschrift → Kundenkategorie ——— */
const SECTIONS = [
  [/^Wasser:$/, { category: "wasser", sub: "mineralwasser", source: "Wasser" }],
  [/^Wasser mit Geschmack:$/, { category: "wasser", sub: "wasser-mit-geschmack", source: "Wasser mit Geschmack" }],
  [/^Limonaden, Cola, Cola-Mix$/, { category: "limonaden-cola", sub: "limonaden-cola", source: "Limonaden, Cola, Cola-Mix" }],
  [/^Säfte, ACE-Getränke, Schorlen, Sportschorlen:$/, { category: "saefte-schorlen", sub: "saefte-schorlen", source: "Säfte, ACE-Getränke, Schorlen, Sportschorlen" }],
  [/^Teegetränke:$/, { category: "saefte-schorlen", sub: "teegetraenke", source: "Teegetränke" }],
  [/^Biere:$/, { category: "bier", sub: "biere", source: "Biere" }],
  [/^Leichte und Alkoholfreie Biere, Malzgetränke:$/, { category: "alkoholfrei-malz", sub: "leicht-alkoholfrei-malz", source: "Leichte und Alkoholfreie Biere, Malzgetränke" }],
  [/^Biermischgetränke:$/, { category: "bier", sub: "biermischgetraenke", source: "Biermischgetränke" }],
  [/^Gastro-Flaschen:/, { category: "gastro", sub: "gastro-flaschen", source: "Gastro-Flaschen (nur auf Vorbestellung erhältlich)" }],
  [/^Produkte Privat-Weingut Schmitt$/, null],
  [/^Weißweine:$/, { category: "wein-spirituosen", sub: "weisswein", source: "Privat-Weingut Schmitt – Weißweine" }],
  [/^Rotweine:$/, { category: "wein-spirituosen", sub: "rotwein-rose", source: "Privat-Weingut Schmitt – Rotweine" }],
  [/^Spezialitäten:$/, { category: "wein-spirituosen", sub: "spezialitaeten", source: "Privat-Weingut Schmitt – Spezialitäten" }],
];

/* ——— Marken: Präfix (normalisiert) → Markenname. Längste Präfixe zuerst. ——— */
const BRANDS = [
  ["Bad Brambacher", "Bad Brambacher"], ["Adelholzener", "Adelholzener"], ["Alasia", "Alasia"], ["Basinus", "Basinus"],
  ["Frankenbrunnen", "Frankenbrunnen"], ["Gerolsteiner", "Gerolsteiner"], ["Höllensprudel", "Höllensprudel"], ["Kondrauer", "Kondrauer"],
  ["König Otto", "König Otto"], ["Neue Otto Quelle", "Neue Otto Quelle"], ["Neumarkter Lammsbräu", "Neumarkter Lammsbräu"], ["Lammsbräu", "Neumarkter Lammsbräu"],
  ["Plose", "Plose"], ["Pyraser Waldquelle", "Pyraser"], ["Residenz Quelle", "Residenz Quelle"], ["Rhön", "Rhön Sprudel"],
  ["Sankt Leonhard", "St. Leonhards"], ["Volvic", "Volvic"], ["Bionade", "Bionade"], ["Coca-Cola", "Coca-Cola"], ["Deit", "Deit"],
  ["Fanta", "Fanta"], ["Fritz-", "fritz-kola"], ["Frucade", "Frucade"], ["Libella", "Libella"], ["Mezzo Mix", "Mezzo Mix"], ["Paulaner", "Paulaner"],
  ["Spezi", "Spezi"], ["Sprite", "Sprite"], ["Plassenburg", "Plassenburg"], ["Augustiner", "Augustiner"], ["Aktien", "Aktien"], ["Bayreuther", "Bayreuther"],
  ["Becher Bräu", "Becher Bräu"], ["EKU", "EKU"], ["Gampert Bräu", "Gampert Bräu"], ["Huppendorfer", "Huppendorfer"], ["Jever", "Jever"],
  ["Kapuziner", "Kapuziner"], ["Krug Bräu", "Krug Bräu"], ["Kulmbacher", "Kulmbacher"], ["Maisel's", "Maisel's"], ["Mönchshof", "Mönchshof"],
  ["Schädelsprengger", "Schädelsprengger"], ["Scherdel", "Scherdel"], ["Simon Bräu", "Simon Bräu"], ["Veldensteiner", "Veldensteiner"],
  ["Karamalz", "Karamalz"], ["Vita Malz", "Vita Malz"], ["Löschzwerg", "Löschzwerg"], ["Afri Cola", "Afri Cola"], ["Almdudler", "Almdudler"],
].sort((a, b) => b[0].length - a[0].length);

/* ——— Redaktionelle Normalisierung der Schreibweise (offizieller Name bleibt unverändert erhalten) ——— */
const NORMALIZE = [
  [/´/g, "'"], [/\bBad Bra(m|mb)?\.\s*/g, "Bad Brambacher "], [/\bFrankenbr\.\s*/g, "Frankenbrunnen "], [/\bPyraser Wald\.\s*/g, "Pyraser Waldquelle "],
  [/\bVita-Min\.\s*/g, "Vita-Mineral "], [/\bSchw\. Johannisb\./g, "Schwarze Johannisbeere"], [/\bCoca Cola\b/g, "Coca-Cola"], [/\bMaisels\b/g, "Maisel's"],
  [/\bNeum Lammsbräu\b/g, "Neumarkter Lammsbräu"], [/\bCoca-Cola Light\b/g, "Coca-Cola light"], [/„|“/g, '"'],
];
/** Marken aus Bayreuth/Oberfranken – redaktionelle Einordnung, vom Kunden zu bestätigen (docs/CLIENT-CONFIRMATION-REQUIRED.md) */
const REGIONAL = { Bayreuther: "Bayreuth", "Maisel's": "Bayreuth", Aktien: "Bayreuth", "Becher Bräu": "Bayreuth", Kulmbacher: "Kulmbach", Mönchshof: "Kulmbach", EKU: "Kulmbach", Kapuziner: "Kulmbach", Plassenburg: "Kulmbach", "Krug Bräu": "Fränkische Schweiz" };

const slugify = (s) => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/['"´`.%]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cents = (s) => { const [e, c] = s.split(","); return Number(e) * 100 + Number(c); };
const ml = (s) => Math.round(parseFloat(s.replace(",", ".")) * 1000);

const ROW = /^\s*(\d{1,4})\s+(\S.*?)\s{2,}(\d{1,3},\d{2})\s+(-|\d{1,2},\d{2})\s+(Glas-MW|PET-MW|PET-EW|Glas)\s*$/;
const LOOKS_LIKE_ROW = /^\s*\d{1,4}\s+\S.*\d,\d{2}/;

const pages = text.split("\f");
const variants = [];
const unparsed = [];
let section = null;
let sourceRows = 0;

pages.forEach((pageText, pi) => {
  for (const rawLine of pageText.split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    const t = line.trim();
    if (!t) continue;
    const sec = SECTIONS.find(([re]) => re.test(t));
    if (sec) { if (sec[1]) section = sec[1]; continue; }
    if (/^Bestellung telefonisch/.test(t)) section = null; // Fußteil mit Bedingungen
    if (!LOOKS_LIKE_ROW.test(line)) continue;
    sourceRows++;
    const m = ROW.exec(line);
    if (!m || !section) { unparsed.push({ page: pi + 1, line: t }); continue; }
    const [, articleNumber, officialNameRaw, priceRaw, depositRaw, packCode] = m;
    const officialName = officialNameRaw.replace(/\s+/g, " ").trim();

    // Gebinde
    let quantity = 1, volumeMl = null, packNote = null, base = officialName;
    const crate = /\s(\d{1,2})x(\d{1,2}[.,]\d{1,2})$/.exec(officialName);
    if (crate) { quantity = Number(crate[1]); volumeMl = ml(crate[2]); base = officialName.slice(0, crate.index); }
    else {
      const single = /\s(\d[.,]\d{1,2})(?:\s+(BB|Henkelbocksbeutel|Henkel-BB))?$/.exec(officialName);
      if (!single) { unparsed.push({ page: pi + 1, line: t, reason: "Gebinde nicht erkannt" }); continue; }
      volumeMl = ml(single[1]); base = officialName.slice(0, single.index);
      if (single[2]) packNote = single[2] === "BB" ? "Bocksbeutel" : "Henkelbocksbeutel";
    }
    let normalized = base.trim();
    for (const [re, to] of NORMALIZE) normalized = normalized.replace(re, to);
    normalized = normalized.replace(/\s+/g, " ").trim();

    const isWine = section.category === "wein-spirituosen";
    let brand, variety;
    if (isWine) { brand = "Privat-Weingut Schmitt"; variety = normalized.replace(/^Schmitt\s+/, ""); }
    else {
      const hit = BRANDS.find(([prefix]) => normalized.startsWith(prefix));
      if (!hit) { unparsed.push({ page: pi + 1, line: t, reason: "Marke unbekannt" }); continue; }
      brand = hit[1];
      variety = hit[0].endsWith("-") ? normalized : normalized.slice(hit[0].length).trim();
    }
    if (brand === "St. Leonhards") variety = normalized.replace(/^Sankt Leonhard(squelle)?\s*/, "");
    if (brand === "Rhön Sprudel") variety = variety.replace(/^Sprudel\s+/, "");
    // Anzeigename = normalisierte Schreibweise der Quelle (keine Umdeutung)
    const displayName = isWine ? variety : normalized.replace(/^Sankt /, "St. ");

    // Alkohol
    const n = normalized.toLowerCase();
    const spirit = /% vol/.test(n);
    let alcohol = "none";
    if (isWine) alcohol = spirit ? "spirits" : "wine";
    else if (section.sub === "biere") alcohol = "beer";
    else if (section.sub === "biermischgetraenke") alcohol = /alkoholfrei/.test(n) ? "alcohol-free-beer" : "beer-mix";
    else if (section.sub === "leicht-alkoholfrei-malz") alcohol = /alkoholfrei|jever fun/.test(n) ? "alcohol-free-beer" : /malz/.test(n) ? "malt" : "light-beer";

    const [material, returnCode] = packCode === "Glas" ? ["glas", null] : [packCode.startsWith("Glas") ? "glas" : "pet", packCode.endsWith("MW") ? "mehrweg" : "einweg"];
    const unitType = quantity === 1 ? "flasche" : returnCode === "einweg" && quantity <= 9 ? "gebinde" : "kasten";
    const familySlug = slugify(isWine ? `schmitt ${variety}` : displayName);
    const packSlug = `${quantity > 1 ? `${quantity}x` : ""}${String(volumeMl / 1000).replace(".", "-")}l`;

    variants.push({
      id: `sb-${articleNumber}`,
      articleNumber,
      familyId: familySlug,
      slug: `${familySlug}-${packSlug}`,
      officialName,
      name: displayName,
      brand,
      variety: variety || null,
      category: section.category,
      subcategory: section.sub,
      sourceCategory: section.source,
      quantity,
      volumeMl,
      totalVolumeMl: quantity * volumeMl,
      priceCents: cents(priceRaw),
      depositCents: depositRaw === "-" ? null : cents(depositRaw),
      depositStatus: depositRaw === "-" ? "not-listed" : "listed",
      material,
      returnType: returnCode,
      packCode,
      packNote,
      unitType,
      alcohol,
      regionalOrigin: REGIONAL[brand] ?? null,
      preorderOnly: section.category === "gastro",
      published: true,
      source: { document: `Preisliste ${VERSION}`, version: VERSION, page: pi + 1, url: SOURCE_URL },
      priceValidFrom: VALID_FROM,
      verification: "source-verified",
    });
  }
});

/* ——— Dubletten explizit auflösen (keine Variante geht verloren) ——— */
const byArt = new Map();
for (const v of variants) byArt.set(v.articleNumber, [...(byArt.get(v.articleNumber) ?? []), v]);
const duplicateArticleNumbers = [...byArt].filter(([, l]) => l.length > 1).map(([articleNumber, l]) => ({ articleNumber, entries: l.map((v) => v.officialName) }));
for (const [, list] of byArt) if (list.length > 1) for (const v of list) { v.id = `sb-${v.articleNumber}-${v.familyId}`; v.verification = "source-verified-duplicate-article-number"; }

const bySlug = new Map();
for (const v of variants) bySlug.set(v.slug, [...(bySlug.get(v.slug) ?? []), v]);
for (const [, list] of bySlug) {
  if (list.length < 2) continue;
  for (const v of list) {
    const mats = new Set(list.map((x) => x.material + x.returnType));
    if (v.category === "gastro") v.slug += "-gastro";
    else if (mats.size === list.length) v.slug += `-${v.material}${v.returnType ? `-${v.returnType}` : ""}`;
  }
  const still = new Set(list.map((v) => v.slug));
  if (still.size !== list.length) for (const v of list) v.slug += `-${v.articleNumber}`;
}
// Familien-ID getrennt nach Material, falls sich Flaschen unterscheiden – bleibt bewusst rein namensbasiert.

const ids = new Set(variants.map((v) => v.id)), slugs = new Set(variants.map((v) => v.slug));
const problems = [];
if (ids.size !== variants.length) problems.push("IDs nicht eindeutig");
if (slugs.size !== variants.length) problems.push("Slugs nicht eindeutig");
if (unparsed.length) problems.push(`${unparsed.length} Quellzeile(n) nicht importiert`);
if (sourceRows !== variants.length + unparsed.length) problems.push("Zeilenbilanz stimmt nicht");

const count = (key) => Object.fromEntries([...variants.reduce((m, v) => m.set(v[key], (m.get(v[key]) ?? 0) + 1), new Map())].sort());
const report = {
  source: { pdf: PDF, url: SOURCE_URL, version: VERSION, validFrom: VALID_FROM, pages: pages.filter((p) => p.trim()).length },
  sourceRows,
  importedVariants: variants.length,
  productFamilies: new Set(variants.map((v) => v.familyId)).size,
  brands: new Set(variants.map((v) => v.brand)).size,
  byCategory: count("category"),
  bySubcategory: count("subcategory"),
  bySourceCategory: count("sourceCategory"),
  byPackCode: count("packCode"),
  duplicateArticleNumbers,
  depositNotListed: variants.filter((v) => v.depositCents === null).length,
  unparsed,
  problems,
};
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "variants.json"), JSON.stringify(variants, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "import-report.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ ...report, unparsed: unparsed.length ? unparsed : 0 }, null, 1));
if (problems.length) { console.error("IMPORT FEHLGESCHLAGEN:", problems.join("; ")); process.exit(1); }
