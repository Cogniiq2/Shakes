import type { Metadata } from "next";
import { Breadcrumb } from "@/components/sections/Shared";
import { ShortlistView } from "@/components/shortlist/ShortlistView";
import { CheckoutSteps } from "@/components/order/CheckoutSteps";

export const metadata: Metadata = {
  title: "Warenkorb",
  description: "Ihr Warenkorb – Mengen prüfen und im nächsten Schritt mit Lieferadresse und Zahlungsart als Bestellanfrage senden.",
  alternates: { canonical: "/warenkorb/" },
  // Persönliche Hilfsseite ohne eigenen Suchwert
  robots: { index: false, follow: true },
};

export default function WarenkorbPage() {
  return (
    <section className="pb-28 pt-[104px] lg:pt-[128px]">
      <div className="container-x">
        <Breadcrumb items={[{ label: "Warenkorb" }]} />
        <h1 className="display-2 mt-8 lg:mt-10">Ihr <span className="serif-accent text-bottle">Warenkorb.</span></h1>
        <p className="lede mt-5 max-w-2xl text-muted">Hier bestellen Sie: Mengen prüfen, dann Lieferadresse und Zahlungsart angeben und die Bestellung absenden. Wir bestätigen Liefertermin und Betrag persönlich.</p>
        <CheckoutSteps current={1} className="mt-8" />
        <div className="mt-10"><ShortlistView /></div>
      </div>
    </section>
  );
}
