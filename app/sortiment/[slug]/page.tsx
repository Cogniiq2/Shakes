import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { ProductCard } from "@/components/shop/ProductCard";
import { Breadcrumb } from "@/components/sections/Shared";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import { catalogue, formatCents, packLabel, toSummary } from "@/lib/catalogue";
import { getCategory } from "@/data/categories";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return catalogue.all().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = catalogue.bySlug(slug);
  if (!v) return {};
  const title = `${v.name} ${packLabel(v)}`;
  const description = `${v.name}, ${packLabel(v)}: ${formatCents(v.priceCents)}${v.depositCents !== null ? ` zzgl. ${formatCents(v.depositCents)} Pfand` : ""}. Art.-Nr. ${v.articleNumber}. Getränkelieferung in Bayreuth und Umgebung von Schake's Bier.`;
  return {
    title,
    description,
    alternates: { canonical: `/sortiment/${v.slug}/` },
    openGraph: { title: `${title} | Schake's Bier`, description, url: `/sortiment/${v.slug}/`, type: "website", ...(v.image ? { images: [{ url: v.image.src, alt: v.name }] } : {}) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = catalogue.bySlug(slug);
  if (!product) notFound();
  const category = getCategory(product.category);
  const related = catalogue.related(product, 4);
  const url = `${site.url}/sortiment/${product.slug}/`;

  // Kein „availability“ und keine Bewertungen: beides ist nicht belegt.
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: `${product.name} ${packLabel(product)}`,
    sku: product.articleNumber,
    brand: { "@type": "Brand", name: product.brand },
    category: category.name,
    ...(product.image ? { image: `${site.url}${product.image.src}` } : {}),
    offers: {
      "@type": "Offer",
      url,
      price: (product.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      priceValidFrom: product.priceValidFrom,
      seller: { "@id": `${site.url}/#business` },
    },
  };
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Start", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: "Sortiment", item: `${site.url}/sortiment/` },
      { "@type": "ListItem", position: 3, name: product.name, item: url },
    ],
  };

  return (
    <>
      <JsonLd data={productLd} />
      <JsonLd data={crumbLd} />
      <section className="pb-20 pt-[100px] lg:pb-24 lg:pt-[120px]">
        <div className="container-x">
          <Breadcrumb items={[{ href: "/sortiment", label: "Sortiment" }, { href: `/sortiment?kategorie=${category.slug}`, label: category.name }, { label: product.name }]} />
          <div className="mt-7 lg:mt-10">
            <ProductDetail product={product} family={catalogue.family(product.familyId)} />
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="border-t border-line bg-paper pb-32 pt-16 md:py-24">
          <div className="container-x">
            <SectionHeading eyebrow="Ebenfalls im Sortiment" title="Ähnliche Artikel" size="3" action={<ArrowLink href={`/sortiment?kategorie=${category.slug}`}>Alle {category.name}</ArrowLink>} />
            <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {related.map((p) => (
                <li key={p.id}><ProductCard product={toSummary(p)} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
