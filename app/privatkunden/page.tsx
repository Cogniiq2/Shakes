import type { Metadata } from "next";
import { LayoutGrid, PackageOpen, Recycle, UserRound } from "lucide-react";
import { PageHero, ContactCTA } from "@/components/sections/Shared";
import { Button } from "@/components/ui/Button";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Parallax } from "@/components/ui/Parallax";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { Scene } from "@/components/visual/Scene";
import { ProductCard } from "@/components/shop/ProductCard";
import { pickArticles, toSummary } from "@/lib/catalogue";
import { cityFeeLabel, deliveryTerms, emptiesFeeLabel, minCratesWord, nearFeeLabel, nearKmLabel, leadTimeText } from "@/lib/delivery";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Getränkelieferung für Privatkunden in Bayreuth",
  description: "Getränke nach Hause liefern lassen in Bayreuth: ab drei Kästen, Liefergebühr 2,50 € im Stadtgebiet, bis in Keller oder Garage getragen, Leergut nehmen wir mit. Mineralwasser, Bier, Limonaden, Säfte und Wein.",
  alternates: { canonical: "/privatkunden/" },
};

const benefits = [
  { icon: PackageOpen, title: "Bis an den Wunschort", copy: "Wir tragen die Kästen dorthin, wo sie stehen sollen: in den Keller, die Garage oder die Speisekammer." },
  { icon: LayoutGrid, title: `Ab ${minCratesWord} Kästen`, copy: `Liefergebühr in Bayreuth ${cityFeeLabel}, bis ${nearKmLabel} Entfernung ${nearFeeLabel}. Die Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen.` },
  { icon: Recycle, title: "Leergut geht mit", copy: "Leere Flaschen und Kästen aus unserem Sortiment nehmen wir bei der Lieferung wieder mit." },
  { icon: UserRound, title: "Direkt bei den Inhabern", copy: "Am Telefon sprechen Sie mit Achim Schake oder Markus Volz – ohne Warteschleife und Zentrale." },
];

const process = [
  { t: "Getränke auswählen", c: "Stöbern Sie im Sortiment und setzen Sie, was Sie brauchen, auf die Merkliste. Oder rufen Sie einfach an, wir beraten Sie." },
  { t: "Bestellen", c: "Online als Bestellanfrage aus der Merkliste, telefonisch oder per E-Mail. Wir bestätigen Termin und Betrag persönlich." },
  { t: "Lieferung erhalten", c: `${deliveryTerms.days} zwischen ${deliveryTerms.window.from} und ${deliveryTerms.window.to} Uhr, in der Regel ${leadTimeText()}. Wir tragen bis an Ihren Wunschort.` },
  { t: "Leergut mitgeben", c: "Leergut aus unserem Sortiment nehmen wir gleich wieder mit." },
];

const faq = [
  { q: "Wie kann ich bestellen?", a: <>Setzen Sie Ihre Getränke auf die Merkliste und senden Sie sie mit Ihrer Lieferadresse als Bestellanfrage. Oder telefonisch unter {site.phone.display} bzw. per E-Mail an {site.email}. Wir bestätigen jede Bestellung persönlich.</> },
  { q: "Wie viel muss ich mindestens bestellen?", a: `Unsere Preise gelten bei Lieferung ab ${minCratesWord} Kästen. Verschiedene Sorten können Sie dabei frei kombinieren, jeder Kasten ist sortenrein – Mischkästen gibt es nicht.` },
  { q: "Was kostet die Lieferung?", a: `Innerhalb von Bayreuth ${cityFeeLabel}, bis ${nearKmLabel} Entfernung ${nearFeeLabel}. Für weiter entfernte Orte nennen wir Ihnen den Betrag vor der Bestellung. Holen wir nur Leergut ab, ohne neue Ware zu liefern, berechnen wir ${emptiesFeeLabel}.` },
  { q: "Wann wird geliefert?", a: `${deliveryTerms.days} zwischen ${deliveryTerms.window.from} und ${deliveryTerms.window.to} Uhr, in der Regel ${leadTimeText()}. Den Termin stimmen wir mit Ihnen ab.` },
  { q: "Kann ich auch selbst abholen?", a: "Ja, nach vorheriger Absprache am Telefon." },
  { q: "Wie bezahle ich?", a: "Bar bei Lieferung oder auf Rechnung bzw. Lieferschein nach Absprache. Kartenzahlung an der Haustür ist derzeit noch nicht möglich." },
  { q: "Liefern Sie auch regelmäßig, zum Beispiel jede Woche?", a: "Sprechen Sie uns gern darauf an. Ob und wie sich eine feste Lieferung einrichten lässt, klären wir im Gespräch." },
];

export default function PrivatkundenPage() {
  const selection = pickArticles(["1015", "5425", "3291", "5661"], { withImage: true }).map(toSummary);
  return (
    <>
      <PageHero
        eyebrow="Für Privatkunden"
        breadcrumb={[{ label: "Privatkunden" }]}
        title={
          <>
            Mehr Getränke.
            <span className="serif-accent block text-bottle">Weniger Schleppen.</span>
          </>
        }
        lede="Mineralwasser für die Woche, Bier fürs Wochenende, Getränke für den Geburtstag: Wir bringen Ihre Kästen ab drei Stück nach Hause – in Bayreuth für 2,50 € Liefergebühr – und tragen sie bis in den Keller."
        aside={
          <div className="overflow-hidden rounded-[14px]">
            {/* REAL BUSINESS PHOTO RECOMMENDED HERE: Lieferung an eine Haustür in Bayreuth */}
            <Scene kind="home" className="aspect-[4/4.2]" />
          </div>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/sortiment" size="lg" arrow magnetic className="w-full sm:w-auto">
            Sortiment entdecken
          </Button>
          <Button href={site.phone.href} size="lg" variant="outline" className="w-full tabular-nums sm:w-auto">
            Telefonisch bestellen
          </Button>
        </div>
      </PageHero>

      <section className="border-y border-line bg-paper py-16 md:py-20">
        <Stagger className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {benefits.map(({ icon: Icon, title, copy }) => (
            <StaggerItem key={title}>
              <Icon className="size-7 text-amber-deep" strokeWidth={1.5} aria-hidden />
              <h2 className="mt-5 text-[1.15rem] font-semibold tracking-[-0.015em]">{title}</h2>
              <p className="mt-2 text-[0.94rem] leading-relaxed text-muted">{copy}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="py-24 md:py-36">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionHeading eyebrow="So einfach geht's" title={<>Ihr Getränkeeinkauf, <span className="serif-accent text-bottle">nur deutlich entspannter.</span></>} />
              <Reveal delay={0.2} className="mt-10 hidden overflow-hidden rounded-[12px] lg:block">
                <Parallax range={30}>
                  <Scene kind="warehouse" className="aspect-[4/3]" />
                </Parallax>
              </Reveal>
            </div>
          </div>
          <ol className="relative lg:col-span-6 lg:col-start-7">
            <span aria-hidden className="absolute bottom-10 left-[23px] top-10 w-px bg-line" />
            {process.map((p, i) => (
              <Reveal as="li" key={p.t} delay={i * 0.06} className="relative flex gap-7 pb-14 last:pb-0">
                <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-line bg-ivory font-serif text-[1.35rem] italic text-amber-deep">{i + 1}</span>
                <div className="pt-2">
                  <h3 className="text-[1.5rem] font-semibold tracking-[-0.025em] sm:text-[1.75rem]">{p.t}</h3>
                  <p className="mt-2 max-w-md text-[1rem] leading-relaxed text-muted">{p.c}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-stone/60 py-24 md:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Für den Alltag" title="Eine Auswahl für zuhause." size="3" />
          <Stagger as="ul" className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {selection.map((p) => (
              <StaggerItem as="li" key={p.id}>
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <Eyebrow>Häufige Fragen</Eyebrow>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="display-3 mt-5">Gut zu wissen.</h2>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-8">
            <FAQAccordion items={faq} />
          </Reveal>
        </div>
      </section>

      <ContactCTA subject="Bestellung / Anfrage Privatkunde" />
    </>
  );
}
