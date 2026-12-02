"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, formatLitres, packLabel, unitPriceCents, unitPriceLabel } from "@/lib/catalogue/format";
import { getCategory } from "@/data/categories";
import { ShortlistToggle } from "@/components/shortlist/ShortlistButton";
import { cn } from "@/lib/format";

/** Vergleich von bis zu vier Artikeln. Die Tabelle scrollt auf kleinen Bildschirmen horizontal, die Merkmalsspalte bleibt stehen. */
export function CompareDialog({ items, onClose, onRemove }: { items: VariantSummary[]; onClose: () => void; onRemove: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const best = Math.min(...items.map(unitPriceCents));
  const rows: Array<[string, (v: VariantSummary) => React.ReactNode]> = [
    ["Marke", (v) => v.brand],
    ["Kategorie", (v) => getCategory(v.category).name],
    ["Gebinde", (v) => packLabel(v)],
    ["Flaschengröße", (v) => formatLitres(v.volumeMl)],
    ["Inhalt gesamt", (v) => formatLitres(v.totalVolumeMl)],
    ["Preis", (v) => <strong>{formatCents(v.priceCents)}</strong>],
    ["Preis je Liter", (v) => <span className={cn(unitPriceCents(v) === best && items.length > 1 && "rounded bg-amber-soft px-1.5 py-0.5 font-semibold")}>{unitPriceLabel(v)}</span>],
    ["Pfand", (v) => (v.depositCents === null ? "nicht ausgewiesen" : formatCents(v.depositCents))],
    ["Material", (v) => (v.material === "glas" ? "Glas" : "PET")],
    ["Pfandart", (v) => (v.returnType === "mehrweg" ? "Mehrweg" : v.returnType === "einweg" ? "Einweg" : "–")],
  ];
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()} aria-labelledby="compare-title" className="m-auto w-[min(100vw-1.5rem,60rem)] max-w-none rounded-[14px] bg-ivory p-0 text-ink shadow-[0_40px_120px_-30px_rgba(0,0,0,0.5)] backdrop:bg-ink/55">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 sm:px-7">
        <h2 id="compare-title" className="text-[1.15rem] font-semibold">Vergleich</h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Vergleich schließen" className="grid size-11 place-items-center rounded-full hover:bg-ink/5"><X className="size-5" aria-hidden /></button>
      </div>
      <div className="max-h-[75dvh] overflow-auto overscroll-contain px-5 pb-6 sm:px-7">
        <table className="w-full min-w-[34rem] border-separate border-spacing-0 text-left text-[0.9rem]">
          <caption className="sr-only">Vergleich von {items.length} Artikeln. Der günstigste Preis je Liter ist hervorgehoben.</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 w-28 bg-ivory py-4 pr-3 align-bottom text-[0.76rem] font-semibold uppercase tracking-[0.1em] text-muted">Merkmal</th>
              {items.map((v) => (
                <th key={v.id} scope="col" className="min-w-[9.5rem] py-4 pl-4 align-bottom font-semibold">
                  <Link href={`/sortiment/${v.slug}`} className="underline-offset-4 hover:underline">{v.name}</Link>
                  <span className="mt-2 flex items-center gap-2">
                    <ShortlistToggle product={v} />
                    <button type="button" onClick={() => onRemove(v.id)} className="h-11 text-[0.8rem] font-semibold text-muted underline underline-offset-4">Entfernen</button>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map(([label, cell]) => (
              <tr key={label}>
                <th scope="row" className="sticky left-0 z-10 border-t border-line bg-ivory py-3 pr-3 font-medium text-muted">{label}</th>
                {items.map((v) => <td key={v.id} className="border-t border-line py-3 pl-4">{cell(v)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-[0.78rem] text-muted">Preise inkl. MwSt., zzgl. Pfand. Preis je Liter ohne Pfand.</p>
      </div>
    </dialog>
  );
}
