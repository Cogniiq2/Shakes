"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { applyFilters, PRICE_STEPS, type Filters, type Indexed } from "./filters";
import { formatCents, formatLitres } from "@/lib/catalogue/format";
import { Switch } from "@/components/ui/Switch";
import { cn } from "@/lib/format";

export type Toggle = <K extends "brands" | "sizes" | "material" | "returnType">(key: K, value: Filters[K][number]) => void;

/** Facettenfilter mit Trefferzahlen im aktuellen Kontext (Kategorie + Suche + andere Facetten). */
export function FilterPanel({ items, filters, setFilters, toggle }: { items: Indexed[]; filters: Filters; setFilters: (f: Partial<Filters>) => void; toggle: Toggle }) {
  const facet = <T extends string | number>(skip: "brands" | "sizes" | "material" | "returnType", get: (p: Indexed) => T | null) => {
    const counts = new Map<T, number>();
    for (const p of applyFilters(items, filters, skip)) {
      const k = get(p);
      if (k !== null) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return counts;
  };
  const brands = facet("brands", (p) => p.brand);
  const sizes = facet("sizes", (p) => p.volumeMl);
  const mats = facet("material", (p) => p.material);
  const rets = facet("returnType", (p) => p.returnType);

  return (
    <div className="divide-y divide-line">
      <Group title="Marke" defaultOpen badge={filters.brands.length}>
        <div className="max-h-[300px] space-y-0.5 overflow-y-auto pr-1">
          {[...brands.keys()].sort((a, b) => a.localeCompare(b, "de")).map((b) => (
            <Check_ key={b} label={b} checked={filters.brands.includes(b)} onChange={() => toggle("brands", b)} count={brands.get(b)!} />
          ))}
          {brands.size === 0 && <p className="px-2 py-2 text-[0.85rem] text-muted">Keine Marken im aktuellen Filter.</p>}
        </div>
      </Group>
      <Group title="Flaschengröße" badge={filters.sizes.length}>
        {[...sizes.keys()].sort((a, b) => a - b).map((ml) => (
          <Check_ key={ml} label={formatLitres(ml)} checked={filters.sizes.includes(ml)} onChange={() => toggle("sizes", ml)} count={sizes.get(ml)!} />
        ))}
      </Group>
      <Group title="Glas / PET" badge={filters.material.length}>
        {(["glas", "pet"] as const).map((m) => (
          <Check_ key={m} label={m === "glas" ? "Glas" : "PET"} checked={filters.material.includes(m)} onChange={() => toggle("material", m)} count={mats.get(m) ?? 0} />
        ))}
      </Group>
      <Group title="Mehrweg / Einweg" badge={filters.returnType.length}>
        {(["mehrweg", "einweg"] as const).map((m) => (
          <Check_ key={m} label={m === "mehrweg" ? "Mehrweg" : "Einweg"} checked={filters.returnType.includes(m)} onChange={() => toggle("returnType", m)} count={rets.get(m) ?? 0} />
        ))}
      </Group>
      <Group title="Preis je Gebinde" badge={filters.maxPrice !== null ? 1 : 0}>
        <div role="radiogroup" aria-label="Höchstpreis je Gebinde" className="flex flex-wrap gap-2 px-1 pt-1">
          {[null, ...PRICE_STEPS].map((step) => {
            const active = filters.maxPrice === step;
            return (
              <button key={String(step)} type="button" role="radio" aria-checked={active} onClick={() => setFilters({ maxPrice: step })} className={cn("h-11 rounded-full border px-4 text-[0.86rem] font-semibold transition-colors", active ? "border-bottle bg-bottle text-ivory" : "border-line hover:border-ink/50")}>
                {step === null ? "Alle" : `bis ${formatCents(step).replace(",00", "")}`}
              </button>
            );
          })}
        </div>
      </Group>
      <div className="flex min-h-14 items-center justify-between gap-4 py-3">
        <span className="text-[0.92rem] font-semibold">Aus der Region</span>
        <Switch checked={filters.regional} onChange={(v) => setFilters({ regional: v })} label="Nur Marken aus Bayreuth, Kulmbach und der Fränkischen Schweiz anzeigen" />
      </div>
      <div className="flex min-h-14 items-center justify-between gap-4 py-3">
        <span className="text-[0.92rem] font-semibold">Ohne Alkohol</span>
        <Switch checked={filters.alcoholFree} onChange={(v) => setFilters({ alcoholFree: v })} label="Nur Getränke ohne Alkohol anzeigen" />
      </div>
    </div>
  );
}

function Group({ title, children, defaultOpen, badge }: { title: string; children: React.ReactNode; defaultOpen?: boolean; badge?: number }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const id = useId();
  return (
    <div className="py-2">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex h-12 w-full items-center justify-between text-left text-[0.92rem] font-semibold">
        <span className="flex items-center gap-2">
          {title}
          {!!badge && <span className="grid size-5 place-items-center rounded-full bg-amber text-[0.68rem] font-bold text-ink">{badge}</span>}
        </span>
        <ChevronDown className={cn("size-4 text-muted transition-transform duration-200", open && "rotate-180")} />
      </button>
      <div id={id} hidden={!open} className="pb-3">
        {children}
      </div>
    </div>
  );
}

function Check_({ label, checked, onChange, count }: { label: string; checked: boolean; onChange: () => void; count: number }) {
  return (
    <label className={cn("group flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-[0.92rem] transition-colors hover:bg-ink/[0.03]", count === 0 && !checked && "opacity-45")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-[4px] border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber", checked ? "border-bottle bg-bottle text-ivory" : "border-ink/30 bg-paper group-hover:border-ink/60")}>
        <Check className={cn("size-3 transition-transform duration-150", checked ? "scale-100" : "scale-0")} strokeWidth={3} />
      </span>
      <span className={cn("flex-1", checked && "font-semibold")}>{label}</span>
      <span className="text-[0.78rem] tabular-nums text-muted">{count}</span>
    </label>
  );
}
