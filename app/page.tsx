import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { AboutSection, AudienceSection, CategorySection, CollectionsSection, DeliverySection, DeliveryStrip, HomeFaqSection, ReasonsSection, RegionalSection, ShowcaseSection } from "@/components/home/Sections";
import { ContactCTA } from "@/components/sections/Shared";
import { catalogue, pickArticles, toSummary } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: { absolute: "Getränkeservice & Getränkelieferdienst Bayreuth | Schake & Volz" },
  description: "Getränkelieferdienst für Bayreuth und Umgebung: ab drei Kästen, in Bayreuth für 2,50 € Liefergebühr, bis an den Wunschort getragen, Leergut nehmen wir mit. Mineralwasser, Bier aus der Region und mehr für Haushalte, Firmen, Vereine und Gastronomie.",
  alternates: { canonical: "/" },
};

/**
 * Reihenfolge nach Kundenfrage: Was ist das? → Liefern Sie zu mir? → Was gibt es? → Was passt zu mir?
 * → Warum hier? → Für wen? → Wer liefert? → Wo genau? → Offene Fragen → Kontakt.
 */
export default function HomePage() {
  // Hero-Komposition: nur Artikel mit vorhandenem Originalfoto
  const heroBottles = pickArticles(["1013", "5661", "5425", "1015", "3291"], { withImage: true }).map(toSummary);
  const meta = catalogue.meta();
  return (
    <>
      <Hero bottles={heroBottles} articleCount={meta.count} brandCount={catalogue.brands().length} />
      <DeliveryStrip />
      <CategorySection />
      <ShowcaseSection />
      <CollectionsSection />
      <ReasonsSection />
      <RegionalSection />
      <AudienceSection />
      <AboutSection />
      <DeliverySection />
      <HomeFaqSection />
      <ContactCTA />
    </>
  );
}
