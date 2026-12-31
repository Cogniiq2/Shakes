import type { Metadata } from "next";
import { Shop } from "@/components/shop/ShopClient";
import { Breadcrumb } from "@/components/sections/Shared";
import { catalogue, toSummary } from "@/lib/catalogue";
import { site } from "@/lib/site";

const meta = catalogue.meta();

export const metadata: Metadata = {
  title: "Sortiment & Preise",
  description: `${meta.count} Getränke aus der aktuellen Preisliste des Getränkeservice Schake & Volz für Bayreuth: Mineralwasser, Limonaden, Säfte, regionale Biere, Wein und Gastro-Flaschen – mit Preis, Pfand und Grundpreis.`,
  alternates: { canonical: "/sortiment/" },
};

export default function SortimentPage() {
  const items = catalogue.all().map(toSummary);
  return (
    <>
      <section className="pt-[104px] lg:pt-[128px]">
        <div className="container-x pb-8 lg:pb-10">
          <Breadcrumb items={[{ label: "Sortiment" }]} />
          <div className="mt-8 flex flex-col gap-5 lg:mt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <h1 className="display-2 max-w-3xl">
              Das Sortiment. <span className="serif-accent text-amber-deep">Vollständig.</span>
            </h1>
            <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
              {meta.count} Artikel aus der Preisliste, gültig ab {site.priceList.validFromLabel}. Suchen Sie nach Name, Marke oder Artikelnummer. Bestellt wird über den Warenkorb, telefonisch oder per E-Mail.
            </p>
          </div>
        </div>
      </section>
      <Shop items={items} brands={catalogue.brands()} />
    </>
  );
}
