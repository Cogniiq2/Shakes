"use client";

import { AnimatePresence, motion } from "motion/react";
import { Download, Info, LayoutGrid, List, Scale, Search, SlidersHorizontal, X } from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories } from "@/data/categories";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatLitres } from "@/lib/catalogue/format";
import { ProductCard } from "./ProductCard";
import { ProductRow } from "./ProductRow";
import { CompareDialog } from "./CompareDialog";
import { ShortlistToggle } from "@/components/shortlist/ShortlistButton";
import { formatCents } from "@/lib/catalogue/format";
import { track } from "@/lib/analytics";
import { FilterPanel, type Toggle } from "./FilterPanel";
import { activeFilterCount, applyFilters, defaultFilters, filtersFromParams, indexItems, paramsFromFilters, sortItems, sortOptions, type Filters, type SortKey } from "./filters";
import { Button } from "@/components/ui/Button";
import { EASE } from "@/components/ui/Reveal";
import { site } from "@/lib/site";
import { SpecialRequest } from "@/components/sections/SpecialRequest";
import { cn } from "@/lib/format";

const PAGE = 24;
const PAGE_LIST = 60;
const MAX_COMPARE = 4;
const tabs = [{ slug: "alle" as const, name: "Alle" }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))];

/** Meldet Änderungen der URL-Parameter, ohne dass der Katalog selbst in einer Suspense-Grenze neu aufgebaut wird */
function ParamsBridge({ onChange }: { onChange: (qs: string) => void }) {
  const qs = useSearchParams().toString();
  useEffect(() => onChange(qs), [qs, onChange]);
  return null;
}

export function Shop({ items, brands }: { items: VariantSummary[]; brands: string[] }) {
  const [filters, setAll] = useState<Filters>(defaultFilters);
  // Geteilte Links und externe Navigation (z. B. Footer-Link auf eine Kategorie) übernehmen den Zustand aus der URL
  const fromUrl = useCallback(
    (qs: string) =>
      setAll((prev) => {
        const next = filtersFromParams(new URLSearchParams(qs), { categories: categories.map((c) => c.slug), brands });
        return paramsFromFilters(next) === paramsFromFilters(prev) ? prev : next;
      }),
    [brands],
  );
  const [visible, setVisible] = useState(PAGE);
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [synced, setSynced] = useState(false);
  const [sheet, setSheet] = useState(false);
  const indexed = useMemo(() => indexItems(items), [items]);
  const onUrl = useCallback((qs: string) => { fromUrl(qs); setSynced(true); }, [fromUrl]);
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
  const clearFacets = () => setFilters({ brands: [], sizes: [], material: [], returnType: [], alcoholFree: false, regional: false, maxPrice: null });
  const reset = () => setFilters({ ...defaultFilters, view: filters.view });

  const results = useMemo(() => sortItems(applyFilters(indexed, filters), filters.sort, filters.q), [indexed, filters]);
  const page = filters.view === "liste" ? PAGE_LIST : PAGE;
  const shown = results.slice(0, Math.max(visible, page));
  const compared = compare.map((id) => indexed.find((v) => v.id === id)).filter((v): v is (typeof indexed)[number] => Boolean(v));
  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= MAX_COMPARE ? c : [...c, id]));
  const activeCount = activeFilterCount(filters);
  const category = categories.find((c) => c.slug === filters.category);

  // Teilbare Filterzustände: URL ohne Server-Roundtrip aktuell halten
  useEffect(() => {
    const qs = paramsFromFilters(filters);
    const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (!synced || next === window.location.pathname + window.location.search) return;
    // Kategoriewechsel erzeugt einen Verlaufseintrag (Zurück-Taste führt zur vorherigen Kategorie), alles andere ersetzt
    const before = new URLSearchParams(window.location.search).get("kategorie") ?? "alle";
    if (before !== filters.category) window.history.pushState(window.history.state, "", next);
    else window.history.replaceState(window.history.state, "", next);
  }, [filters, synced]);

  // Geteilte Filter-Links: Ergebnisliste erst zeigen, wenn der Zustand aus der URL übernommen ist (kein Aufblitzen)
  useEffect(() => {
    if (synced) delete document.documentElement.dataset.shopPending;
  }, [synced]);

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
    ...(filters.regional ? [{ key: "rg", label: "Aus der Region", remove: () => setFilters({ regional: false }) }] : []),
    ...(filters.maxPrice !== null ? [{ key: "mp", label: `bis ${formatCents(filters.maxPrice).replace(",00", "")}`, remove: () => setFilters({ maxPrice: null }) }] : []),
  ];

  const sortSelect = (id: string, className: string) => (
    <select id={id} aria-label="Sortierung" value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value as SortKey })} className={className}>
      {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );

  return (
    <>
      <Suspense fallback={null}>
        <ParamsBridge onChange={onUrl} />
      </Suspense>
      {/* Läuft vor dem ersten Zeichnen: markiert Aufrufe mit Filter-Parametern, damit die ungefilterte Liste nicht aufblitzt */}
      <script dangerouslySetInnerHTML={{ __html: "if(location.search.length>1)document.documentElement.dataset.shopPending='1'" }} />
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
            <div role="group" aria-label="Ansicht" className="inline-flex rounded-[10px] border border-line bg-paper p-0.5">
              {([["raster", "Raster", LayoutGrid], ["liste", "Liste", List]] as const).map(([value, label, Icon]) => (
                <button key={value} type="button" aria-pressed={filters.view === value} aria-label={`Ansicht: ${label}`} onClick={() => { setFilters({ view: value }); track("catalogue_view_change", { view: value }); }} className={cn("grid size-10 place-items-center rounded-[8px] transition-colors", filters.view === value ? "bg-bottle text-ivory" : "text-ink/70 hover:text-ink")}>
                  <Icon className="size-[18px]" strokeWidth={1.8} aria-hidden />
                </button>
              ))}
            </div>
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.9rem] text-muted" role="status" aria-live="polite">
              <span className="font-semibold tabular-nums text-ink">{results.length}</span> Artikel
              {category && <> in {category.name}</>}
              {filters.q.trim() && <> für „{filters.q.trim()}“</>}
            </p>
            <div className="flex items-center gap-2 lg:hidden">
              <div role="group" aria-label="Ansicht" className="inline-flex rounded-[10px] border border-line bg-paper p-0.5">
              {([["raster", "Raster", LayoutGrid], ["liste", "Liste", List]] as const).map(([value, label, Icon]) => (
                <button key={value} type="button" aria-pressed={filters.view === value} aria-label={`Ansicht: ${label}`} onClick={() => { setFilters({ view: value }); track("catalogue_view_change", { view: value }); }} className={cn("grid size-10 place-items-center rounded-[8px] transition-colors", filters.view === value ? "bg-bottle text-ivory" : "text-ink/70 hover:text-ink")}>
                  <Icon className="size-[18px]" strokeWidth={1.8} aria-hidden />
                </button>
              ))}
            </div>
              {sortSelect("sort-mobile", "h-11 min-w-0 flex-1 rounded-[10px] border border-line bg-paper px-3 text-[0.85rem] font-semibold sm:max-w-[170px]")}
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
              <h2 className="sr-only">Artikel</h2>
              {filters.view === "liste" ? (
                <ul ref={listRef} className="mt-4 divide-y divide-line border-y border-line" data-shop-results>
                  {shown.map((p) => (
                    <li key={p.id}>
                      <ProductRow
                        product={p}
                        actions={
                          <>
                            <button type="button" aria-pressed={compare.includes(p.id)} aria-label={`${p.name} ${compare.includes(p.id) ? "aus dem Vergleich entfernen" : "vergleichen"}`} disabled={!compare.includes(p.id) && compare.length >= MAX_COMPARE} onClick={() => toggleCompare(p.id)} className={cn("grid size-11 place-items-center rounded-full border transition-colors disabled:opacity-35", compare.includes(p.id) ? "border-amber-deep bg-amber-soft text-ink" : "border-line bg-paper hover:border-ink/50")}>
                              <Scale className="size-[18px]" strokeWidth={1.7} aria-hidden />
                            </button>
                            <ShortlistToggle product={p} />
                          </>
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul ref={listRef} className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:gap-5" data-shop-results>
                  {shown.map((p, i) => (
                    <li key={p.id} className="relative">
                      <ProductCard product={p} priority={i < 3} />
                      <ShortlistToggle product={p} className="!absolute right-2.5 top-2.5 !size-10 border-transparent bg-paper/90 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.25)]" />
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-10 flex flex-col items-center gap-4">
                <p className="text-[0.85rem] tabular-nums text-muted">{shown.length} von {results.length} Artikeln</p>
                <div className="h-[3px] w-48 overflow-hidden rounded-full bg-line" aria-hidden>
                  <div className="h-full origin-left bg-bottle transition-transform duration-500 ease-[var(--ease-premium)]" style={{ transform: `scaleX(${shown.length / results.length})` }} />
                </div>
                {shown.length < results.length && (
                  <Button variant="outline" size="lg" onClick={() => { firstNew.current = shown.length; setVisible(shown.length + page); }}>
                    Weitere {Math.min(page, results.length - shown.length)} anzeigen
                  </Button>
                )}
              </div>
            </>
          ) : (
            <EmptyResults query={filters.q.trim()} onReset={reset} />
          )}

          <PriceListBanner />
          <ShopNote className="mt-6 lg:hidden" />
          <div id="wunschgetraenk" className="mt-14 scroll-mt-28">
            <SpecialRequest compact initialProduct={filters.q.trim()} key={filters.q.trim() ? "q" : "empty"} />
          </div>
        </div>
      </div>

      {/* Vergleich */}
      {compared.length > 0 && !compareOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <p className="text-[0.9rem]" role="status"><span className="font-semibold tabular-nums">{compared.length}</span> von {MAX_COMPARE} zum Vergleich gewählt</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setCompare([])} className="h-11 px-2 text-[0.85rem] font-semibold text-muted underline underline-offset-4">Leeren</button>
              <Button onClick={() => { setCompareOpen(true); track("compare_open"); }} disabled={compared.length < 2} icon={<Scale />}>Vergleichen</Button>
            </div>
          </div>
        </div>
      )}
      {compareOpen && compared.length > 0 && <CompareDialog items={compared} onClose={() => setCompareOpen(false)} onRemove={(id) => setCompare((c) => { const n = c.filter((x) => x !== id); if (n.length === 0) setCompareOpen(false); return n; })} />}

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
        <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ivory/65">{site.priceList.note} Irrtümer, Lieferengpässe und Auslistungen vorbehalten.</p>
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
      <p className="mt-2 pl-[1.35rem]">Nur sortenreine Kästen. Gastro-Flaschen nur auf Vorbestellung. Bestellung über die Merkliste, telefonisch oder per E-Mail.</p>
    </div>
  );
}

function EmptyResults({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-[12px] border border-dashed border-line bg-paper px-6 py-16 text-center">
      <h2 className="text-[1.4rem] font-semibold tracking-[-0.02em]">{query ? <>Kein Treffer für „{query}“.</> : "Keine passenden Artikel."}</h2>
      <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted">Diese Übersicht zeigt die Artikel der aktuellen Preisliste. Über unsere Lieferanten können wir auch zahlreiche weitere Getränke beziehen. Wir prüfen gerne, ob Ihr Wunschgetränk verfügbar ist.</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onReset}>Filter zurücksetzen</Button>
        <Button href="#wunschgetraenk" variant="outline">Wunschgetränk anfragen</Button>
        <Button href={site.phone.href} variant="outline" className="tabular-nums">{site.phone.display}</Button>
      </div>
    </div>
  );
}
