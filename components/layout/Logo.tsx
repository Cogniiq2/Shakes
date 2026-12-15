import Link from "next/link";
import { cn } from "@/lib/format";

/**
 * Temporäre typografische Wortmarke für „Getränkeservice Schake & Volz“.
 * Ersetzen, sobald das offizielle Logo als Vektor vorliegt (lib/business.ts → logo).
 * Aufbau: Gattung in Versalien über dem Namen, das Et-Zeichen als einziger Farbakzent.
 */
export function Logo({ light, className }: { light?: boolean; compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group/logo inline-flex min-h-11 flex-col justify-center", className)}>
      <span className={cn("text-[0.56rem] font-extrabold uppercase leading-none tracking-[0.32em] transition-colors duration-500 max-xs:hidden sm:text-[0.6rem]", light ? "text-ivory/70" : "text-bottle/70")}>
        Getränkeservice
      </span>{" "}
      <span className={cn("mt-[5px] whitespace-nowrap font-serif text-[1.3rem] xs:text-[1.6rem] leading-[0.9] tracking-[-0.015em] transition-colors duration-500 sm:text-[1.8rem]", light ? "text-ivory" : "text-bottle")}>
        Schake <span className="italic text-amber-deep transition-colors duration-500 group-hover/logo:text-amber" style={light ? { color: "#D9A04E" } : undefined}>&amp;</span> Volz
      </span>
      <span className="sr-only"> – zur Startseite</span>
    </Link>
  );
}
