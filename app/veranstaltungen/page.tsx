import type { Metadata } from "next";
import { BadgePercent, Calculator, PackageSearch, Recycle, Truck, Users } from "lucide-react";
import { ContactCTA, PageHero } from "@/components/sections/Shared";
import { Planner } from "@/components/sections/Planner";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { mailto, site } from "@/lib/site";
import { features } from "@/lib/features";

export const metadata: Metadata = {
  title: "Getränke für Veranstaltungen in Bayreuth – Feste, Vereine, Firmenfeiern",
  description:
    "Getränke für Vereinsfest, Hochzeit oder Firmenfeier in Bayreuth und Umgebung: individuelles Angebot, Mengenrabatte auf Anfrage, bei großen Veranstaltungen auch auf Kommission. Mit Getränkeplaner.",
  alternates: { canonical: "/veranstaltungen/" },
};

const groups = [
  { t: "Private Feiern", c: "Geburtstag, Hochzeit, Gartenfest: Wir stimmen Menge und Auswahl mit Ihnen ab und liefern zum vereinbarten Termin." },
  { t: "Vereine", c: "Sommerfest, Jubiläum oder Turnier: Für Vereine erstellen wir ein Angebot, das zu Umfang und Ablauf passt." },
  { t: "Unternehmen & Einrichtungen", c: "Firmenfeier, Tag der offenen Tür oder Schulfest: Lieferung an den Veranstaltungsort, Leergut holen wir wieder ab." },
];

const offer = [
  { icon: Users, t: "Individuelles Angebot", c: "Für größere Feiern und Veranstaltungen kalkulieren wir ein Angebot nach Ihrem Bedarf." },
  { icon: BadgePercent, t: "Mengenrabatte auf Anfrage", c: "Bei größeren Mengen sprechen Sie uns auf Konditionen an." },
  { icon: Recycle, t: "Kommission bei Großveranstaltungen", c: "Bei großen Veranstaltungen ist die Abrechnung auf Kommission möglich. Die Einzelheiten vereinbaren wir vorab." },
  { icon: PackageSearch, t: "Sonderwünsche", c: "Ein bestimmtes Bier oder eine Spezialität für den Anlass? Wir prüfen gerne, ob wir es über unsere Lieferanten beziehen können." },
  { icon: Truck, t: "Lieferung an den Ort", c: "Wir bringen die Getränke dorthin, wo sie gebraucht werden, und nehmen das Leergut aus unserem Sortiment wieder mit." },
];

const faq = [
  { q: "Ab wann lohnt sich ein individuelles Angebot?", a: "Sobald es um mehr geht als den Wocheneinkauf. Schildern Sie uns Anlass, Gästezahl und Datum, dann melden wir uns mit einem Vorschlag." },
  { q: "Was bedeutet „auf Kommission“?", a: "Bei großen Veranstaltungen können Getränke auf Kommission geliefert werden. Ab welcher Größe das möglich ist und wie abgerechnet wird, vereinbaren wir im Einzelfall vorab." },
  { q: "Verleihen Sie Kühlwagen, Zapfanlagen oder Garnituren?", a: "Nein, Ausstattung verleihen wir nicht. Wir konzentrieren uns auf die Getränke, die Lieferung und das Leergut." },
  { q: "Wie früh sollte ich anfragen?", a: "Je früher, desto besser – besonders bei Sonderwünschen oder großen Mengen. Bei Veranstaltungen stimmen wir den Liefertermin individuell ab." },
  { q: "Sind die Werte im Getränkeplaner verbindlich?", a: "Nein. Der Planer ist eine Schätzhilfe. Menge, Preis und Konditionen für Ihre Veranstaltung vereinbaren wir separat mit Ihnen." },
];

export default function VeranstaltungenPage() {
  return (
    <>
      <PageHero
        dark
        eyebrow="Feste & Vereine"
        breadcrumb={[{ label: "Feste & Vereine" }]}
        title={
          <>
            Getränke für Ihre Veranstaltung,
            <span className="serif-accent block text-amber">abgestimmt statt geschätzt.</span>
          </>
        }
        lede="Vom Vereinsfest bis zur Firmenfeier: Wir machen Ihnen ein individuelles Angebot, liefern an den Veranstaltungsort und holen das Leergut wieder ab. Bei großen Veranstaltungen auch auf Kommission."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href={mailto("Anfrage Veranstaltung")} variant="amber" size="lg" className="w-full sm:w-auto">Angebot anfragen</Button>
          <Button href={site.phone.href} variant="outline-light" size="lg" className="w-full tabular-nums sm:w-auto">{site.phone.display}</Button>
        </div>
      </PageHero>

      <section className="border-b border-line bg-paper py-16 md:py-20">
        <Stagger className="container-x grid gap-10 md:grid-cols-3">
          {groups.map((g) => (
            <StaggerItem key={g.t}>
              <h2 className="text-[1.2rem] font-semibold tracking-[-0.015em]">{g.t}</h2>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{g.c}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <Eyebrow>Was wir anbieten</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="display-2 mt-6 max-w-3xl">Getränke, Lieferung, Leergut. <span className="serif-accent text-bottle">Aus einer Hand.</span></h2>
          </Reveal>
          <Stagger className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {offer.map(({ icon: Icon, t, c }) => (
              <StaggerItem key={t}>
                <Icon className="size-7 text-amber-deep" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-5 text-[1.12rem] font-semibold tracking-[-0.015em]">{t}</h3>
                <p className="mt-1.5 text-[0.92rem] leading-relaxed text-muted">{c}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.1}>
            <p className="mt-12 max-w-2xl text-[0.88rem] leading-relaxed text-muted">Einen Verleih von Ausstattung wie Kühlwagen, Zapfanlagen oder Garnituren bieten wir nicht an.</p>
          </Reveal>
        </div>
      </section>

      {features.planner && (
        <section id="planer" className="scroll-mt-24 bg-paper py-24 md:py-32">
          <div className="container-x">
            <Reveal>
              <Eyebrow><Calculator className="mr-2 inline size-3.5" aria-hidden />Getränkeplaner</Eyebrow>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="display-2 mt-6">Wie viel <span className="serif-accent text-bottle">brauche ich?</span></h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="lede mt-5 max-w-2xl text-muted">
                Eine Schätzhilfe für alkoholfreie Getränke. Die Annahmen sehen Sie unten und können sie anpassen. Menge, Preis und Konditionen für Ihre Veranstaltung vereinbaren wir separat mit Ihnen.
              </p>
            </Reveal>
            <div className="mt-10"><Planner /></div>
          </div>
        </section>
      )}

      <section className="py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <Eyebrow>Häufige Fragen</Eyebrow>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="display-3 mt-5">Rund um Ihre Veranstaltung.</h2>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-8">
            <FAQAccordion items={faq} />
          </Reveal>
        </div>
      </section>

      <ContactCTA
        title={<>Erzählen Sie uns <span className="serif-accent text-amber">von Ihrem Fest.</span></>}
        copy="Anlass, Datum, Gästezahl und Ort genügen für den Anfang. Wir melden uns mit einem Vorschlag."
        subject="Anfrage Veranstaltung"
      />
    </>
  );
}
