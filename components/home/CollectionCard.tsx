import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Collection } from "@/data/collections";
import { pickArticles } from "@/lib/catalogue";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { cn } from "@/lib/format";

/** Kollektionskachel: Titel links, zwei bis drei echte Flaschen rechts angeschnitten – bewusst kein Karten-Raster */
export function CollectionCard({ collection, className, wide }: { collection: Collection; className?: string; wide?: boolean }) {
  const photos = pickArticles(collection.articles, { withImage: true }).slice(0, wide ? 4 : 3);
  const count = pickArticles(collection.articles).length;
  const { bg, fg, accent, dark } = collection.tone;
  return (
    <Link href={`/auswahl/${collection.slug}`} className={cn("group/col relative isolate flex min-h-[250px] overflow-hidden rounded-[12px] p-6 sm:p-7", className)} style={{ background: bg, color: fg }}>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(70% 80% at 85% 90%, ${accent}3d, transparent 70%)` }} />
      <div className={cn("relative z-10 flex flex-col", wide ? "max-w-[54%] sm:max-w-[58%]" : "max-w-[52%] sm:max-w-[46%] md:max-w-[52%] lg:max-w-[44%] xl:max-w-[48%]")}>
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em]" style={{ color: dark ? accent : fg, opacity: dark ? 1 : 0.7 }}>Unsere Auswahl · {count} Artikel</p>
        <h3 className={cn("mt-3 font-semibold leading-[1.02] tracking-[-0.03em]", wide ? "text-[1.55rem] sm:text-[2.6rem]" : "text-[1.4rem] sm:text-[1.85rem]")}>{collection.title}</h3>
        <p className="mt-2 font-serif text-[1.12rem] italic leading-snug" style={{ opacity: 0.8 }}>{collection.line}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[0.9rem] font-semibold">
          <span className="link-underline">Ansehen</span>
          <ArrowUpRight className="size-4 transition-transform duration-500 group-hover/col:-translate-y-0.5 group-hover/col:translate-x-0.5" aria-hidden />
        </span>
      </div>
      <div aria-hidden className={cn("pointer-events-none absolute -bottom-[10%] right-3 flex items-end sm:right-5", wide ? "h-[78%] sm:h-[92%]" : "h-[74%] sm:h-[80%]")}>
        {photos.map((p, i) => (
          <div key={p.id} className={cn("-ml-[4%] flex h-full items-end transition-transform duration-[900ms] ease-[var(--ease-premium)] first:ml-0 group-hover/col:-translate-y-[4%]", i >= 2 && "max-sm:hidden")} style={{ transitionDelay: `${i * 45}ms` }}>
            <div style={{ height: `${Math.round((p.heightCm / 32) * 100)}%` }}><ProductPhoto product={p} size="sm" decorative dark={dark} reflection={false} /></div>
          </div>
        ))}
      </div>
    </Link>
  );
}
