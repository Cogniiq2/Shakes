"use client";

import { AnimatePresence, motion } from "motion/react";
import { Download, Info, Search, SlidersHorizontal, X } from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories } from "@/data/categories";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatLitres } from "@/lib/catalogue/format";
import { ProductCard } from "./ProductCard";
import { FilterPanel, type Toggle } from "./FilterPanel";
import { activeFilterCount, applyFilters, defaultFilters, filtersFromParams, indexItems, paramsFromFilters, sortItems, sortOptions, type Filters, type SortKey } from "./filters";
import { Button } from "@/components/ui/Button";
import { EASE } from "@/components/ui/Reveal";
import { site } from "@/lib/site";
import { cn } from "@/lib/format";

const PAGE = 24;
const tabs = [{ slug: "alle" as const, name: "Alle" }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))];

function ShopClient({ items, initial, external }: { items: VariantSummary[]; initial: Filters; external?: Filters }) {
  const [filters, setAll] = useState<Filters>(initial);
  // Externe Navigation (z. B. Footer-Link auf eine Kategorie) übernimmt den Zustand aus der URL
  const externalKey = external ? paramsFromFilters(external) : null;
  const [seenKey, setSeenKey] = useState(externalKey);
  if (external && externalKey !== seenKey) {
    setSeenKey(externalKey);
    if (externalKey !== paramsFromFilters(filters)) setAll(external);
  }
  const [visible, setVisible] = useState(PAGE);
  const [sheet, setSheet] = useState(false);
  const indexed = useMemo(() => indexItems(items), [items]);
  const sheetRef = useRef<HTMLDivElement>(null);
  const sheetTrigger = useRef<HTMLButtonElement>(null);
  const firstNew = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const setFilters = useCallback((f: Partial<Filters>) => {
    setVisible(PAGE);
    setAll((prev) => ({ ...prev, ...f, ...(f.category && f.category !== prev.category ? { sub: f.sub ?? "" } : {}) }));
  }, []);
  const toggle: Toggle = useCallback((key, value) => {
    setVisible(PAGE);
    setAll((prev) => {
      const arr = prev[key] as Array<typeof value>;
      return { ...prev, [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value] };
    });
  }, []);
  const clearFacets = () => setFilters({ brands: [], sizes: [], material: [], returnType: [], alcoholFree: false });
  const reset = () => setFilters({ ...defaultFilters });

  const results = useMemo(() => sortItems(applyFilters(indexed, filters), filters.sort, filters.q), [indexed, filters]);
  const shown = results.slice(0, visible);
  const activeCount = activeFilterCount(filters);
  const category = categories.find((c) => c.slug === filters.category);

  // Teilbare Filterzustände: URL ohne Server-Roundtrip aktuell halten
  useEffect(() => {
    const qs = paramsFromFilters(filters);
    const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (next !== window.location.pathname + window.location.search) window.history.replaceState(window.history.state, "", next);
  }, [filters]);

  // Mobiles Filter-Sheet: Scroll sperren, Escape schließt, Fokus zurück zum Auslöser
  useEffect(() => {
    if (!sheet) return;
    const trigger = sheetTrigger.current;
    document.documentElement.style.overflow = "hidden";
    sheetRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
      if (e.key !== "Tab" || !sheetRef.current) return;
      const f = [...sheetRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input, [href]")].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [sheet]);

  // Nach „Mehr anzeigen“ den Fokus auf das erste neue Produkt setzen (Tastatur/Screenreader)
  useEffect(() => {
    if (firstNew.current === null) return;
    listRef.current?.children[firstNew.current]?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    firstNew.current = null;
  }, [visible]);

  const chips: Array<{ key: string; label: string; remove: () => void }> = [
    ...filters.brands.map((v) => ({ key: `b-${v}`, label: v, remove: () => toggle("brands", v) })),
    ...filters.sizes.map((v) => ({ key: `s-${v}`, label: formatLitres(v), remove: () => toggle("sizes", v) })),
    ...filters.material.map((v) => ({ key: `m-${v}`, label: v === "glas" ? "Glas" : "PET", remove: () => toggle("material", v) })),
    ...filters.returnType.map((v) => ({ key: `r-${v}`, label: v === "mehrweg" ? "Mehrweg" : "Einweg", remove: () => toggle("returnType", v) })),
    ...(filters.alcoholFree ? [{ key: "af", label: "Ohne Alkohol", remove: () => setFilters({ alcoholFree: false }) }] : []),
  ];

  const sortSelect = (id: string, className: string) => (
    <select id={id} aria-label="Sortierung" value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value as SortKey })} className={className}>
      {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );

  return (
    <>
      {/* Suche */}
      <div className="container-x">
        <form role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
          <label htmlFor="shop-search" className="sr-only">Sortiment durchsuchen: Name, Marke oder Artikelnummer</label>
          <div className="flex h-14 items-center gap-3 rounded-[12px] border border-line bg-paper px-4 transition-[border-color,box-shadow] focus-within:border-bottle/50 focus-within:shadow-[0_0_0_4px_rgba(16,42,35,0.06)] sm:h-16 sm:px-5">
            <Search className="size-5 shrink-0 text-muted" strokeWidth={1.8} aria-hidden />
            <input
              id="shop-search"
              type="search"
              value={filters.q}
              onChange={(e) => setFilters({ q: e.target.value })}
              placeholder="Name, Marke oder Artikelnummer"
              className="h-full min-w-0 flex-1 bg-transparent text-[1rem] font-medium outline-none placeholder:text-muted/80 sm:text-[1.1rem] [&::-webkit-search-cancel-button]:hidden"
              enterKeyHint="search"
              autoComplete="off"
              maxLength={80}
            />
            {filters.q && (
              <button type="button" onClick={() => setFilters({ q: "" })} aria-label="Suche leeren" className="grid size-10 shrink-0 place-items-center rounded-full bg-stone text-ink transition-colors hover:bg-stone-dark">
                <X className="size-4" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Kategorien */}
      <div className="sticky top-[67px] z-30 mt-5 border-b border-line bg-ivory/92 backdrop-blur-xl sm:mt-7">
        <div className="container-x flex items-center gap-4">
          <nav aria-label="Kategorien" className="no-scrollbar -mx-1 flex flex-1 gap-1 overflow-x-auto px-1 py-2.5">
            {tabs.map((t) => {
              const active = filters.category === t.slug;
              return (
                <button key={t.slug} type="button" aria-pressed={active} onClick={() => setFilters({ category: t.slug, sub: "" })} className={cn("relative h-11 shrink-0 rounded-full px-4 text-[0.88rem] font-semibold transition-colors", active ? "text-ivory" : "text-ink/75 hover:text-ink")}>
                  {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-bottle" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative">{t.name}</span>
                </button>
              );
            })}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <label htmlFor="sort" className="text-[0.82rem] text-muted">Sortieren</label>
            {sortSelect("sort", "h-10 cursor-pointer rounded-[8px] border border-line bg-paper px-3 text-[0.88rem] font-semibold")}
          </div>
        </div>
      </div>

      <div className="container-x mt-7 grid gap-10 pb-24 lg:grid-cols-[250px_1fr] lg:gap-12 xl:grid-cols-[270px_1fr]">
        {/* Desktop-Filter */}
        <aside className="hidden lg:block" aria-label="Filter">
          <div className="sticky top-[146px] max-h-[calc(100vh-166px)] overflow-y-auto pr-2">
            <div className="flex min-h-9 items-center justify-between pb-1">
              <p className="eyebrow text-muted">Filter</p>
              {activeCount > 0 && (
                <button type="button" onClick={clearFacets} className="text-[0.8rem] font-semibold text-bottle underline-offset-4 hover:underline">Zurücksetzen ({activeCount})</button>
              )}
            </div>
            <FilterPanel items={indexed} filters={filters} setFilters={setFilters} toggle={toggle} />
            <ShopNote className="mt-6" />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Unterkategorien */}
          {category && category.subcategories.length > 1 && (
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={`Unterkategorien ${category.name}`}>
              {[{ slug: "", name: `Alle ${category.name}` }, ...category.subcategories].map((s) => (
                <button key={s.slug} type="button" aria-pressed={filters.sub === s.slug} onClick={() => setFilters({ sub: s.slug })} className={cn("h-10 rounded-full border px-4 text-[0.84rem] font-semibold transition-colors", filters.sub === s.slug ? "border-bottle bg-bottle/[0.07] text-bottle" : "border-line text-ink/75 hover:border-ink/40")}>
                  {s.name}
                </button>
              ))}
            </div>
          )}

          {/* Ergebnisleiste */}
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.9rem] text-muted" role="status" aria-live="polite">
              <span className="font-semibold tabular-nums text-ink">{results.length}</span> Artikel
              {category && <> in {category.name}</>}
              {filters.q.trim() && <> für „{filters.q.trim()}“</>}
            </p>
            <div className="flex items-center gap-2 lg:hidden">
              {sortSelect("sort-mobile", "h-11 max-w-[150px] rounded-[10px] border border-line bg-paper px-3 text-[0.85rem] font-semibold")}
              <button ref={sheetTrigger} type="button" onClick={() => setSheet(true)} aria-haspopup="dialog" className="relative inline-flex h-11 items-center gap-2 rounded-[10px] border border-line bg-paper px-4 text-[0.88rem] font-semibold active:scale-95">
                <SlidersHorizontal className="size-4" aria-hidden /> Filter
                {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-amber text-[0.7rem] font-bold text-ink"><span className="sr-only">aktiv: </span>{activeCount}</span>}
              </button>
            </div>
          </div>

          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2 pt-4" aria-label="Aktive Filter">
              {chips.map((c) => (
                <li key={c.key}>
                  <button type="button" onClick={c.remove} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-bottle/[0.07] pl-3.5 pr-2.5 text-[0.82rem] font-semibold text-bottle transition-colors hover:bg-bottle/[0.13]">
                    <span className="sr-only">Filter entfernen: </span>{c.label}
                    <X className="size-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {results.length > 0 ? (
            <>
              <ul ref={listRef} className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:gap-5">
                {shown.map((p, i) => (
                  <li key={p.id}>
                    <ProductCard product={p} priority={i < 3} />
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-col items-center gap-4">
                <p className="text-[0.85rem] tabular-nums text-muted">{shown.length} von {results.length} Artikeln</p>
                <div className="h-[3px] w-48 overflow-hidden rounded-full bg-line" aria-hidden>
                  <div className="h-full origin-left bg-bottle transition-transform duration-500 ease-[var(--ease-premium)]" style={{ transform: `scaleX(${shown.length / results.length})` }} />
                </div>
                {shown.length < results.length && (
                  <Button variant="outline" size="lg" onClick={() => { firstNew.current = visible; setVisible((v) => v + PAGE); }}>
                    Weitere {Math.min(PAGE, results.length - shown.length)} anzeigen
                  </Button>
                )}
              </div>
            </>
          ) : (
            <EmptyResults query={filters.q.trim()} onReset={reset} />
          )}

          <PriceListBanner />
          <ShopNote className="mt-6 lg:hidden" />
        </div>
      </div>

      {/* Mobiles Filter-Sheet */}
      <AnimatePresence>
        {sheet && (
          <div className="fixed inset-0 z-[75] lg:hidden" role="dialog" aria-modal="true" aria-label="Filter" ref={sheetRef}>
            <motion.div aria-hidden className="absolute inset-0 bg-ink/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: EASE }} className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[18px] bg-ivory">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <h2 className="text-[1.15rem] font-semibold">Filter</h2>
                <div className="flex items-center gap-1">
                  {activeCount > 0 && <button type="button" onClick={clearFacets} className="h-11 px-3 text-[0.85rem] font-semibold text-bottle">Zurücksetzen</button>}
                  <button type="button" data-autofocus onClick={() => setSheet(false)} aria-label="Filter schließen" className="grid size-11 place-items-center rounded-full hover:bg-ink/5">
                    <X className="size-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5">
                <FilterPanel items={indexed} filters={filters} setFilters={setFilters} toggle={toggle} />
              </div>
              <div className="border-t border-line bg-paper px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <Button onClick={() => setSheet(false)} size="lg" className="w-full">{results.length} Artikel anzeigen</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function PriceListBanner() {
  return (
    <div className="mt-14 flex flex-col gap-5 rounded-[12px] bg-bottle p-6 text-ivory sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="min-w-0">
        <p className="eyebrow text-amber">Original-Preisliste</p>
        <p className="mt-2 text-[1.2rem] font-semibold tracking-[-0.015em]">Alle Artikel als PDF, Stand {site.priceList.validFromLabel}</p>
        <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ivory/65">Maßgeblich ist die jeweils aktuelle Preisliste von Schake&apos;s Bier. Irrtümer, Lieferengpässe und Auslistungen vorbehalten.</p>
      </div>
      <Button href={site.priceList.file} external download variant="amber" icon={<Download />} className="w-full shrink-0 sm:w-auto">Preisliste (PDF)</Button>
    </div>
  );
}

function ShopNote({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-[10px] border border-line bg-paper p-4 text-[0.8rem] leading-relaxed text-muted", className)}>
      <p className="flex gap-2">
        <Info className="mt-0.5 size-3.5 shrink-0 text-amber-deep" strokeWidth={2.2} aria-hidden />
        <span>Alle Preise inkl. MwSt., zzgl. Pfand. Grundpreis je Liter ohne Pfand. Stand: Preisliste gültig ab {site.priceList.validFromLabel}.</span>
      </p>
      <p className="mt-2 pl-[1.35rem]">Nur sortenreine Kästen. Gastro-Flaschen nur auf Vorbestellung. Bestellung telefonisch oder per E-Mail.</p>
    </div>
  );
}

function EmptyResults({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-[12px] border border-dashed border-line bg-paper px-6 py-16 text-center">
      <h2 className="text-[1.4rem] font-semibold tracking-[-0.02em]">{query ? <>Kein Treffer für „{query}“.</> : "Keine passenden Artikel."}</h2>
      <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted">Diese Übersicht zeigt die Artikel der aktuellen Preisliste. Fragen Sie gern direkt nach, ob ein Getränk darüber hinaus beschafft werden kann.</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onReset}>Filter zurücksetzen</Button>
        <Button href={site.phone.href} variant="outline" className="tabular-nums">{site.phone.display}</Button>
      </div>
    </div>
  );
}

function ShopFromParams({ items, brands }: { items: VariantSummary[]; brands: string[] }) {
  const sp = useSearchParams();
  const initial = filtersFromParams(new URLSearchParams(sp.toString()), { categories: categories.map((c) => c.slug), brands });
  return <ShopClient items={items} initial={initial} external={initial} />;
}

export function Shop({ items, brands }: { items: VariantSummary[]; brands: string[] }) {
  return (
    <Suspense fallback={<ShopClient items={items} initial={defaultFilters} />}>
      <ShopFromParams items={items} brands={brands} />
    </Suspense>
  );
}
