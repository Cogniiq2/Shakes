import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/sections/Shared";
import { Planner } from "@/components/sections/Planner";
import { features } from "@/lib/features";

export const metadata: Metadata = { title: "Getränkeplaner für Ihre Feier", robots: { index: false, follow: true }, alternates: { canonical: "/getraenkeplaner/" } };

/** Erst nach Freigabe des Angebots für Feiern sichtbar (lib/features.ts → planner). Bis dahin 404. */
export default function PlannerPage() {
  if (!features.planner) notFound();
  return (
    <section className="pb-28 pt-[104px] lg:pt-[128px]">
      <div className="container-x">
        <Breadcrumb items={[{ label: "Getränkeplaner" }]} />
        <h1 className="display-2 mt-8">Wie viel <span className="serif-accent text-bottle">brauche ich?</span></h1>
        <p className="lede mt-5 max-w-2xl text-muted">Eine Schätzhilfe für alkoholfreie Getränke. Die Annahmen sehen Sie unten und können sie anpassen. Für Bier und Wein beraten wir Sie persönlich.</p>
        <div className="mt-10"><Planner /></div>
      </div>
    </section>
  );
}
