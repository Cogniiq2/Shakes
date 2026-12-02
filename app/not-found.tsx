import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { pickArticles } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Seite nicht gefunden", robots: { index: false, follow: true } };

export default function NotFound() {
  const p = pickArticles(["1131", "1013"], { withImage: true })[0];
  return (
    <section className="relative flex min-h-[88vh] items-center overflow-hidden pt-[104px]">
      <div className="container-x grid items-center gap-12 pb-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow text-amber-deep">Fehler 404</p>
          <h1 className="display-1 mt-6">
            Diese Seite ist
            <span className="serif-accent block text-bottle">leider leer.</span>
          </h1>
          <p className="lede mt-7 max-w-lg text-muted">Die gesuchte Seite gibt es nicht oder nicht mehr. Das Sortiment ist dafür gut gefüllt.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href="/sortiment" size="lg" arrow>Sortiment entdecken</Button>
            <Button href="/" size="lg" variant="outline">Zur Startseite</Button>
          </div>
          <p className="mt-8 text-[0.9rem] text-muted">
            Oder direkt zu <Link href="/liefergebiet" className="font-semibold text-ink underline underline-offset-4">Liefergebiet</Link> · <Link href="/kontakt" className="font-semibold text-ink underline underline-offset-4">Kontakt</Link>
          </p>
        </div>
        {p && (
          <div className="relative hidden h-[520px] lg:col-span-4 lg:col-start-9 lg:block" aria-hidden>
            <div className="absolute inset-0 rounded-full bg-mist blur-3xl" />
            <div className="relative flex h-full items-end justify-center">
              <div className="h-[90%] origin-bottom rotate-[6deg]"><ProductPhoto product={p} decorative /></div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
