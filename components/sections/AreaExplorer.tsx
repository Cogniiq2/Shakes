"use client";

import { useState } from "react";
import { DeliveryMap, MapLegend } from "./DeliveryMap";
import { DeliveryChecker } from "./DeliveryChecker";
import { cityPlace, deliveryTerms, edgePlaces, feeRangeLabel, surroundingPlaces, type Place } from "@/lib/delivery";
import { site } from "@/lib/site";
import { cn } from "@/lib/format";

type RowKind = "city" | "surrounding" | "edge";

function Row({ p, kind, active, onSelect }: { p: Place; kind: RowKind; active: boolean; onSelect: (name: string) => void }) {
  return (
    <li>
      <button type="button" onClick={() => onSelect(p.name)} aria-pressed={active} className={cn("flex min-h-12 w-full items-center justify-between gap-4 border-b border-line py-3 text-left transition-colors", active && "text-bottle")}>
        <span className="flex items-center gap-3">
          <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", kind === "edge" ? "border-[1.5px] border-bottle" : "bg-bottle", active && "border-amber bg-amber")} />
          <span className={cn("font-semibold tracking-[-0.015em]", kind === "city" ? "text-[1.5rem]" : "text-[1.05rem]")}>{p.name}</span>
        </span>
        <span className="text-right text-[0.8rem] tabular-nums text-muted">{p.postcodes.join(" · ")}</span>
      </button>
    </li>
  );
}

/** Liefergebiet-Seite: Karte + PLZ-Prüfung + Ortsliste, gegenseitig verknüpft */
export function AreaExplorer() {
  const [hl, setHl] = useState<string[]>([]);
  const select = (name: string) => setHl([name]);
  const surrounding = [...surroundingPlaces()].sort((a, b) => a.name.localeCompare(b.name, "de"));
  const edge = [...edgePlaces()].sort((a, b) => a.name.localeCompare(b.name, "de"));

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="min-w-0 lg:col-span-6">
        <figure className="rounded-[14px] border border-line bg-paper p-4 sm:p-7 lg:sticky lg:top-28">
          <MapLegend className="mb-3" />
          <DeliveryMap highlight={hl} className="mx-auto max-w-[480px]" />
          <figcaption className="mt-3 text-[0.74rem] leading-relaxed text-muted">Ungefähre Ortsmitten, maßstäblich. Der Kreis zeigt etwa 15 km Luftlinie um die Bayreuther Stadtmitte; er ist schematisch und keine Gebietsgrenze.</figcaption>
        </figure>
      </div>
      <div className="min-w-0 lg:col-span-6">
        <DeliveryChecker onResult={setHl} />
        <div className="mt-12">
          <h2 className="eyebrow text-amber-deep">Stadtgebiet · ab {deliveryTerms.minCrates} Kästen ohne Liefergebühr</h2>
          <ul className="mt-2"><Row p={cityPlace} kind="city" active={hl.includes(cityPlace.name)} onSelect={select} /></ul>
        </div>
        <div className="mt-10">
          <h2 className="eyebrow text-amber-deep">Umland · Liefergebühr {feeRangeLabel} je nach Entfernung</h2>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">{surrounding.map((p) => <Row key={p.name} p={p} kind="surrounding" active={hl.includes(p.name)} onSelect={select} />)}</ul>
        </div>
        <div className="mt-10">
          <h2 className="eyebrow text-amber-deep">Am Rand des Gebiets · bitte kurz anfragen</h2>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">{edge.map((p) => <Row key={p.name} p={p} kind="edge" active={hl.includes(p.name)} onSelect={select} />)}</ul>
          <p className="mt-5 text-[0.88rem] leading-relaxed text-muted">
            Ihr Ort fehlt oder liegt am Rand? Rufen Sie an, wir sagen Ihnen gern, ob wir liefern und was es kostet:{" "}
            <a href={site.phone.href} className="font-semibold tabular-nums text-ink underline underline-offset-4">{site.phone.display}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
