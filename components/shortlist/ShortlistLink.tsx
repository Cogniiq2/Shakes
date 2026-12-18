"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useShortlist } from "./ShortlistProvider";
import { cn } from "@/lib/format";

/** Kopfzeilen-Link zur Merkliste mit Anzahl */
export function ShortlistLink({ light }: { light?: boolean }) {
  const { count, ready } = useShortlist();
  const n = ready ? count : 0;
  return (
    <Link href="/merkliste/" aria-label={n ? `Merkliste, ${n} Gebinde` : "Merkliste"} className={cn("relative inline-grid size-11 place-items-center max-[359px]:size-10 rounded-full transition-colors", light ? "text-ivory hover:bg-ivory/10" : "text-ink hover:bg-ink/[0.06]")}>
      <Bookmark className="size-[20px]" strokeWidth={1.7} aria-hidden />
      {n > 0 && <span aria-hidden className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-amber px-1 text-[0.66rem] font-bold leading-[18px] text-ink tabular-nums">{n}</span>}
    </Link>
  );
}
