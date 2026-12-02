import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { AboutSection, AudienceSection, CategorySection, DeliverySection, FeaturedSection, IndependentSection, RegionalSection, ServiceSection, ShowcaseSection } from "@/components/home/Sections";
import { ContactCTA } from "@/components/sections/Shared";
import { pickArticles, toSummary } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: { absolute: "Schake's Bier | Getränkelieferdienst in Bayreuth" },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  // Hero-Komposition: nur Artikel mit vorhandenem Originalfoto
  const heroBottles = pickArticles(["1013", "5661", "5425", "1015", "3291"], { withImage: true }).map(toSummary);
  return (
    <>
      <Hero bottles={heroBottles} />
      <ServiceSection />
      <CategorySection />
      <ShowcaseSection />
      <RegionalSection />
      <FeaturedSection />
      <AudienceSection />
      <DeliverySection />
      <IndependentSection />
      <AboutSection />
      <ContactCTA />
    </>
  );
}
