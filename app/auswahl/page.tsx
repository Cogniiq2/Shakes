import type { Metadata } from "next";
import { collections } from "@/data/collections";
import { CollectionCard } from "@/components/home/CollectionCard";
import { Breadcrumb, ContactCTA } from "@/components/sections/Shared";

export const metadata: Metadata = {
  title: "Unsere Auswahl: Getränke für Zuhause, Büro und Feier",
  description: "Redaktionelle Zusammenstellungen aus dem Sortiment von Schake's Bier: Getränke für Zuhause, fürs Büro, Mineralwasser, fränkische Biere und Alkoholfreies. Als Anregung für Ihre Anfrage.",
  alternates: { canonical: "/auswahl/" },
};

export default function AuswahlPage() {
  return (
    <>
      <section className="pb-20 pt-[104px] lg:pt-[128px]">
        <div className="container-x">
          <Breadcrumb items={[{ label: "Unsere Auswahl" }]} />
          <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-12 lg:items-end">
            <h1 className="display-2 lg:col-span-7">Unsere <span className="serif-accent text-bottle">Auswahl.</span></h1>
            <p className="max-w-md text-[1rem] leading-relaxed text-muted lg:col-span-4 lg:col-start-9">Sechs Zusammenstellungen als Anregung. Es sind Empfehlungen aus dem Sortiment, keine Pakete: Geliefert wird in sortenreinen Kästen, die Sie frei kombinieren.</p>
          </div>
          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {collections.map((c, i) => (
              <li key={c.slug} className={i === 0 || i === 3 ? "md:col-span-2" : ""}><CollectionCard collection={c} wide={i === 0 || i === 3} className="h-full md:min-h-[300px]" /></li>
            ))}
          </ul>
        </div>
      </section>
      <ContactCTA />
    </>
  );
}
