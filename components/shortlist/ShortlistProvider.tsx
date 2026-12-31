"use client";

import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { addEntry, parseStored, removeEntry, setEntryQty, STORAGE_KEY, type ShortlistEntry } from "@/lib/shortlist/model";
import { track } from "@/lib/analytics";

interface ShortlistState {
  /** false bis der Browser-Speicher gelesen wurde (verhindert falsche Zähler beim ersten Rendern) */
  ready: boolean;
  entries: ShortlistEntry[];
  count: number;
  has: (id: string) => boolean;
  qtyOf: (id: string) => number;
  add: (v: Pick<VariantSummary, "id" | "priceCents"> & { name?: string }, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Kurze Statusmeldung für Screenreader („In den Warenkorb gelegt“) */
  announcement: string;
}

const Ctx = createContext<ShortlistState | null>(null);

/**
 * Warenkorb (intern „Merkliste“) im lokalen Browser-Speicher. Gespeichert wird erst, wenn die Person aktiv einen Artikel merkt;
 * „Warenkorb leeren“ entfernt den Eintrag vollständig. Es werden nur Katalog-IDs, Mengen und der gemerkte Preis
 * abgelegt – keine Kennung, keine personenbezogenen Daten, keine Übertragung an einen Server.
 */
const EMPTY: ShortlistEntry[] = [];
let cache: ShortlistEntry[] | null = null;
const listeners = new Set<() => void>();

function read(): ShortlistEntry[] {
  if (cache) return cache;
  try { cache = parseStored(window.localStorage.getItem(STORAGE_KEY)); } catch { cache = []; /* Speicher gesperrt: Merkliste gilt nur für diese Sitzung */ }
  return cache;
}
function write(next: ShortlistEntry[]) {
  cache = next;
  try {
    if (next.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignorieren */ }
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  // Änderungen aus anderen Tabs übernehmen
  const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) { cache = parseStored(e.newValue); listener(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const entries = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [announcement, setAnnouncement] = useState("");
  // Sichtbare Bestätigung nach „In den Warenkorb“ – mit direktem Weg zur Bestellung
  const [added, setAdded] = useState<{ name: string; at: number; path: string } | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(null), 5000);
    return () => window.clearTimeout(t);
  }, [added]);

  const mutate = useCallback((fn: (list: ShortlistEntry[]) => ShortlistEntry[], message: string) => {
    write(fn(read()));
    setAnnouncement(message);
  }, []);

  const value = useMemo<ShortlistState>(() => ({
    ready,
    entries,
    count: entries.reduce((n, e) => n + e.qty, 0),
    has: (id) => entries.some((e) => e.id === id),
    qtyOf: (id) => entries.find((e) => e.id === id)?.qty ?? 0,
    add: (v, qty = 1) => { mutate((l) => addEntry(l, v, qty), "In den Warenkorb gelegt"); setAdded({ name: v.name ?? "Artikel", at: Date.now(), path: window.location.pathname }); track("shortlist_add"); },
    setQty: (id, qty) => mutate((l) => setEntryQty(l, id, qty), `Menge geändert: ${qty}`),
    remove: (id) => mutate((l) => removeEntry(l, id), "Aus dem Warenkorb entfernt"),
    clear: () => mutate(() => [], "Warenkorb geleert"),
    announcement,
  }), [entries, ready, announcement, mutate]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
      {/* Nur auf der Seite zeigen, auf der hinzugefügt wurde (nach einer Navigation verschwindet sie) */}
      {added && added.path.replace(/\/$/, "") === (pathname ?? "").replace(/\/$/, "") && (
        <div key={added.at} className="toast-in fixed inset-x-3 bottom-[88px] z-50 mx-auto flex max-w-md items-center gap-3 rounded-[14px] bg-ink px-4 py-3 text-ivory shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] md:bottom-6 md:left-auto md:right-6 md:mx-0">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-amber text-ink"><Check className="size-4" strokeWidth={3} /></span>
          <p className="min-w-0 flex-1 text-[0.88rem] leading-snug"><span className="block truncate font-semibold">{added.name}</span><span className="text-ivory/70">liegt im Warenkorb</span></p>
          <Link href="/warenkorb/" className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ivory px-4 text-[0.84rem] font-semibold text-ink">Bestellen<ArrowRight className="size-3.5" aria-hidden /></Link>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useShortlist(): ShortlistState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShortlist must be used within ShortlistProvider");
  return v;
}
