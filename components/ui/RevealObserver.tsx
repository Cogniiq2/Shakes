"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Ein Observer für alle [data-rv]-Elemente der Seite.
 * Reihenfolge ist wichtig: Erst werden bereits sichtbare Elemente markiert, dann wird das Verstecken
 * per html[data-reveal] aktiviert. So blitzt nichts auf und der sichtbare Bereich wartet nie auf JavaScript.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const nodes = [...document.querySelectorAll<HTMLElement>("[data-rv]:not(.is-in)")];
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return;
    }
    const vh = window.innerHeight;
    for (const n of nodes) {
      const r = n.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) n.classList.add("is-in", "rv-now");
    }
    root.dataset.reveal = "1";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    nodes.filter((n) => !n.classList.contains("is-in")).forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
