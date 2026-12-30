import type { Metadata } from "next";
import { ArrowDownToLine, CalendarDays, Recycle, Store } from "lucide-react";
import { ContactCTA, PageHero } from "@/components/sections/Shared";
import { AreaExplorer } from "@/components/sections/AreaExplorer";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { cityFeeLabel, deliveryTerms, emptiesFeeLabel, minCratesWord, nearFeeLabel, nearKmLabel, leadTimeText } from "@/lib/delivery";

export const metadata: Metadata = {
  title: "Liefergebiet und Lieferkosten – Getränkelieferung Bayreuth",
  description: "Getränkelieferung in Bayreuth und Umgebung ab drei Kästen: Liefergebühr 2,50 € in Bayreuth, bis 10 km 5 €. Montag bis Freitag, 7:30–16 Uhr. Postleitzahl prüfen.",
  alternates: { canonical: "/liefergebiet/" },
};

const facts = [
  { icon: CalendarDays, t: `${deliveryTerms.days}`, c: `Geliefert wird von ${deliveryTerms.window.from} bis ${deliveryTerms.window.to} Uhr, in der Regel ${leadTimeText()}.` },
  { icon: ArrowDownToLine, t: "Bis an den Wunschort", c: "Wir tragen die Kästen in Keller, Garage oder Vorratsraum." },
  { icon: Recycle, t: "Leergut-Rücknahme", c: `Leergut aus unserem Sortiment nehmen wir bei der Lieferung mit. Abholung nur von Leergut ohne neue Lieferung: ${emptiesFeeLabel}.` },
  { icon: Store, t: "Selbstabholung", c: "Nach vorheriger Absprache in Bindlach." },
];

const faq = [
  { q: "Was kostet die Lieferung?", a: `Im Stadtgebiet Bayreuth beträgt die Liefergebühr ${cityFeeLabel}, bis ${nearKmLabel} Entfernung ${nearFeeLabel}. Für Orte weiter draußen nennen wir Ihnen den Betrag vor der Bestellung. Holen wir nur Leergut ab, ohne neue Ware zu liefern, berechnen wir ${emptiesFeeLabel}.` },
  { q: "Gibt es eine Mindestmenge?", a: `Unsere Preise gelten bei Lieferung ab ${minCratesWord} Kästen. Die Sorten können Sie frei kombinieren, jeder Kasten ist sortenrein.` },
  { q: "Welche Orte gehören zum Umland?", a: `Gemeinden im Umkreis von etwa 15 Kilometern um Bayreuth, zum Beispiel Bindlach, Heinersreuth oder Eckersdorf. Creußen beliefern wir ${deliveryTerms.periodic[0].rhythm}. Die Liste auf dieser Seite ist eine Orientierung; bei Orten am Rand prüfen wir gern, ob wir liefern.` },
  { q: "Wann wird geliefert?", a: `${deliveryTerms.days} zwischen ${deliveryTerms.window.from} und ${deliveryTerms.window.to} Uhr, in der Regel ${leadTimeText()}. Den Termin stimmen wir bei Ihrer Bestellung mit Ihnen ab.` },
  { q: "Wohin genau bringen Sie die Getränke?", a: "Dorthin, wo Sie sie haben möchten: in den Keller, die Garage, die Speisekammer oder die Büroküche." },
  { q: "Mein Ort ist nicht dabei. Was nun?", a: "Rufen Sie uns an. Wir sagen Ihnen, ob eine Lieferung möglich ist und was sie kostet." },
  { q: "Kann ich meine Bestellung selbst abholen?", a: "Ja, nach vorheriger Absprache am Telefon." },
];

export default function LiefergebietPage() {
  return (
    <>
      <PageHero
        eyebrow="Liefergebiet"
        breadcrumb={[{ label: "Liefergebiet" }]}
        title={
          <>
            Bayreuth und
            <span className="serif-accent block text-bottle">15 Kilometer drumherum.</span>
          </>
        }
        lede={`Lieferung ab ${minCratesWord} Kästen: in Bayreuth für ${cityFeeLabel}, bis ${nearKmLabel} Entfernung für ${nearFeeLabel}. Weiter draußen auf Anfrage. Geliefert wird Montag bis Freitag, bis an Ihren Wunschort.`}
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
              <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-muted">Noch Fragen? Rufen Sie uns an, wir beraten Sie persönlich.</p>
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
