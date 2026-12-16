import type { Metadata } from "next";
import { EmailText } from "@/components/ui/EmailText";
import { ContactCTA, PageHero } from "@/components/sections/Shared";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Parallax } from "@/components/ui/Parallax";
import { ArrowLink } from "@/components/ui/Button";
import { Scene } from "@/components/visual/Scene";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { DeliveryMap, MapLegend } from "@/components/sections/DeliveryMap";
import { pickArticles } from "@/lib/catalogue";
import { mailto, site } from "@/lib/site";
import { company } from "@/lib/business";
import { windowLabel } from "@/lib/delivery";

export const metadata: Metadata = {
  title: "Über uns – Getränkeservice Schake & Volz aus Bindlach",
  description: "Achim Schake und Markus Volz liefern Getränke in Bayreuth und Umgebung. Rund zehn Jahre Markterfahrung, seit Mai 2026 als Getränkeservice Schake & Volz mit Sitz in Bindlach.",
  alternates: { canonical: "/ueber-uns/" },
};

const chapters = [
  {
    eyebrow: "01 · Region",
    title: "Zu Hause in Bayreuth und Umgebung.",
    copy: "Von Bindlach aus beliefern wir Haushalte, Unternehmen, Vereine, Einrichtungen und Gastronomie in Bayreuth und den Gemeinden im Umkreis von etwa 15 Kilometern.",
    link: { href: "/liefergebiet", label: "Zum Liefergebiet" },
    visual: "map" as const,
  },
  {
    eyebrow: "02 · Auswahl",
    title: "Ihr Wunschgetränk? Fragen Sie nach.",
    copy: "Am häufigsten bestellt werden Mineralwasser und Bier, vor allem aus der Region. Über unsere Lieferanten können wir auch zahlreiche Getränke außerhalb unseres regulären Sortiments beziehen. Ob Ihr Wunschgetränk verfügbar ist, prüfen wir gerne.",
    link: { href: "/sortiment", label: "Sortiment entdecken" },
    visual: "crates" as const,
  },
  {
    eyebrow: "03 · Service",
    title: "Persönlich, ohne Umwege.",
    copy: "Sie sprechen direkt mit den Geschäftsführern. Wir liefern, tragen die Kästen an den Wunschort und nehmen das Leergut mit. Für Feste und größere Mengen machen wir Ihnen ein individuelles Angebot.",
    link: { href: "/kontakt", label: "Kontakt aufnehmen" },
    visual: "person" as const,
  },
];

export default function UeberUnsPage() {
  const trio = pickArticles(["5632", "5661", "1013"], { withImage: true });
  return (
    <>
      <PageHero
        eyebrow="Über uns"
        breadcrumb={[{ label: "Über uns" }]}
        title={
          <>
            Zwei Namen,
            <span className="serif-accent block text-bottle">ein Getränkeservice.</span>
          </>
        }
        lede="Achim Schake und Markus Volz bringen zusammen viele Jahre Erfahrung in der Getränkebranche mit. Aus dem Vorgängerbetrieb Schake's Bier ist im Mai 2026 der Getränkeservice Schake & Volz entstanden – mit rund zehn Jahren Erfahrung am Markt in Bayreuth."
      />

      {/* Bildstrecke – PHOTO SLOT: echte Fotos der Geschäftsführer, Lager, Lieferfahrzeug (vom Betrieb zu liefern; keine KI-Porträts) */}
      <section className="pb-24 md:pb-32">
        <div className="container-x grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[300px_300px]">
          <Reveal className="col-span-2 overflow-hidden rounded-[14px] lg:col-span-7 lg:row-span-2">
            {/* PHOTO SLOT: Lager in Bindlach */}
            <Parallax range={40} className="h-full">
              <Scene kind="warehouse" className="aspect-[4/3] size-full lg:aspect-auto" />
            </Parallax>
          </Reveal>
          <Reveal delay={0.08} className="overflow-hidden rounded-[14px] bg-bottle lg:col-span-5">
            {/* PHOTO SLOT: gemeinsames Foto von Achim Schake und Markus Volz (nur echtes Foto, keine KI-Porträts) */}
            <div className="grain relative flex h-full min-h-[220px] flex-col justify-between p-6 text-ivory sm:p-8">
              <p className="eyebrow text-amber">Geschäftsführung</p>
              <div>
                <p className="font-serif text-[2rem] leading-[1.05] sm:text-[2.6rem]">
                  {company.managingDirectors.map((n, i) => (
                    <span key={n} className="block">{i > 0 && <span className="serif-accent text-amber">&amp; </span>}{n}</span>
                  ))}
                </p>
                <p className="mt-3 text-[0.9rem] text-ivory/70">{company.address.street}, {company.address.postalCode} {company.address.city}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.14} className="overflow-hidden rounded-[14px] bg-stone lg:col-span-5">
            {/* PHOTO SLOT: Kästen / Lieferfahrzeug */}
            <div aria-hidden className="flex h-full min-h-[260px] items-end justify-center gap-6 px-6 pb-10 pt-10">
              {trio.map((p) => (
                <div key={p.id} style={{ height: `${Math.round(200 * (p.heightCm / 31))}px` }}>
                  <ProductPhoto product={p} size="sm" decorative />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {chapters.map((c, i) => (
        <section key={c.title} className={`py-20 md:py-28 ${i % 2 ? "bg-paper" : ""}`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className={`lg:col-span-5 ${i % 2 ? "lg:order-2 lg:col-start-8" : ""}`}>
              <Reveal>
                <Eyebrow>{c.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={0.06}>
                <h2 className="display-2 mt-6">{c.title}</h2>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="lede mt-6 text-muted">{c.copy}</p>
              </Reveal>
              <Reveal delay={0.18} className="mt-8">
                <ArrowLink href={c.link.href}>{c.link.label}</ArrowLink>
              </Reveal>
            </div>
            <Reveal delay={0.1} className={`lg:col-span-6 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
              {c.visual === "map" && (
                <div className="rounded-[14px] border border-line bg-paper p-5 sm:p-8">
                  <MapLegend className="mb-3" />
                  <DeliveryMap className="mx-auto max-h-[520px] max-w-[420px]" />
                </div>
              )}
              {c.visual === "crates" && (
                <div className="overflow-hidden rounded-[14px]">
                  <Scene kind="gastro" className="aspect-[4/3.2]" />
                </div>
              )}
              {c.visual === "person" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <a href={site.phone.href} className="group rounded-[14px] bg-bottle p-8 text-ivory transition-colors hover:bg-bottle-700">
                    <p className="eyebrow text-amber">Anrufen</p>
                    <p className="mt-10 text-[1.6rem] font-semibold tracking-[-0.02em] tabular-nums">{site.phone.display}</p>
                    <p className="mt-2 text-[0.85rem] text-ivory/70">Lieferung {windowLabel}</p>
                  </a>
                  <a href={mailto("Anfrage")} className="group rounded-[14px] border border-line bg-paper p-8 transition-colors hover:border-ink/25">
                    <p className="eyebrow text-amber-deep">Schreiben</p>
                    <p className="mt-10 break-words text-[1.25rem] font-semibold tracking-[-0.02em]"><EmailText /></p>
                    <p className="mt-2 text-[0.85rem] text-muted">Öffnet Ihr E-Mail-Programm.</p>
                  </a>
                </div>
              )}
            </Reveal>
          </div>
        </section>
      ))}

      <ContactCTA />
    </>
  );
}
