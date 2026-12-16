"use client";

import { Check, Copy, Mail, Phone, Search } from "lucide-react";
import { useState } from "react";
import { Field, TextArea } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { mailtoHref } from "@/lib/shortlist/model";
import { site } from "@/lib/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/format";

const clean = (s: string, max: number) => s.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

/**
 * Wunschgetränk anfragen: für alles, was nicht in der Preisliste steht.
 * Vom Kunden korrigiert (2026-12-16): Nicht jedes Getränk ist über die regionalen Lieferanten erhältlich.
 * Daher keine Beschaffungs- oder Verfügbarkeitszusage; Verfügbarkeit, Preis und Termin nennt der Betrieb nach Prüfung.
 */
export function SpecialRequest({ dark, initialProduct = "", compact }: { dark?: boolean; initialProduct?: string; compact?: boolean }) {
  const [product, setProduct] = useState(initialProduct);
  const [pack, setPack] = useState("");
  const [qty, setQty] = useState("");
  const [place, setPlace] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  const subject = clean(`Wunschgetränk: ${product || "Anfrage"}`, 120);
  const details = [
    `Getränk / Marke: ${clean(product, 120) || "(bitte eintragen)"}`,
    pack.trim() ? `Gebinde / Flaschengröße: ${clean(pack, 80)}` : null,
    qty.trim() ? `Menge: ${clean(qty, 60)}` : null,
    place.trim() ? `Lieferort (PLZ / Ort): ${clean(place, 80)}` : null,
  ].filter((l): l is string => l !== null);
  const body = [
    "Guten Tag,",
    "",
    "ich suche ein Getränk, das nicht in Ihrer Preisliste steht. Bitte prüfen Sie, ob es über Ihre Lieferanten verfügbar ist, und nennen Sie mir gegebenenfalls Preis und Lieferzeit.",
    "",
    ...details,
    ...(note.trim() ? ["", note.trim().slice(0, 800)] : []),
    "",
    "Freundliche Grüße",
    "",
  ].join("\n");
  const href = mailtoHref(site.email, subject, body);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`An: ${site.email}\nBetreff: ${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch { setCopied(false); }
  };

  return (
    <div className={cn("grid gap-10 rounded-[14px] p-5 sm:p-10 lg:grid-cols-12 lg:gap-12", dark ? "bg-bottle text-ivory" : "border border-line bg-paper")}>
      <div className="min-w-0 lg:col-span-5">
        <p className={cn("eyebrow inline-flex items-center gap-2", dark ? "text-amber" : "text-amber-deep")}><Search className="size-3.5" aria-hidden />Wunschgetränk</p>
        <h2 className={cn("mt-4 hyphens-auto break-words font-semibold leading-[1.05] tracking-[-0.03em]", compact ? "text-[1.8rem]" : "text-[2rem] sm:text-[2.5rem]")}>
          Ihr Lieblingsgetränk ist nicht dabei? <span className={cn("serif-accent", dark ? "text-amber" : "text-amber-deep")}>Sprechen Sie uns an.</span>
        </h2>
        <p className={cn("mt-4 text-[1rem] leading-relaxed", dark ? "text-ivory/80" : "text-muted")}>
          Unsere Preisliste zeigt, was wir regelmäßig führen. Über unsere Lieferanten können wir auch zahlreiche Getränke außerhalb unseres regulären Sortiments beziehen. Wir prüfen gerne, ob Ihr Wunschgetränk verfügbar ist.
        </p>
        <p className={cn("mt-3 text-[0.88rem] leading-relaxed", dark ? "text-ivory/70" : "text-muted")}>
          Nicht jedes Getränk ist über unsere Lieferanten erhältlich. Ob, wann und zu welchem Preis wir es liefern können, sagen wir Ihnen nach der Prüfung. Bis dahin ist nichts reserviert oder bestellt.
        </p>
      </div>
      <form
        className="grid min-w-0 gap-4 sm:grid-cols-2 lg:col-span-7"
        onSubmit={(e) => {
          e.preventDefault();
          track("email_draft_open", { source: "wunschgetraenk" });
          if (href) window.location.href = href;
          else void copy();
        }}
      >
        <Field dark={dark} label="Getränk oder Marke" required value={product} onChange={(e) => setProduct(e.target.value)} maxLength={120} placeholder="z. B. ein bestimmtes Bier, Wasser oder Saft" className="sm:col-span-2" />
        <Field dark={dark} label="Gebinde / Flaschengröße" optional value={pack} onChange={(e) => setPack(e.target.value)} maxLength={80} placeholder="z. B. 20 × 0,5 L" />
        <Field dark={dark} label="Menge" optional value={qty} onChange={(e) => setQty(e.target.value)} maxLength={60} placeholder="z. B. 3 Kästen" />
        <Field dark={dark} label="Lieferort (PLZ / Ort)" optional autoComplete="postal-code" value={place} onChange={(e) => setPlace(e.target.value)} maxLength={80} className="sm:col-span-2" />
        {!compact && <TextArea dark={dark} label="Hinweise" optional value={note} onChange={(e) => setNote(e.target.value)} maxLength={800} className="sm:col-span-2" />}
        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" variant={dark ? "amber" : "primary"} icon={<Mail />} disabled={!product.trim()} className="w-full whitespace-normal text-center sm:w-auto">{href ? "Anfrage per E-Mail vorbereiten" : "Anfrage kopieren"}</Button>
          <Button type="button" size="lg" variant={dark ? "outline-light" : "outline"} onClick={copy} disabled={!product.trim()} icon={copied ? <Check /> : <Copy />} className="w-full sm:w-auto">{copied ? "Text kopiert" : "Text kopieren"}</Button>
        </div>
        <p className={cn("text-[0.8rem] leading-relaxed sm:col-span-2", dark ? "text-ivory/70" : "text-muted")} role="status" aria-live="polite">
          {copied ? `Der Text liegt in Ihrer Zwischenablage. Bitte senden Sie ihn an ${site.email}.` : "Der Entwurf öffnet sich in Ihrem E-Mail-Programm, gesendet wird erst dort. Schneller geht es am Telefon: "}
          {!copied && <a href={site.phone.href} className={cn("inline-flex items-center gap-1 font-semibold tabular-nums underline underline-offset-4", dark ? "text-ivory" : "text-ink")}><Phone className="size-3.5" aria-hidden />{site.phone.display}</a>}
        </p>
      </form>
    </div>
  );
}
