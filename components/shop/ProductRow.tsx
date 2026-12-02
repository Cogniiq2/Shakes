import Link from "next/link";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, materialLabel, packLabel, unitPriceLabel } from "@/lib/catalogue/format";
import { ProductVisual } from "@/components/visual/ProductVisual";

/**
 * Kompakte Listenzeile: für alle, die wissen, was sie suchen. Preis, Pfand und Grundpreis stehen immer nebeneinander.
 * `actions` nimmt Client-Elemente auf (Merken, Vergleichen); ohne sie bleibt die Zeile eine reine Server-Komponente.
 */
export function ProductRow({ product, actions, thumb = true }: { product: VariantSummary; actions?: React.ReactNode; thumb?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-3 sm:gap-4">
      {thumb && <ProductVisual product={product} variant="thumb" className="size-12 shrink-0 rounded-[6px] max-sm:hidden" />}
      <div className="min-w-0 flex-1">
        <Link href={`/sortiment/${product.slug}`} className="block truncate text-[0.96rem] font-semibold underline-offset-4 hover:underline">{product.name}</Link>
        <p className="mt-0.5 truncate text-[0.8rem] tabular-nums text-muted">
          {packLabel(product)} · {materialLabel(product)} · Art.-Nr. {product.articleNumber}
        </p>
      </div>
      <p className="shrink-0 text-right tabular-nums">
        <span className="block text-[0.98rem] font-semibold">{formatCents(product.priceCents)}</span>
        <span className="block text-[0.74rem] leading-tight text-muted">
          {product.depositCents !== null ? `+ ${formatCents(product.depositCents)} Pfand` : "kein Pfand ausgew."}
          <span className="block">{unitPriceLabel(product)}</span>
        </span>
      </p>
      {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
    </div>
  );
}
