import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { catalogue, toSummary } from "@/lib/catalogue";
import { normalize, searchVariants } from "@/lib/catalogue/search";
import { applyFilters, defaultFilters, filtersFromParams, indexItems, paramsFromFilters, sortItems } from "@/components/shop/filters";
import { checkPostcode, mailto, site } from "@/lib/site";
import { centre, cityPlace, deliveryTerms, distanceKm, edgePlaces, feeRangeLabel, leadTimeText, places, surroundingPlaces } from "@/lib/delivery";
import { company } from "@/lib/business";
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
  it.each([
    ["95444", "city"], ["95448", "city"], ["95 447", "city"],
    ["95463", "surrounding"], ["95500", "surrounding"],
    ["95473", "unconfirmed"], ["95466", "unconfirmed"], ["95460", "unconfirmed"], ["91257", "unconfirmed"], ["80331", "unconfirmed"],
    ["123", "invalid"], ["", "invalid"],
  ])("PLZ %s → %s", (plz, status) => {
    expect(checkPostcode(plz).status).toBe(status);
  });
  it("Bindlach ist Umland, nicht Stadtgebiet", () => {
    const r = checkPostcode("95463");
    expect(r.status === "surrounding" && r.places.map((p) => p.name)).toContain("Bindlach");
  });
  it("geteilte PLZ mit Randort wird nicht automatisch zugesagt", () => {
    const r = checkPostcode("95473");
    expect(r.status).toBe("unconfirmed");
    expect(r.status === "unconfirmed" && r.places.length).toBeGreaterThan(1);
  });
  it("unbekannte PLZ verspricht keine Lieferung", () => {
    const r = checkPostcode("80331");
    expect(r.status === "unconfirmed" && r.places).toEqual([]);
  });
  it("Umland liegt sicher innerhalb, Rand außerhalb der Sicherheitsgrenze", () => {
    for (const p of surroundingPlaces()) expect(distanceKm(centre, p)).toBeLessThanOrEqual(12);
    for (const p of edgePlaces()) expect(distanceKm(centre, p)).toBeGreaterThan(12);
  });
  it("Koordinaten liegen im Raum Bayreuth, PLZ sind fünfstellig", () => {
    for (const a of [cityPlace, ...places]) {
      expect(a.lat).toBeGreaterThan(49.7); expect(a.lat).toBeLessThan(50.1);
      expect(a.lng).toBeGreaterThan(11.3); expect(a.lng).toBeLessThan(11.9);
      for (const plz of a.postcodes) expect(plz).toMatch(/^\d{5}$/);
    }
  });
});

describe("Lieferkonditionen (vom Kunden bestätigt)", () => {
  it("entsprechen den bestätigten Werten", () => {
    expect(deliveryTerms.minCrates).toBe(2);
    expect(deliveryTerms.city.feeCents).toBe(0);
    expect(deliveryTerms.surrounding.feeMinCents).toBe(500);
    expect(deliveryTerms.surrounding.feeMaxCents).toBe(1500);
    expect(deliveryTerms.window).toEqual({ from: "7:30", to: "16:00" });
    expect(deliveryTerms.radius.km).toBe(15);
    expect(deliveryTerms.payment.card).toBe("planned");
    expect(feeRangeLabel.replace(/\s/gu, " ")).toBe("5–15 €");
  });
  it("erfindet keine Gebührenzonen und keine Werktage", () => {
    expect(deliveryTerms.feeTable).toBeNull();
    expect(deliveryTerms.leadTime.unit).toBe("unspecified");
    expect(leadTimeText()).not.toMatch(/Werktag/);
  });
});

describe("Unternehmensdaten", () => {
  it("entsprechen den bestätigten Angaben", () => {
    expect(company.managingDirectors).toEqual(["Achim Schake", "Markus Volz"]);
    expect(company.register).toEqual({ court: "Amtsgericht Bayreuth", number: "HRB 8755" });
    expect(company.address.postalCode).toBe("95463");
    expect(company.email).toBe("info@getraenkeservice-bayreuth.de");
    expect(company.phone.href).toBe("tel:+4992180025432");
  });
  it("übernimmt nichts Unbestätigtes", () => {
    expect(company.vatId).toBeNull(); // bestätigt: noch nicht zugeteilt
    expect(company.economicId).toBeNull();
    expect(company.legalNameConfirmed).toBe(false);
    expect(company.social).toEqual([]);
    expect(company.logo).toBe("/brand/schake-volz-logo.png"); // offizielles Logo geliefert 2026-12-18
  });
});

describe("Kontakt", () => {
  it("mailto kodiert Betreff und Text", () => {
    expect(mailto("Anfrage: Bier & Wasser", "Zeile 1\nZeile 2")).toBe(`mailto:${site.email}?subject=Anfrage%3A%20Bier%20%26%20Wasser&body=Zeile%201%0AZeile%202`);
  });
});

describe("Impressum-Steuerangaben", () => {
  it("nur zugeteilte Identifikationsnummern im richtigen Format, keine Steuernummer", () => {
    if (company.vatId) expect(company.vatId).toMatch(/^DE\d{9}$/);
    if (company.economicId) expect(company.economicId).toMatch(/^DE\d{9}-\d{5}$/);
    const src = readFileSync("app/impressum/page.tsx", "utf8") + readFileSync("lib/business.ts", "utf8");
    expect(src).not.toMatch(/steuernummer\s*[:=]/i);
    expect(src).not.toMatch(/\b\d{3}\/\d{3}\/\d{5}\b/); // bayerisches Steuernummer-Format
  });
});
