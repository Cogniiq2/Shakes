import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { catalogue, toSummary } from "@/lib/catalogue";
import { normalize, searchVariants } from "@/lib/catalogue/search";
import { applyFilters, defaultFilters, filtersFromParams, indexItems, paramsFromFilters, sortItems } from "@/components/shop/filters";
import { checkPostcode, mailto, site } from "@/lib/site";
import { centre, cityFeeLabel, cityPlace, deliveryTerms, deliverySummary, distanceKm, edgePlaces, emptiesFeeLabel, feeLine, leadTimeText, nearFeeLabel, places, scheduleText, surroundingPlaces, windowLabel } from "@/lib/delivery";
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
  it("Standardfilter zeigt alles", () => expect(applyFilters(indexed, defaultFilters)).toHaveLength(276));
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
  it("Umkreis bis 10 km (Gebühr laut Preisliste) und weiter entfernte Orte sind sauber getrennt", () => {
    for (const p of surroundingPlaces()) expect(distanceKm(centre, p)).toBeLessThanOrEqual(10);
    for (const p of edgePlaces()) expect(distanceKm(centre, p)).toBeGreaterThan(10);
  });
  it("Koordinaten liegen im Raum Bayreuth, PLZ sind fünfstellig", () => {
    for (const a of [cityPlace, ...places]) {
      expect(a.lat).toBeGreaterThan(49.7); expect(a.lat).toBeLessThan(50.1);
      expect(a.lng).toBeGreaterThan(11.3); expect(a.lng).toBeLessThan(11.9);
      for (const plz of a.postcodes) expect(plz).toMatch(/^\d{5}$/);
    }
  });
});

describe("Lieferkonditionen (Preisliste 01/2027)", () => {
  it("entsprechen exakt der Preisliste", () => {
    // „Alle Preise inkl. MWST., 2,50€ Liefergebühr innerhalb Bayeuth, bis 10km 5€“
    expect(deliveryTerms.city.feeCents).toBe(250);
    expect(deliveryTerms.feeTable).toEqual([{ upToKm: 10, feeCents: 500 }]);
    // „Preise gelten bei Lieferung ab drei Kästen.“
    expect(deliveryTerms.minCrates).toBe(3);
    // „Bei Leergutabholung ohne Lieferung neuer Ware müssen wir eine Gebühr von 5€ erheben“
    expect(deliveryTerms.emptiesPickupOnlyFeeCents).toBe(500);
    // „Lieferzeit 1-2 Werktage“
    expect(deliveryTerms.leadTime).toEqual({ min: 1, max: 2, unit: "workdays" });
    expect([cityFeeLabel, nearFeeLabel, emptiesFeeLabel].map((s) => s.replace(/\s/gu, " "))).toEqual(["2,50 €", "5 €", "5 €"]);
    expect(feeLine.replace(/\s/gu, " ")).toBe("Bayreuth 2,50 € · bis 10 km 5 € · darüber auf Anfrage");
  });
  it("übernimmt die übrigen bestätigten Werte unverändert und erfindet keine Gebühr über 10 km", () => {
    // Lieferzeiten bestätigt 31.12.2026: Mo–Do 8–16 Uhr, Fr 8–14 Uhr
    expect(deliveryTerms.schedule.map((s) => [s.short, s.from, s.to])).toEqual([["Mo–Do", "8:00", "16:00"], ["Fr", "8:00", "14:00"]]);
    expect(scheduleText).toBe("Montag bis Donnerstag 8:00–16:00 Uhr, Freitag 8:00–14:00 Uhr");
    expect(windowLabel).toBe("Mo–Do 8:00–16:00 · Fr 8:00–14:00 Uhr");
    expect(deliveryTerms.radius.km).toBe(15);
    expect(deliveryTerms.payment.card).toBe("planned");
    expect(deliveryTerms.beyondTable).toBe("auf Anfrage");
    expect(leadTimeText()).toBe("innerhalb von 1–2 Werktagen");
    expect(deliverySummary()).not.toMatch(/ohne Liefergebühr|kostenlos|frei Haus/);
  });
  it("keine Seite verspricht mehr eine kostenlose Lieferung oder die alte Staffel", () => {
    const files = execSync("git ls-files app components lib", { encoding: "utf8" }).split("\n").filter((f) => /\.(tsx?|mdx?)$/.test(f));
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      // „Gesamt ohne Liefergebühr“ ist eine korrekte Summe ohne feste Gebühr, kein Versprechen
      expect(src, f).not.toMatch(/(?<!Gesamt )ohne Liefergebühr|5[–-]15 ?€|5 bis 15 Euro|ab zwei Kästen|ab 2 Kästen/);
    }
  });
});

describe("Unternehmensdaten", () => {
  it("entsprechen den bestätigten Angaben", () => {
    expect(company.managingDirectors).toEqual(["Achim Schake", "Markus Volz"]);
    expect(company.register).toEqual({ court: "Amtsgericht Bayreuth", number: "HRB 8755" });
    expect(company.address.postalCode).toBe("95463");
    expect(company.email).toBe("info@schakesbier.de");
    expect(company.phone.href).toBe("tel:+4992180025432");
  });
  it("übernimmt nichts Unbestätigtes", () => {
    expect(company.vatId).toBeNull(); // bestätigt: noch nicht zugeteilt
    expect(company.economicId).toBeNull();
    // Firmierung am 01.01.2027 von Markus Volz bestätigt
    expect([company.legalName, company.legalNameConfirmed]).toEqual(["Getränke Service Schake & Volz GmbH", true]);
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
