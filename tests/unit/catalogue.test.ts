import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import records from "@/data/catalogue/variants.json";
import report from "@/data/catalogue/import-report.json";
import imageMap from "@/data/catalogue/image-map.json";
import manifest from "@/data/product-images.json";
import { catalogue, formatCents, materialLabel, packLabel, requestItems, requestItemsFor, unitPriceCents } from "@/lib/catalogue";
import { applyCorrection } from "@/lib/catalogue/local-repository";
import corrections from "@/data/catalogue/owner-corrections.json";
import requestData from "@/data/catalogue/request-items.json";
import type { VariantRecord } from "@/lib/catalogue";
import { isCategory, categories } from "@/data/categories";

const all = records as VariantRecord[];
const byArticle = (n: string) => all.filter((v) => v.articleNumber === n);

/** Regressionsfälle: von Hand aus der Preisliste 01/2027 abgelesen (gerenderte PDF-Seiten) */
const REGRESSION: Array<[string, string, number, number, number, number]> = [
  // Artikel, Namensbestandteil, Anzahl, ml, Preis (Cent), Pfand (Cent)
  ["1014", "Adelholzener Sanft", 12, 750, 1300, 330],
  ["1131", "Plose Naturale", 6, 1000, 1300, 240],
  ["1182", "Volvic", 6, 1500, 1500, 300],
  ["3193", "Bionade Holunder", 12, 330, 1700, 246],
  ["3204", "Coca-Cola", 24, 330, 2500, 510],
  ["1097", "Gerolsteiner Sprudel", 12, 750, 1600, 330],
  // Auffällig, aber so gedruckt: 20 × 0,5 l Coca-Cola für 20,00 € (03/2026: 26,00 €) – mit dem Kunden zu klären
  ["3203", "Coca-Cola", 20, 500, 2000, 450],
  // Neu in 01/2027
  ["1122", "Kondrauer Medium", 12, 750, 1300, 330],
];

describe("Katalog: Vollständigkeit", () => {
  it("enthält alle 276 Zeilen der Preisliste 01/2027", () => {
    expect(all).toHaveLength(276);
    expect(report.sourceRows).toBe(276);
    expect(report.importedVariants).toBe(276);
    expect(report.unparsed).toHaveLength(0);
    expect(report.problems).toHaveLength(0);
  });

  it("stimmt mit einer unabhängigen Zählung im PDF-Text überein", () => {
    const text = readFileSync("sources/schakesbier.de/Preisliste-0127.layout.txt", "utf8");
    const rows = text.split("\n").filter((l) => /^\s*\d{1,4}\s+\S.*\s\d{1,3},\d{2}\s+(-|\d{1,2},\d{2})\s+(Glas-MW|PET-MW|PET-EW|Glas)\s*$/.test(l));
    expect(rows).toHaveLength(all.length);
  });

  it("jede Artikelnummer der Quelle ist importiert", () => {
    const text = readFileSync("sources/schakesbier.de/Preisliste-0127.layout.txt", "utf8");
    const row = /^\s*(\d{1,4})\s+\S.*\s\d{1,3},\d{2}\s+(?:-|\d{1,2},\d{2})\s+(?:Glas-MW|PET-MW|PET-EW|Glas)\s*$/;
    const source = text.split("\n").flatMap((l) => { const m = row.exec(l); return m ? [m[1]] : []; }).sort();
    expect(all.map((v) => v.articleNumber).sort()).toEqual(source);
  });
});

describe("Katalog: Datenqualität", () => {
  it("IDs und Slugs sind eindeutig und URL-sicher", () => {
    expect(new Set(all.map((v) => v.id)).size).toBe(all.length);
    expect(new Set(all.map((v) => v.slug)).size).toBe(all.length);
    for (const v of all) expect(v.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("Artikelnummern sind Zeichenketten; doppelte Nummern sind ausdrücklich aufgelöst", () => {
    for (const v of all) expect(typeof v.articleNumber).toBe("string");
    const counts = new Map<string, number>();
    for (const v of all) counts.set(v.articleNumber, (counts.get(v.articleNumber) ?? 0) + 1);
    const dup = [...counts].filter(([, n]) => n > 1).map(([k]) => k);
    expect(dup).toEqual(["4912"]);
    expect(new Set(byArticle("4912").map((v) => v.id)).size).toBe(2);
    expect(new Set(byArticle("4912").map((v) => v.familyId)).size).toBe(2);
  });

  it("Preise, Pfand und Volumen sind plausible Ganzzahlen", () => {
    for (const v of all) {
      expect(Number.isInteger(v.priceCents) && v.priceCents > 0 && v.priceCents < 20000, v.id).toBe(true);
      expect(Number.isInteger(v.volumeMl) && v.volumeMl >= 200 && v.volumeMl <= 5000, v.id).toBe(true);
      expect(Number.isInteger(v.quantity) && v.quantity >= 1 && v.quantity <= 30, v.id).toBe(true);
      expect(v.totalVolumeMl, v.id).toBe(v.quantity * v.volumeMl);
      if (v.depositCents !== null) expect(Number.isInteger(v.depositCents) && v.depositCents > 0 && v.depositCents < 1500, v.id).toBe(true);
    }
  });

  it("fehlendes Pfand ist null und nicht 0", () => {
    const none = all.filter((v) => v.depositCents === null);
    expect(none).toHaveLength(26);
    expect(none.every((v) => v.depositStatus === "not-listed" && v.category === "wein-spirituosen")).toBe(true);
    expect(all.some((v) => v.depositCents === 0)).toBe(false);
    expect(all.filter((v) => v.depositCents !== null).every((v) => v.depositStatus === "listed")).toBe(true);
  });

  it("Kategorien, Unterkategorien und Verpackung sind gültig", () => {
    for (const v of all) {
      expect(isCategory(v.category), v.id).toBe(true);
      expect(categories.find((c) => c.slug === v.category)!.subcategories.some((s) => s.slug === v.subcategory), `${v.id} ${v.subcategory}`).toBe(true);
      expect(["glas", "pet"]).toContain(v.material);
      expect(["Glas-MW", "PET-MW", "PET-EW", "Glas"]).toContain(v.packCode);
      if (v.packCode.endsWith("MW")) expect(v.returnType).toBe("mehrweg");
      if (v.packCode.endsWith("EW")) expect(v.returnType).toBe("einweg");
    }
  });

  it("Herkunftsnachweis ist für jeden Datensatz vorhanden", () => {
    for (const v of all) {
      expect(v.source.page).toBeGreaterThanOrEqual(1);
      expect(v.source.page).toBeLessThanOrEqual(13);
      expect(v.priceValidFrom).toBe("2027-01-01");
      expect(v.officialName.length).toBeGreaterThan(2);
    }
  });

  it("es gibt keine erfundenen Bestands- oder Bewertungsfelder", () => {
    for (const v of all) for (const key of ["stock", "inStock", "availability", "rating", "reviews"]) expect(v).not.toHaveProperty(key);
  });
});

describe("Katalog: Regressionsfälle aus der Preisliste", () => {
  it.each(REGRESSION)("Art. %s %s", (article, name, qty, ml, price, deposit) => {
    const v = byArticle(article);
    expect(v).toHaveLength(1);
    expect(v[0].name).toContain(name.split(" ")[0]);
    expect(v[0].officialName.toLowerCase()).toContain(name.split(" ").pop()!.toLowerCase().slice(0, 5));
    expect([v[0].quantity, v[0].volumeMl, v[0].priceCents, v[0].depositCents]).toEqual([qty, ml, price, deposit]);
  });
});

describe("Katalog: Zugriffsschicht und Formatierung", () => {
  it("liefert Varianten per Slug, Familie und Kategorie", () => {
    const v = catalogue.bySlug("adelholzener-classic-12x0-75l")!;
    expect(v.articleNumber).toBe("1013");
    expect(catalogue.family(v.familyId).some((x) => x.id === v.id)).toBe(true);
    expect(catalogue.inCategory("bier").length).toBe(49);
    expect(catalogue.brands()).toHaveLength(52);
    expect(catalogue.related(v, 4).every((r) => r.familyId !== v.familyId)).toBe(true);
  });

  it("Grundpreis: Preis je Liter ohne Pfand", () => {
    const v = catalogue.bySlug("adelholzener-classic-12x0-75l")!;
    expect(unitPriceCents(v)).toBe(144); // 13,00 € / 9 L
    expect(formatCents(v.priceCents)).toMatch(/^13,00\s€$/);
    expect(packLabel(v)).toBe("12 × 0,75 L");
  });

  it("jede Bildzuordnung zeigt auf einen Artikel und eine vorhandene Datei", () => {
    for (const [article, asset] of Object.entries(imageMap as Record<string, string>).filter(([k]) => !k.startsWith("_"))) {
      expect(article.startsWith("sb-") ? catalogue.all().some((v) => v.id === article) : byArticle(article).length > 0, article).toBe(true);
      const m = (manifest as Record<string, { src: string; sm: string }>)[asset];
      expect(m, asset).toBeDefined();
      expect(existsSync(`public${m.src}`) && existsSync(`public${m.sm}`), asset).toBe(true);
    }
  });

  it("Bildimport 2026-12: nur geprüfte Herstellerbilder, je Artikel genau zugeordnet, Herkunft dokumentiert", () => {
    const sources = JSON.parse(readFileSync("assets/product-photos/SOURCES-2026-12.json", "utf8")) as Record<string, { articleNumber: string; variantId: string; origin: string; imageUrl: string; originalSha256: string; rights: string }>;
    const map = imageMap as Record<string, string>;
    expect(Object.keys(sources).length).toBe(54);
    for (const [asset, s] of Object.entries(sources)) {
      // Dateiname = Katalog-Slug des Artikels: das Bild gehört genau zu diesem Artikel (Sorte und Gebinde)
      expect(catalogue.bySlug(asset)?.id, asset).toBe(s.variantId);
      expect(map[s.articleNumber], asset).toBe(asset);
      expect(s.origin, asset).toBe("Hersteller/Abfüller");
      expect(s.imageUrl, asset).toMatch(/^https:\/\//);
      expect(s.originalSha256, asset).toMatch(/^[0-9a-f]{64}$/);
      expect(s.rights.length, asset).toBeGreaterThan(10);
    }
    // Doppelte Artikelnummer 4912 (zwei Plassenburg-Sorten) darf kein Bild per Nummer erhalten
    expect(map["4912"]).toBeUndefined();
  });

  it.each([["2026-12b", 143], ["2026-12c", 30], ["2026-12d", 9]])("Bildimport %s: jedes Bild gehört genau zu seinem Artikel (auch bei doppelter Artikelnummer), Herkunft dokumentiert", (batch, count) => {
    const sources = JSON.parse(readFileSync(`assets/product-photos/SOURCES-${batch}.json`, "utf8")) as Record<string, { articleNumber: string; variantId: string; files: Array<{ imageUrl: string; originalSha256: string }>; rights: string; processing: string; delisted?: string }>;
    const map = imageMap as Record<string, string>;
    expect(Object.keys(sources).length).toBe(count);
    for (const [asset, s] of Object.entries(sources)) {
      if (s.delisted) { expect(catalogue.all().some((v) => v.id === s.variantId), asset).toBe(false); expect(Object.values(imageMap)).not.toContain(asset); continue; }
      const v = catalogue.bySlug(asset);
      expect(v?.id, asset).toBe(s.variantId);
      expect(v?.image?.asset, asset).toBe(asset);
      expect(map[s.variantId] ?? map[s.articleNumber], asset).toBe(asset);
      expect(s.files.length, asset).toBeGreaterThan(0);
      for (const f of s.files) { expect(f.imageUrl, asset).toMatch(/^https?:\/\//); expect(f.originalSha256, asset).toMatch(/^[0-9a-f]{64}$/); }
      expect(s.rights.length, asset).toBeGreaterThan(20);
      expect(s.processing.length, asset).toBeGreaterThan(10);
    }
  });

  it("Finale Freigaben 2026-12e: 14 Preislistenartikel + 3 Anfrage-Sorten, Herkunft und SHA-256 dokumentiert", () => {
    const sources = JSON.parse(readFileSync("assets/product-photos/SOURCES-2026-12e.json", "utf8")) as Record<string, { articleNumber?: string; variantId?: string; requestItem?: string; files: Array<{ imageUrl: string; originalSha256: string }>; rights: string; processing: string; approval: string }>;
    const map = imageMap as Record<string, string>;
    const entries = Object.entries(sources);
    expect(entries.filter(([, s]) => s.variantId)).toHaveLength(14);
    expect(entries.filter(([, s]) => s.requestItem)).toHaveLength(3);
    for (const [key, s] of entries) {
      const asset = key.split("#")[0];
      expect(s.files[0].originalSha256, key).toMatch(/^[0-9a-f]{64}$/);
      expect(s.files[0].imageUrl, key).toMatch(/^https?:\/\//);
      expect(s.approval.length, key).toBeGreaterThan(10);
      expect(s.rights.length, key).toBeGreaterThan(20);
      if (s.requestItem) { expect(requestItems.find((i) => i.key === s.requestItem)?.image?.asset, key).toBe(asset); continue; }
      const v = catalogue.all().find((x) => x.id === s.variantId)!;
      expect(map[v.articleNumber], key).toBe(asset);
      expect(v.image?.asset, key).toBe(asset);
    }
    // 1325 teilt das pixelidentische Bild von 1326 – bleibt aber ein eigener Artikel mit eigener Nummer
    const [still, extra] = ["1325", "1326"].map((n) => catalogue.byArticleNumber(n)[0]);
    expect(still.id).not.toBe(extra.id);
    expect(still.image?.asset).toBe(extra.image?.asset);
  });

  it("Bildabdeckung: 275 von 276 Preislistenartikeln, nur 606 (Perle) bewusst ohne Foto", () => {
    const without = catalogue.all().filter((v) => !v.image).map((v) => v.articleNumber);
    expect(catalogue.all()).toHaveLength(276);
    expect(without).toEqual(["606"]);
  });

  it("Shui (9311): kleines Original wird nicht hochskaliert", () => {
    const img = catalogue.byArticleNumber("9311")[0].image!;
    expect(img.w).toBe(img.smW);
    expect(Math.round(img.w / img.aspect)).toBeLessThanOrEqual(350);
  });

  it("Bildhinweise: Gruppenmotiv 2046 und Etikett 1325 werden angezeigt, Harfensekt (101) bestätigt", () => {
    expect(catalogue.byArticleNumber("2046")[0].image?.note).toMatch(/rechte 0,7-l-Glasflasche/);
    expect(catalogue.byArticleNumber("1325")[0].image?.note).toMatch(/Extrastill/);
    // Q42: Inhaber bestätigt 01.01.2027, dass das Bild den Harfensekt zeigt → kein Abweichungshinweis mehr
    expect(catalogue.byArticleNumber("101")[0].image?.note).toBeUndefined();
  });

    it("Artikelnummer 4912: beide Plassenburg-Artikel tragen jeweils ihr eigenes Bild", () => {
    expect(catalogue.all().find((v) => v.id === "sb-4912-plassenburg-traube-rot-weiss")?.image?.asset).toBe("plassenburg-traube-rot-weiss-6x1l");
    expect(catalogue.all().find((v) => v.id === "sb-4912-plassenburg-johannisbeer-schwarz")?.image?.asset).toBe("plassenburg-johannisbeer-schwarz-6x1l");
  });
});

describe("Import: wiederholbar", () => {
  it("ein erneuter Import erzeugt identische Daten", () => {
    let hasPdftotext = true;
    try { execFileSync("pdftotext", ["-v"], { stdio: "ignore" }); } catch { hasPdftotext = false; }
    if (!hasPdftotext) return; // ohne poppler-utils nicht prüfbar – in docs/CATALOGUE-VALIDATION.md beschrieben
    const before = readFileSync("data/catalogue/variants.json", "utf8");
    execFileSync("node", ["scripts/import-pricelist.mjs"], { stdio: "ignore" });
    expect(readFileSync("data/catalogue/variants.json", "utf8")).toBe(before);
  });
});

describe("Inhaberkorrekturen (nur Anzeige, Preisliste unverändert)", () => {
  const C = corrections.corrections as Record<string, { set: Record<string, unknown>; listed: Record<string, unknown> }>;

  it("korrigiert nur freigegebene Anzeigefelder – nie Preis, Pfand, Quelle, Nummer oder Slug", () => {
    for (const [id, c] of Object.entries(C)) {
      const raw = all.find((v) => v.id === id)!;
      const v = catalogue.all().find((x) => x.id === id)!;
      expect(raw, id).toBeDefined();
      for (const k of Object.keys(c.set)) expect(["name", "material", "packCode", "packNote"], `${id}.${k}`).toContain(k);
      for (const [k, listed] of Object.entries(c.listed)) expect(raw[k as keyof VariantRecord], `${id}.${k} laut Preisliste`).toEqual(listed);
      expect([v.priceCents, v.depositCents, v.officialName, v.articleNumber, v.slug, v.source]).toEqual([raw.priceCents, raw.depositCents, raw.officialName, raw.articleNumber, raw.slug, raw.source]);
      expect(v.correction, id).not.toBeNull();
    }
    expect(() => applyCorrection(all[0], { set: { priceCents: 1 } as never, listed: {}, reason: "x", confirmed: "x" })).toThrow(/nicht korrigierbar/);
  });

  it("3904 Frankenbrunnen Gold: PET-Mehrweg angezeigt, 16,00 € und 3,10 € Pfand unverändert, Rohdaten Glas-MW", () => {
    const v = catalogue.byArticleNumber("3904")[0];
    expect(byArticle("3904")[0]).toMatchObject({ material: "glas", packCode: "Glas-MW", officialName: "Frankenbrunnen Gold 20x0,5" });
    expect(v).toMatchObject({ material: "pet", returnType: "mehrweg", packCode: "PET-MW", priceCents: 1600, depositCents: 310, quantity: 20, volumeMl: 500 });
    expect(materialLabel(v)).toBe("PET Mehrweg");
  });

  it("3428 = Classic Light (31,00 € / 3,42 €), 5424 = Landbier Dunkel, Weine ohne behauptete Flaschenform", () => {
    expect(catalogue.byArticleNumber("3428")[0]).toMatchObject({ name: "Fritz-Kola Classic Light", officialName: "Fritz-Kola Ohne Zucker 24x0,33", priceCents: 3100, depositCents: 342 });
    expect(catalogue.byArticleNumber("5424")[0].name).toBe("Aktien Landbier Dunkel");
    for (const n of ["22", "140", "30", "71", "72"]) {
      expect(catalogue.byArticleNumber(n)[0].packNote, n).toBeNull();
      expect(byArticle(n)[0].packNote, n).not.toBeNull();
    }
    expect(catalogue.byArticleNumber("101")[0]).toMatchObject({ name: "Harfensekt", priceCents: 2000 });
  });

  it("fritz: 3421, 3422, 3424 unverändert; kein Super Zero", () => {
    for (const n of ["3421", "3422", "3424"]) { expect(catalogue.byArticleNumber(n)[0].correction, n).toBeNull(); expect(catalogue.byArticleNumber(n)[0].image, n).not.toBeNull(); }
    expect([...catalogue.all(), ...requestItems].map((v) => `${v.name} ${"officialName" in v ? v.officialName : ""}`).join("|").toLowerCase()).not.toMatch(/super ?zero/);
  });
});

describe("Anfrage-Sorten (nicht in der Preisliste, nicht bestellbar)", () => {
  it("drei fritz-Sorten mit Foto, ohne Preis/Pfand/Artikelnummer und ohne Kollision mit Katalog-IDs", () => {
    expect(requestItems.map((i) => i.name).sort()).toEqual(["fritz-limo apfel-kirsch-holunder", "fritz-limo honigmelone", "mischmasch kola + orange"]);
    const ids = new Set(catalogue.all().flatMap((v) => [v.id, v.slug, v.articleNumber]));
    for (const i of requestData.items) {
      expect(Object.keys(i), i.key).not.toEqual(expect.arrayContaining(["priceCents"]));
      for (const k of ["priceCents", "depositCents", "articleNumber", "id", "quantity"]) expect(i, i.key).not.toHaveProperty(k);
      expect(ids.has(i.key), i.key).toBe(false);
      expect(i.volumeMl).toBe(330);
    }
    for (const i of requestItems) expect(i.image, i.key).not.toBeNull();
  });

  it("erscheinen nur bei den fritz-Artikeln", () => {
    expect(requestItemsFor(["3421"])).toHaveLength(3);
    expect(requestItemsFor(["1014", "3904"])).toHaveLength(0);
  });
});
