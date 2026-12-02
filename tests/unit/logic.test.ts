import { describe, expect, it } from "vitest";
import { catalogue, toSummary } from "@/lib/catalogue";
import { normalize, searchVariants } from "@/lib/catalogue/search";
import { applyFilters, defaultFilters, filtersFromParams, indexItems, paramsFromFilters, sortItems } from "@/components/shop/filters";
import { checkPostcode, deliveryAreas, mailto, site } from "@/lib/site";
import { categories } from "@/data/categories";

const items = catalogue.all().map(toSummary);
const indexed = indexItems(items);

describe("Suche", () => {
  it("normalisiert Umlaute, ß und Apostrophe", () => {
    expect(normalize("Mönchshof")).toBe("moenchshof");
    expect(normalize("Weißbier")).toBe("weissbier");
    expect(normalize("Maisel’s")).toBe("maisels");
  });
  it.each([["Mönchshof"], ["moenchshof"], ["monchshof"]])("findet Mönchshof über „%s“", (q) => {
    expect(searchVariants(items, q).some((v) => v.brand === "Mönchshof")).toBe(true);
  });
  it("findet Artikel über die exakte Artikelnummer zuerst", () => {
    expect(searchVariants(items, "5425")[0].name).toBe("Bayreuther Hell");
  });
  it("findet Marken und kombinierte Begriffe", () => {
    expect(searchVariants(items, "adelholzener sanft").every((v) => v.brand === "Adelholzener")).toBe(true);
    expect(searchVariants(items, "maisels").length).toBeGreaterThan(0);
    expect(searchVariants(items, "xyzunbekannt")).toHaveLength(0);
    expect(searchVariants(items, "   ")).toHaveLength(0);
  });
});

describe("Filter", () => {
  it("Standardfilter zeigt alles", () => expect(applyFilters(indexed, defaultFilters)).toHaveLength(274));
  it("Kategorie, Material und Pfandart kombinieren", () => {
    const r = applyFilters(indexed, { ...defaultFilters, category: "wasser", material: ["pet"], returnType: ["einweg"] });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((v) => v.category === "wasser" && v.material === "pet" && v.returnType === "einweg")).toBe(true);
  });
  it("„Ohne Alkohol“ blendet Bier, Wein und Spirituosen aus", () => {
    const r = applyFilters(indexed, { ...defaultFilters, alcoholFree: true });
    expect(r.some((v) => ["beer", "beer-mix", "light-beer", "wine", "spirits"].includes(v.alcohol))).toBe(false);
    expect(r.some((v) => v.alcohol === "alcohol-free-beer")).toBe(true);
  });
  it("sortiert nach Preis und Name", () => {
    const up = sortItems(indexed, "preis-auf", "");
    expect(up[0].priceCents).toBeLessThanOrEqual(up[up.length - 1].priceCents);
    const az = sortItems(indexed, "name", "");
    expect(az[0].name.localeCompare(az[1].name, "de")).toBeLessThanOrEqual(0);
  });
  it("URL-Zustand ist verlustfrei und verwirft ungültige Werte", () => {
    const valid = { categories: categories.map((c) => c.slug), brands: catalogue.brands() };
    const f = { ...defaultFilters, category: "bier" as const, q: "hell", brands: ["Bayreuther"], sizes: [500], material: ["glas" as const], returnType: ["mehrweg" as const], alcoholFree: false, sort: "preis-auf" as const };
    expect(filtersFromParams(new URLSearchParams(paramsFromFilters(f)), valid)).toEqual(f);
    const bad = filtersFromParams(new URLSearchParams("kategorie=<script>&marke=Nope&sort=x&groesse=abc&material=stahl"), valid);
    expect(bad).toEqual(defaultFilters);
  });
});

describe("Liefergebiet", () => {
  it.each([["95444", "regular"], ["95448", "regular"], ["95463", "regular"], ["95500", "regular"], ["95473", "scheduled"], ["91289", "scheduled"], ["91257", "scheduled"], ["90402", "outside"], ["123", "invalid"], ["", "invalid"]])("PLZ %s → %s", (plz, status) => {
    expect(checkPostcode(plz).status).toBe(status);
  });
  it("91257 nennt Pegnitz und Zips", () => {
    const r = checkPostcode("91257");
    expect(r.status === "scheduled" && r.areas.map((a) => a.name).sort()).toEqual(["Pegnitz", "Zips"]);
  });
  it("Koordinaten liegen im Raum Bayreuth", () => {
    for (const a of deliveryAreas) {
      expect(a.lat).toBeGreaterThan(49.7); expect(a.lat).toBeLessThan(50.05);
      expect(a.lng).toBeGreaterThan(11.4); expect(a.lng).toBeLessThan(11.8);
    }
  });
});

describe("Kontakt", () => {
  it("mailto kodiert Betreff und Text", () => {
    expect(mailto("Anfrage: Bier & Wasser", "Zeile 1\nZeile 2")).toBe(`mailto:${site.email}?subject=Anfrage%3A%20Bier%20%26%20Wasser&body=Zeile%201%0AZeile%202`);
  });
});
