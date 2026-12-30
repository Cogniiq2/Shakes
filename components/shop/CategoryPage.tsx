import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import type { Category } from "@/data/categories";
import { categories } from "@/data/categories";
import { collections } from "@/data/collections";
import { catalogue, pickArticles, requestItemsFor, toSummary } from "@/lib/catalogue";
import { RequestItems } from "./RequestItems";
import { Breadcrumb, ContactCTA } from "@/components/sections/Shared";
import { ProductRow } from "./ProductRow";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { ShortlistToggle } from "@/components/shortlist/ShortlistButton";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, site } from "@/lib/site";
import { cn } from "@/lib/format";

/**
 * Kategorieseite: vollständig serverseitig gerendert, jeder Artikel ist ein normaler Link.
 * Damit sind alle 274 Artikel ohne JavaScript und für Suchmaschinen über gewöhnliche Links erreichbar.
 * Die interaktive Suche bleibt unter /sortiment/?kategorie=… (kanonisch: /sortiment/).
 */
export function CategoryPage({ category }: { category: Category }) {
  const items = catalogue.inCategory(category.slug);
  const hero = pickArticles(category.heroArticles, { withImage: true }).slice(0, 4);
  const brands = [...new Set(items.map((v) => v.brand))].sort((a, b) => a.localeCompare(b, "de"));
  const related = collections.filter((c) => c.articles.some((a) => items.some((v) => v.articleNumber === a))).slice(0, 3);
  // Bier: Die bernsteinfarbene Kachel trägt keinen Fließtext mit ausreichend Kontrast – die Seite nutzt Flaschengrün
  const { fg, bg, accent, dark } = category.slug === "bier" ? { bg: "#102A23", fg: "#F6F3ED", accent: "#D9A04E", dark: true } : category.tone;

  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: category.seoTitle,
    numberOfItems: items.length,
    itemListElement: items.map((v, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/sortiment/${v.slug}/`), name: v.name })),
  };
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Start", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Sortiment", item: absoluteUrl("/sortiment/") },
      { "@type": "ListItem", position: 3, name: category.name, item: absoluteUrl(`/sortiment/${category.slug}/`) },
    ],
  };

  return (
    <>
      <JsonLd data={listLd} />
      <JsonLd data={crumbLd} />
      <section className="relative overflow-hidden pt-[92px] lg:pt-[104px]" style={{ background: bg, color: fg }}>
        <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(60% 70% at 78% 70%, ${accent}40, transparent 70%)` }} />
        <div className="container-x relative grid gap-8 pb-10 pt-6 lg:grid-cols-12 lg:items-end lg:pb-14">
          <div className="min-w-0 lg:col-span-7">
            <Breadcrumb items={[{ href: "/sortiment", label: "Sortiment" }, { label: category.name }]} light={dark} />
            <p className="eyebrow mt-9" style={{ opacity: 0.8 }}>{items.length} Artikel · {brands.length} Marken</p>
            <h1 className="display-2 mt-4 max-w-3xl">{category.seoTitle}</h1>
            <div className="mt-6 max-w-2xl space-y-3 text-[1.02rem] leading-relaxed" style={{ opacity: 0.86 }}>
              {category.intro.map((p) => <p key={p}>{p}</p>)}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href={`/sortiment?kategorie=${category.slug}`} variant={dark ? "amber" : "primary"} icon={<SlidersHorizontal />}>Suchen und filtern</Button>
              <Button href="/liefergebiet" variant={dark ? "outline-light" : "outline"}>Liefergebiet prüfen</Button>
            </div>
          </div>
          {hero.length > 0 && (
            <div aria-hidden className="flex h-[220px] items-end justify-center gap-[3%] lg:col-span-5 lg:h-[340px] lg:justify-end">
              {hero.map((p, i) => (
                <div key={p.id} className="hero-rise" style={{ height: `${Math.round((p.heightCm / 32) * 100)}%`, animationDelay: `${0.08 * i}s` }}>
                  <ProductPhoto product={p} size="lg" sizes="(max-width: 1024px) 20vw, 130px" decorative dark={dark} priority={i < 2} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            {category.subcategories.map((sub) => {
              const list = items.filter((v) => v.subcategory === sub.slug);
              if (!list.length) return null;
              return (
                <div key={sub.slug} className="mb-12 last:mb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="display-4">{category.subcategories.length > 1 ? sub.name : `Alle ${category.name}`}</h2>
                    <p className="text-[0.84rem] tabular-nums text-muted">{list.length} Artikel</p>
                  </div>
                  <ul className="mt-4 divide-y divide-line border-y border-line">
                    {list.map((v) => {
                      const s = toSummary(v);
                      return <li key={v.id}><ProductRow product={s} actions={<ShortlistToggle product={s} />} /></li>;
                    })}
                  </ul>
                </div>
              );
            })}
            <RequestItems items={requestItemsFor(items.map((v) => v.articleNumber))} className="mt-12" />
            <p className="mt-8 text-[0.82rem] leading-relaxed text-muted">Alle Preise inkl. MwSt., zzgl. Pfand. Grundpreis je Liter ohne Pfand. Stand: <a href={site.priceList.file} className="underline underline-offset-4">Preisliste gültig ab {site.priceList.validFromLabel}</a>. Nur sortenreine Kästen.</p>
          </div>

          <aside className="min-w-0 lg:col-span-4" aria-label="Weitere Wege durch das Sortiment">
            <div className="space-y-10 lg:sticky lg:top-28">
              <div>
                <h2 className="eyebrow text-muted">Marken in {category.name}</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {brands.map((b) => (
                    <li key={b}><Link href={`/sortiment?kategorie=${category.slug}&marke=${encodeURIComponent(b)}`} rel="nofollow" className="inline-flex h-10 items-center rounded-full border border-line px-3.5 text-[0.85rem] font-medium transition-colors hover:border-ink/50">{b}</Link></li>
                  ))}
                </ul>
              </div>
              {related.length > 0 && (
                <div>
                  <h2 className="eyebrow text-muted">Unsere Auswahl</h2>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {related.map((c) => (
                      <li key={c.slug}><Link href={`/auswahl/${c.slug}`} className="group flex min-h-14 items-center justify-between gap-3 py-3"><span><span className="block font-semibold group-hover:underline">{c.title}</span><span className="block text-[0.84rem] text-muted">{c.line}</span></span></Link></li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h2 className="eyebrow text-muted">Weitere Kategorien</h2>
                <ul className="mt-3 grid grid-cols-2 gap-x-4">
                  {categories.filter((c) => c.slug !== category.slug).map((c) => (
                    <li key={c.slug}><Link href={`/sortiment/${c.slug}`} className={cn("flex min-h-11 items-center border-b border-line text-[0.92rem] font-semibold hover:underline")}>{c.name}</Link></li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
      <ContactCTA subject={`Anfrage: ${category.name}`} />
    </>
  );
}
