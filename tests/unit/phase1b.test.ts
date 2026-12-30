import { domainToUnicode } from "node:url";
import { describe, expect, it } from "vitest";
import { catalogue, toSummary } from "@/lib/catalogue";
import { categories } from "@/data/categories";
import { collections } from "@/data/collections";
import { parseSiteOrigin, SiteConfigError } from "@/lib/config";
import { features } from "@/lib/features";
import { editDistance, searchVariants } from "@/lib/catalogue/search";
import { applyFilters, defaultFilters, filtersFromParams, indexItems, paramsFromFilters } from "@/components/shop/filters";
import { addEntry, mailtoHref, MAILTO_MAX_LENGTH, MAX_QTY, parseStored, removeEntry, setEntryQty, summarize, toText } from "@/lib/shortlist/model";
import { businessEnquiryBody, businessEnquirySubject } from "@/lib/enquiry";
import { planBeverages } from "@/lib/planner";
import { deliveryTermsText } from "@/components/sections/DeliveryTerms";
import { track, registerAnalyticsSink } from "@/lib/analytics";

const items = catalogue.all().map(toSummary);
const byId = new Map(items.map((v) => [v.id, v]));
const art = (n: string) => items.find((v) => v.articleNumber === n)!;

describe("Domain-Konfiguration", () => {
  it("Vorschau ohne Angabe nutzt localhost, Produktion verlangt eine bestätigte Domain", () => {
    expect(parseSiteOrigin(undefined, false)).toBe("http://localhost:3000");
    expect(() => parseSiteOrigin(undefined, true)).toThrow(SiteConfigError);
    expect(() => parseSiteOrigin("", true)).toThrow(SiteConfigError);
  });
  it("normalisiert und akzeptiert nur reine https-Origins", () => {
    expect(parseSiteOrigin("https://WWW.Example.de/", true)).toBe("https://www.example.de");
    for (const bad of ["http://www.example.de", "https://www.example.de/pfad", "https://www.example.de?x=1", "https://user:pw@example.de", "example.de", "javascript:alert(1)", "https://shakes.workers.dev", "https://localhost", "https://www.example.de:8443"]) {
      expect(() => parseSiteOrigin(bad, true), bad).toThrow(SiteConfigError);
    }
  });
  it("wandelt Umlaut-Domains in Punycode", () => {
    const origin = parseSiteOrigin("https://www.getränke-beispiel.de", true);
    expect(origin).toMatch(/^https:\/\/www\.xn--getrnke-beispiel-[a-z0-9]+\.de$/);
    expect(domainToUnicode(new URL(origin).hostname)).toBe("www.getränke-beispiel.de");
    // Unicode- und Punycode-Schreibweise ergeben denselben Origin
    expect(parseSiteOrigin(origin, true)).toBe(origin);
  });
});

describe("Freigaben", () => {
  it("nur Bestätigtes ist aktiv", () => {
    expect(features.planner).toBe(true); // Veranstaltungsangebot vom Kunden bestätigt
    expect(features.reviews).toBe(false);
    expect(features.analytics).toBe(false);
    expect(deliveryTermsText()).toMatch(/ab drei Kästen/);
    expect(deliveryTermsText()).toMatch(/2,50\s€/);
    expect(deliveryTermsText()).not.toMatch(/4,95|ohne Liefergebühr/);
  });
  it("Messung ist ohne Freigabe wirkungslos", () => {
    let calls = 0;
    registerAnalyticsSink(() => { calls++; });
    track("phone_click");
    expect(calls).toBe(0);
  });
});

describe("Routen und Kollektionen", () => {
  it("kein Artikel-Slug kollidiert mit Kategorie- oder Sonderpfaden", () => {
    const reserved = new Set([...categories.map((c) => c.slug), "vergleich", "auswahl"]);
    expect(catalogue.all().filter((v) => reserved.has(v.slug))).toEqual([]);
  });
  it("jede Kategorie hat Titel, Einleitung und Artikel", () => {
    for (const c of categories) {
      expect(c.seoTitle.length).toBeGreaterThan(10);
      expect(c.intro.length).toBeGreaterThan(0);
      expect(catalogue.inCategory(c.slug).length).toBeGreaterThan(0);
    }
    expect(new Set(categories.map((c) => c.seoTitle)).size).toBe(categories.length);
  });
  it("Kollektionen verweisen nur auf vorhandene Artikel und behaupten keine Verkaufsränge", () => {
    expect(new Set(collections.map((c) => c.slug)).size).toBe(collections.length);
    for (const c of collections) {
      expect(c.articles.length).toBeGreaterThanOrEqual(5);
      expect(new Set(c.articles).size).toBe(c.articles.length);
      for (const a of c.articles) expect(catalogue.byArticleNumber(a).length, `${c.slug} ${a}`).toBeGreaterThan(0);
      expect(`${c.title} ${c.line} ${c.purpose} ${c.body.join(" ")}`.toLowerCase()).not.toMatch(/bestseller|meistverkauft|beliebtest|paketpreis|rabatt|mischkasten\b(?! )/);
    }
  });
});

describe("Suche mit Tippfehlern", () => {
  it("Editierdistanz inkl. Buchstabendreher", () => {
    expect(editDistance("bayreuther", "bayreuhter", 2)).toBe(1);
    expect(editDistance("kulmbacher", "kulmbcher", 2)).toBe(1);
    expect(editDistance("wasser", "bier", 1)).toBeGreaterThan(1);
  });
  it.each([["Bayreuhter", "Bayreuther"], ["Adelholzner", "Adelholzener"], ["Kulmbcher", "Kulmbacher"], ["Gerolstiner", "Gerolsteiner"], ["Apfelschrole", "Adelholzener"]])("„%s“ findet %s", (q, brand) => {
    expect(searchVariants(items, q).some((v) => v.brand === brand)).toBe(true);
  });
  it("exakte Treffer haben Vorrang und kurze Begriffe bleiben exakt", () => {
    expect(searchVariants(items, "Jever").every((v) => v.brand === "Jever")).toBe(true);
    expect(searchVariants(items, "xyz")).toHaveLength(0);
    expect(searchVariants(items, "5425")).toHaveLength(1);
  });
  it("Synonyme: Helles, Hefeweizen, stilles Wasser", () => {
    expect(searchVariants(items, "Helles").length).toBeGreaterThan(3);
    expect(searchVariants(items, "Hefeweizen").length).toBeGreaterThan(0);
  });
});

describe("Neue Filter", () => {
  const indexed = indexItems(items);
  it("Preisgrenze und Region", () => {
    const r = applyFilters(indexed, { ...defaultFilters, maxPrice: 1500, regional: true });
    expect(r.every((v) => v.priceCents <= 1500 && v.regionalOrigin)).toBe(true);
    expect(applyFilters(indexed, { ...defaultFilters, regional: true }).length).toBeGreaterThan(20);
  });
  it("Ansicht, Preis und Region stehen verlustfrei in der URL; ungültige Preise werden verworfen", () => {
    const valid = { categories: categories.map((c) => c.slug), brands: catalogue.brands() };
    const f = { ...defaultFilters, view: "liste" as const, maxPrice: 2000, regional: true };
    expect(filtersFromParams(new URLSearchParams(paramsFromFilters(f)), valid)).toEqual(f);
    expect(filtersFromParams(new URLSearchParams("preis=1&ansicht=<x>"), valid)).toEqual(defaultFilters);
  });
});

describe("Merkliste", () => {
  it("verwirft beschädigte oder manipulierte Speicherinhalte", () => {
    for (const raw of [null, "", "{", "null", "{}", "[1,2]", '[{"id":"<script>","qty":1}]', '[{"id":7}]', "x".repeat(30_000)]) expect(parseStored(raw)).toEqual([]);
    const parsed = parseStored(JSON.stringify([{ id: "sb-5425", qty: 500, p: 2400 }, { id: "sb-5425", qty: 1 }, { id: "sb-1013", qty: -3, p: "x" }]));
    expect(parsed).toEqual([{ id: "sb-5425", qty: MAX_QTY, p: 2400 }, { id: "sb-1013", qty: 1, p: 0 }]);
  });
  it("hinzufügen, Menge ändern, entfernen", () => {
    const hell = art("5425");
    let list = addEntry([], hell, 2);
    list = addEntry(list, hell);
    expect(list).toEqual([{ id: hell.id, qty: 3, p: 2500 }]);
    list = setEntryQty(list, hell.id, 0);
    expect(list[0].qty).toBe(1);
    expect(removeEntry(list, hell.id)).toEqual([]);
  });
  it("rechnet in ganzen Cent, Pfand getrennt, fehlendes Pfand nie als 0 ausgewiesen", () => {
    const wine = items.find((v) => v.depositCents === null)!;
    const s = summarize([{ id: art("5425").id, qty: 2, p: 2500 }, { id: art("1014").id, qty: 3, p: 1300 }, { id: wine.id, qty: 1, p: wine.priceCents }], byId);
    expect(s.goodsCents).toBe(2 * 2500 + 3 * 1300 + wine.priceCents);
    expect(s.depositCents).toBe(2 * 310 + 3 * 330);
    expect(s.linesWithoutDeposit).toBe(1);
    expect(s.units).toBe(6);
    expect(Number.isInteger(s.goodsCents) && Number.isInteger(s.depositCents)).toBe(true);
    const text = toText(s, "01.01.2027");
    expect(text).toContain("2 × Bayreuther Hell, 20 × 0,5 L (Art.-Nr. 5425)");
    expect(text).toContain("unverbindliche Anfrage");
    expect(text).not.toMatch(/Bestellnummer|bestellt|Bestellung wurde/i);
  });
  it("entfernte Artikel und geänderte Preise werden offen ausgewiesen", () => {
    const s = summarize([{ id: "sb-gibt-es-nicht", qty: 1, p: 100 }, { id: art("5425").id, qty: 1, p: 2400 }], byId);
    expect(s.missing).toEqual(["sb-gibt-es-nicht"]);
    expect(s.lines[0].priceChangedFrom).toBe(2400);
    expect(s.goodsCents).toBe(2500);
  });
  it("zu lange Entwürfe erzeugen keinen mailto-Link (Kopier-Fallback)", () => {
    const many = items.slice(0, 40).map((v) => ({ id: v.id, qty: 2, p: v.priceCents }));
    const long = toText(summarize(many, byId), "01.01.2027");
    expect(mailtoHref("info@example.de", "Anfrage", long)).toBeNull();
    const short = mailtoHref("info@example.de", "Anfrage", toText(summarize(many.slice(0, 3), byId), "01.01.2027"))!;
    expect(short.length).toBeLessThanOrEqual(MAILTO_MAX_LENGTH);
    expect(short.startsWith("mailto:info@example.de?subject=Anfrage&body=")).toBe(true);
  });
});

describe("Geschäftskundenanfrage", () => {
  const base = { type: "Gastronomie", headcount: "26–50", interests: ["Bier", "Mineralwasser"], quantity: "10 Kästen", rhythm: "wöchentlich", place: "95444 Bayreuth", company: "Muster GmbH", name: "Erika Muster", phone: "", notes: "Anlieferung über den Hof" };
  it("baut einen lesbaren Entwurf ohne leere Zeilen für fehlende Angaben", () => {
    const body = businessEnquiryBody(base);
    expect(body).toContain("Gäste / Plätze (ca.): 26–50");
    expect(body).toContain("Interesse an: Bier, Mineralwasser");
    expect(body).not.toContain("Telefon für Rückfragen:");
    expect(body).toContain("unverbindliches Angebot");
  });
  it("Zeilenumbrüche können keine zusätzlichen Kopfzeilen einschleusen", () => {
    const subject = businessEnquirySubject({ type: "Büro", company: "Muster\r\nBcc: boese@example.com" });
    expect(subject).not.toMatch(/[\r\n]/);
    const href = mailtoHref("info@example.de", subject, businessEnquiryBody({ ...base, name: "A\nBcc: x@y.z" }))!;
    expect(href).not.toMatch(/[\r\n]/);
    expect(href.split("?")[0]).toBe("mailto:info@example.de");
    expect(href.match(/[?&](bcc|cc|to)=/i)).toBeNull();
  });
});

describe("Getränkeplaner", () => {
  it("rechnet nachvollziehbar und rundet Kästen auf", () => {
    const r = planBeverages({ guests: 30, hours: 5, warm: false, waterShare: 0.6 });
    expect(r.totalLitres).toBe(49.5); // 30 × (0,5 + 4 × 0,25) × 1,1
    expect(r.waterLitres + r.softLitres).toBeCloseTo(r.totalLitres, 1);
    expect(r.waterCrates).toBe(Math.ceil(r.waterLitres / 9));
    expect(planBeverages({ guests: 30, hours: 5, warm: true, waterShare: 0.6 }).totalLitres).toBeGreaterThan(r.totalLitres);
  });
  it("begrenzt unsinnige Eingaben", () => {
    const r = planBeverages({ guests: -5, hours: 99, warm: false, waterShare: 7 });
    expect(r.totalLitres).toBeGreaterThan(0);
    expect(r.softLitres).toBe(0);
  });
});
