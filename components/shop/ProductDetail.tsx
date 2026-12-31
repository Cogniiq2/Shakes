import Link from "next/link";
import { ArrowDownToLine, FileText, Info, Mail, Phone, Recycle, Truck } from "lucide-react";
import type { Variant } from "@/lib/catalogue/types";
import { ALCOHOL_LABEL, depositLabel, formatCents, formatLitres, isAlcoholic, materialLabel, packLabel, toSummary, unitLabel, unitPriceLabel } from "@/lib/catalogue";
import { getCategory } from "@/data/categories";
import { ProductGallery } from "./ProductGallery";
import { RequestItems } from "./RequestItems";
import { requestItemsFor } from "@/lib/catalogue";
import { ShortlistPanel } from "@/components/shortlist/ShortlistButton";
import { DeliveryTermsNote } from "@/components/sections/DeliveryTerms";
import { unitPriceCents } from "@/lib/catalogue/format";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import { mailto, site } from "@/lib/site";
import { windowLabel } from "@/lib/delivery";

export function enquiryMailto(v: Variant) {
  return mailto(
    `Anfrage: ${v.name} ${packLabel(v)} (Art.-Nr. ${v.articleNumber})`,
    `Guten Tag,\n\nich interessiere mich für folgenden Artikel:\n\n${v.name}, ${packLabel(v)}\nArtikelnummer: ${v.articleNumber}\nGewünschte Menge: \n\nLieferadresse (Straße, PLZ, Ort): \nTelefon für Rückfragen: \n\nVielen Dank und freundliche Grüße\n`,
  );
}

/** Produktseite: reine Information + direkter Kontakt. Keine Bestellfunktion in Phase 1. */
export function ProductDetail({ product, family }: { product: Variant; family: Variant[] }) {
  const category = getCategory(product.category);
  const sub = category.subcategories.find((s) => s.slug === product.subcategory);
  const alcoholic = isAlcoholic(product);
  const facts: Array<[string, React.ReactNode]> = [
    ["Artikelnummer", product.articleNumber],
    ["Gebinde", `${packLabel(product)} (${unitLabel(product)})`],
    ["Verpackung", materialLabel(product)],
    ["Inhalt gesamt", formatLitres(product.totalVolumeMl)],
    ["Grundpreis", `${unitPriceLabel(product)} (ohne Pfand)`],
    ["Pfand", product.depositCents === null ? "in der Preisliste nicht ausgewiesen" : formatCents(product.depositCents)],
    ["Kategorie", sub && sub.name !== category.name && !["biere", "mineralwasser"].includes(sub.slug) ? `${category.name} · ${sub.name}` : category.name],
    ...(product.regionalOrigin ? ([["Region", product.regionalOrigin]] as Array<[string, React.ReactNode]>) : []),
  ];
  
  return (
    <>
      <div className="grid gap-9 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-7">
          <div className="lg:sticky lg:top-[96px]">
            <ProductGallery product={toSummary(product)} />
            <p className="mt-3 text-[0.76rem] leading-relaxed text-muted">
              {product.image?.note ?? (product.image ? "Abbildung beispielhaft (Flasche, ggf. mit Glas der Marke), Etikett und Ausstattung können abweichen. Verkauf im angegebenen Gebinde." : "Für diesen Artikel liegt noch kein Produktfoto vor.")}
            </p>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow text-amber-deep">{product.brand}</p>
          <h1 className="mt-4 text-[2.1rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[2.9rem]">{product.name}</h1>
          <p className="mt-3 text-[1.02rem] tabular-nums text-muted">{packLabel(product)} · {materialLabel(product)}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {product.regionalOrigin && <Badge tone="amber">Aus {product.regionalOrigin}</Badge>}
            {ALCOHOL_LABEL[product.alcohol] && <Badge>{ALCOHOL_LABEL[product.alcohol]}</Badge>}
            {product.preorderOnly && <Badge tone="dark">Nur auf Vorbestellung</Badge>}
          </div>

          <div className="mt-7 border-t border-line pt-7">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[2.5rem] font-semibold leading-none tracking-[-0.035em] tabular-nums">{formatCents(product.priceCents)}</span>
              <span className="text-[0.95rem] tabular-nums text-muted">{depositLabel(product)}</span>
            </p>
            <p className="mt-2.5 text-[0.86rem] tabular-nums text-muted">
              {unitPriceLabel(product)} · inkl. MwSt. · je {unitLabel(product)}
            </p>
            <p className="mt-1 text-[0.8rem] text-muted">Preisstand: Preisliste gültig ab {site.priceList.validFromLabel}. Irrtümer und Auslistungen vorbehalten.</p>
          </div>

          <div className="mt-6"><ShortlistPanel product={toSummary(product)} /></div>

          {family.length > 1 && (
            <div className="mt-8">
              <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">Gebinde im Vergleich</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[21rem] text-left text-[0.88rem] tabular-nums">
                  <caption className="sr-only">Alle Gebinde von {product.name} mit Preis, Preis je Liter und Pfand</caption>
                  <thead>
                    <tr className="text-[0.74rem] uppercase tracking-[0.08em] text-muted">
                      <th scope="col" className="py-2 pr-3 font-semibold">Gebinde</th>
                      <th scope="col" className="py-2 pr-3 text-right font-semibold">Preis</th>
                      <th scope="col" className="py-2 pr-3 text-right font-semibold">je Liter</th>
                      <th scope="col" className="py-2 text-right font-semibold">Pfand</th>
                    </tr>
                  </thead>
                  <tbody>
                    {family.map((v) => {
                      const current = v.id === product.id;
                      const cheapest = unitPriceCents(v) === Math.min(...family.map(unitPriceCents));
                      return (
                        <tr key={v.id} className={cn("border-t border-line", current && "bg-bottle/[0.05]")}>
                          <th scope="row" className="py-3 pr-3 font-semibold">
                            {current ? <span aria-current="true">{packLabel(v)}{variantHint(v, family)}</span> : <Link href={`/sortiment/${v.slug}`} className="underline underline-offset-4">{packLabel(v)}{variantHint(v, family)}</Link>}
                          </th>
                          <td className="py-3 pr-3 text-right">{formatCents(v.priceCents)}</td>
                          <td className="py-3 pr-3 text-right"><span className={cn(cheapest && "rounded bg-amber-soft px-1.5 py-0.5 font-semibold")}>{unitPriceLabel(v)}</span></td>
                          <td className="py-3 text-right">{v.depositCents === null ? "–" : formatCents(v.depositCents)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-8 rounded-[12px] bg-bottle p-5 text-ivory sm:p-6">
            <h2 className="text-[1.12rem] font-semibold tracking-[-0.015em]">So bestellen Sie diesen Artikel</h2>
            <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ivory/70">
              Setzen Sie den Artikel auf die Merkliste und senden Sie eine Bestellanfrage – oder bestellen Sie telefonisch bzw. per E-Mail mit der Artikelnummer <span className="font-semibold tabular-nums text-ivory">{product.articleNumber}</span>.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Button href={site.phone.href} variant="amber" icon={<Phone />} className="w-full tabular-nums sm:w-auto">Telefonisch bestellen</Button>
              <Button href={enquiryMailto(product)} variant="outline-light" icon={<Mail />} className="w-full sm:w-auto">Per E-Mail anfragen</Button>
            </div>
            <p className="mt-4 text-[0.8rem] tabular-nums text-ivory/55">{site.phone.display} · Lieferung {windowLabel}</p>
          </div>

          <ul className="mt-6 space-y-3 text-[0.9rem] leading-relaxed">
            <li className="flex gap-3">
              <Truck className="mt-0.5 size-[18px] shrink-0 text-amber-deep" strokeWidth={1.8} aria-hidden />
              <span><DeliveryTermsNote /> <Link href="/liefergebiet" className="font-semibold underline underline-offset-4">Liefergebiet prüfen</Link></span>
            </li>
            <li className="flex gap-3">
              <ArrowDownToLine className="mt-0.5 size-[18px] shrink-0 text-amber-deep" strokeWidth={1.8} aria-hidden />
              <span>Wir tragen die Kästen bis an Ihren Wunschort, etwa in Keller oder Garage.</span>
            </li>
            <li className="flex gap-3">
              <Recycle className="mt-0.5 size-[18px] shrink-0 text-amber-deep" strokeWidth={1.8} aria-hidden />
              <span>Leergut aus unserem Sortiment nehmen wir zurück. Nur sortenreine Kästen, keine Mischkästen.</span>
            </li>
            {product.preorderOnly && (
              <li className="flex gap-3">
                <Info className="mt-0.5 size-[18px] shrink-0 text-amber-deep" strokeWidth={1.8} aria-hidden />
                <span>Gastro-Flaschen sind laut Preisliste nur auf Vorbestellung erhältlich.</span>
              </li>
            )}
          </ul>

          <RequestItems items={requestItemsFor([product.articleNumber])} className="mt-8" />

          <div className="mt-9">
            <h2 className="text-[1.2rem] font-semibold tracking-[-0.02em]">Artikeldaten</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3.5 text-[0.93rem]">
                  <dt className="shrink-0 text-muted">{k}</dt>
                  <dd className="text-right font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex gap-2 text-[0.8rem] leading-relaxed text-muted">
              <FileText className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} aria-hidden />
              <span>
                Quelle: <a href={site.priceList.file} className="underline underline-offset-4">Preisliste gültig ab {site.priceList.validFromLabel}</a>, Seite {product.source.page}. Bezeichnung dort: „{product.officialName}“.
                {product.correction && <> {correctionLabel(product)}</>}
              </span>
            </p>
            {alcoholic && (
              <p className="mt-3 flex gap-2 text-[0.8rem] leading-relaxed text-muted">
                <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.2} aria-hidden />
                Kein Verkauf alkoholischer Getränke an Minderjährige.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Kontaktleiste */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.82rem] font-semibold">{product.name}</p>
            <p className="text-[0.78rem] tabular-nums text-muted">{formatCents(product.priceCents)}{product.depositCents !== null && ` + ${formatCents(product.depositCents)} Pfand`}</p>
          </div>
          <a href={enquiryMailto(product)} aria-label="Per E-Mail anfragen" className="grid size-12 shrink-0 place-items-center rounded-[10px] border border-line text-ink"><Mail className="size-[18px]" strokeWidth={1.8} /></a>
          <a href={site.phone.href} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[10px] bg-bottle px-4 text-[0.9rem] font-semibold text-ivory"><Phone className="size-4" strokeWidth={1.8} aria-hidden />Anrufen</a>
        </div>
      </div>
    </>
  );
}

const FIELD_LABEL = { name: "Bezeichnung", material: "Material", packCode: "Verpackung", packNote: "Flaschenform" } as const;

/** Transparenz: welche Angaben gegenüber der Preisliste korrigiert bzw. vorerst zurückgenommen wurden */
function correctionLabel(v: Variant) {
  const c = v.correction!;
  const keys = Object.keys(c.set) as Array<keyof typeof FIELD_LABEL>;
  const changed = keys.filter((k) => c.set[k] !== null).map((k) => FIELD_LABEL[k]);
  const pending = keys.filter((k) => c.set[k] === null).map((k) => `${FIELD_LABEL[k]} laut Preisliste („${c.listed[k]}“) wird noch geprüft.`);
  return [changed.length ? `${changed.join(" und ")} gegenüber der Preisliste korrigiert.` : "", ...pending].filter(Boolean).join(" ");
}

/** Unterscheidet Varianten mit gleichem Gebinde (z. B. Glas vs. PET, Gastro) */
function variantHint(v: Variant, family: Variant[]) {
  const same = family.filter((o) => o.quantity === v.quantity && o.volumeMl === v.volumeMl);
  const parts: string[] = [];
  if (family.some((o) => o.material !== v.material)) parts.push(v.material === "glas" ? "Glas" : "PET");
  if (same.length > 1 && v.preorderOnly) parts.push("Gastro");
  return parts.length ? ` · ${parts.join(" · ")}` : "";
}

function Badge({ children, tone }: { children: React.ReactNode; tone?: "amber" | "dark" }) {
  return <span className={cn("inline-flex h-8 items-center rounded-[6px] px-3 text-[0.78rem] font-semibold", tone === "amber" ? "bg-amber-soft text-[#7a4f16]" : tone === "dark" ? "bg-ink text-ivory" : "bg-stone text-ink/85")}>{children}</span>;
}
