import type { CategorySlug, VariantSummary } from "@/lib/catalogue/types";
import { haystack, matches, matchesExact, normalize } from "@/lib/catalogue/search";
import { isAlcoholic, unitPriceCents } from "@/lib/catalogue/format";

export type SortKey = "empfohlen" | "name" | "preis-auf" | "preis-ab" | "literpreis";

export interface Filters {
  q: string;
  category: CategorySlug | "alle";
  sub: string;
  brands: string[];
  sizes: number[];
  material: Array<"glas" | "pet">;
  returnType: Array<"mehrweg" | "einweg">;
  alcoholFree: boolean;
  /** Nur Marken mit regionaler Herkunftsangabe */
  regional: boolean;
  /** Höchstpreis je Gebinde in Cent (null = kein Limit) */
  maxPrice: number | null;
  sort: SortKey;
  view: ViewMode;
}
export type ViewMode = "raster" | "liste";
export const PRICE_STEPS = [1500, 2000, 2500] as const;

export const defaultFilters: Filters = { q: "", category: "alle", sub: "", brands: [], sizes: [], material: [], returnType: [], alcoholFree: false, regional: false, maxPrice: null, sort: "empfohlen", view: "raster" };

export const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "empfohlen", label: "Empfohlen" },
  { value: "name", label: "Name A–Z" },
  { value: "preis-auf", label: "Preis aufsteigend" },
  { value: "preis-ab", label: "Preis absteigend" },
  { value: "literpreis", label: "Literpreis aufsteigend" },
];

export interface Indexed extends VariantSummary {
  _hay: string;
  _rank: number;
}
export const indexItems = (items: VariantSummary[]): Indexed[] => items.map((v, i) => ({ ...v, _hay: haystack(v), _rank: i }));

type Skip = "brands" | "sizes" | "material" | "returnType" | null;

/** Filtert die Liste; `skip` lässt eine Facette aus (für Treffer-Zähler je Facette). */
export function applyFilters(list: Indexed[], f: Filters, skip: Skip = null): Indexed[] {
  const q = normalize(f.q);
  const numeric = /^\d+$/.test(q);
  // Tippfehler-Toleranz nur, wenn die exakte Suche im gesamten Katalog nichts findet
  const match = q && !numeric && !list.some((p) => matchesExact(p._hay, f.q)) ? matches : matchesExact;
  return list.filter((p) => {
    if (f.category !== "alle" && p.category !== f.category) return false;
    if (f.sub && p.subcategory !== f.sub) return false;
    if (q) {
      if (numeric ? !p.articleNumber.startsWith(q) : !match(p._hay, f.q)) return false;
    }
    if (skip !== "brands" && f.brands.length && !f.brands.includes(p.brand)) return false;
    if (skip !== "sizes" && f.sizes.length && !f.sizes.includes(p.volumeMl)) return false;
    if (skip !== "material" && f.material.length && !f.material.includes(p.material)) return false;
    if (skip !== "returnType" && f.returnType.length && !(p.returnType && f.returnType.includes(p.returnType))) return false;
    if (f.alcoholFree && isAlcoholic(p)) return false;
    if (f.regional && !p.regionalOrigin) return false;
    if (f.maxPrice !== null && p.priceCents > f.maxPrice) return false;
    return true;
  });
}

export function sortItems(list: Indexed[], sort: SortKey, q: string): Indexed[] {
  const out = [...list];
  const nq = normalize(q);
  switch (sort) {
    case "name": return out.sort((a, b) => a.name.localeCompare(b.name, "de") || a.volumeMl - b.volumeMl);
    case "preis-auf": return out.sort((a, b) => a.priceCents - b.priceCents);
    case "preis-ab": return out.sort((a, b) => b.priceCents - a.priceCents);
    case "literpreis": return out.sort((a, b) => unitPriceCents(a) - unitPriceCents(b));
    default:
      // Exakte Artikelnummer zuerst, dann Produkte mit Foto, sonst Reihenfolge der Preisliste
      return out.sort((a, b) => Number(b.articleNumber === nq) - Number(a.articleNumber === nq) || Number(!!b.image) - Number(!!a.image) || a._rank - b._rank);
  }
}

export const activeFilterCount = (f: Filters) => f.brands.length + f.sizes.length + f.material.length + f.returnType.length + (f.alcoholFree ? 1 : 0) + (f.regional ? 1 : 0) + (f.maxPrice !== null ? 1 : 0);

/* ——— URL ↔ Filter (teilbare Zustände) ——— */
export function filtersFromParams(sp: URLSearchParams, valid: { categories: string[]; brands: string[] }): Filters {
  const list = (k: string) => (sp.get(k) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const cat = sp.get("kategorie") ?? "";
  const sort = sp.get("sort") as SortKey | null;
  return {
    q: (sp.get("q") ?? "").slice(0, 80),
    category: valid.categories.includes(cat) ? (cat as CategorySlug) : "alle",
    sub: (sp.get("sub") ?? "").replace(/[^a-z-]/g, ""),
    brands: list("marke").filter((b) => valid.brands.includes(b)),
    sizes: list("groesse").map(Number).filter((n) => Number.isInteger(n) && n > 0),
    material: list("material").filter((m): m is "glas" | "pet" => m === "glas" || m === "pet"),
    returnType: list("pfand").filter((m): m is "mehrweg" | "einweg" => m === "mehrweg" || m === "einweg"),
    alcoholFree: sp.get("alkoholfrei") === "1",
    regional: sp.get("region") === "1",
    maxPrice: (PRICE_STEPS as readonly number[]).includes(Number(sp.get("preis"))) ? Number(sp.get("preis")) : null,
    view: sp.get("ansicht") === "liste" ? "liste" : "raster",
    sort: sort && sortOptions.some((o) => o.value === sort) ? sort : "empfohlen",
  };
}

export function paramsFromFilters(f: Filters): string {
  const p = new URLSearchParams();
  if (f.category !== "alle") p.set("kategorie", f.category);
  if (f.sub) p.set("sub", f.sub);
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.brands.length) p.set("marke", f.brands.join(","));
  if (f.sizes.length) p.set("groesse", f.sizes.join(","));
  if (f.material.length) p.set("material", f.material.join(","));
  if (f.returnType.length) p.set("pfand", f.returnType.join(","));
  if (f.alcoholFree) p.set("alkoholfrei", "1");
  if (f.regional) p.set("region", "1");
  if (f.maxPrice !== null) p.set("preis", String(f.maxPrice));
  if (f.view !== "raster") p.set("ansicht", f.view);
  if (f.sort !== "empfohlen") p.set("sort", f.sort);
  return p.toString();
}
