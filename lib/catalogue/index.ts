import { LocalCatalogueRepository, toSummary } from "./local-repository";
import type { CatalogueRepository, Variant } from "./types";

/** Einziger Einstiegspunkt für Katalogdaten. In Phase 2 hier die Implementierung tauschen. */
export const catalogue: CatalogueRepository = new LocalCatalogueRepository();

/** Variante per Artikelnummer (erste Übereinstimmung) – für kuratierte Auswahl mit stabilen Nummern */
export function byArticle(articleNumber: string): Variant | undefined {
  return catalogue.byArticleNumber(articleNumber)[0];
}
export function pickArticles(numbers: string[], opts: { withImage?: boolean } = {}): Variant[] {
  return numbers.map(byArticle).filter((v): v is Variant => Boolean(v) && (!opts.withImage || Boolean(v!.image)));
}

export { toSummary };
export * from "./types";
export * from "./format";
