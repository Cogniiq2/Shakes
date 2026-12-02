import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/data/categories";
import { catalogue, pickArticles } from "@/lib/catalogue";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { cn } from "@/lib/format";

/** Art-direktierte Kategorie-Kachel. Zeigt ausschließlich echte Produktfotos; ohne Foto eine typografische Fläche. */
export function CategoryCard({ category, className, size = "md", index }: { category: Category; className?: string; size?: "sm" | "md" | "lg"; index?: number }) {
  const items = pickArticles(category.heroArticles, { withImage: true }).slice(0, size === "lg" ? 4 : size === "sm" ? 2 : 3);
  const count = catalogue.inCategory(category.slug).length;
  const mid = (items.length - 1) / 2;

  return (
    <Link
      href={`/sortiment?kategorie=${category.slug}`}
      className={cn("group/cat relative isolate flex overflow-hidden rounded-[12px] p-6 sm:p-7", className)}
      style={{ background: category.tone.bg, color: category.tone.fg }}
    >
      <div aria-hidden className="absolute inset-0 -z-10 opacity-80" style={{ background: `radial-gradient(80% 70% at 70% 80%, ${category.tone.accent}55, transparent 70%)` }} />
      <div className="relative z-10 flex h-full w-full flex-col">
        <div className="flex items-start justify-between gap-4">
          {index !== undefined && <span className="text-[0.72rem] font-bold tabular-nums tracking-[0.14em] opacity-60">{String(index + 1).padStart(2, "0")}</span>}
          <span className="grid size-10 place-items-center rounded-full border border-current/20 transition-all duration-500 ease-[var(--ease-premium)] group-hover/cat:rotate-45 group-hover/cat:bg-current/10" style={{ borderColor: `${category.tone.fg}33` }}>
            <ArrowUpRight className="size-[18px]" strokeWidth={1.8} />
          </span>
        </div>
        <div className="mt-auto max-w-[62%]">
          <h3 className={cn("font-semibold tracking-[-0.03em]", size === "lg" ? "text-[2.2rem] leading-[1] sm:text-[2.8rem]" : size === "sm" ? "text-[1.45rem] leading-[1.05] xl:text-[1.6rem]" : "text-[1.7rem] leading-[1.02] sm:text-[1.9rem]")}>
            {category.name}
          </h3>
          <p className="mt-2 font-serif text-[1.1rem] italic opacity-75">{category.short}</p>
          <p className="mt-4 text-[0.75rem] font-bold uppercase tracking-[0.14em] opacity-55">{count} Artikel</p>
        </div>
      </div>
      {items.length > 0 ? (
        <div aria-hidden className={cn("pointer-events-none absolute bottom-[6%] flex items-end", size === "sm" ? "right-4 h-[58%]" : "right-5 h-[80%] sm:right-7")}>
          {items.map((p, i) => {
            const offset = i - mid;
            return (
              <div
                key={p.id}
                className="-ml-[3%] h-full first:ml-0"
                style={{ zIndex: 10 - Math.abs(Math.round(offset * 2)) }}
              >
                <div
                  className="flex h-full items-end transition-transform duration-[900ms] ease-[var(--ease-premium)] group-hover/cat:-translate-y-[3%]"
                  style={{ transitionDelay: `${i * 50}ms` }}
                >
                  <div style={{ height: `${(p.heightCm / 31) * 100 * (1 - Math.abs(offset) * 0.06)}%` }}>
                    <ProductPhoto product={p} size="sm" decorative dark={category.tone.dark} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-[0.16em] right-[-0.04em] select-none whitespace-nowrap font-serif text-[8.5rem] italic leading-none opacity-[0.1] transition-transform duration-[900ms] ease-[var(--ease-premium)] group-hover/cat:-translate-x-2 sm:text-[10rem]"
        >
          {category.name.split(" ")[0]}
        </span>
      )}
    </Link>
  );
}
