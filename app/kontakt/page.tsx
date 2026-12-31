import { EmailText } from "@/components/ui/EmailText";
import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/sections/Shared";
import { EnquiryComposer } from "@/components/sections/EnquiryComposer";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { SpecialRequest } from "@/components/sections/SpecialRequest";
import { cityFeeLabel, deliveryTerms, emptiesFeeLabel, nearFeeLabel, nearKmLabel, windowLabel } from "@/lib/delivery";
import { company } from "@/lib/business";
import { mailto, mapsHref, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontakt & Bestellung",
  description: "Getränkeservice Schake & Volz, Esbachgraben 3, 95463 Bindlach. Telefon 0921 80025432, E-Mail info@schakesbier.de. Bestellung und Beratung für Bayreuth und Umgebung.",
  alternates: { canonical: "/kontakt/" },
};

const cards = [
  { icon: Phone, label: "Anrufen", title: site.phone.display, copy: `Bestellen und beraten lassen – direkt bei ${company.managingDirectors.join(" oder ")}.`, href: site.phone.href, dark: true },
  { icon: Mail, label: "E-Mail", title: site.email, copy: "Für Fragen, Rückfragen und Hinweise zu Ihrer Bestellung.", href: mailto("Anfrage") },
  { icon: MapPin, label: "Firmensitz", title: `${site.address.street}, ${site.address.city}`, copy: `Selbstabholung ${deliveryTerms.selfCollection} · in Google Maps öffnen`, href: mapsHref, external: true },
];

export default function KontaktPage() {
  return (
    <>
      <PageHero
        eyebrow="Kontakt"
        breadcrumb={[{ label: "Kontakt" }]}
        title={
          <>
            Was dürfen wir
            <span className="serif-accent block text-bottle">Ihnen bringen?</span>
          </>
        }
        lede="Bestellungen und Fragen nehmen wir telefonisch und per E-Mail entgegen."
      />

      <section className="pb-20">
        <Stagger className="container-x grid gap-4 md:grid-cols-3">
          {cards.map(({ icon: Icon, label, title, copy, href, dark, external }) => (
            <StaggerItem key={label}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`group flex h-full min-h-[190px] flex-col justify-between rounded-[14px] p-7 md:min-h-[240px] transition-all duration-500 ease-[var(--ease-premium)] hover:-translate-y-1 sm:p-8 ${dark ? "bg-bottle text-ivory hover:bg-bottle-700" : "border border-line bg-paper hover:border-ink/25 hover:shadow-[0_24px_48px_-30px_rgba(0,0,0,0.3)]"}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`grid size-12 place-items-center rounded-full ${dark ? "bg-ivory/10 text-amber" : "bg-stone text-bottle"}`}>
                    <Icon className="size-5" strokeWidth={1.7} aria-hidden />
                  </span>
                  <ArrowUpRight className={`size-5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${dark ? "text-ivory/60" : "text-muted"}`} aria-hidden />
                </div>
                <div>
                  <p className={`eyebrow ${dark ? "text-amber" : "text-amber-deep"}`}>{label}</p>
                  <p className="mt-3 break-words text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] tabular-nums sm:text-[1.5rem]">{title === site.email ? <EmailText /> : title}</p>
                  <p className={`mt-2 text-[0.9rem] ${dark ? "text-ivory/75" : "text-muted"}`}>{copy}</p>
                </div>
              </a>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="border-t border-line bg-paper py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <h2><Eyebrow>Lieferung auf einen Blick</Eyebrow></h2>
            </Reveal>
            <Reveal delay={0.06}>
              <dl className="mt-8 divide-y divide-line border-y border-line">
                {[
                  ["Liefertage", windowLabel],
                  ["Preise gelten", `ab ${deliveryTerms.minCrates} Kästen`],
                  ["Liefergebühr Bayreuth", cityFeeLabel],
                  [`Bis ${nearKmLabel}`, nearFeeLabel],
                  ["Weiter entfernt", "auf Anfrage"],
                  ["Nur Leergut abholen", emptiesFeeLabel],
                  ["Zahlung", "bar oder auf Rechnung"],
                  ["Selbstabholung", deliveryTerms.selfCollection],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6 py-4">
                    <dt className="text-[1rem] font-semibold">{k}</dt>
                    <dd className="text-right text-[1rem] tabular-nums text-muted">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
            <h2 className="display-3">Schreiben Sie uns.</h2>
            <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-muted">Füllen Sie die Felder aus, wir bereiten daraus eine E-Mail in Ihrem E-Mail-Programm vor.</p>
            <div className="mt-9 rounded-[14px] border border-line bg-ivory p-5 sm:p-8">
              <EnquiryComposer />
            </div>
          </Reveal>
        </div>
      </section>

      <section id="wunschgetraenk" className="scroll-mt-24 py-20 md:py-28">
        <div className="container-x"><SpecialRequest /></div>
      </section>
    </>
  );
}
