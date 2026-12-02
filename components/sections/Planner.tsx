"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { DEFAULT_ASSUMPTIONS, planBeverages } from "@/lib/planner";
import { Button } from "@/components/ui/Button";
import { mailto } from "@/lib/site";
import { track } from "@/lib/analytics";

const num = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

export function Planner() {
  const [guests, setGuests] = useState(30);
  const [hours, setHours] = useState(5);
  const [warm, setWarm] = useState(false);
  const [waterShare, setWaterShare] = useState(0.6);
  const r = planBeverages({ guests, hours, warm, waterShare });
  const body = `Guten Tag,\n\nich plane eine Feier und bitte um Beratung.\n\nGäste: ${guests}\nDauer: ${hours} Stunden\n${warm ? "Warmes Wetter / im Freien\n" : ""}Geschätzter Bedarf an Alkoholfreiem: ca. ${num.format(r.totalLitres)} Liter (Schätzung des Getränkeplaners)\n\nDatum der Feier: \nLieferadresse: \nTelefon für Rückfragen: \n\nFreundliche Grüße\n`;
  const range = "h-11 w-full accent-[#102A23]";
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form className="grid gap-6" onSubmit={(e) => e.preventDefault()}>
        <label className="block text-[0.9rem] font-semibold">Gäste: <output className="tabular-nums">{guests}</output><input className={range} type="range" min={5} max={200} step={5} value={guests} onChange={(e) => setGuests(+e.target.value)} /></label>
        <label className="block text-[0.9rem] font-semibold">Dauer in Stunden: <output className="tabular-nums">{hours}</output><input className={range} type="range" min={1} max={12} value={hours} onChange={(e) => setHours(+e.target.value)} /></label>
        <label className="block text-[0.9rem] font-semibold">Anteil Wasser: <output className="tabular-nums">{Math.round(waterShare * 100)} %</output><input className={range} type="range" min={0} max={100} step={10} value={waterShare * 100} onChange={(e) => setWaterShare(+e.target.value / 100)} /></label>
        <label className="flex min-h-11 items-center gap-3 text-[0.95rem] font-semibold"><input type="checkbox" className="size-5 accent-[#102A23]" checked={warm} onChange={(e) => setWarm(e.target.checked)} />Warmes Wetter oder Feier im Freien</label>
      </form>
      <div className="rounded-[14px] bg-bottle p-6 text-ivory sm:p-8" role="status" aria-live="polite">
        <p className="eyebrow text-amber">Schätzung, keine Zusage</p>
        <p className="mt-3 text-[2.4rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">ca. {num.format(r.totalLitres)} Liter</p>
        <p className="mt-2 text-ivory/75">Alkoholfreies insgesamt</p>
        <dl className="mt-6 space-y-2 tabular-nums">
          <div className="flex justify-between gap-4"><dt className="text-ivory/75">Wasser</dt><dd>{num.format(r.waterLitres)} L · etwa {r.waterCrates} Kästen (12 × 0,75 L)</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-ivory/75">Säfte, Schorlen, Limonaden</dt><dd>{num.format(r.softLitres)} L · etwa {r.softCrates} Kästen (20 × 0,5 L)</dd></div>
        </dl>
        <p className="mt-5 text-[0.8rem] leading-relaxed text-ivory/70">Annahmen: {num.format(DEFAULT_ASSUMPTIONS.firstHourLitres)} L je Person in der ersten Stunde, {num.format(DEFAULT_ASSUMPTIONS.perHourLitres)} L je weitere Stunde, bei Wärme plus {Math.round((DEFAULT_ASSUMPTIONS.warmFactor - 1) * 100)} %, dazu {Math.round((DEFAULT_ASSUMPTIONS.reserve - 1) * 100)} % Reserve. Geliefert wird in sortenreinen Kästen.</p>
        <div className="mt-6"><Button href={mailto("Anfrage: Getränke für eine Feier", body)} variant="amber" icon={<Mail />} onClick={() => track("planner_complete")}>Als Anfrage per E-Mail vorbereiten</Button></div>
      </div>
    </div>
  );
}
