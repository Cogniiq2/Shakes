"use client";

import type React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

interface UIState {
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
}

const Ctx = createContext<UIState | null>(null);

/** Globale Oberflächenzustände (Suche, mobiles Menü). Bewusst ohne Warenkorb – Bestellfunktion folgt in Phase 2. */
export function UIProvider({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Solange ein Overlay offen ist, ist der Seiteninhalt dahinter für Tastatur und Screenreader gesperrt
  const overlay = searchOpen || menuOpen;
  useEffect(() => {
    const nodes = [document.getElementById("main"), document.querySelector("body > footer, footer")].filter((n): n is HTMLElement => n instanceof HTMLElement);
    nodes.forEach((n) => (overlay ? n.setAttribute("inert", "") : n.removeAttribute("inert")));
    return () => nodes.forEach((n) => n.removeAttribute("inert"));
  }, [overlay]);
  const value = useMemo(() => ({ searchOpen, setSearchOpen, menuOpen, setMenuOpen }), [searchOpen, menuOpen]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUI(): UIState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useUI must be used within UIProvider");
  return v;
}
