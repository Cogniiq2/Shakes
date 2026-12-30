"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, MapPin, Phone, Route } from "lucide-react";
import { useId, useState } from "react";
import { site } from "@/lib/site";
import { checkPostcode, cityFeeLabel, deliveryTerms, leadTimeText, nearFeeLabel, nearKmLabel, placeTier, type Place, type PostcodeResult } from "@/lib/delivery";
import { track } from "@/lib/analytics";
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
    onResult?.(r.status === "city" ? ["Bayreuth"] : r.status === "invalid" ? [] : r.places.map((a) => a.name));
    track("postcode_check", { result: r.status });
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
        Unverbindliche Orientierung nach Postleitzahl. Lieferung und Gebühr bestätigen wir bei Ihrer Bestellung.
      </p>
    </div>
  );
}

function ResultCard({ result, dark }: { result: PostcodeResult; dark?: boolean }) {
  if (result.status === "invalid") return null;
  const t = deliveryTerms;
  const box = cn("mt-3 flex gap-4 rounded-[12px] p-4 sm:p-5", dark ? "bg-ivory text-ink" : "bg-bottle text-ivory");
  const sub = cn("mt-1 text-[0.88rem] leading-relaxed", dark ? "text-muted" : "text-ivory/80");
  const soft = cn("mt-3 flex gap-4 rounded-[12px] border p-4 sm:p-5", dark ? "border-ivory/15 bg-ivory/[0.06] text-ivory" : "border-line bg-paper");
  const softSub = cn("mt-1 text-[0.88rem] leading-relaxed", dark ? "text-ivory/75" : "text-muted");
  const phone = (
    <a href={site.phone.href} className="font-semibold tabular-nums underline underline-offset-4">
      {site.phone.display}
    </a>
  );
  if (result.status === "city") {
    return (
      <div className={box}>
        <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.1 }} className="grid size-10 shrink-0 place-items-center rounded-full bg-amber text-ink">
          <Check className="size-5" strokeWidth={2.6} aria-hidden />
        </motion.span>
        <div>
          <p className="text-[1.05rem] font-semibold">Bayreuth: Liefergebühr {cityFeeLabel}, ab {t.minCrates} Kästen.</p>
          <p className={sub}>
            Wir liefern {t.days}, {t.window.from}–{t.window.to} Uhr, in der Regel {leadTimeText()}, und tragen die Kästen bis an Ihren Wunschort.
          </p>
          <Link href="/sortiment" className={cn("mt-3 inline-flex items-center gap-1.5 text-[0.88rem] font-semibold", dark ? "text-bottle" : "text-amber")}>
            Sortiment entdecken <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }
  if (result.status === "surrounding") {
    return (
      <div className={soft}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-soft text-amber-deep">
          <Route className="size-5" strokeWidth={1.8} aria-hidden />
        </span>
        <div>
          <p className="text-[1.05rem] font-semibold">{result.places.map((p) => p.name).join(" / ")} liegt im Umkreis bis {nearKmLabel}.</p>
          <p className={softSub}>
            Hierhin liefern wir ab {t.minCrates} Kästen, die Liefergebühr beträgt {nearFeeLabel}. Den Termin stimmen wir bei der Bestellung mit Ihnen ab: {phone}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className={soft}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", dark ? "bg-ivory/10" : "bg-stone")}>
        <Phone className="size-[18px]" strokeWidth={1.8} aria-hidden />
      </span>
      <div>
        <p className="text-[1.05rem] font-semibold">
          {result.places.length ? `${result.places.map((p) => p.name).join(" / ")}: Das prüfen wir für Sie.` : "Diese Postleitzahl prüfen wir gern für Sie."}
        </p>
        <p className={softSub}>
          {unconfirmedReason(result.places)}
          Rufen Sie kurz an, wir sagen Ihnen, ob und zu welchen Konditionen wir liefern: {phone}
        </p>
      </div>
    </div>
  );
}

const names = (ps: Place[]) => ps.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " und $1");

/** Begründung ohne Zusage: geteilte PLZ (Umland + Rand) wird ausdrücklich so benannt. */
function unconfirmedReason(ps: Place[]): string {
  if (!ps.length) return "Sie gehört zu keinem der Orte, die wir hier aufführen. ";
  const near = ps.filter((p) => placeTier(p) === "surrounding");
  const far = ps.filter((p) => placeTier(p) !== "surrounding");
  if (near.length && far.length)
    return `${names(near)} ${near.length > 1 ? "liegen" : "liegt"} im Umkreis bis ${nearKmLabel}, ${names(far)} weiter entfernt. Weil sich die Orte diese Postleitzahl teilen, prüfen wir Ihre Adresse kurz. `;
  return `${names(far)} ${far.length > 1 ? "liegen" : "liegt"} mehr als ${nearKmLabel} entfernt – die Liefergebühr nennen wir auf Anfrage. `;
}
