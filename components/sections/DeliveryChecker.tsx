"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarDays, Check, MapPin, Phone } from "lucide-react";
import { useId, useState } from "react";
import { checkPostcode, site, type PostcodeResult } from "@/lib/site";
import { cn } from "@/lib/format";

/**
 * PLZ-Abgleich mit dem veröffentlichten Liefergebiet. Läuft vollständig im Browser – die Eingabe wird nicht übertragen.
 * Das Ergebnis ist eine Orientierung, keine Lieferzusage.
 */
export function DeliveryChecker({ dark, onResult, className }: { dark?: boolean; onResult?: (areas: string[]) => void; className?: string }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<PostcodeResult | null>(null);
  const [shake, setShake] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = checkPostcode(value);
    setResult(r);
    if (r.status === "invalid") setShake((s) => s + 1);
    onResult?.(r.status === "regular" || r.status === "scheduled" ? r.areas.map((a) => a.name) : []);
  };

  return (
    <div className={className}>
      <form onSubmit={submit} noValidate>
        <label htmlFor={id} className={cn("text-[0.8rem] font-semibold", dark ? "text-ivory/70" : "text-muted")}>
          Postleitzahl prüfen
        </label>
        <motion.div
          key={shake}
          animate={shake ? { x: [0, -8, 7, -5, 3, 0] } : {}}
          transition={{ duration: 0.4 }}
          className={cn(
            "mt-2 flex h-16 items-center gap-2 rounded-[12px] border p-2 pl-4 transition-colors focus-within:border-amber",
            dark ? "border-ivory/15 bg-ivory/[0.06]" : "border-line bg-paper",
          )}
        >
          <MapPin aria-hidden className={cn("size-5 shrink-0", dark ? "text-amber" : "text-amber-deep")} strokeWidth={1.8} />
          <input
            id={id}
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            placeholder="z. B. 95444"
            aria-describedby={`${id}-hint`}
            aria-invalid={result?.status === "invalid" || undefined}
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/\D/g, "").slice(0, 5));
              if (result) setResult(null);
            }}
            className={cn("h-full min-w-0 flex-1 bg-transparent text-[1.15rem] font-semibold tracking-[0.12em] tabular-nums outline-none placeholder:font-medium placeholder:tracking-normal", dark ? "text-ivory placeholder:text-ivory/40" : "text-ink placeholder:text-muted/70")}
          />
          <button
            type="submit"
            className={cn("inline-flex h-full shrink-0 items-center gap-2 rounded-[10px] px-4 text-[0.9rem] font-semibold transition-[background-color,transform] active:scale-95 sm:px-5", dark ? "bg-amber text-ink hover:bg-[#d49748]" : "bg-bottle text-ivory hover:bg-bottle-700")}
          >
            Prüfen
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </motion.div>
      </form>

      <div role="status" aria-live="polite" className="min-h-[1px]">
        <AnimatePresence mode="wait">
          {result && result.status !== "invalid" && (
            <motion.div
              key={value + result.status}
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <ResultCard result={result} dark={dark} />
            </motion.div>
          )}
          {result?.status === "invalid" && (
            <motion.p key="inv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn("mt-3 text-[0.85rem]", dark ? "text-amber" : "text-danger")}>
              Bitte geben Sie eine fünfstellige Postleitzahl ein.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <p id={`${id}-hint`} className={cn("mt-3 text-[0.78rem] leading-relaxed", dark ? "text-ivory/55" : "text-muted")}>
        Unverbindliche Orientierung. Liefertermin und Details stimmen wir bei Ihrer Bestellung persönlich ab.
      </p>
    </div>
  );
}

function ResultCard({ result, dark }: { result: PostcodeResult; dark?: boolean }) {
  if (result.status === "regular") {
    return (
      <div className={cn("mt-3 flex gap-4 rounded-[12px] p-4 sm:p-5", dark ? "bg-ivory text-ink" : "bg-bottle text-ivory")}>
        <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.1 }} className="grid size-10 shrink-0 place-items-center rounded-full bg-amber text-ink">
          <Check className="size-5" strokeWidth={2.6} aria-hidden />
        </motion.span>
        <div>
          <p className="text-[1.05rem] font-semibold">Diese PLZ gehört zum regulären Liefergebiet.</p>
          <p className={cn("mt-1 text-[0.88rem] leading-relaxed", dark ? "text-muted" : "text-ivory/70")}>
            {result.areas.map((a) => a.name).join(", ")}: Lieferungen von Montag bis Freitag. Den Termin stimmen wir bei Ihrer Bestellung ab.
          </p>
          <Link href="/sortiment" className={cn("mt-3 inline-flex items-center gap-1.5 text-[0.88rem] font-semibold", dark ? "text-bottle" : "text-amber")}>
            Sortiment entdecken <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }
  if (result.status === "scheduled") {
    return (
      <div className={cn("mt-3 flex gap-4 rounded-[12px] border p-4 sm:p-5", dark ? "border-ivory/15 bg-ivory/[0.06] text-ivory" : "border-line bg-paper")}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-soft text-amber-deep">
          <CalendarDays className="size-5" strokeWidth={1.8} aria-hidden />
        </span>
        <div>
          <p className="text-[1.05rem] font-semibold">Diese PLZ wird zu festen Terminen angefahren.</p>
          <p className={cn("mt-1 text-[0.88rem] leading-relaxed", dark ? "text-ivory/70" : "text-muted")}>
            {result.areas.map((a) => a.name).join(" / ")} laut Preisliste alle vier Wochen mittwochs. Den nächsten Termin nennen wir Ihnen gern am Telefon.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className={cn("mt-3 flex gap-4 rounded-[12px] border p-4 sm:p-5", dark ? "border-ivory/15 bg-ivory/[0.06] text-ivory" : "border-line bg-paper")}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", dark ? "bg-ivory/10" : "bg-stone")}>
        <Phone className="size-[18px]" strokeWidth={1.8} aria-hidden />
      </span>
      <div>
        <p className="text-[1.05rem] font-semibold">Diese PLZ liegt außerhalb der veröffentlichten Touren.</p>
        <p className={cn("mt-1 text-[0.88rem] leading-relaxed", dark ? "text-ivory/70" : "text-muted")}>
          Rufen Sie gern an. Wir sagen Ihnen, ob eine Lieferung möglich ist.{" "}
          <a href={site.phone.href} className="font-semibold tabular-nums underline underline-offset-4">
            {site.phone.display}
          </a>
        </p>
      </div>
    </div>
  );
}
