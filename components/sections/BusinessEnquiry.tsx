"use client";

import { Check, Copy, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { Field, Select, TextArea } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { BUSINESS_TYPES, HEADCOUNT, INTERESTS, RHYTHMS, businessEnquiryBody, businessEnquirySubject, type BusinessEnquiry as Model } from "@/lib/enquiry";
import { mailtoHref } from "@/lib/shortlist/model";
import { site } from "@/lib/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/format";

/** Anfrage-Assistent für Unternehmen und Gastronomie: erzeugt einen E-Mail-Entwurf, sendet nichts. */
export function BusinessEnquiry({ defaultType = BUSINESS_TYPES[0] }: { defaultType?: string }) {
  const [e, setE] = useState<Model>({ type: defaultType, headcount: HEADCOUNT[1], interests: ["Mineralwasser"], quantity: "", rhythm: RHYTHMS[4], place: "", company: "", name: "", phone: "", notes: "" });
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof Model>(k: K, v: Model[K]) => setE((p) => ({ ...p, [k]: v }));
  const subject = businessEnquirySubject(e);
  const body = businessEnquiryBody(e);
  const href = mailtoHref(site.email, subject, body);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`An: ${site.email}\nBetreff: ${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch { setCopied(false); }
  };

  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        track("business_enquiry_draft");
        if (href) window.location.href = href;
        else void copy();
      }}
      className="grid gap-5 sm:grid-cols-2"
    >
      <Select label="Art des Betriebs" options={[...BUSINESS_TYPES]} value={e.type} onChange={(ev) => set("type", ev.target.value)} />
      <Select label={e.type === "Gastronomie" || e.type === "Hotel / Pension" ? "Gäste / Plätze (ca.)" : "Personen im Betrieb (ca.)"} options={[...HEADCOUNT]} value={e.headcount} onChange={(ev) => set("headcount", ev.target.value)} />
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-[0.85rem] font-semibold text-ink/85">Woran haben Sie Interesse?</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const on = e.interests.includes(i);
            return (
              <label key={i} className={cn("inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.88rem] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber", on ? "border-bottle bg-bottle text-ivory" : "border-ink/25 bg-paper hover:border-ink/60")}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => set("interests", on ? e.interests.filter((x) => x !== i) : [...e.interests, i])} />
                {on && <Check className="size-4" strokeWidth={2.4} aria-hidden />}
                {i}
              </label>
            );
          })}
        </div>
      </fieldset>
      <Field label="Geschätzte Menge je Lieferung" optional value={e.quantity} onChange={(ev) => set("quantity", ev.target.value)} maxLength={120} placeholder="z. B. 10 Kästen Wasser, 4 Kästen Saft" />
      <Select label="Gewünschter Lieferrhythmus" options={[...RHYTHMS]} value={e.rhythm} onChange={(ev) => set("rhythm", ev.target.value)} hint="Wunschangabe. Den Rhythmus stimmen wir persönlich ab." />
      <Field label="Firma / Betrieb" autoComplete="organization" value={e.company} onChange={(ev) => set("company", ev.target.value)} maxLength={100} />
      <Field label="Lieferort (PLZ / Ort)" autoComplete="postal-code" value={e.place} onChange={(ev) => set("place", ev.target.value)} maxLength={80} />
      <Field label="Ansprechperson" autoComplete="name" value={e.name} onChange={(ev) => set("name", ev.target.value)} maxLength={80} />
      <Field label="Telefon für Rückfragen" optional type="tel" autoComplete="tel" value={e.phone} onChange={(ev) => set("phone", ev.target.value)} maxLength={40} />
      <TextArea label="Weitere Hinweise" optional className="sm:col-span-2" value={e.notes} onChange={(ev) => set("notes", ev.target.value)} maxLength={1200} placeholder="z. B. Anlieferung, Lagerort, Leergut, Wunschmarken" />

      <div className="sm:col-span-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" icon={<Mail />} className="w-full sm:w-auto">{href ? "E-Mail-Entwurf öffnen" : "Anfrage kopieren"}</Button>
          <Button type="button" size="lg" variant="outline" onClick={copy} icon={copied ? <Check /> : <Copy />} className="w-full sm:w-auto">{copied ? "Text kopiert" : "Text kopieren"}</Button>
        </div>
        <p className="mt-4 text-[0.82rem] leading-relaxed text-muted" role="status" aria-live="polite">{copied ? `Der Text liegt in Ihrer Zwischenablage. Bitte senden Sie ihn an ${site.email}.` : ""}</p>
        <p className="text-[0.82rem] leading-relaxed text-muted">
          Der Entwurf öffnet sich in Ihrem eigenen E-Mail-Programm. Über diese Website wird nichts gesendet oder gespeichert. Konditionen vereinbaren wir individuell. Lieber telefonisch?{" "}
          <a href={site.phone.href} className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink underline underline-offset-4"><Phone className="size-3.5" aria-hidden />{site.phone.display}</a>
        </p>
      </div>
    </form>
  );
}
