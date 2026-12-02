import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { ALCOHOL_LABEL, formatCents, materialLabel, packLabel, unitPriceLabel } from "@/lib/catalogue/format";
import { ProductVisual } from "@/components/visual/ProductVisual";
import { cn } from "@/lib/format";

/** Katalogkarte: Information statt Warenkorb – Preis, Pfand und Grundpreis immer sichtbar (PAngV). */
export function ProductCard({ product, className, priority }: { product: VariantSummary; className?: string; priority?: boolean }) {
  const href = `/sortiment/${product.slug}`;
  const tag = product.preorderOnly ? "Vorbestellung" : product.regionalOrigin ? `Aus ${product.regionalOrigin}` : ALCOHOL_LABEL[product.alcohol];
  return (
    <article
      className={cn(
        "group/card relative flex h-full flex-col overflow-hidden rounded-[10px] border border-line-soft bg-paper transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-premium)] hover:-translate-y-1 hover:border-line hover:shadow-[0_24px_48px_-28px_rgba(21,25,23,0.28)] focus-within:border-bottle/40",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        <div className="aspect-[4/4.3] transition-transform duration-[900ms] ease-[var(--ease-premium)] group-hover/card:scale-[1.04]">
          <ProductVisual product={product} className="size-full" priority={priority} />
        </div>
        {tag && (
          <span className={cn("pointer-events-none absolute left-2.5 top-2.5 rounded-[4px] px-2 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em]", product.preorderOnly ? "bg-ink/85 text-ivory" : "bg-paper/90 text-bottle")}>{tag}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-muted">{product.brand}</p>
        <h3 className="mt-1.5 text-[0.98rem] font-semibold leading-snug tracking-[-0.01em] sm:text-[1.08rem]">
          <Link href={href} className="outline-none after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-[0.8rem] tabular-nums text-muted">
          {packLabel(product)}
          <span className="max-sm:hidden"> · {materialLabel(product)}</span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            <p className="text-[1.12rem] font-semibold leading-none tracking-[-0.02em] tabular-nums">{formatCents(product.priceCents)}</p>
            <p className="mt-1.5 text-[0.72rem] leading-tight tabular-nums text-muted">
              {product.depositCents !== null ? `+ ${formatCents(product.depositCents)} Pfand` : "kein Pfand ausgewiesen"}
              <span className="block sm:inline"><span className="max-sm:hidden"> · </span>{unitPriceLabel(product)}</span>
            </p>
          </div>
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink transition-all duration-500 ease-[var(--ease-premium)] group-hover/card:rotate-45 group-hover/card:border-bottle group-hover/card:bg-bottle group-hover/card:text-ivory sm:size-10">
            <ArrowUpRight className="size-4" strokeWidth={1.8} />
          </span>
        </div>
      </div>
    </article>
  );
}
