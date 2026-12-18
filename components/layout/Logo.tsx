import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandSprite";
import { cn } from "@/lib/format";

/**
 * Offizielles Logo (Reinzeichnung des Kunden, assets/brand/). Kopfzeile: unter lg nur die Wortmarke, weil die
 * gesperrte Unterzeile bei Handybreite unter 5 px läge; ab lg das vollständige Logo. Farbe folgt dem Hintergrund.
 */
export function Logo({ light, variant = "responsive", className }: { light?: boolean; variant?: "responsive" | "full"; className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group/logo inline-flex min-h-11 shrink-0 items-center transition-[color,opacity] duration-500 hover:opacity-80",
        light ? "text-ivory" : "text-bottle",
        className,
      )}
    >
      {variant === "full" ? (
        <BrandMark variant="full" className="aspect-[2073/356] w-[248px] sm:w-[280px]" />
      ) : (
        <>
          <BrandMark variant="word" className="aspect-[2073/184] w-[104px] min-[360px]:w-[116px] min-[384px]:w-[140px] min-[400px]:w-[154px] sm:w-[196px] lg:hidden" />
          <BrandMark variant="full" className="hidden aspect-[2073/356] w-[236px] lg:block xl:w-[256px]" />
        </>
      )}
      <span className="sr-only">Schake &amp; Volz Getränkeservice – zur Startseite</span>
    </Link>
  );
}
