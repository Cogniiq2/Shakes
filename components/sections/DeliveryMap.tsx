import { deliveryAreas, site } from "@/lib/site";
import { cn } from "@/lib/format";

/**
 * Maßstäbliche Karte des Liefergebiets als leichtes SVG (keine Karten-API, keine Drittanbieter-Anfragen).
 * Die Orte sind aus ihren WGS84-Koordinaten projiziert (äquirektangulär, Breitenkorrektur für ~49,87° N);
 * Entfernungen und Himmelsrichtungen stimmen daher, Gemeindegrenzen werden bewusst nicht dargestellt.
 */
const W = 400;
const H = 500;
const BOUNDS = { west: 11.4, east: 11.76, north: 50.015, south: 49.725 };
const project = (lat: number, lng: number) => ({
  x: ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * W,
  y: ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * H,
});
/** Pixel je Kilometer (Nord-Süd: 1° ≈ 111,2 km) */
const PX_PER_KM = H / ((BOUNDS.north - BOUNDS.south) * 111.2);
const LABEL_LEFT = new Set(["Heinersreuth", "Zips", "Pegnitz"]);
const font = { fontFamily: "var(--font-manrope), sans-serif" } as const;

export function DeliveryMap({ highlight, className, dark }: { highlight?: string[]; className?: string; dark?: boolean }) {
  const ink = dark ? "#F6F3ED" : "#102A23";
  const paper = dark ? "#102A23" : "#FCFBF8";
  const hl = new Set(highlight ?? []);
  const pts = deliveryAreas.map((a) => ({ ...a, ...project(a.lat, a.lng) }));
  const hq = project(site.geo.lat, site.geo.lng);
  const tour = [hq, ...pts.filter((p) => p.tier === "scheduled")];
  const route = tour.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const km5 = 5 * PX_PER_KM;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Maßstäbliche Karte des Liefergebiets. Regelmäßig Montag bis Freitag: Bayreuth, Bindlach und Heinersreuth im Norden. Alle vier Wochen mittwochs: Creußen, Schnabelwaid, Zips und Pegnitz südlich von Bayreuth."
    >
      <defs>
        <pattern id="map-grid" width={km5} height={km5} patternUnits="userSpaceOnUse">
          <path d={`M ${km5} 0 H 0 V ${km5}`} fill="none" stroke={ink} strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#map-grid)" />

      {/* Reguläres Liefergebiet: Umkreis um die Ortsmitten (schematisch) */}
      <g fill="#C88A38" fillOpacity={dark ? 0.2 : 0.16}>
        {pts.filter((p) => p.tier === "regular").map((p) => (
          <circle key={p.name} cx={p.x} cy={p.y} r={(p.name === "Bayreuth" ? 4.2 : 2.6) * PX_PER_KM} />
        ))}
      </g>

      {/* Tour zu den Terminorten (Luftlinie, schematisch) */}
      <path d={route} fill="none" stroke="#C88A38" strokeWidth="1.6" strokeDasharray="4 6" strokeLinecap="round" />

      {/* Betriebssitz */}
      <g>
        <rect x={hq.x - 4} y={hq.y - 4} width="8" height="8" transform={`rotate(45 ${hq.x} ${hq.y})`} fill="#C88A38" stroke={paper} strokeWidth="1.5" />
        <text x={hq.x + 11} y={hq.y + 14} fill={ink} fillOpacity="0.7" fontSize="9" fontWeight="700" letterSpacing="1.1" style={font}>TEICHWEG 14</text>
      </g>

      {pts.map((a) => {
        const primary = a.tier === "regular";
        const active = hl.has(a.name);
        const left = LABEL_LEFT.has(a.name);
        return (
          <g key={a.name}>
            {active && <circle cx={a.x} cy={a.y} r="9" fill="#C88A38" className="animate-pulse-ring" />}
            <circle cx={a.x} cy={a.y} r={active ? 7 : primary ? 5.5 : 4.5} fill={active ? "#C88A38" : primary ? ink : paper} stroke={active ? paper : ink} strokeWidth={primary && !active ? 0 : 1.6} />
            <text
              x={a.x + (left ? -12 : 12)}
              y={a.y + (a.name === "Bayreuth" ? -8 : 4)}
              textAnchor={left ? "end" : "start"}
              fill={ink}
              fontSize={primary ? 15 : 12.5}
              fontWeight={primary || active ? 700 : 600}
              style={{ ...font, letterSpacing: "-0.01em" }}
            >
              {a.name}
            </text>
          </g>
        );
      })}

      {/* Maßstab und Nordpfeil */}
      <g transform={`translate(24 ${H - 26})`} fill={ink} stroke={ink}>
        <path d={`M 0 -4 V 0 H ${km5} V -4`} fill="none" strokeWidth="1.2" strokeOpacity="0.6" />
        <text x={km5 / 2} y="14" textAnchor="middle" fontSize="9.5" fontWeight="700" stroke="none" fillOpacity="0.7" style={font}>5 km</text>
      </g>
      <g transform={`translate(${W - 30} ${H - 40})`} fill={ink} fillOpacity="0.65">
        <path d="M0 -14 L5 4 L0 0 L-5 4 Z" />
        <text y="18" textAnchor="middle" fontSize="9.5" fontWeight="700" style={font}>N</text>
      </g>
    </svg>
  );
}

export function MapLegend({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2 text-[0.76rem] font-semibold", dark ? "text-ivory/80" : "text-ink/80", className)}>
      <li className="inline-flex items-center gap-2"><span aria-hidden className={cn("size-2.5 rounded-full", dark ? "bg-ivory" : "bg-bottle")} /> Regelmäßig Mo–Fr</li>
      <li className="inline-flex items-center gap-2"><span aria-hidden className={cn("size-2.5 rounded-full border-[1.5px]", dark ? "border-ivory" : "border-bottle bg-paper")} /> Alle vier Wochen mittwochs</li>
      <li className="inline-flex items-center gap-2"><span aria-hidden className="size-2 rotate-45 bg-amber" /> Betriebssitz</li>
    </ul>
  );
}
