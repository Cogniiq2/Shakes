"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, Banknote, Check, FileText, LoaderCircle, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, packLabel } from "@/lib/catalogue/format";
import { summarize } from "@/lib/shortlist/model";
import { crateCount, deliveryQuote, LIMITS, normalizeCustomer, PAYMENT_METHODS, validateCustomer, type FieldErrors, type OrderCustomer, type PaymentMethod } from "@/lib/order/model";
import { deliveryTerms, windowLabel } from "@/lib/delivery";
import { useShortlist } from "@/components/shortlist/ShortlistProvider";
import { ProductVisual } from "@/components/visual/ProductVisual";
import { Field, TextArea } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { site, mailto } from "@/lib/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/format";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; id: string | null; name: string; email: string } | { kind: "error"; reason: "not-configured" | "delivery" | "not-sent" | "uncertain" | "unavailable" | "rate-limit" | "network" | "validation" | "too-fast"; id?: string | null };

const EMPTY: OrderCustomer = { name: "", company: "", street: "", postalCode: "", city: "", phone: "", email: "", message: "", payment: "" };
const DRAFT_KEY = "schakes-bestellung-entwurf:v1";

/** Bestellformular: Merkliste + Name, Adresse, Telefon und Nachricht → /api/bestellung (Webhook an die Inhaber). */
export function OrderForm() {
  const { entries, ready, clear } = useShortlist();
  const [catalogue, setCatalogue] = useState<Map<string, VariantSummary> | null>(null);
  const [failed, setFailed] = useState(false);
  // Entwurf nur für diese Sitzung (Tab), damit ein versehentliches Neuladen nichts löscht.
  // Das Formular erscheint erst nach dem Laden der Katalogdaten – der Entwurf wird also nie serverseitig gerendert.
  const [c, setC] = useState<OrderCustomer>(() => {
    if (typeof window === "undefined") return EMPTY;
    try { const d = sessionStorage.getItem(DRAFT_KEY); return d ? { ...EMPTY, ...normalizeCustomer(JSON.parse(d)) } : EMPTY; } catch { return EMPTY; }
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [honeypot, setHoneypot] = useState("");
  const startedAt = useRef(0);
  // Sperre gegen Doppelklick: greift sofort, auch bevor React den Status „sending“ gerendert hat
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    let alive = true;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: VariantSummary[]) => { if (alive) setCatalogue(new Map(data.map((v) => [v.id, v]))); })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (status.kind === "sent") return;
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(c)); } catch { /* ignorieren */ }
  }, [c, status.kind]);

  const summary = useMemo(() => (catalogue ? summarize(entries, catalogue) : null), [entries, catalogue]);
  const quote = /^\d{5}$/.test(c.postalCode) ? deliveryQuote(c.postalCode) : null;
  const crates = summary ? crateCount(summary) : 0;
  const total = summary ? summary.goodsCents + summary.depositCents + (quote?.feeCents ?? 0) : 0;

  const set = (k: keyof OrderCustomer) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = ev.target.value;
    setC((p) => ({ ...p, [k]: value }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (inFlight.current || status.kind === "sending" || !summary) return;
    const customer = normalizeCustomer(c);
    const found = validateCustomer(customer);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => {
        const el = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
        // Bei der Zahlungsart trägt die Gruppe den Fehler – fokussiert wird die erste Option
        (el?.matches("input, textarea, select") ? el : el?.querySelector<HTMLElement>("input"))?.focus();
      });
      return;
    }
    // Nach unklarem Ausgang nicht stillschweigend erneut senden: Die erste Anfrage kann bereits angekommen sein
    if (status.kind === "error" && (status.reason === "uncertain" || status.reason === "network") && !window.confirm("Ihre letzte Anfrage ist möglicherweise schon bei uns angekommen. Trotzdem erneut senden? Im Zweifel rufen Sie uns bitte kurz an.")) return;
    inFlight.current = true;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/bestellung/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: summary.lines.map((l) => ({ id: l.variant.id, qty: l.qty })), customer, website: honeypot, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string | null; error?: string; fields?: FieldErrors };
      inFlight.current = false;
      if (res.ok && data.ok) {
        track("order_request_sent");
        setStatus({ kind: "sent", id: data.id ?? null, name: customer.name, email: customer.email });
        clear();
        try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignorieren */ }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (res.status === 422 && data.fields) { setErrors(data.fields); setStatus({ kind: "error", reason: "validation" }); return; }
      // Zeitstempel erneuern: Ein zweiter Klick nach kurzer Zeit geht dann durch
      if (data.error === "too-fast") { startedAt.current = Date.now() - LIMITS.minFillMs; setStatus({ kind: "error", reason: "too-fast" }); return; }
      const reason = data.error === "not-configured" ? "not-configured" : data.error === "not-sent" ? "not-sent" : data.error === "uncertain" ? "uncertain" : data.error === "unavailable" ? "unavailable" : res.status === 429 ? "rate-limit" : "delivery";
      setStatus({ kind: "error", reason, id: data.id ?? null });
    } catch {
      inFlight.current = false;
      // Antwort nicht erhalten: Die Anfrage kann trotzdem angekommen sein
      setStatus({ kind: "error", reason: "network" });
    }
  }

  if (status.kind === "sent") return <Success id={status.id} name={status.name} email={status.email} />;
  if (failed) return <p className="rounded-[12px] border border-line bg-paper p-6 text-muted">Die Katalogdaten konnten nicht geladen werden. Bitte laden Sie die Seite neu oder rufen Sie uns an: <a className="font-semibold text-ink underline underline-offset-4" href={site.phone.href}>{site.phone.display}</a></p>;
  if (!ready || !summary) return <p className="grid min-h-[22rem] place-items-center text-center text-muted" role="status">Bestellung wird vorbereitet …</p>;
  if (summary.lines.length === 0) {
    return (
      <div className="rounded-[14px] border border-dashed border-line bg-paper px-6 py-16 text-center">
        <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em]">Ihr Warenkorb ist leer.</h2>
        <p className="mx-auto mt-3 max-w-md text-[0.98rem] leading-relaxed text-muted">Legen Sie im Sortiment die Getränke, die Sie bestellen möchten, in den Warenkorb. Danach können Sie hier Ihre Bestellanfrage senden.</p>
        <div className="mt-8 flex justify-center"><Button href="/sortiment" arrow>Sortiment entdecken</Button></div>
      </div>
    );
  }

  const sending = status.kind === "sending";
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-12 lg:gap-12" aria-describedby="order-legal">
      <div className="min-w-0 lg:col-span-7">
        <section aria-labelledby="h-address">
          <h2 id="h-address" className="flex items-center gap-3 text-[1.35rem] font-semibold tracking-[-0.02em]"><Step n={1} />Lieferadresse</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Vor- und Nachname" autoComplete="name" required value={c.name} onChange={set("name")} maxLength={LIMITS.name} error={errors.name} className="sm:col-span-2" />
            <Field label="Firma" optional autoComplete="organization" value={c.company} onChange={set("company")} maxLength={LIMITS.company} className="sm:col-span-2" />
            <Field label="Straße und Hausnummer" autoComplete="street-address" required value={c.street} onChange={set("street")} maxLength={LIMITS.street} error={errors.street} className="sm:col-span-2" />
            <Field label="Postleitzahl" autoComplete="postal-code" inputMode="numeric" pattern="\d{5}" required value={c.postalCode} onChange={set("postalCode")} maxLength={5} error={errors.postalCode} hint={quote ? quoteHint(quote) : undefined} />
            <Field label="Ort" autoComplete="address-level2" required value={c.city} onChange={set("city")} maxLength={LIMITS.city} error={errors.city} />
          </div>
        </section>

        <section aria-labelledby="h-contact" className="mt-12">
          <h2 id="h-contact" className="flex items-center gap-3 text-[1.35rem] font-semibold tracking-[-0.02em]"><Step n={2} />Kontakt für die Bestätigung</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Telefon" type="tel" autoComplete="tel" required value={c.phone} onChange={set("phone")} maxLength={LIMITS.phone} error={errors.phone} hint="Wir rufen kurz an, um Termin und Betrag zu bestätigen." />
            <Field label="E-Mail" optional type="email" autoComplete="email" value={c.email} onChange={set("email")} maxLength={LIMITS.email} error={errors.email} hint="Sie erhalten eine Eingangsbestätigung mit allen Angaben." />
          </div>
        </section>

        <section aria-labelledby="h-payment" className="mt-12">
          <h2 id="h-payment" className="flex items-center gap-3 text-[1.35rem] font-semibold tracking-[-0.02em]"><Step n={3} />Zahlungsart</h2>
          <fieldset role="radiogroup" aria-labelledby="h-payment" aria-required="true" aria-invalid={!!errors.payment} className="mt-6" aria-describedby={errors.payment ? "payment-err" : undefined}>
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((m) => {
                const Icon = m === "bar" ? Banknote : FileText;
                const checked = c.payment === m;
                return (
                  <label key={m} className={cn("flex min-h-[72px] cursor-pointer items-center gap-3.5 rounded-[12px] border bg-paper px-4 py-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber", checked ? "border-bottle bg-bottle/[0.05]" : errors.payment ? "border-danger/60" : "border-ink/25 hover:border-ink/50")}>
                    <input type="radio" name="payment" value={m} checked={checked} onChange={set("payment")} required className="size-5 shrink-0 accent-[#102a23]" />
                    <Icon className="size-5 shrink-0 text-amber-deep" strokeWidth={1.8} aria-hidden />
                    <span className="min-w-0">
                      <span className="block font-semibold">{PAYMENT_METHODS[m].label}</span>
                      <span className="block text-[0.8rem] text-muted">{m === "bar" ? "Sie zahlen bei der Lieferung an der Tür." : "Sie erhalten eine Rechnung und zahlen später."}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.payment && <p id="payment-err" className="mt-1.5 text-[0.8rem] font-medium text-danger">{errors.payment}</p>}
          </fieldset>
        </section>

        <section aria-labelledby="h-message" className="mt-12">
          <h2 id="h-message" className="flex items-center gap-3 text-[1.35rem] font-semibold tracking-[-0.02em]"><Step n={4} />Nachricht an uns</h2>
          <TextArea
            label="Lieferhinweise und Sonderwünsche"
            optional
            className="mt-6"
            value={c.message}
            onChange={set("message")}
            maxLength={LIMITS.message}
            placeholder="z. B. Wunschtag, Etage oder Klingel, wohin die Kästen sollen, Leergut zum Mitnehmen, Getränke außerhalb des Sortiments"
            hint={`${c.message.length} / ${LIMITS.message} Zeichen`}
          />
        </section>

        {/* Honigtopf: für Menschen unsichtbar, Bots füllen ihn aus */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" /></label>
        </div>
      </div>

      <aside className="min-w-0 lg:col-span-5" aria-label="Ihre Bestellung">
        <div className="rounded-[16px] bg-bottle text-ivory lg:sticky lg:top-28">
          <div className="flex items-baseline justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
            <h2 className="text-[1.3rem] font-semibold tracking-[-0.02em]">Ihre Bestellung</h2>
            <Link href="/warenkorb" className="inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-ivory/75 underline-offset-4 hover:text-ivory hover:underline"><ArrowLeft className="size-3.5" aria-hidden />Auswahl ändern</Link>
          </div>
          <ul className="mt-5 max-h-[22rem] divide-y divide-ivory/10 overflow-y-auto border-y border-ivory/10 px-6 sm:px-8">
            {summary.lines.map((l) => (
              <li key={l.variant.id} className="flex items-center gap-3 py-3">
                <ProductVisual product={l.variant} variant="thumb" className="size-12 shrink-0 rounded-[8px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.92rem] font-semibold">{l.variant.name}</p>
                  <p className="text-[0.76rem] tabular-nums text-ivory/60">{l.qty} × {packLabel(l.variant)} · {formatCents(l.variant.priceCents)}</p>
                </div>
                <p className="shrink-0 text-right text-[0.92rem] font-semibold tabular-nums">{formatCents(l.goodsCents)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2.5 px-6 pt-5 text-[0.95rem] tabular-nums sm:px-8">
            <Row k="Warenwert inkl. MwSt." v={formatCents(summary.goodsCents)} />
            <Row k="Pfand" v={formatCents(summary.depositCents)} />
            <Row k="Zahlung" v={c.payment ? PAYMENT_METHODS[c.payment].short : "bitte wählen"} />
            <Row k={quote ? `Liefergebühr · ${quote.label}` : "Liefergebühr"} v={quote ? (quote.feeCents === null ? "auf Anfrage" : formatCents(quote.feeCents)) : "nach PLZ"} />
            <div className="flex items-baseline justify-between gap-4 border-t border-ivory/15 pt-3">
              <dt className="font-semibold">{quote?.feeCents === null ? "Gesamt ohne Liefergebühr" : "Gesamt, voraussichtlich"}</dt>
              <dd className="font-serif text-[1.7rem] leading-none">{formatCents(total)}</dd>
            </div>
          </dl>
          {crates < deliveryTerms.minCrates && (
            <p className="mx-6 mt-4 rounded-[10px] bg-amber/20 px-4 py-3 text-[0.82rem] leading-relaxed sm:mx-8">Unsere Preise gelten bei Lieferung ab {deliveryTerms.minCrates} Kästen. Bei {crates} {crates === 1 ? "Kasten" : "Kästen"} besprechen wir die Lieferung kurz mit Ihnen.</p>
          )}
          <div className="px-6 pb-6 pt-6 sm:px-8 sm:pb-8">
            <Button type="submit" variant="amber" size="lg" className="w-full" disabled={sending} icon={sending ? <LoaderCircle className="animate-spin" /> : <Check />}>
              {sending ? "Wird gesendet …" : "Bestellanfrage senden"}
            </Button>
            <ErrorNote status={status} />
            <p id="order-legal" className="mt-4 text-[0.78rem] leading-relaxed text-ivory/70">
              Unverbindliche Bestellanfrage: Wir bestätigen Liefertermin und Betrag telefonisch oder per E-Mail, erst dann ist die Bestellung verbindlich. Geliefert wird {windowLabel}. Ihre Angaben verwenden wir nur für diese Bestellung, siehe <Link href="/datenschutz" className="underline underline-offset-4">Datenschutz</Link>.
            </p>
            <p className="mt-3 flex items-center gap-2 text-[0.76rem] text-ivory/55"><ShieldCheck className="size-4" aria-hidden />Verschlüsselt übertragen · keine Zahlungsdaten</p>
          </div>
        </div>
      </aside>
    </form>
  );
}

function quoteHint(q: ReturnType<typeof deliveryQuote>): string {
  if (q.feeCents === null) return "Außerhalb des Umkreises bis 10 km – die Liefergebühr nennen wir Ihnen bei der Bestätigung.";
  return `${q.label}: Liefergebühr ${formatCents(q.feeCents)}.`;
}

function Step({ n }: { n: number }) {
  return <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-bottle text-[0.85rem] font-bold text-ivory">{n}</span>;
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ivory/75">{k}</dt>
      <dd className="shrink-0 font-semibold">{v}</dd>
    </div>
  );
}

function ErrorNote({ status }: { status: Status }) {
  if (status.kind !== "error") return <p className="sr-only" role="status" aria-live="polite">{status.kind === "sending" ? "Bestellanfrage wird gesendet" : ""}</p>;
  const text = {
    validation: "Bitte prüfen Sie die markierten Felder.",
    "too-fast": "Das ging schneller als erwartet. Bitte senden Sie die Anfrage noch einmal.",
    "rate-limit": "Es wurden gerade mehrere Anfragen gesendet. Bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an.",
    "not-configured": "Das Online-Formular ist gerade nicht verfügbar. Ihre Angaben bleiben erhalten – bitte rufen Sie uns an oder schreiben Sie uns.",
    delivery: "Ihre Anfrage konnte gerade nicht zugestellt werden. Ihre Angaben bleiben erhalten – bitte versuchen Sie es erneut oder rufen Sie uns an.",
    network: "Die Verbindung wurde unterbrochen. Ihre Anfrage ist möglicherweise trotzdem bei uns angekommen – bitte rufen Sie uns kurz an, bevor Sie erneut senden.",
    "not-sent": "Ihre Anfrage konnte nicht per E-Mail an uns zugestellt werden. Ihre Angaben bleiben erhalten – bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an.",
    uncertain: "Wir konnten nicht feststellen, ob Ihre Anfrage bei uns angekommen ist – sie wurde möglicherweise zugestellt. Bitte rufen Sie uns kurz an, bevor Sie erneut senden, damit sie nicht doppelt bei uns eingeht.",
    unavailable: "Unser Bestellsystem ist gerade nicht erreichbar. Ihre Angaben bleiben erhalten – bitte versuchen Sie es später erneut oder rufen Sie uns an.",
  }[status.reason];
  return (
    <div role="alert" className="mt-4 rounded-[10px] border border-ivory/20 bg-ivory/[0.07] px-4 py-3 text-[0.86rem] leading-relaxed">
      <p>{text}</p>
      {status.reason === "uncertain" && status.id && <p className="mt-1 text-[0.8rem] text-ivory/70">Vorgang {status.id}</p>}
      {status.reason !== "validation" && status.reason !== "too-fast" && (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <a href={site.phone.href} className="inline-flex items-center gap-1.5 tabular-nums underline underline-offset-4"><Phone className="size-3.5" aria-hidden />{site.phone.display}</a>
          <a href={mailto("Bestellanfrage")} className="inline-flex items-center gap-1.5 underline underline-offset-4"><Mail className="size-3.5" aria-hidden />{site.email}</a>
        </p>
      )}
    </div>
  );
}

function Success({ id, name, email }: { id: string | null; name: string; email: string }) {
  return (
    <div className="mx-auto max-w-2xl rounded-[18px] border border-line bg-paper px-6 py-14 text-center sm:px-12">
      <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 380, damping: 18 }} className="mx-auto grid size-16 place-items-center rounded-full bg-bottle text-ivory">
        <Check className="size-8" strokeWidth={2.4} aria-hidden />
      </motion.span>
      <h2 className="display-3 mt-8" tabIndex={-1} ref={(el) => el?.focus()}>Vielen Dank{name ? `, ${name.split(" ")[0]}` : ""}.</h2>
      <p className="lede mx-auto mt-4 max-w-md text-muted">Ihre Bestellanfrage ist bei uns angekommen. Wir melden uns in Kürze, um Liefertermin und Betrag zu bestätigen.</p>
      {id && <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone px-4 py-2 text-[0.88rem] font-semibold tabular-nums">Vorgang {id}</p>}
      {id && email && <p className="mx-auto mt-4 max-w-md text-[0.9rem] text-muted">Eine Eingangsbestätigung mit allen Angaben senden wir an <span className="font-semibold text-ink">{email}</span>. Sie ist noch keine verbindliche Bestellung.</p>}
      <ul className="mx-auto mt-10 grid max-w-md gap-3 text-left text-[0.92rem] text-muted">
        <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-amber-deep" aria-hidden />Wir rufen Sie zur Bestätigung an – {deliveryTerms.days}, in der Regel innerhalb von {deliveryTerms.leadTime.min}–{deliveryTerms.leadTime.max} Werktagen geliefert.</li>
        <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-amber-deep" aria-hidden />Wir tragen die Kästen bis an Ihren Wunschort und nehmen Leergut aus unserem Sortiment mit.</li>
        <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-amber-deep" aria-hidden /><span>Fragen oder ein Fehler in Ihrer Anfrage? Schreiben Sie uns an <a href={mailto(id ? `Rückfrage zu Vorgang ${id}` : "Rückfrage zur Bestellanfrage")} className="font-semibold text-ink underline underline-offset-4">{site.email}</a> – gern mit Ihrer Vorgangsnummer.</span></li>
      </ul>
      <div className={cn("mt-10 flex flex-col justify-center gap-3 sm:flex-row")}>
        <Button href="/sortiment" arrow>Weiter stöbern</Button>
        <Button href={site.phone.href} variant="outline" icon={<Phone />} className="tabular-nums">{site.phone.display}</Button>
      </div>
    </div>
  );
}
