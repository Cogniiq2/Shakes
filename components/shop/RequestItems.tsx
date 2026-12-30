import { Mail, Phone } from "lucide-react";
import type { RequestItem } from "@/lib/catalogue/types";
import { formatLitres } from "@/lib/catalogue/format";
import { ProductPhoto } from "@/components/visual/ProductPhoto";
import { CATEGORY_SURFACE } from "@/components/visual/ProductVisual";
import { mailto, site } from "@/lib/site";
import { cn } from "@/lib/format";

function requestMailto(item: RequestItem) {
  return mailto(
    `Anfrage: ${item.name} ${formatLitres(item.volumeMl)}`,
    `Guten Tag,\n\nich interessiere mich für ${item.name} (${formatLitres(item.volumeMl)}). Bitte nennen Sie mir Gebinde, Preis und Pfand.\n\nGewünschte Menge: \nLieferadresse (Straße, PLZ, Ort): \nTelefon für Rückfragen: \n\nVielen Dank und freundliche Grüße\n`,
  );
}

/**
 * Anfrage-Sorten: bewusst KEINE Preislistenartikel – ohne Artikelnummer, Preis und Pfand,
 * nicht auf der Merkliste und nicht bestellbar. Nur Bild, Sorte und der Weg zur Anfrage.
 */
export function RequestItems({ items, className }: { items: RequestItem[]; className?: string }) {
  if (!items.length) return null;
  const brands = [...new Set(items.map((i) => i.brand))].join(", ");
  return (
    <section className={cn("rounded-[14px] border border-line p-5 sm:p-6", className)} aria-labelledby="anfrage-sorten" data-testid="request-items">
      <p className="eyebrow text-amber-deep">Nur auf Anfrage</p>
      <h2 id="anfrage-sorten" className="mt-3 text-[1.2rem] font-semibold tracking-[-0.02em]">Weitere Sorten von {brands}</h2>
      <p className="mt-2 max-w-2xl text-[0.88rem] leading-relaxed text-muted">
        Diese Sorten stehen nicht in unserer Preisliste. Gebinde, Preis und Pfand nennen wir Ihnen auf Anfrage – deshalb sind sie nicht über die Merkliste bestellbar.
      </p>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.key} className="flex min-w-0 flex-col overflow-hidden rounded-[10px]" style={{ background: CATEGORY_SURFACE["limonaden-cola"] }}>
            <div className="flex h-[170px] items-end justify-center pb-4 pt-5 sm:h-[200px]">
              {item.image && <div className="h-full"><ProductPhoto product={{ image: item.image, name: item.name, volumeMl: item.volumeMl }} size="sm" reflection={false} /></div>}
            </div>
            <div className="flex flex-1 flex-col bg-paper/70 p-3">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">{item.brand}</p>
              <p className="mt-1 text-[0.92rem] font-semibold leading-snug">{item.name}</p>
              <p className="mt-1 text-[0.8rem] tabular-nums text-muted">{formatLitres(item.volumeMl)} · {item.kind}</p>
              <p className="mt-2 text-[0.78rem] font-semibold text-ink/80">Preis auf Anfrage</p>
              <a href={requestMailto(item)} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-2 text-[0.82rem] font-semibold underline underline-offset-4">
                <Mail className="size-3.5" strokeWidth={2} aria-hidden />Anfragen<span className="sr-only">: {item.name}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex flex-wrap items-center gap-x-2 text-[0.82rem] text-muted">
        <Phone className="size-3.5" strokeWidth={2} aria-hidden />
        Oder telefonisch: <a href={site.phone.href} className="font-semibold tabular-nums text-ink underline underline-offset-4">{site.phone.display}</a>
      </p>
    </section>
  );
}
