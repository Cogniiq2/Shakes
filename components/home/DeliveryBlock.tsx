"use client";

import { useState } from "react";
import { DeliveryMap, MapLegend } from "@/components/sections/DeliveryMap";
import { DeliveryChecker } from "@/components/sections/DeliveryChecker";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowLink } from "@/components/ui/Button";
import { deliveryAreas } from "@/lib/site";

export function DeliveryBlock({ showLink = true, headingLevel = "h2", checker = true }: { showLink?: boolean; headingLevel?: "h2" | "h3"; checker?: boolean }) {
  const [hl, setHl] = useState<string[]>([]);
  const H = headingLevel;
  const regular = deliveryAreas.filter((a) => a.tier === "regular");
  const scheduled = deliveryAreas.filter((a) => a.tier === "scheduled");
  return (
    <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
      <Reveal className="order-2 min-w-0 lg:order-1 lg:col-span-6">
        <figure className="rounded-[14px] border border-line bg-paper p-4 sm:p-7">
          <MapLegend className="mb-3" />
          <DeliveryMap highlight={hl} className="mx-auto max-h-[560px] max-w-[440px]" />
          <figcaption className="mt-3 text-[0.74rem] leading-relaxed text-muted">Maßstäbliche Lage der Orte. Umkreise und Tour sind schematisch und keine Gebietsgrenzen.</figcaption>
        </figure>
      </Reveal>
      <div className="order-1 min-w-0 lg:order-2 lg:col-span-6">
        <Reveal>
          <Eyebrow>Liefergebiet</Eyebrow>
        </Reveal>
        <Reveal delay={0.06}>
          <H className="display-2 mt-6">
            Von Bayreuth <span className="serif-accent text-bottle">bis vor Ihre Tür.</span>
          </H>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="lede mt-6 max-w-[34rem] text-muted">Montag bis Freitag in Bayreuth, Bindlach und Heinersreuth. Pegnitz, Zips, Schnabelwaid und Creußen fahren wir alle vier Wochen mittwochs an.</p>
        </Reveal>
        <Reveal delay={0.16} className="mt-9">
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {regular.map((a) => (
              <li key={a.name} className="text-[1.9rem] font-semibold tracking-[-0.03em] sm:text-[2.2rem]">
                {a.name}
              </li>
            ))}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {scheduled.map((a) => (
              <li key={a.name} className="font-serif text-[1.35rem] italic text-muted">
                {a.name}
              </li>
            ))}
          </ul>
        </Reveal>
        {checker && (
          <Reveal delay={0.2}>
            <DeliveryChecker className="mt-10 max-w-lg" onResult={setHl} />
          </Reveal>
        )}
        {showLink && (
          <Reveal delay={0.24} className="mt-8">
            <ArrowLink href="/liefergebiet">Liefergebiet ansehen</ArrowLink>
          </Reveal>
        )}
      </div>
    </div>
  );
}
