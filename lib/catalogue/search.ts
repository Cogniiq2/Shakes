import type { VariantSummary } from "./types";

/** Normalisiert deutsche Schreibweisen: ä→ae, ß→ss, Akzente, Bindestriche, Apostrophe */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/['’´`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
/** Zweite Lesart: Umlaute ohne „e“ (z. B. „monchshof“, „hollensprudel“) */
const loose = (s: string) => s.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");

const SYNONYMS: Record<string, string> = { still: "naturell", sprudel: "spritzig", cola: "cola", weizen: "weisse", weissbier: "weisse", radler: "radler", schorle: "schorle", limo: "limo", wein: "wein" };
const CATEGORY_WORDS: Record<string, string> = { wasser: "wasser mineralwasser", "limonaden-cola": "limonade limo cola softdrink", "saefte-schorlen": "saft saefte schorle tee eistee", bier: "bier", "alkoholfrei-malz": "alkoholfrei malz leicht", "wein-spirituosen": "wein sekt schnaps spirituose brand", gastro: "gastro gastronomie" };

export function haystack(v: VariantSummary): string {
  const base = normalize(`${v.name} ${v.brand} ${v.articleNumber} ${CATEGORY_WORDS[v.category] ?? ""} ${v.material} ${v.returnType ?? ""} ${v.regionalOrigin ?? ""}`);
  return `${base} ${loose(base)} ${base.replace(/ /g, "")}`;
}

export function matches(hay: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return q.split(" ").every((term) => hay.includes(term) || hay.includes(loose(term)) || (SYNONYMS[term] ? hay.includes(SYNONYMS[term]) : false));
}

export function searchVariants<T extends VariantSummary>(list: T[], query: string): T[] {
  const q = normalize(query);
  if (!q) return [];
  // Reine Zahl → Artikelnummer (exakt zuerst, dann Präfix)
  if (/^\d+$/.test(q)) {
    const exact = list.filter((v) => v.articleNumber === q);
    const prefix = list.filter((v) => v.articleNumber !== q && v.articleNumber.startsWith(q));
    return [...exact, ...prefix];
  }
  return list.filter((v) => matches(haystack(v), query));
}
