"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useUI } from "./UIProvider";
import { categories } from "@/data/categories";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, packLabel } from "@/lib/catalogue/format";
import { searchVariants } from "@/lib/catalogue/search";
import { ProductVisual } from "@/components/visual/ProductVisual";
import { EASE } from "@/components/ui/Reveal";

const suggestions = ["Mineralwasser", "Bayreuther", "Helles", "Weißbier", "Apfelschorle", "Cola", "Alkoholfrei"];

let cache: VariantSummary[] | null = null;

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useUI();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<VariantSummary[] | null>(cache);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!searchOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    if (!cache) {
      fetch("/search-index.json")
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((data: VariantSummary[]) => { cache = data; setItems(data); })
        .catch(() => setFailed(true));
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = [...panelRef.current.querySelectorAll<HTMLElement>("a[href], button, input")];
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => (items ? searchVariants(items, q) : []), [items, q]);
  const close = () => setSearchOpen(false);
  const term = q.trim();

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Sortiment durchsuchen">
          <motion.div aria-hidden className="absolute inset-0 bg-ink/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto overscroll-contain bg-ivory shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] sm:inset-x-4 sm:top-4 sm:mx-auto sm:max-h-[calc(100dvh-2rem)] sm:max-w-3xl sm:rounded-[16px]"
          >
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (!term) return;
                close();
                router.push(`/sortiment?q=${encodeURIComponent(term)}`);
              }}
              className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-ivory px-5 py-3.5 sm:px-7 sm:py-4"
            >
              <Search className="size-5 shrink-0 text-muted" strokeWidth={1.8} aria-hidden />
              <label htmlFor="global-search" className="sr-only">Name, Marke oder Artikelnummer suchen</label>
              <input
                ref={inputRef}
                id="global-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Name, Marke oder Artikelnummer"
                autoComplete="off"
                enterKeyHint="search"
                maxLength={80}
                className="h-12 min-w-0 flex-1 bg-transparent text-[1.1rem] font-medium tracking-[-0.01em] outline-none placeholder:text-muted/80 sm:text-[1.3rem] [&::-webkit-search-cancel-button]:hidden"
              />
              <button type="button" onClick={close} aria-label="Suche schließen" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-ink/5 active:scale-90">
                <X className="size-5" strokeWidth={1.8} />
              </button>
            </form>

            <div className="px-5 pb-7 pt-5 sm:px-7">
              <p className="sr-only" role="status" aria-live="polite">{term && items ? `${results.length} Treffer` : ""}</p>
              {!term ? (
                <>
                  <p className="eyebrow text-muted">Häufig gesucht</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button key={s} type="button" onClick={() => { setQ(s); inputRef.current?.focus(); }} className="h-11 rounded-full border border-line bg-paper px-4 text-[0.9rem] font-medium transition-colors hover:border-ink/40 active:scale-95">{s}</button>
                    ))}
                  </div>
                  <p className="eyebrow mt-8 text-muted">Kategorien</p>
                  <ul className="mt-3 grid grid-cols-1 gap-x-6 xs:grid-cols-2 sm:grid-cols-3">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/sortiment/${c.slug}`} onClick={close} className="group flex min-h-12 items-center justify-between gap-2 border-b border-line py-3 text-[0.95rem] font-semibold">
                          {c.name}
                          <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : failed ? (
                <div className="py-10 text-center">
                  <p className="text-lg font-semibold">Die Suche ist gerade nicht erreichbar.</p>
                  <Link href={`/sortiment?q=${encodeURIComponent(term)}`} onClick={close} className="mt-4 inline-flex font-semibold underline underline-offset-4">Im Sortiment suchen</Link>
                </div>
              ) : !items ? (
                <p className="py-10 text-center text-muted">Sortiment wird geladen …</p>
              ) : results.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-lg font-semibold">Kein Treffer für „{term}“.</p>
                  <p className="mx-auto mt-2 max-w-sm text-[0.92rem] leading-relaxed text-muted">Die Suche umfasst die Artikel der aktuellen Preisliste. Über unsere Lieferanten können wir auch zahlreiche weitere Getränke beziehen. Wir prüfen gerne, ob Ihr Wunschgetränk verfügbar ist.</p>
                  <Link href={`/sortiment/?q=${encodeURIComponent(term.slice(0, 80))}#wunschgetraenk`} onClick={close} className="mt-5 inline-flex text-[0.92rem] font-semibold underline underline-offset-4">Als Wunschgetränk anfragen</Link>
                </div>
              ) : (
                <>
                  <p className="text-[0.82rem] text-muted" aria-hidden>{results.length} Treffer</p>
                  <ul className="mt-3 divide-y divide-line">
                    {results.slice(0, 8).map((p) => (
                      <li key={p.id}>
                        <Link href={`/sortiment/${p.slug}`} onClick={close} className="group flex items-center gap-4 py-3">
                          <ProductVisual product={p} variant="thumb" className="size-14 shrink-0 rounded-[8px]" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold group-hover:text-bottle-700">{p.name}</p>
                            <p className="truncate text-[0.82rem] tabular-nums text-muted">{packLabel(p)} · Art.-Nr. {p.articleNumber}</p>
                          </div>
                          <span className="shrink-0 text-[0.92rem] font-semibold tabular-nums">{formatCents(p.priceCents)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {results.length > 8 && (
                    <Link href={`/sortiment?q=${encodeURIComponent(term)}`} onClick={close} className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.92rem] font-semibold">
                      Alle {results.length} Treffer ansehen <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
