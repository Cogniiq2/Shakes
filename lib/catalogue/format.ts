import type { VariantSummary } from "./types";

const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
const num = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

export const formatCents = (cents: number): string => eur.format(cents / 100);
export const formatLitres = (ml: number): string => `${num.format(ml / 1000)} L`;

/** „12 × 0,75 L“ bzw. „0,75 L“ */
export function packLabel(v: Pick<VariantSummary, "quantity" | "volumeMl">): string {
  return v.quantity > 1 ? `${v.quantity} × ${formatLitres(v.volumeMl)}` : formatLitres(v.volumeMl);
}

/** Grundpreis je Liter nach PAngV – ohne Pfand */
export function unitPriceCents(v: Pick<VariantSummary, "priceCents" | "totalVolumeMl">): number {
  return Math.round((v.priceCents * 1000) / v.totalVolumeMl);
}
export const unitPriceLabel = (v: Pick<VariantSummary, "priceCents" | "totalVolumeMl">): string => `${formatCents(unitPriceCents(v))} / L`;

export function materialLabel(v: Pick<VariantSummary, "material" | "returnType" | "packNote">): string {
  const m = v.material === "glas" ? "Glas" : "PET";
  const r = v.returnType === "mehrweg" ? " Mehrweg" : v.returnType === "einweg" ? " Einweg" : "";
  return `${m}${r}${v.packNote ? ` · ${v.packNote}` : ""}`;
}

export function depositLabel(v: Pick<VariantSummary, "depositCents">): string {
  return v.depositCents === null ? "kein Pfand ausgewiesen" : `zzgl. ${formatCents(v.depositCents)} Pfand`;
}

export function unitLabel(v: Pick<VariantSummary, "unitType">, count = 1): string {
  if (v.unitType === "flasche") return count === 1 ? "Flasche" : "Flaschen";
  if (v.unitType === "gebinde") return "Gebinde";
  return count === 1 ? "Kasten" : "Kästen";
}

export const ALCOHOL_LABEL: Record<VariantSummary["alcohol"], string | null> = {
  none: null,
  beer: null,
  "beer-mix": "Biermischgetränk",
  "light-beer": "Leichtbier",
  "alcohol-free-beer": "Alkoholfrei",
  malt: "Malzgetränk",
  wine: null,
  spirits: "Spirituose",
};

export const isAlcoholic = (v: Pick<VariantSummary, "alcohol">): boolean => ["beer", "beer-mix", "light-beer", "wine", "spirits"].includes(v.alcohol);
