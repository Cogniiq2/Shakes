import { Check } from "lucide-react";
import { cn } from "@/lib/format";

const STEPS = ["Warenkorb", "Adresse & Zahlung", "Bestätigung durch uns"] as const;

/** Bestellweg in drei Schritten – macht sichtbar, dass im Warenkorb bestellt wird */
export function CheckoutSteps({ current, className }: { current: 1 | 2 | 3; className?: string }) {
  return (
    <ol aria-label="Bestellung in drei Schritten" className={cn("flex flex-wrap items-center gap-x-2 gap-y-2 text-[0.84rem] font-semibold", className)}>
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span className={cn("grid size-7 place-items-center rounded-full text-[0.78rem] tabular-nums", active ? "bg-bottle text-ivory" : done ? "bg-amber text-ink" : "border border-ink/25 text-muted")}>
              {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : n}
            </span>
            <span className={cn(active ? "text-ink" : "text-muted")}>{label}</span>
            {n < STEPS.length && <span aria-hidden className="mx-1 h-px w-6 bg-ink/20 sm:w-10" />}
          </li>
        );
      })}
    </ol>
  );
}
