import type React from "react";
import { cn } from "@/lib/format";

export const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Scroll-Einblendungen ohne Hydrationskosten: reine Server-Komponenten + CSS.
 * Ein einziger IntersectionObserver (components/ui/RevealObserver.tsx) setzt die Klasse „is-in“.
 * Ohne JavaScript und bei reduzierter Bewegung bleibt alles sichtbar (siehe app/globals.css).
 */
interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span" | "article";
}

export function Reveal({ children, delay = 0, y = 24, className, as: Comp = "div" }: RevealProps) {
  return (
    <Comp data-rv="" className={cn("rv", className)} style={{ "--rv-d": `${delay}s`, "--rv-y": `${y}px` } as React.CSSProperties}>
      {children}
    </Comp>
  );
}

/** Container, dessen Kinder gestaffelt einblenden */
export function Stagger({ children, className, gap = 0.08, delay = 0, as: Comp = "div" }: { children: React.ReactNode; className?: string; gap?: number; delay?: number; as?: "div" | "ul" | "ol" | "dl" }) {
  return (
    <Comp data-rv="" className={cn("rv-group", className)} style={{ "--rv-gap": `${gap}s`, "--rv-d": `${delay}s` } as React.CSSProperties}>
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as: Comp = "div", y = 22 }: { children: React.ReactNode; className?: string; as?: "div" | "li" | "article"; y?: number }) {
  return (
    <Comp className={cn("rv-item", className)} style={{ "--rv-y": `${y}px` } as React.CSSProperties}>
      {children}
    </Comp>
  );
}
