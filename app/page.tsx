import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { AudienceSection, CategorySection, CollectionsSection, DeliverySection, DeliveryStrip, HomeFaqSection, ReasonsSection, RegionalSection, ShowcaseSection } from "@/components/home/Sections";
import { ContactCTA } from "@/components/sections/Shared";
import { catalogue, pickArticles, toSummary } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: { absolute: "Getränkelieferdienst Bayreuth | Schake's Bier" },
  description: "Ihr Getränkeheimdienst für Bayreuth und Umgebung: Mineralwasser, regionale Biere, Limonaden, Säfte und Wein. Persönliche Getränkelieferung für Privatkunden, Unternehmen und Gastronomie.",
  alternates: { canonical: "/" },
};

/**
 * Reihenfolge nach Kundenfrage: Was ist das? → Liefern Sie zu mir? → Was gibt es? → Was passt zu mir?
 * → Warum hier? → Für wen? → Wo genau? → Offene Fragen → Kontakt.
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
      <DeliverySection />
      <HomeFaqSection />
      <ContactCTA />
    </>
  );
}
