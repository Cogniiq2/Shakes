"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useShortlist } from "./ShortlistProvider";
import { cn } from "@/lib/format";

/** Kopfzeilen-Link zum Warenkorb mit Anzahl – auf breiten Bildschirmen mit Beschriftung */
export function ShortlistLink({ light }: { light?: boolean }) {
  const { count, ready } = useShortlist();
  const n = ready ? count : 0;
  return (
    <Link href="/warenkorb/" aria-label={n ? `Warenkorb, ${n} Gebinde` : "Warenkorb"} className={cn("relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full transition-colors max-[359px]:h-10 max-[359px]:min-w-10 min-[1680px]:px-3.5", light ? "text-ivory hover:bg-ivory/10" : "text-ink hover:bg-ink/[0.06]")}>
      <ShoppingCart className="size-[20px]" strokeWidth={1.7} aria-hidden />
      <span aria-hidden className="hidden text-[0.88rem] font-semibold min-[1680px]:inline">Warenkorb</span>
      {n > 0 && <span aria-hidden className="absolute right-0.5 top-0.5 grid min-[1680px]:static min-[1680px]:ml-[-2px] min-w-[18px] place-items-center rounded-full bg-amber px-1 text-[0.66rem] font-bold leading-[18px] text-ink tabular-nums">{n}</span>}
    </Link>
  );
}
