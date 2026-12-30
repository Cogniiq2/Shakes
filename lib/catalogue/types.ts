/**
 * Katalog-Domänenmodell (Phase 1: lokale, validierte Daten · Phase 2: Datenbank).
 * Geldbeträge in ganzen Cent, Volumen in Millilitern. `null` = in der Quelle nicht angegeben.
 */
export type CategorySlug = "wasser" | "limonaden-cola" | "saefte-schorlen" | "bier" | "alkoholfrei-malz" | "wein-spirituosen" | "gastro";
export type Material = "glas" | "pet";
export type ReturnType = "mehrweg" | "einweg";
export type UnitType = "kasten" | "gebinde" | "flasche";
export type AlcoholClass = "none" | "beer" | "beer-mix" | "light-beer" | "alcohol-free-beer" | "malt" | "wine" | "spirits";

export interface VariantRecord {
  /** Stabile interne ID (nicht positionsabhängig) */
  id: string;
  /** Offizielle Artikelnummer, exakt wie in der Preisliste (String!) */
  articleNumber: string;
  familyId: string;
  slug: string;
  officialName: string;
  name: string;
  brand: string;
  variety: string | null;
  category: CategorySlug;
  subcategory: string;
  sourceCategory: string;
  quantity: number;
  volumeMl: number;
  totalVolumeMl: number;
  priceCents: number;
  /** null = in der Preisliste kein Pfand ausgewiesen („-“) – nicht gleichbedeutend mit 0 */
  depositCents: number | null;
  depositStatus: "listed" | "not-listed";
  material: Material;
  returnType: ReturnType | null;
  packCode: string;
  packNote: string | null;
  unitType: UnitType;
  alcohol: AlcoholClass;
  /** Redaktionelle Herkunftsangabe (Ort/Region), null = nicht eingeordnet */
  regionalOrigin: string | null;
  preorderOnly: boolean;
  published: boolean;
  source: { document: string; version: string; page: number; url: string };
  priceValidFrom: string;
  verification: string;
}

export interface VariantImage {
  asset: string;
  src: string;
  md: string;
  sm: string;
  /** Breite / Höhe */
  aspect: number;
  /** Pixelbreiten der beiden Varianten (für srcset) */
  w: number;
  mdW: number;
  smW: number;
  /** Bildhinweis aus der Freigabe (z. B. Gruppenmotiv, abweichendes Etikett) – ersetzt den Standardhinweis */
  note?: string;
}

/** Anzeigefelder, die eine dokumentierte Inhaberkorrektur überschreiben darf – Preis/Pfand/Quelle niemals */
export type CorrectableField = "name" | "material" | "packCode" | "packNote";

export interface OwnerCorrection {
  set: Partial<Pick<VariantRecord, CorrectableField>>;
  listed: Partial<Pick<VariantRecord, CorrectableField>>;
  reason: string;
  confirmed: string;
  open?: string;
}

/** Redaktionelle Anfrage-Sorte: kein Preislistenartikel, ohne Artikelnummer/Preis/Pfand, nicht bestellbar */
export interface RequestItem {
  key: string;
  name: string;
  brand: string;
  kind: string;
  volumeMl: number;
  image: VariantImage | null;
  sourceUrl: string;
  relatedArticles: string[];
}

export interface Variant extends VariantRecord {
  image: VariantImage | null;
  /** Geschätzte reale Flaschenhöhe (cm) – nur für maßstäbliche Bildkompositionen */
  heightCm: number;
  /** Dokumentierte Inhaberkorrektur der Anzeige (Rohdaten in officialName/source bleiben unverändert) */
  correction: OwnerCorrection | null;
}

/** Schlanke Fassung für Listen, Suche und Client-Komponenten */
export type VariantSummary = Pick<
  Variant,
  "id" | "articleNumber" | "familyId" | "slug" | "name" | "brand" | "category" | "subcategory" | "quantity" | "volumeMl" | "totalVolumeMl" | "priceCents" | "depositCents" | "material" | "returnType" | "packNote" | "unitType" | "alcohol" | "regionalOrigin" | "preorderOnly" | "image" | "heightCm"
>;

/**
 * Zugriffsschicht auf den Katalog. Phase 1 nutzt `LocalCatalogueRepository` (JSON).
 * Phase 2 kann dieselbe Schnittstelle serverseitig mit einer Datenbank (z. B. Supabase) umsetzen.
 */
export interface CatalogueRepository {
  all(): Variant[];
  bySlug(slug: string): Variant | undefined;
  byArticleNumber(articleNumber: string): Variant[];
  family(familyId: string): Variant[];
  inCategory(category: CategorySlug): Variant[];
  brands(): string[];
  related(variant: Variant, limit?: number): Variant[];
  meta(): { version: string; validFrom: string; sourceUrl: string; count: number };
}
