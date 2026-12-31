import Link from "next/link";
import { EmailText } from "@/components/ui/EmailText";
import { Download } from "lucide-react";
import { Logo } from "./Logo";
import { BrandMark } from "@/components/brand/BrandSprite";
import { mailto, site } from "@/lib/site";
import { categories } from "@/data/categories";
import { company } from "@/lib/business";
import { scheduleLines } from "@/lib/delivery";

const columns = [
  {
    title: "Sortiment",
    links: categories.map((c) => ({ href: `/sortiment/${c.slug}`, label: c.name })),
  },
  {
    title: "Service",
    links: [
      { href: "/privatkunden", label: "Privatkunden" },
      { href: "/firmen-gastronomie", label: "Firmen & Gastronomie" },
      { href: "/veranstaltungen", label: "Feste & Vereine" },
      { href: "/liefergebiet", label: "Liefergebiet" },
      { href: "/ueber-uns", label: "Über uns" },
      { href: "/kontakt", label: "Kontakt" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-ink text-ivory">
      <div className="container-x relative z-10 pb-10 pt-20 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo light variant="full" />
            <p className="mt-8 max-w-xs font-serif text-[2rem] leading-[1.05] tracking-[-0.01em] text-ivory/90">
              Persönlich geliefert. <span className="italic text-amber">Bis an den Wunschort.</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8 lg:gap-8">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="eyebrow text-ivory/65">{col.title}</h2>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline text-[0.95rem] text-ivory/80 transition-colors hover:text-ivory">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div>
              <h2 className="eyebrow text-ivory/65">Kontakt</h2>
              <address className="mt-5 space-y-3 text-[0.95rem] not-italic text-ivory/80">
                <p>
                  {site.address.street}
                  <br />
                  {site.address.postalCode} {site.address.city}
                </p>
                <p>
                  <a href={site.phone.href} className="link-underline tabular-nums hover:text-ivory">
                    {site.phone.display}
                  </a>
                </p>
                <p>
                  <a href={mailto("Anfrage")} className="link-underline break-words hover:text-ivory">
                    <EmailText />
                  </a>
                </p>
              </address>
            </div>
            <div>
              <h2 className="eyebrow text-ivory/65">Lieferung</h2>
              <dl className="mt-5 space-y-3 text-[0.95rem] text-ivory/80">
                <div><dt className="text-ivory/65">Liefertage</dt><dd className="tabular-nums">{scheduleLines.map((l) => <span key={l} className="block">{l}</span>)}</dd></div>
                <div><dt className="text-ivory/65">Liefergebühr</dt><dd>Bayreuth 2,50 € · bis 10 km 5 €</dd></div>
              </dl>
            </div>
          </div>
        </div>

        <div aria-hidden className="pointer-events-none mt-20 select-none overflow-hidden md:mt-28">
          <BrandMark variant="word" className="aspect-[2073/184] w-full text-ivory/[0.06]" />
        </div>

        <p className="mt-6 max-w-3xl text-[0.78rem] leading-relaxed text-ivory/60">
          Alle Preise inkl. MwSt., zzgl. Pfand. Stand: Preisliste gültig ab {site.priceList.validFromLabel}. Preise gelten bei Lieferung ab drei Kästen, zzgl. Liefergebühr (Bayreuth 2,50 €, bis 10 km 5 €, darüber auf Anfrage). Leergutabholung ohne neue Lieferung 5 €. Irrtümer, Lieferengpässe und Auslistungen vorbehalten. Kein Verkauf alkoholischer Getränke an Minderjährige.
        </p>
        <div className="mt-6 flex flex-col gap-5 border-t border-ivory/10 pt-7 text-[0.85rem] text-ivory/65 md:flex-row md:items-center md:justify-between">
          <p>© {year} {company.legalName} · Bindlach</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href={site.priceList.file} download className="inline-flex items-center gap-1.5 hover:text-ivory">
              <Download className="size-3.5" aria-hidden /> Preisliste (PDF)
            </a>
            <Link href="/impressum" className="link-underline hover:text-ivory">
              Impressum
            </Link>
            <Link href="/datenschutz" className="link-underline hover:text-ivory">
              Datenschutz
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
