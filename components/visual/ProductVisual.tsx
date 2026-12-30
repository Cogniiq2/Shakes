import type { VariantSummary } from "@/lib/catalogue/types";
import { getCategory } from "@/data/categories";
import { ProductPhoto } from "./ProductPhoto";
import { cn } from "@/lib/format";

/** Dezenter Hintergrundton pro Kategorie – für Produktflächen */
export const CATEGORY_SURFACE: Record<string, string> = {
  wasser: "#E7ECEA",
  bier: "#EFE7DA",
  "limonaden-cola": "#ECE8E3",
  "saefte-schorlen": "#F2EADB",
  "alkoholfrei-malz": "#E6E9E0",
  "wein-spirituosen": "#EEE5E1",
  gastro: "#EAE7E0",
};

type P = Pick<VariantSummary, "image" | "name" | "brand" | "category" | "volumeMl" | "heightCm">;

interface Props {
  product: P;
  variant?: "card" | "detail" | "thumb";
  className?: string;
  priority?: boolean;
}

/**
 * Produktdarstellung: freigestelltes Originalfoto auf ruhiger Studiofläche.
 * Ohne Foto: neutrale typografische Fläche – niemals eine nachgebaute Flasche.
 */
export function ProductVisual({ product, variant = "card", className, priority }: Props) {
  const surface = CATEGORY_SURFACE[product.category];
  const tone = getCategory(product.category).tone;

  if (!product.image) return <PhotoPending product={product} variant={variant} className={className} />;

  if (variant === "thumb") {
    return (
      <div className={cn("relative flex items-end justify-center overflow-hidden", className)} style={{ background: surface }}>
        <div className="h-[88%] pb-[6%]">
          <ProductPhoto product={product} size="sm" reflection={false} shadow={false} decorative />
        </div>
      </div>
    );
  }

  const rel = Math.min(1, product.heightCm / 31);
  const scale = variant === "detail" ? 0.9 + 0.1 * rel : 0.82 + 0.18 * rel;
  const stage = variant === "detail" ? 0.8 : 0.78;
  return (
    <div className={cn("relative isolate flex items-end justify-center overflow-hidden", className)} style={{ background: surface }}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: `radial-gradient(55% 48% at 50% 40%, rgba(255,255,255,0.95), transparent 72%), radial-gradient(70% 30% at 50% 100%, ${tone.accent}24, transparent 70%)` }}
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[17%] bg-gradient-to-b from-black/[0.035] to-black/[0.07]" />
      <div aria-hidden className="absolute inset-x-0 bottom-[17%] -z-10 h-px bg-gradient-to-r from-transparent via-black/[0.06] to-transparent" />
      {/* Nie größer als die native Bildhöhe der jeweils geladenen Datei darstellen (kleine Originale bleiben scharf, nicht hochskaliert) */}
      <div className="relative mb-[12%]" style={{ height: `${Math.round(stage * scale * 100)}%`, maxHeight: `${Math.round((variant === "detail" ? product.image.w : product.image.smW) / product.image.aspect)}px` }}>
        <ProductPhoto product={product} size={variant === "detail" ? "lg" : "sm"} priority={priority} />
      </div>
    </div>
  );
}

function PhotoPending({ product, variant, className }: { product: P; variant: "card" | "detail" | "thumb"; className?: string }) {
  const tone = getCategory(product.category).tone;
  const surface = CATEGORY_SURFACE[product.category];
  const initial = product.brand.replace(/[^A-Za-zÄÖÜäöü]/g, "").charAt(0).toUpperCase();
  if (variant === "thumb") {
    return (
      <div className={cn("grid place-items-center overflow-hidden", className)} style={{ background: surface }} aria-hidden>
        <span className="font-serif text-[1.4rem] italic leading-none" style={{ color: tone.accent }}>{initial}</span>
      </div>
    );
  }
  const detail = variant === "detail";
  return (
    <div className={cn("relative isolate flex flex-col items-center justify-center overflow-hidden px-5 text-center", className)} style={{ background: surface }} role="img" aria-label={`${product.name} – Produktfoto folgt`}>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "radial-gradient(60% 50% at 50% 42%, rgba(255,255,255,0.85), transparent 72%)" }} />
      <span
        aria-hidden
        className={cn("grid place-items-center rounded-full border font-serif italic leading-none", detail ? "size-28 text-[3.4rem]" : "size-16 text-[2rem] sm:size-20 sm:text-[2.4rem]")}
        style={{ borderColor: `${tone.accent}55`, color: tone.accent }}
      >
        {initial}
      </span>
      <p aria-hidden className={cn("mt-4 font-bold uppercase text-muted", detail ? "text-[0.72rem] tracking-[0.22em]" : "text-[0.6rem] tracking-[0.18em]")}>{product.brand}</p>
      {detail && <p aria-hidden className="mt-6 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted">Produktfoto folgt</p>}
    </div>
  );
}
