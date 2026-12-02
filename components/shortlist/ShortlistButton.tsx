"use client";

import { Bookmark, BookmarkCheck, Minus, Plus } from "lucide-react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { unitLabel } from "@/lib/catalogue/format";
import { MAX_QTY } from "@/lib/shortlist/model";
import { useShortlist } from "./ShortlistProvider";
import { cn } from "@/lib/format";

type V = Pick<VariantSummary, "id" | "priceCents" | "name" | "unitType">;

/** Kompakter Merken-Schalter für Karten und Listenzeilen */
export function ShortlistToggle({ product, className, label = false }: { product: V; className?: string; label?: boolean }) {
  const { has, add, remove, ready } = useShortlist();
  const saved = ready && has(product.id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `${product.name} von der Merkliste entfernen` : `${product.name} merken`}
      onClick={() => (saved ? remove(product.id) : add(product))}
      className={cn(
        "relative z-10 inline-flex shrink-0 items-center justify-center gap-2 rounded-full border text-[0.84rem] font-semibold transition-[background-color,border-color,color,transform] duration-300 active:scale-90",
        label ? "h-11 px-4" : "size-11",
        saved ? "border-bottle bg-bottle text-ivory" : "border-line bg-paper text-ink hover:border-ink/50",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="size-[18px]" strokeWidth={1.8} aria-hidden /> : <Bookmark className="size-[18px]" strokeWidth={1.8} aria-hidden />}
      {label && <span>{saved ? "Gemerkt" : "Merken"}</span>}
    </button>
  );
}

export function QtyStepper({ value, onChange, label, size = "md" }: { value: number; onChange: (n: number) => void; label: string; size?: "sm" | "md" }) {
  const btn = cn("grid place-items-center text-ink transition-colors hover:bg-ink/[0.06] disabled:opacity-35", size === "sm" ? "size-11" : "size-12");
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-[10px] border border-ink/20 bg-paper">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Menge verringern"><Minus className="size-4" aria-hidden /></button>
      <span className="min-w-8 text-center text-[0.98rem] font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Menge erhöhen"><Plus className="size-4" aria-hidden /></button>
    </div>
  );
}

/** Produktseite: Menge wählen und merken */
export function ShortlistPanel({ product }: { product: V }) {
  const { has, qtyOf, add, setQty, remove, ready } = useShortlist();
  const saved = ready && has(product.id);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {saved ? (
        <>
          <QtyStepper value={qtyOf(product.id)} onChange={(n) => setQty(product.id, n)} label={`Menge ${product.name} in ${unitLabel(product, 2)}`} />
          <a href="/merkliste/" className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-bottle px-5 text-[0.92rem] font-semibold text-ivory"><BookmarkCheck className="size-[18px]" aria-hidden />Zur Merkliste</a>
          <button type="button" onClick={() => remove(product.id)} className="h-11 px-2 text-[0.85rem] font-semibold text-muted underline underline-offset-4">Entfernen</button>
        </>
      ) : (
        <button type="button" onClick={() => add(product)} className="inline-flex h-12 items-center gap-2 rounded-[10px] border border-ink/25 bg-paper px-5 text-[0.92rem] font-semibold transition-colors hover:border-ink/60 active:scale-[0.98]">
          <Bookmark className="size-[18px]" strokeWidth={1.8} aria-hidden />Auf die Merkliste
        </button>
      )}
    </div>
  );
}
