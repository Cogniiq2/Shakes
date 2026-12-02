"use client";

import type React from "react";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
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
  add: (v: Pick<VariantSummary, "id" | "priceCents">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Kurze Statusmeldung für Screenreader („… gemerkt“) */
  announcement: string;
}

const Ctx = createContext<ShortlistState | null>(null);

/**
 * Merkliste im lokalen Browser-Speicher. Gespeichert wird erst, wenn die Person aktiv einen Artikel merkt;
 * „Merkliste leeren“ entfernt den Eintrag vollständig. Es werden nur Katalog-IDs, Mengen und der gemerkte Preis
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
    add: (v, qty = 1) => { mutate((l) => addEntry(l, v, qty), "Zur Merkliste hinzugefügt"); track("shortlist_add"); },
    setQty: (id, qty) => mutate((l) => setEntryQty(l, id, qty), `Menge geändert: ${qty}`),
    remove: (id) => mutate((l) => removeEntry(l, id), "Von der Merkliste entfernt"),
    clear: () => mutate(() => [], "Merkliste geleert"),
    announcement,
  }), [entries, ready, announcement, mutate]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    </Ctx.Provider>
  );
}

export function useShortlist(): ShortlistState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShortlist must be used within ShortlistProvider");
  return v;
}
