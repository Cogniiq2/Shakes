import { centre, cityPlace, deliveryTerms, placeTier, places, seat } from "@/lib/delivery";
import { cn } from "@/lib/format";

/**
 * Maßstäbliche Karte als leichtes SVG (keine Karten-API, keine Drittanbieter-Anfragen).
 * Orte sind aus ungefähren Ortsmitten projiziert (äquirektangulär, Breitenkorrektur für ~49,9° N).
 * Der Kreis zeigt die Angabe „ca. 15 km um Bayreuth“ als Luftlinie – schematisch, keine Gebietsgrenze.
 */
const BOUNDS = { west: 11.30, east: 11.88, north: 50.095, south: 49.785 };
const KM_X = (BOUNDS.east - BOUNDS.west) * 111.32 * Math.cos((49.94 * Math.PI) / 180);
const KM_Y = (BOUNDS.north - BOUNDS.south) * 111.2;
const W = 420;
const H = Math.round((W * KM_Y) / KM_X);
const PX_PER_KM = W / KM_X;
const project = (lat: number, lng: number) => ({
  x: ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * W,
  y: ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * H,
});
/** Eng beieinander liegende Orte: Beschriftung entfällt auf der Karte (sie stehen in der Liste daneben) */
const NO_LABEL = new Set(["Gesees", "Haag", "Prebitz", "Mistelbach"]);
const font = { fontFamily: "var(--font-manrope), sans-serif" } as const;

export function DeliveryMap({ highlight, className, dark }: { highlight?: string[]; className?: string; dark?: boolean }) {
  const ink = dark ? "#F6F3ED" : "#102A23";
  const paper = dark ? "#102A23" : "#FCFBF8";
  const hl = new Set(highlight ?? []);
  const c = project(centre.lat, centre.lng);
  const s = project(seat.lat, seat.lng);
  const r15 = deliveryTerms.radius.km * PX_PER_KM;
  const km5 = 5 * PX_PER_KM;
  const city = project(cityPlace.lat, cityPlace.lng);
  const cityActive = hl.has("Bayreuth");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Karte des Liefergebiets: Bayreuth in der Mitte, ab zwei Kästen ohne Liefergebühr. Darum ein Kreis von etwa 15 Kilometern mit den Umlandgemeinden, dort Liefergebühr je nach Entfernung. Orte am Kreisrand werden einzeln geprüft. Firmensitz in Bindlach."
    >
      <defs>
        <pattern id="map-grid" width={km5} height={km5} patternUnits="userSpaceOnUse">
          <path d={`M ${km5} 0 H 0 V ${km5}`} fill="none" stroke={ink} strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <radialGradient id="map-zone" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#C88A38" stopOpacity={dark ? 0.2 : 0.14} />
          <stop offset="1" stopColor="#C88A38" stopOpacity="0.03" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#map-grid)" />

      {/* Umland: ca. 15 km um die Stadtmitte (schematisch) */}
      <circle cx={c.x} cy={c.y} r={r15} fill="url(#map-zone)" stroke="#C88A38" strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="3 5" />
      <text x={c.x - r15 * 0.71 - 6} y={c.y + r15 * 0.71 + 14} textAnchor="end" fill="#8A5918" fontSize="10" fontWeight="700" letterSpacing="0.6" style={font}>CA. 15 KM</text>

      {/* Stadtgebiet Bayreuth */}
      <circle cx={city.x} cy={city.y} r={4.2 * PX_PER_KM} fill="#C88A38" fillOpacity={cityActive ? 0.45 : dark ? 0.3 : 0.26} stroke="#C88A38" strokeWidth={cityActive ? 2 : 0} />

      {places.map((p) => {
        const tier = placeTier(p);
        if (tier === "outside") return null;
        const { x, y } = project(p.lat, p.lng);
        const active = hl.has(p.name);
        const sure = tier === "surrounding";
        const showLabel = !NO_LABEL.has(p.name) || active;
        return (
          <g key={p.name}>
            {active && <circle cx={x} cy={y} r="8" fill="#C88A38" className="animate-pulse-ring" />}
            <circle cx={x} cy={y} r={active ? 5.5 : sure ? 3.6 : 3.2} fill={active ? "#C88A38" : sure ? ink : paper} stroke={active ? paper : ink} strokeWidth={sure && !active ? 0 : 1.3} />
            {showLabel && (
              <text x={p.labelBelow ? x : x + (p.labelLeft ? -7 : 7)} y={p.labelBelow ? y + 15 : y + 3.5} textAnchor={p.labelBelow ? "middle" : p.labelLeft ? "end" : "start"} fill={ink} fillOpacity={sure || active ? 0.92 : 0.65} fontSize={active ? 12 : 10.5} fontWeight={active ? 700 : 600} style={font}>
                {p.name}
              </text>
            )}
          </g>
        );
      })}

      {/* Bayreuth */}
      <circle cx={city.x} cy={city.y} r="5.5" fill={ink} />
      <text x={city.x + 9} y={city.y - 7} fill={ink} fontSize="15" fontWeight="800" style={{ ...font, letterSpacing: "-0.01em" }}>Bayreuth</text>

      {/* Firmensitz */}
      <g>
        <rect x={s.x - 4.5} y={s.y - 4.5} width="9" height="9" transform={`rotate(45 ${s.x} ${s.y})`} fill="#C88A38" stroke={paper} strokeWidth="1.5" />
        <text x={s.x + 9} y={s.y + 15} fill={ink} fillOpacity="0.7" fontSize="8.5" fontWeight="700" letterSpacing="1" style={font}>FIRMENSITZ</text>
      </g>

      {/* Maßstab und Nordpfeil */}
      <g transform={`translate(18 ${H - 22})`} fill={ink} stroke={ink}>
        <path d={`M 0 -4 V 0 H ${km5} V -4`} fill="none" strokeWidth="1.2" strokeOpacity="0.6" />
        <text x={km5 / 2} y="13" textAnchor="middle" fontSize="9.5" fontWeight="700" stroke="none" fillOpacity="0.7" style={font}>5 km</text>
      </g>
      <g transform={`translate(${W - 24} ${H - 34})`} fill={ink} fillOpacity="0.6">
        <path d="M0 -12 L4.5 3.5 L0 0 L-4.5 3.5 Z" />
        <text y="16" textAnchor="middle" fontSize="9" fontWeight="700" style={font}>N</text>
      </g>
    </svg>
  );
}

export function MapLegend({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-2 text-[0.76rem] font-semibold", dark ? "text-ivory/85" : "text-ink/85", className)}>
      <li className="inline-flex items-center gap-2"><span aria-hidden className="size-3 rounded-full bg-amber/60" /> Bayreuth: frei ab 2 Kästen</li>
      <li className="inline-flex items-center gap-2"><span aria-hidden className={cn("size-2.5 rounded-full", dark ? "bg-ivory" : "bg-bottle")} /> Umland: Gebühr je nach Entfernung</li>
      <li className="inline-flex items-center gap-2"><span aria-hidden className={cn("size-2.5 rounded-full border-[1.5px]", dark ? "border-ivory" : "border-bottle bg-paper")} /> Randlage: auf Anfrage</li>
      <li className="inline-flex items-center gap-2"><span aria-hidden className="size-2 rotate-45 bg-amber" /> Firmensitz Bindlach</li>
    </ul>
  );
}
