import records from "@/data/catalogue/variants.json";
import imageMap from "@/data/catalogue/image-map.json";
import imageManifest from "@/data/product-images.json";
import corrections from "@/data/catalogue/owner-corrections.json";
import requestData from "@/data/catalogue/request-items.json";
import type { CatalogueRepository, CategorySlug, CorrectableField, OwnerCorrection, RequestItem, Variant, VariantImage, VariantRecord, VariantSummary } from "./types";

type Manifest = Record<string, { src: string; md: string; sm: string; aspect: number; w: number; mdW: number; smW: number }>;

/** Typische Flaschenhöhen (cm) – nur für die maßstäbliche Darstellung, keine Produktangabe */
function bottleHeight(r: VariantRecord): number {
  const l = r.volumeMl / 1000;
  if (r.material === "pet") return l >= 1.5 ? 32 : l >= 1 ? 30 : l >= 0.75 ? 27 : 21.5;
  if (l >= 1) return 31;
  if (l >= 0.7) return 29;
  if (l >= 0.5) return 25.5;
  if (l >= 0.33) return 22.5;
  return 19;
}

const CORRECTABLE: readonly CorrectableField[] = ["name", "material", "packCode", "packNote"];
const CORRECTIONS = corrections.corrections as unknown as Record<string, OwnerCorrection>;
const IMAGE_NOTES = corrections.imageNotes as Record<string, string>;

function imageFor(asset: string | undefined, note?: string): VariantImage | null {
  const img = asset ? (imageManifest as Manifest)[asset] : undefined;
  return asset && img ? { asset, ...img, ...(note ? { note } : {}) } : null;
}

/** Wendet eine dokumentierte Inhaberkorrektur an – ausschließlich auf freigegebene Anzeigefelder */
export function applyCorrection(r: VariantRecord, c: OwnerCorrection | undefined): VariantRecord {
  if (!c) return r;
  for (const k of Object.keys(c.set)) if (!CORRECTABLE.includes(k as CorrectableField)) throw new Error(`Korrektur ${r.id}: Feld „${k}“ ist nicht korrigierbar`);
  return { ...r, ...c.set };
}

function attach(raw: VariantRecord): Variant {
  const correction = CORRECTIONS[raw.id] ?? null;
  const r = applyCorrection(raw, correction ?? undefined);
  // Stabile Artikel-ID vor Artikelnummer: 4912 steht in der Preisliste für zwei verschiedene Produkte
  const asset = (imageMap as Record<string, string>)[r.id] ?? (imageMap as Record<string, string>)[r.articleNumber];
  return { ...r, image: imageFor(asset, IMAGE_NOTES[r.id]), heightCm: bottleHeight(r), correction };
}

/** Redaktionelle Anfrage-Sorten (nicht in der Preisliste, nicht bestellbar) */
export const requestItems: RequestItem[] = requestData.items.map((i) => ({ ...i, image: imageFor(i.image) }));

export class LocalCatalogueRepository implements CatalogueRepository {
  private readonly variants: Variant[] = (records as VariantRecord[]).filter((r) => r.published).map(attach);
  private readonly slugIndex = new Map(this.variants.map((v) => [v.slug, v]));

  all() { return this.variants; }
  bySlug(slug: string) { return this.slugIndex.get(slug); }
  byArticleNumber(articleNumber: string) { return this.variants.filter((v) => v.articleNumber === articleNumber); }
  family(familyId: string) { return this.variants.filter((v) => v.familyId === familyId); }
  inCategory(category: CategorySlug) { return this.variants.filter((v) => v.category === category); }
  brands() { return [...new Set(this.variants.map((v) => v.brand))].sort((a, b) => a.localeCompare(b, "de")); }
  related(variant: Variant, limit = 4) {
    const others = this.variants.filter((v) => v.familyId !== variant.familyId);
    const score = (v: Variant) => (v.brand === variant.brand ? 4 : 0) + (v.subcategory === variant.subcategory ? 2 : 0) + (v.category === variant.category ? 1 : 0) + (v.image ? 0.5 : 0);
    const seen = new Set<string>();
    return others
      .map((v) => [score(v), v] as const)
      .filter(([s]) => s >= 1)
      .sort((a, b) => b[0] - a[0])
      .map(([, v]) => v)
      .filter((v) => (seen.has(v.familyId) ? false : (seen.add(v.familyId), true)))
      .slice(0, limit);
  }
  meta() {
    const first = this.variants[0];
    return { version: first.source.version, validFrom: first.priceValidFrom, sourceUrl: first.source.url, count: this.variants.length };
  }
}

export function toSummary(v: Variant): VariantSummary {
  const { id, articleNumber, familyId, slug, name, brand, category, subcategory, quantity, volumeMl, totalVolumeMl, priceCents, depositCents, material, returnType, packNote, unitType, alcohol, regionalOrigin, preorderOnly, image, heightCm } = v;
  return { id, articleNumber, familyId, slug, name, brand, category, subcategory, quantity, volumeMl, totalVolumeMl, priceCents, depositCents, material, returnType, packNote, unitType, alcohol, regionalOrigin, preorderOnly, image, heightCm };
}
