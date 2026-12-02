import type { Metadata } from "next";
import { CalendarDays, Clock, Recycle, Store } from "lucide-react";
import { ContactCTA, PageHero } from "@/components/sections/Shared";
import { AreaExplorer } from "@/components/sections/AreaExplorer";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { formatCents } from "@/lib/catalogue";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Liefergebiet – Getränkelieferung in Bayreuth & Umgebung",
  description: "Getränkelieferung in Bayreuth, Bindlach und Heinersreuth von Montag bis Freitag. Pegnitz, Zips, Schnabelwaid und Creußen alle vier Wochen mittwochs. Postleitzahl prüfen.",
  alternates: { canonical: "/liefergebiet/" },
};

const facts = [
  { icon: CalendarDays, t: "Montag bis Freitag", c: "Liefertage im regulären Liefergebiet." },
  { icon: Clock, t: "Termin nach Absprache", c: "Den Liefertermin stimmen wir bei Ihrer Bestellung ab." },
  { icon: Recycle, t: "Leergut-Rücknahme", c: "Wir nehmen Leergut aus unserem Sortiment zurück." },
  { icon: Store, t: "Abholung nach Absprache", c: "Bitte vorab telefonisch abstimmen." },
];

const faq = [
  { q: "Welche Orte werden beliefert?", a: "Von Montag bis Freitag Bayreuth, Bindlach und Heinersreuth. Pegnitz, Zips, Schnabelwaid und Creußen fahren wir laut aktueller Preisliste alle vier Wochen mittwochs an." },
  { q: "Wann wird geliefert?", a: "Liefertage sind Montag bis Freitag. Den genauen Termin und das Zeitfenster stimmen wir bei Ihrer Bestellung mit Ihnen ab." },
  { q: "Gibt es eine Mindestmenge oder Liefergebühr?", a: "Mindestmenge und Lieferkonditionen nennen wir Ihnen bei der Bestellung, passend zu Ihrem Lieferort." },
  { q: "Mein Ort ist nicht dabei. Was nun?", a: "Rufen Sie uns an. Wir sagen Ihnen, ob eine Lieferung zu Ihnen möglich ist." },
  { q: "Wird Leergut mitgenommen?", a: "Ja, wir nehmen sämtliches Leergut unseres Sortiments zurück." },
  { q: "Kann ich nur Leergut abholen lassen?", a: `Für eine Leergutabholung ohne Lieferung nennt die aktuelle Preisliste ${formatCents(site.delivery.emptiesOnlyFeeCents)}.` },
  { q: "Kann ich meine Bestellung selbst abholen?", a: "Abholung ist nach Absprache möglich. Bitte stimmen Sie Termin und Preise vorab telefonisch ab." },
];

export default function LiefergebietPage() {
  return (
    <>
      <PageHero
        eyebrow="Liefergebiet"
        breadcrumb={[{ label: "Liefergebiet" }]}
        title={
          <>
            Regional unterwegs.
            <span className="serif-accent block text-bottle">Direkt für Sie.</span>
          </>
        }
        lede="Schake's Bier liefert von Montag bis Freitag in Bayreuth, Bindlach und Heinersreuth. Vier weitere Orte südlich von Bayreuth werden alle vier Wochen mittwochs angefahren."
      />

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <AreaExplorer />
        </div>
      </section>

      <section className="border-y border-line bg-paper py-16 md:py-20">
        <Stagger className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ icon: Icon, t, c }) => (
            <StaggerItem key={t}>
              <Icon className="size-7 text-amber-deep" strokeWidth={1.5} aria-hidden />
              <h2 className="mt-5 text-[1.12rem] font-semibold tracking-[-0.015em]">{t}</h2>
              <p className="mt-1.5 text-[0.92rem] leading-relaxed text-muted">{c}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <Eyebrow>Häufige Fragen</Eyebrow>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="display-3 mt-5">Rund um die Lieferung.</h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-muted">Noch Fragen? Sie erreichen uns Mo–Do 8:00–18:00 Uhr und Fr 8:00–11:30 Uhr.</p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-8">
            <FAQAccordion items={faq} />
          </Reveal>
        </div>
      </section>

      <ContactCTA subject="Frage zum Liefergebiet" />
    </>
  );
}
