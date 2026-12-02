"use client";

import Link from "next/link";
import { Check, Copy, Mail, Phone, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, materialLabel, packLabel, unitLabel } from "@/lib/catalogue/format";
import { mailtoHref, summarize, toText } from "@/lib/shortlist/model";
import { useShortlist } from "./ShortlistProvider";
import { QtyStepper } from "./ShortlistButton";
import { ProductVisual } from "@/components/visual/ProductVisual";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";
import { track } from "@/lib/analytics";

const NOTICE = "Dies ist eine unverbindliche Merkliste. Es wurde noch keine Bestellung übermittelt.";

export function ShortlistView() {
  const { entries, ready, setQty, remove, clear } = useShortlist();
  const [catalogue, setCatalogue] = useState<Map<string, VariantSummary> | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: VariantSummary[]) => { if (alive) setCatalogue(new Map(data.map((v) => [v.id, v]))); })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, []);

  const summary = useMemo(() => (catalogue ? summarize(entries, catalogue) : null), [entries, catalogue]);
  const text = summary ? toText(summary, site.priceList.validFromLabel) : "";
  const mail = summary && summary.lines.length ? mailtoHref(site.email, "Anfrage: Getränke von meiner Merkliste", text) : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`An: ${site.email}\nBetreff: Anfrage: Getränke von meiner Merkliste\n\n${text}`);
      setCopied(true);
      track("shortlist_copy");
      setTimeout(() => setCopied(false), 2600);
    } catch { setCopied(false); }
  };

  if (failed) return <p className="rounded-[12px] border border-line bg-paper p-6 text-muted">Die Katalogdaten konnten nicht geladen werden. Bitte laden Sie die Seite neu oder rufen Sie uns an: <a className="font-semibold text-ink underline underline-offset-4" href={site.phone.href}>{site.phone.display}</a></p>;
  if (!ready || !summary) return <p className="py-16 text-center text-muted" role="status">Merkliste wird geladen …</p>;

  if (summary.lines.length === 0) {
    return (
      <div className="rounded-[14px] border border-dashed border-line bg-paper px-6 py-16 text-center">
        <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em]">Ihre Merkliste ist leer.</h2>
        <p className="mx-auto mt-3 max-w-md text-[0.98rem] leading-relaxed text-muted">Merken Sie sich im Sortiment die Getränke, die Sie anfragen möchten. Die Liste bleibt in diesem Browser gespeichert, bis Sie sie leeren.</p>
        {summary.missing.length > 0 && <p className="mx-auto mt-3 max-w-md text-[0.9rem] text-muted">{summary.missing.length} früher gemerkte Artikel sind nicht mehr im Sortiment und wurden nicht übernommen.</p>}
        <div className="mt-8 flex justify-center"><Button href="/sortiment" arrow>Sortiment entdecken</Button></div>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <p className="rounded-[10px] border border-amber/50 bg-amber-soft/60 px-4 py-3 text-[0.92rem] font-semibold text-ink">{NOTICE}</p>
        {summary.missing.length > 0 && (
          <p className="mt-3 rounded-[10px] border border-line bg-paper px-4 py-3 text-[0.88rem] text-muted">{summary.missing.length} gemerkte Artikel sind nicht mehr im aktuellen Sortiment und werden nicht berücksichtigt.</p>
        )}
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {summary.lines.map((l) => (
            <li key={l.variant.id} className="flex gap-4 py-5">
              <ProductVisual product={l.variant} variant="thumb" className="size-[72px] shrink-0 rounded-[8px]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/sortiment/${l.variant.slug}`} className="font-semibold leading-snug underline-offset-4 hover:underline">{l.variant.name}</Link>
                    <p className="mt-0.5 text-[0.84rem] tabular-nums text-muted">{packLabel(l.variant)} · {materialLabel(l.variant)} · Art.-Nr. {l.variant.articleNumber}</p>
                  </div>
                  <button type="button" onClick={() => remove(l.variant.id)} aria-label={`${l.variant.name} entfernen`} className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/[0.06] hover:text-ink"><Trash2 className="size-[18px]" strokeWidth={1.7} aria-hidden /></button>
                </div>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                  <QtyStepper size="sm" value={l.qty} onChange={(n) => setQty(l.variant.id, n)} label={`Menge ${l.variant.name} in ${unitLabel(l.variant, 2)}`} />
                  <p className="text-right tabular-nums">
                    <span className="block text-[1.05rem] font-semibold">{formatCents(l.goodsCents)}</span>
                    <span className="block text-[0.78rem] text-muted">{l.depositCents !== null ? `zzgl. ${formatCents(l.depositCents)} Pfand` : "kein Pfand ausgewiesen"}</span>
                  </p>
                </div>
                {l.priceChangedFrom !== null && <p className="mt-2 text-[0.8rem] text-amber-deep">Preis geändert: beim Merken {formatCents(l.priceChangedFrom)}, jetzt {formatCents(l.variant.priceCents)} je {unitLabel(l.variant)}.</p>}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/sortiment" className="text-[0.92rem] font-semibold underline underline-offset-4">Weitere Getränke hinzufügen</Link>
          <button type="button" onClick={() => { if (window.confirm("Merkliste wirklich leeren? Die gespeicherte Auswahl wird aus diesem Browser gelöscht.")) clear(); }} className="h-11 text-[0.88rem] font-semibold text-muted underline underline-offset-4 hover:text-ink">Merkliste leeren</button>
        </div>
      </div>

      <aside className="min-w-0 lg:col-span-5" aria-label="Zusammenfassung">
        <div className="rounded-[14px] bg-bottle p-6 text-ivory sm:p-8 lg:sticky lg:top-28">
          <h2 className="text-[1.3rem] font-semibold tracking-[-0.02em]">Unverbindliche Übersicht</h2>
          <dl className="mt-5 space-y-3 text-[0.98rem] tabular-nums">
            <div className="flex justify-between gap-4"><dt className="text-ivory/75">Gebinde</dt><dd className="font-semibold">{summary.units}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ivory/75">Warenwert inkl. MwSt.</dt><dd className="font-semibold">{formatCents(summary.goodsCents)}</dd></div>
            <div className="flex justify-between gap-4 border-t border-ivory/15 pt-3"><dt className="text-ivory/75">Pfand (wird bei Rückgabe erstattet)</dt><dd className="font-semibold">{formatCents(summary.depositCents)}</dd></div>
          </dl>
          {summary.linesWithoutDeposit > 0 && <p className="mt-3 text-[0.8rem] text-ivory/70">Für {summary.linesWithoutDeposit} Artikel ist in der Preisliste kein Pfand ausgewiesen.</p>}
          <p className="mt-4 text-[0.8rem] leading-relaxed text-ivory/70">Richtwerte laut Preisliste, gültig ab {site.priceList.validFromLabel}. Lieferkonditionen und endgültiger Betrag werden bei der Bestellung bestätigt. Nur sortenreine Kästen.</p>

          <div className="mt-6 grid gap-2.5">
            {mail ? (
              <Button href={mail} variant="amber" size="lg" icon={<Mail />} className="w-full" onClick={() => track("shortlist_email_draft")}>E-Mail-Entwurf öffnen</Button>
            ) : (
              <p className="rounded-[10px] bg-ivory/10 px-4 py-3 text-[0.86rem] leading-relaxed">Ihre Auswahl ist für einen E-Mail-Link zu lang. Bitte kopieren Sie den Text und fügen Sie ihn in eine E-Mail an {site.email} ein.</p>
            )}
            <Button type="button" variant={mail ? "outline-light" : "amber"} size="lg" onClick={copy} icon={copied ? <Check /> : <Copy />} className="w-full">{copied ? "Auswahl kopiert" : "Auswahl kopieren"}</Button>
            <Button href={site.phone.href} variant="outline-light" size="lg" icon={<Phone />} className="w-full tabular-nums" onClick={() => track("phone_click", { source: "merkliste" })}>{site.phone.display}</Button>
          </div>
          <p className="mt-4 text-[0.8rem] leading-relaxed text-ivory/70" role="status" aria-live="polite">{copied ? `Der Text liegt in Ihrer Zwischenablage. Bitte senden Sie ihn an ${site.email}.` : "Der Entwurf öffnet sich in Ihrem eigenen E-Mail-Programm. Über diese Website wird nichts gesendet."}</p>
        </div>
      </aside>
    </div>
  );
}
