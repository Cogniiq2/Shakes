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

const SYNONYMS: Record<string, string> = { still: "naturell", stilles: "naturell", sprudel: "spritzig", helles: "hell", pilsner: "pils", hefeweizen: "weisse", apfelsaftschorle: "apfelschorle", alkfrei: "alkoholfrei", zitronenlimo: "zitrone", orangenlimo: "orange", mineralwasser: "wasser", cola: "cola", weizen: "weisse", weissbier: "weisse", radler: "radler", schorle: "schorle", limo: "limo", wein: "wein" };
const CATEGORY_WORDS: Record<string, string> = { wasser: "wasser mineralwasser", "limonaden-cola": "limonade limo cola softdrink", "saefte-schorlen": "saft saefte schorle tee eistee", bier: "bier", "alkoholfrei-malz": "alkoholfrei malz leicht", "wein-spirituosen": "wein sekt schnaps spirituose brand", gastro: "gastro gastronomie" };

export function haystack(v: VariantSummary): string {
  const base = normalize(`${v.name} ${v.brand} ${v.articleNumber} ${CATEGORY_WORDS[v.category] ?? ""} ${v.material} ${v.returnType ?? ""} ${v.regionalOrigin ?? ""}`);
  return `${base} ${loose(base)} ${base.replace(/ /g, "")}`;
}

/** Editierdistanz mit Abbruch (Damerau-Levenshtein, benachbarte Vertauschung zählt als 1) */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      cur[j] = d;
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** Tippfehler-Toleranz: erst ab 5 Zeichen, damit kurze Begriffe und Artikelnummern exakt bleiben */
function fuzzyTerm(hay: string, term: string): boolean {
  if (term.length < 5 || /\d/.test(term)) return false;
  const max = term.length >= 9 ? 2 : 1;
  return hay.split(" ").some((token) => token.length >= 4 && token[0] === term[0] && editDistance(token.length > term.length + max ? token.slice(0, term.length) : token, term, max) <= max);
}

const termMatches = (hay: string, term: string) => hay.includes(term) || hay.includes(loose(term)) || (SYNONYMS[term] ? hay.includes(SYNONYMS[term]) : false);

/** Exakte Treffer (inkl. Umlaut-Varianten und Synonyme) */
export function matchesExact(hay: string, query: string): boolean {
  const q = normalize(query);
  return !q || q.split(" ").every((term) => termMatches(hay, term));
}

/** Treffer mit Tippfehler-Toleranz je Suchwort */
export function matches(hay: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return q.split(" ").every((term) => termMatches(hay, term) || fuzzyTerm(hay, term));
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
  // Exakte Treffer zuerst; Tippfehler-Treffer nur, wenn es keine exakten gibt (vermeidet überraschende Ergebnisse)
  const exact = list.filter((v) => matchesExact(haystack(v), query));
  return exact.length ? exact : list.filter((v) => matches(haystack(v), query));
}
