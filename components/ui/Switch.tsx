"use client";

import { cn } from "@/lib/format";

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200", checked ? "bg-bottle" : "bg-stone-dark")}
    >
      <span className={cn("size-[22px] rounded-full bg-paper shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-transform duration-200 ease-[var(--ease-premium)]", checked && "translate-x-5")} />
    </button>
  );
}
