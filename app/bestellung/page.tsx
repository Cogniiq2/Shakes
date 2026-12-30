import type { Metadata } from "next";
import { Breadcrumb } from "@/components/sections/Shared";
import { OrderForm } from "@/components/order/OrderForm";

export const metadata: Metadata = {
  title: "Bestellanfrage",
  description: "Senden Sie Ihre Getränkeauswahl mit Lieferadresse als Bestellanfrage. Wir bestätigen Termin und Betrag persönlich.",
  alternates: { canonical: "/bestellung/" },
  // Persönliche Bestellseite ohne eigenen Suchwert
  robots: { index: false, follow: true },
};

export default function BestellungPage() {
  return (
    <section className="pb-28 pt-[104px] lg:pt-[128px]">
      <div className="container-x">
        <Breadcrumb items={[{ label: "Merkliste", href: "/merkliste" }, { label: "Bestellanfrage" }]} />
        <h1 className="display-2 mt-8 lg:mt-10">Ihre <span className="serif-accent text-bottle">Bestellanfrage.</span></h1>
        <p className="lede mt-5 max-w-2xl text-muted">Wohin sollen die Getränke? Wir prüfen Ihre Anfrage und bestätigen Liefertermin und Betrag persönlich – erst dann ist sie verbindlich.</p>
        <div className="mt-12"><OrderForm /></div>
      </div>
    </section>
  );
}
