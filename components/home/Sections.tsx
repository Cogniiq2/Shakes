import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/categories";
import { catalogue, pickArticles, toSummary } from "@/lib/catalogue";
import { CategoryCard } from "@/components/shop/CategoryCard";
import { ProductCard } from "@/components/shop/ProductCard";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Parallax } from "@/components/ui/Parallax";
import { ArrowLink, Button } from "@/components/ui/Button";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { Scene } from "@/components/visual/Scene";
import { DeliveryBlock } from "./DeliveryBlock";
import { Showcase, type ShowcaseSlide } from "./Showcase";
import { CollectionCard } from "./CollectionCard";
import { collections } from "@/data/collections";
import { DeliveryChecker } from "@/components/sections/DeliveryChecker";
import { deliveryTermsFacts } from "@/components/sections/DeliveryTerms";
import { cityFeeLabel, deliveryTerms, nearFeeLabel, nearKmLabel, leadTimeText } from "@/lib/delivery";
import { company } from "@/lib/business";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { formatCents } from "@/lib/catalogue";
import { site } from "@/lib/site";

/* ——— 3 · Kategorien ——— */
const layout: Record<string, string> = {
  bier: "lg:col-span-7 lg:row-span-2",
  wasser: "lg:col-span-5",
  "limonaden-cola": "lg:col-span-5",
  "saefte-schorlen": "lg:col-span-3",
  "alkoholfrei-malz": "lg:col-span-3",
  "wein-spirituosen": "lg:col-span-3",
  gastro: "lg:col-span-3",
};
const order = ["bier", "wasser", "limonaden-cola", "saefte-schorlen", "alkoholfrei-malz", "wein-spirituosen", "gastro"];

export function CategorySection() {
  const ordered = order.map((s) => categories.find((c) => c.slug === s)!);
  return (
    <section className="bg-paper py-24 md:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="Das Sortiment" title="Was darf es sein?" lede={`${catalogue.meta().count} Artikel in sieben Kategorien.`} action={<ArrowLink href="/sortiment">Gesamtes Sortiment</ArrowLink>} />
      </div>
      {/* Mobil: horizontales Blättern */}
      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:hidden">
        {ordered.map((c, i) => (
          <CategoryCard key={c.slug} category={c} index={i} className="h-[380px] w-[78vw] max-w-[340px] shrink-0 snap-start" />
        ))}
      </div>
      <Stagger className="container-x mt-14 hidden auto-rows-[280px] grid-cols-12 gap-4 lg:grid" gap={0.06}>
        {ordered.map((c, i) => (
          <StaggerItem key={c.slug} className={layout[c.slug]}>
            <CategoryCard category={c} index={i} size={c.slug === "bier" ? "lg" : layout[c.slug].includes("col-span-3") ? "sm" : "md"} className="h-full" />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ——— 4 · Region ——— */
export function RegionalSection() {
  // Regionale Biere mit vorhandenem Originalfoto (Bayreuth zuerst)
  const lineup = pickArticles(["5425", "5661", "5632", "5674"], { withImage: true }).slice(0, 3);
  // Marken mit redaktioneller Herkunftsangabe (siehe scripts/import-pricelist.mjs → REGIONAL)
  const regional = [...new Map(catalogue.all().filter((v) => v.regionalOrigin && (v.category === "bier" || v.category === "alkoholfrei-malz")).map((v) => [v.brand, { name: v.brand, origin: v.regionalOrigin! }])).values()];
  return (
    <section className="grain relative overflow-hidden bg-bottle py-24 text-ivory md:py-36">
      <div aria-hidden className="absolute right-[-10%] top-[10%] size-[620px] rounded-full bg-amber/15 blur-[130px]" />
      <div className="container-x relative z-10 grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <Eyebrow light>Aus der Region</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="display-1 mt-6">
              Bayreuth <span className="serif-accent text-amber">im Kasten.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="lede mt-8 max-w-[34rem] text-ivory/70">
              Nach Mineralwasser wird bei uns am häufigsten Bier bestellt, und am liebsten aus der Region: Helles aus Bayreuth, Kellerbier aus Kulmbach, Landbier aus der Fränkischen Schweiz.
            </p>
          </Reveal>
          <Reveal delay={0.18} className="mt-10 flex flex-wrap items-center gap-6">
            <Button href="/sortiment/bier" variant="amber" size="lg" arrow magnetic>
              Regionale Biere
            </Button>
            <ArrowLink href="/ueber-uns" light>
              Warum unabhängig?
            </ArrowLink>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="relative lg:col-span-5 lg:col-start-8">
          <Parallax range={36}>
            <div className="relative mx-auto flex h-[420px] max-w-[460px] items-end justify-center gap-[4%] sm:h-[520px]">
              <div aria-hidden className="absolute inset-x-[4%] bottom-[2%] h-[45%] rounded-full bg-amber/25 blur-[60px]" />
              {lineup.map((p, i) => (
                <div key={p.id} className="relative" style={{ height: `${(i === 1 ? 100 : 90) * (p.heightCm / 25.5)}%`, zIndex: i === 1 ? 2 : 1 }}>
                  <ProductPhoto product={p} dark decorative imgClassName="drop-shadow-[0_34px_40px_rgba(0,0,0,0.5)]" />
                </div>
              ))}
            </div>
          </Parallax>
          <p className="mt-10 text-center text-[0.78rem] text-ivory/60">{lineup.map((p) => p.name).join(" · ")}</p>
        </Reveal>
      </div>

      {/* Typografische Markenliste (statisch – keine Laufschrift) */}
      <div className="container-x relative z-10 mt-20 md:mt-28">
        <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-4 border-t border-ivory/15 pt-8 md:gap-x-12" aria-label="Regionale Marken im Sortiment">
          {regional.map((b, i) => (
            <li key={b.name}>
              <Link href={`/sortiment?marke=${encodeURIComponent(b.name)}`} className="group flex items-baseline gap-3">
                <span className={i % 2 ? "font-serif text-[1.9rem] italic tracking-[-0.02em] md:text-[2.6rem]" : "text-[1.6rem] font-semibold tracking-[-0.04em] md:text-[2.2rem]"}><span className="link-underline">{b.name}</span></span>
                <span className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-amber">{b.origin}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[0.75rem] text-ivory/55">Die genannten Marken sind Teil des Sortiments. Alle Markenrechte liegen bei den jeweiligen Herstellern.</p>
      </div>
    </section>
  );
}

/* ——— 6 · Zielgruppen ——— */
const audiences = [
  {
    kind: "home" as const,
    label: "Privat",
    title: "Getränke zuhause, ohne Kistenschleppen.",
    copy: "Für den Alltag, das Wochenende oder die nächste Feier: Getränke aussuchen, anrufen, liefern lassen.",
    cta: "Für Privatkunden",
    href: "/privatkunden",
  },
  {
    kind: "office" as const,
    label: "Unternehmen & Einrichtungen",
    title: "Das Büro bleibt versorgt.",
    copy: "Mineralwasser, Säfte und Erfrischungsgetränke für Betriebe, Praxen und Einrichtungen – Mengen und Rhythmus stimmen wir persönlich ab.",
    cta: "Für Unternehmen",
    href: "/firmen-gastronomie#unternehmen",
  },
  {
    kind: "gastro" as const,
    label: "Gastronomie",
    title: "Ein Sortiment, das zu Ihren Gästen passt.",
    copy: "Breites Sortiment, Mengenrabatte auf Anfrage und persönliche Beratung durch die Geschäftsführer selbst.",
    cta: "Für Gastronomie",
    href: "/firmen-gastronomie#gastronomie",
  },
  {
    kind: "warehouse" as const,
    label: "Feste & Vereine",
    title: "Für das große Fest.",
    copy: "Vereinsfest, Hochzeit, Firmenfeier: Für große Veranstaltungen machen wir ein individuelles Angebot, auf Wunsch mit Kommission.",
    cta: "Veranstaltungen planen",
    href: "/veranstaltungen",
  },
];

export function AudienceSection() {
  return (
    <section className="bg-stone/60 py-24 md:py-36">
      <div className="container-x">
        <Reveal>
          <h2 className="display-2 max-w-4xl">
            <span className="block">Für Zuhause.</span>
            <span className="block text-ink/65">Fürs Team.</span>
            <span className="serif-accent block text-bottle">Für Ihre Gäste.</span>
          </h2>
        </Reveal>
        <Stagger className="mt-14 grid gap-12 sm:grid-cols-2 sm:gap-6 md:mt-20 lg:grid-cols-4 lg:gap-6" gap={0.1}>
          {audiences.map((a, i) => (
            <StaggerItem key={a.kind} as="article" className={i % 2 === 1 ? "lg:mt-14" : ""}>
              <Link href={a.href} className="group block">
                <div className="overflow-hidden rounded-[12px]">
                  <Scene kind={a.kind} className="aspect-[4/4.4] transition-transform duration-[1100ms] ease-[var(--ease-premium)] group-hover:scale-[1.035]" />
                </div>
                <p className="eyebrow mt-7 text-amber-deep">{a.label}</p>
                <h3 className="mt-3 text-[1.45rem] font-semibold leading-tight tracking-[-0.025em] xl:text-[1.6rem]">{a.title}</h3>
                <p className="mt-3 text-[0.98rem] leading-relaxed text-muted">{a.copy}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-[0.95rem] font-semibold">
                  <span className="link-underline">{a.cta}</span>
                  <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ——— 9 · Liefergebiet ——— */
export function DeliverySection() {
  return (
    <section className="py-24 md:py-36">
      <div className="container-x">
        <DeliveryBlock checker={false} />
      </div>
    </section>
  );
}

/* ——— Signatur: Getränke-Karussell ——— */
const SHOWCASE: Array<Omit<ShowcaseSlide, "product" | "line"> & { article: string; line: string }> = [
  { article: "5425", word: "Hell", line: "Helles aus Bayreuth", bg: "#102A23", fg: "#F6F3ED", accent: "#D9A04E", dark: true, glow: "radial-gradient(48% 52% at 50% 46%, rgba(200,138,56,0.42), transparent 72%)" },
  { article: "1013", word: "Classic", line: "Mineralwasser mit Kohlensäure", bg: "#DCE7E8", fg: "#132A2E", accent: "#1F5D6B", dark: false, glow: "radial-gradient(50% 52% at 50% 42%, rgba(255,255,255,0.95), transparent 72%)" },
  { article: "5661", word: "Weisse", line: "Weißbier aus Bayreuth", bg: "#EBDDBB", fg: "#2A1F12", accent: "#8A4B14", dark: false, glow: "radial-gradient(50% 52% at 50% 44%, rgba(255,248,226,0.95), transparent 72%)" },
  { article: "3291", word: "Spezi", line: "Cola-Mix", bg: "#3A1D12", fg: "#F6F3ED", accent: "#F0A148", dark: true, glow: "radial-gradient(48% 52% at 50% 46%, rgba(226,112,36,0.5), transparent 72%)" },
  { article: "3421", word: "Kola", line: "Cola aus Hamburg", bg: "#151917", fg: "#F6F3ED", accent: "#D9A04E", dark: true, glow: "radial-gradient(48% 52% at 50% 44%, rgba(246,243,237,0.2), transparent 72%)" },
];

export function ShowcaseSection() {
  const slides = SHOWCASE.flatMap(({ article, ...rest }) => {
    const v = pickArticles([article], { withImage: true })[0];
    return v ? [{ ...rest, product: toSummary(v) }] : [];
  });
  if (slides.length < 2) return null;
  return <Showcase slides={slides} />;
}

/* ——— Über uns (Kurzfassung) ——— */
export function AboutSection() {
  return (
    <section className="border-t border-line bg-paper py-24 md:py-32">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Reveal><Eyebrow>Über uns</Eyebrow></Reveal>
          <Reveal delay={0.06}>
            <h2 className="display-2 mt-6">Zwei Namen. <span className="serif-accent text-bottle">Eine Telefonnummer.</span></h2>
          </Reveal>
        </div>
        <Reveal delay={0.12} className="lg:col-span-4 lg:col-start-9 lg:self-end">
          <p className="lede text-muted">{company.managingDirectors.join(" und ")} kennen die Getränkebranche seit vielen Jahren. Am Telefon sprechen Sie in der Regel direkt mit einem der beiden.</p>
          <div className="mt-7 flex flex-wrap items-center gap-6">
            <ArrowLink href="/ueber-uns">Mehr über uns</ArrowLink>
            <ArrowLink href="/kontakt">Kontakt aufnehmen</ArrowLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ——— Direkt nach dem Hero: Liefern Sie zu mir? ——— */
export function DeliveryStrip() {
  const facts = deliveryTermsFacts();
  return (
    <section className="border-y border-line bg-paper">
      <div className="container-x grid gap-8 py-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-12">
        <div className="min-w-0 lg:col-span-5">
          <h2 className="display-4">Liefern Sie auch zu mir?</h2>
          <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed text-muted">Geben Sie Ihre Postleitzahl ein. Wir liefern ab {deliveryTerms.minCrates} Kästen: in Bayreuth für {cityFeeLabel}, bis {nearKmLabel} Entfernung für {nearFeeLabel}.</p>
          {facts && (
            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col-reverse"><dt className="mt-1 text-[0.76rem] leading-snug text-muted">{f.label}</dt><dd className="text-[1.05rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[1.25rem]">{f.value}</dd></div>
              ))}
            </dl>
          )}
        </div>
        <div className="min-w-0 lg:col-span-6 lg:col-start-7"><DeliveryChecker /></div>
      </div>
    </section>
  );
}

/* ——— Unsere Auswahl ——— */
export function CollectionsSection() {
  const [first, ...rest] = collections;
  return (
    <section className="py-24 md:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="Unsere Auswahl" title={<>Zusammengestellt <span className="serif-accent text-bottle">für den Anlass.</span></>} lede="Anregungen aus dem Sortiment. Sie merken sich, was passt, und schicken uns die Liste als Anfrage." action={<ArrowLink href="/auswahl">Alle Zusammenstellungen</ArrowLink>} />
        <Stagger as="ul" className="mt-12 grid gap-4 md:grid-cols-6" gap={0.06}>
          <StaggerItem as="li" className="md:col-span-6 lg:col-span-4"><CollectionCard collection={first} wide className="h-full md:min-h-[340px]" /></StaggerItem>
          {rest.slice(0, 4).map((c, i) => (
            <StaggerItem as="li" key={c.slug} className={i === 0 ? "md:col-span-3 lg:col-span-2" : "md:col-span-3 lg:col-span-2"}><CollectionCard collection={c} className="h-full" /></StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ——— Gründe, belegt aus Preisliste und Website des Betriebs ——— */
export function ReasonsSection() {
  const meta = catalogue.meta();
  const reasons = [
    { k: cityFeeLabel, t: "Liefergebühr in Bayreuth", c: `Ab ${deliveryTerms.minCrates} Kästen liefern wir im Stadtgebiet für ${cityFeeLabel}, bis ${nearKmLabel} Entfernung für ${nearFeeLabel}. Weiter draußen erfahren Sie den Betrag vorher.` },
    { k: "02", t: "Bis an den Wunschort", c: "Wir stellen die Kästen nicht vor die Tür, sondern tragen sie dorthin, wo sie hingehören: in den Keller, die Garage oder die Speisekammer." },
    { k: "03", t: "Leergut geht wieder mit", c: "Leere Flaschen und Kästen aus unserem Sortiment nehmen wir bei der Lieferung mit. Kein Weg mehr zum Getränkemarkt." },
    { k: "04", t: "Wunschgetränk? Fragen Sie nach", c: `${meta.count} Artikel stehen in der Preisliste. Über unsere Lieferanten können wir auch zahlreiche Getränke außerhalb des regulären Sortiments beziehen – wir prüfen gerne, ob Ihres verfügbar ist.` },
  ];

  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><Eyebrow>Warum Schake &amp; Volz</Eyebrow></Reveal>
          <Reveal delay={0.06}><h2 className="display-2 mt-6">Vier Gründe, <span className="serif-accent text-bottle">bei uns zu bestellen.</span></h2></Reveal>
          <Reveal delay={0.12}><p className="lede mt-6 max-w-md text-muted">Keine großen Worte, sondern das, was bei jeder Lieferung gilt.</p></Reveal>
        </div>
        <Stagger as="ol" className="lg:col-span-7" gap={0.08}>
          {reasons.map((r, i) => (
            <StaggerItem as="li" key={r.t} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-5 border-t border-line py-7 last:border-b sm:grid-cols-[8rem_1fr]">
              <span aria-hidden className="font-serif text-[2.4rem] italic leading-none tracking-[-0.03em] text-amber-deep sm:text-[3.2rem]">{r.k}</span>
              <div>
                <h3 className="text-[1.3rem] font-semibold tracking-[-0.02em]">{r.t}</h3>
                <p className="mt-2 max-w-xl text-[0.98rem] leading-relaxed text-muted">{r.c}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ——— Häufige Fragen (nur bestätigte Antworten) ——— */
export function HomeFaqSection() {
  const faq = [
    { q: "Wie bestelle ich?", a: <>Stellen Sie Ihre Auswahl auf der Merkliste zusammen und senden Sie sie mit Lieferadresse als Bestellanfrage – wir bestätigen Termin und Betrag persönlich. Oder ganz klassisch telefonisch unter {site.phone.display} oder per E-Mail.</> },
    { q: "Was kostet die Lieferung?", a: `In Bayreuth ${cityFeeLabel}, bis ${nearKmLabel} Entfernung ${nearFeeLabel}. Für Orte weiter draußen nennen wir Ihnen den Betrag vor der Bestellung. Die Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen.` },
    { q: "Wie schnell kommt meine Lieferung?", a: `Wir liefern ${deliveryTerms.days} zwischen ${deliveryTerms.window.from} und ${deliveryTerms.window.to} Uhr, in der Regel ${leadTimeText()}. Den Termin stimmen wir mit Ihnen ab.` },
    { q: "Stellen Sie die Kästen nur vor die Tür?", a: "Nein. Wir tragen die Getränke an den Ort, den Sie uns nennen, zum Beispiel in den Keller, die Garage oder die Speisekammer." },
    { q: "Nehmen Sie Leergut mit?", a: "Ja, Leergut aus unserem Sortiment nehmen wir bei der Lieferung mit." },
    { q: "Wie kann ich bezahlen?", a: "Bar bei Lieferung oder auf Rechnung bzw. Lieferschein nach Absprache. Kartenzahlung an der Haustür ist derzeit noch nicht möglich." },
    { q: "Mein Getränk steht nicht im Sortiment.", a: <>Sprechen Sie uns gerne an. Über unsere Lieferanten können wir auch zahlreiche Getränke außerhalb unseres regulären Sortiments beziehen. Wir prüfen gerne, ob Ihr Wunschgetränk verfügbar ist. <Link href="/kontakt#wunschgetraenk" className="font-semibold text-ink underline underline-offset-4">Wunschgetränk anfragen</Link></> },
  ];

  return (
    <section className="border-t border-line bg-paper py-24 md:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Reveal><Eyebrow>Häufige Fragen</Eyebrow></Reveal>
          <Reveal delay={0.06}><h2 className="display-3 mt-5">Kurz beantwortet.</h2></Reveal>
          <Reveal delay={0.1} className="mt-6 flex flex-col gap-3"><ArrowLink href="/liefergebiet">Alles zur Lieferung</ArrowLink><ArrowLink href="/ueber-uns">Über Schake &amp; Volz</ArrowLink></Reveal>
        </div>
        <div className="lg:col-span-8"><FAQAccordion items={faq} /></div>
      </div>
    </section>
  );
}
