import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collections, getCollection } from "@/data/collections";
import { pickArticles, toSummary } from "@/lib/catalogue";
import { Breadcrumb, ContactCTA } from "@/components/sections/Shared";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { ShortlistToggle } from "@/components/shortlist/ShortlistButton";
import { ArrowLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, site } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => collections.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCollection((await params).slug);
  if (!c) return {};
  return { title: `${c.title}: unsere Auswahl`, description: c.purpose, alternates: { canonical: `/auswahl/${c.slug}/` }, openGraph: { title: `${c.title} | Schake & Volz Getränkeservice`, description: c.purpose, url: `/auswahl/${c.slug}/` } };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCollection((await params).slug);
  if (!c) notFound();
  const items = pickArticles(c.articles).map(toSummary);
  const photos = items.filter((p) => p.image).slice(0, 5);
  const { bg, fg, accent, dark } = c.tone;
  const listLd = { "@context": "https://schema.org", "@type": "ItemList", name: c.title, numberOfItems: items.length, itemListElement: items.map((v, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/sortiment/${v.slug}/`), name: v.name })) };
  return (
    <>
      <JsonLd data={listLd} />
      <section className="relative overflow-hidden pt-[92px] lg:pt-[104px]" style={{ background: bg, color: fg }}>
        <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(55% 70% at 75% 75%, ${accent}45, transparent 70%)` }} />
        <div className="container-x relative grid gap-8 pb-0 pt-6 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 pb-10 lg:col-span-6 lg:pb-16">
            <Breadcrumb items={[{ href: "/auswahl", label: "Unsere Auswahl" }, { label: c.title }]} light={dark} />
            <p className="eyebrow mt-9" style={{ color: dark ? accent : fg, opacity: dark ? 1 : 0.75 }}>Unsere Auswahl</p>
            <h1 className="display-1 mt-4">{c.title}</h1>
            <p className="mt-4 font-serif text-[1.5rem] italic leading-snug" style={{ opacity: 0.85 }}>{c.line}</p>
          </div>
          <div aria-hidden className="flex h-[240px] items-end justify-center gap-[2%] lg:col-span-6 lg:h-[400px] lg:justify-end">
            {photos.map((p, i) => (
              <div key={p.id} className="hero-rise" style={{ height: `${Math.round((p.heightCm / 32) * 100)}%`, animationDelay: `${0.07 * i}s` }}>
                <ProductPhoto product={p} sizes="(max-width: 1024px) 18vw, 130px" decorative dark={dark} priority={i < 2} reflection={false} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display-4">{c.purpose}</h2>
            <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-muted">{c.body.map((p) => <p key={p}>{p}</p>)}</div>
            <ul className="mt-7 space-y-3">{c.links.map((l) => <li key={l.href}><ArrowLink href={l.href}>{l.label}</ArrowLink></li>)}</ul>
            <p className="mt-8 rounded-[10px] border border-line bg-paper p-4 text-[0.82rem] leading-relaxed text-muted">Empfehlung, kein Paket: Jeder Artikel wird als sortenreiner Kasten oder einzelne Flasche laut Preisliste geliefert. Preise inkl. MwSt., zzgl. Pfand, Stand {site.priceList.validFromLabel}.</p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-8 lg:grid-cols-3">
            {items.map((p) => (
              <li key={p.id} className="relative">
                <ProductCard product={p} />
                <ShortlistToggle product={p} className="!absolute right-2.5 top-2.5 !size-10 border-transparent bg-paper/90 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.25)]" />
              </li>
            ))}
          </ul>
        </div>
        <div className="container-x mt-14 border-t border-line pt-8">
          <h2 className="eyebrow text-muted">Weitere Zusammenstellungen</h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {collections.filter((o) => o.slug !== c.slug).map((o) => <li key={o.slug}><Link href={`/auswahl/${o.slug}`} className="text-[1.05rem] font-semibold underline-offset-4 hover:underline">{o.title}</Link></li>)}
          </ul>
        </div>
      </section>
      <ContactCTA subject={c.enquirySubject} />
    </>
  );
}
