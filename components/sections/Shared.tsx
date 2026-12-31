import Link from "next/link";
import { ChevronRight, Mail, Phone } from "lucide-react";
import type React from "react";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { mailto, site } from "@/lib/site";
import { windowLabel } from "@/lib/delivery";
import { cn } from "@/lib/format";

export function Breadcrumb({ items, light }: { items: Array<{ href?: string; label: string }>; light?: boolean }) {
  return (
    <nav aria-label="Brotkrumen">
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-[0.8rem]", light ? "text-ivory/70" : "text-muted")}>
        <li>
          <Link href="/" className={cn("transition-colors", light ? "hover:text-ivory" : "hover:text-ink")}>
            Start
          </Link>
        </li>
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <ChevronRight className="size-3.5 opacity-50" aria-hidden />
            {it.href ? (
              <Link href={it.href} className={cn("transition-colors", light ? "hover:text-ivory" : "hover:text-ink")}>
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className={light ? "text-ivory" : "text-ink"}>
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Einheitlicher Seiten-Hero für Unterseiten */
export function PageHero({
  eyebrow,
  title,
  lede,
  breadcrumb,
  children,
  aside,
  dark,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  breadcrumb: Array<{ href?: string; label: string }>;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <section className={cn("relative overflow-hidden pt-[104px] lg:pt-[128px]", dark ? "grain bg-bottle text-ivory" : "")}>
      {dark && <div aria-hidden className="absolute -right-40 top-0 size-[640px] rounded-full bg-amber/15 blur-[120px]" />}
      <div className="container-x relative z-10 pb-16 lg:pb-24">
        <Reveal>
          <Breadcrumb items={breadcrumb} light={dark} />
        </Reveal>
        <div className={cn("mt-10 grid gap-12 lg:mt-14", !!aside && "lg:grid-cols-12 lg:items-end lg:gap-10")}>
          <div className={cn("min-w-0", aside ? "lg:col-span-7" : "max-w-4xl")}>
            <Reveal delay={0.05}>
              <Eyebrow light={dark}>{eyebrow}</Eyebrow>
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className={cn("display-1 mt-6", dark ? "text-ivory" : "text-ink")}>{title}</h1>
            </Reveal>
            {lede && (
              <Reveal delay={0.18}>
                <p className={cn("lede mt-7 max-w-[38rem]", dark ? "text-ivory/70" : "text-muted")}>{lede}</p>
              </Reveal>
            )}
            {children && <Reveal delay={0.26} className="mt-9">{children}</Reveal>}
          </div>
          {aside && <Reveal delay={0.2} className="min-w-0 lg:col-span-5">{aside}</Reveal>}
        </div>
      </div>
    </section>
  );
}

/** Abschluss-CTA (dunkel) – wiederverwendbar */
export function ContactCTA({
  title = (
    <>
      Der nächste Getränkeeinkauf
      <br className="hidden sm:block" /> <span className="serif-accent text-amber">kann leichter sein.</span>
    </>
  ),
  copy = "Rufen Sie an oder schreiben Sie uns. Wir beraten Sie persönlich und stimmen Lieferung und Leergut mit Ihnen ab.",
  subject = "Anfrage Getränkelieferung",
}: {
  title?: React.ReactNode;
  copy?: string;
  subject?: string;
}) {
  return (
    <section className="grain relative overflow-hidden bg-bottle text-ivory">
      <div aria-hidden className="absolute -left-40 bottom-[-30%] size-[680px] rounded-full bg-amber/15 blur-[120px]" />
      <div className="container-x relative z-10 py-24 md:py-32">
        <Reveal>
          <Eyebrow light>Kontakt</Eyebrow>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="display-2 mt-6 max-w-5xl">{title}</h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="lede mt-7 max-w-xl text-ivory/75">{copy}</p>
        </Reveal>
        <Reveal delay={0.18} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button href={site.phone.href} variant="amber" size="lg" icon={<Phone />} magnetic className="w-full tabular-nums sm:w-auto">
            {site.phone.display}
          </Button>
          <Button href={mailto(subject)} variant="outline-light" size="lg" icon={<Mail />} className="w-full sm:w-auto">
            Per E-Mail anfragen
          </Button>
        </Reveal>
        <Reveal delay={0.24}>
          <p className="mt-8 text-[0.85rem] text-ivory/65">Lieferung {windowLabel} · ab 3 Kästen · in Bayreuth 2,50 € Liefergebühr</p>
        </Reveal>
      </div>
    </section>
  );
}
