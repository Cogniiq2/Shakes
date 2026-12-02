import type { Metadata } from "next";
import { Breadcrumb } from "@/components/sections/Shared";
import { ShortlistView } from "@/components/shortlist/ShortlistView";

export const metadata: Metadata = {
  title: "Merkliste",
  description: "Ihre unverbindliche Getränkeauswahl für eine Anfrage per Telefon oder E-Mail.",
  alternates: { canonical: "/merkliste/" },
  // Persönliche Hilfsseite ohne eigenen Suchwert
  robots: { index: false, follow: true },
};

export default function MerklistePage() {
  return (
    <section className="pb-28 pt-[104px] lg:pt-[128px]">
      <div className="container-x">
        <Breadcrumb items={[{ label: "Merkliste" }]} />
        <h1 className="display-2 mt-8 lg:mt-10">Ihre <span className="serif-accent text-bottle">Merkliste.</span></h1>
        <p className="lede mt-5 max-w-2xl text-muted">Stellen Sie Ihre Auswahl zusammen und senden Sie sie als Anfrage per E-Mail, oder nennen Sie uns die Artikel am Telefon.</p>
        <div className="mt-10"><ShortlistView /></div>
      </div>
    </section>
  );
}
