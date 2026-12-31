/**
 * Liefergebiet und Lieferkonditionen.
 *
 * Preisliste 01/2027 (gültig ab 01.01.2027, vom Kunden übergeben) – maßgeblich für Gebühren und Mindestmenge:
 *   „2,50 € Liefergebühr innerhalb Bayreuth, bis 10 km 5 €“ · „Preise gelten bei Lieferung ab drei Kästen“ ·
 *   „Bei Leergutabholung ohne Lieferung neuer Ware … Gebühr von 5 €“ · „Lieferzeit 1–2 Werktage“ ·
 *   Liefergebiet Mo–Fr: Bayreuth, Bindlach, Heinersreuth; alle 4 Wochen mittwochs: Creußen.
 *
 * Lieferzeiten (vom Projektverantwortlichen für Schake & Volz bestätigt, 31.12.2026; ersetzt 7:30–16:00 Uhr aus 12/2026
 * und „8–16 Uhr“ aus der Preisliste): Montag bis Donnerstag 8:00–16:00 Uhr, Freitag 8:00–14:00 Uhr.
 *
 * Vom Kunden bestätigt (Dezember 2026), von der Preisliste nicht berührt:
 * Umkreis „ca. 15 km“ · Tragen bis zum Wunschort · Leergut aus dem Sortiment wird mitgenommen ·
 * Selbstabholung nach Absprache · Barzahlung und Rechnung/Lieferschein.
 *
 * Offen (nicht als Tatsache darstellen): Gebühr über 10 km (Preisliste nennt keine) – daher „auf Anfrage“;
 * ob 10 km Luftlinie oder Fahrstrecke meint und von wo gemessen wird; welche Orte genau dazugehören.
 */
import { formatCents } from "./catalogue/format";

export type LeadTimeUnit = "unspecified" | "workdays" | "days";

export const deliveryTerms = {
  /** „Preise gelten bei Lieferung ab drei Kästen“ (Preisliste 01/2027) */
  minCrates: 3,
  city: { name: "Bayreuth", feeCents: 250 },
  /** Staffel laut Preisliste 01/2027 – darüber hinaus keine Angabe, daher „auf Anfrage“ */
  feeTable: [{ upToKm: 10, feeCents: 500 }] as Array<{ upToKm: number; feeCents: number }>,
  beyondTable: "auf Anfrage",
  emptiesPickupOnlyFeeCents: 500,
  leadTime: { min: 1, max: 2, unit: "workdays" as LeadTimeUnit },
  days: "Montag bis Freitag",
  daysShort: "Mo–Fr",
  /** Wöchentliche Lieferzeiten – einzige Quelle für alle Seiten, Formular und E-Mail */
  schedule: [
    { days: "Montag bis Donnerstag", short: "Mo–Do", from: "8:00", to: "16:00" },
    { days: "Freitag", short: "Fr", from: "8:00", to: "14:00" },
  ],
  radius: { km: 15, approximate: true, basis: "unspecified" as "unspecified" | "straight-line" | "driving", centre: "Bayreuth" },
  /** Laut Preisliste: alle vier Wochen mittwochs */
  periodic: [{ place: "Creußen", rhythm: "alle vier Wochen mittwochs" }],
  carryToLocation: true,
  emptiesPickup: true,
  selfCollection: "nach Absprache",
  payment: { cash: true, invoice: true, card: "planned" as "available" | "planned" | "none" },
} as const;

const t = deliveryTerms;
const euro = (c: number) => formatCents(c).replace(",00", "");
/** „2,50 €“ */
export const cityFeeLabel = euro(t.city.feeCents);
/** „5 €“ */
export const nearFeeLabel = euro(t.feeTable[0].feeCents);
/** „10 km“ */
export const nearKmLabel = `${t.feeTable[0].upToKm} km`;
/** „5 €“ Leergutabholung ohne neue Lieferung */
export const emptiesFeeLabel = euro(t.emptiesPickupOnlyFeeCents);
/** „drei“ */
export const minCratesWord = (["null", "einem", "zwei", "drei", "vier", "fünf"] as const)[t.minCrates] ?? String(t.minCrates);
/** „Montag bis Donnerstag 8:00–16:00 Uhr, Freitag 8:00–14:00 Uhr“ */
export const scheduleText = t.schedule.map((s) => `${s.days} ${s.from}–${s.to} Uhr`).join(", ");
/** ["Mo–Do 8:00–16:00 Uhr", "Fr 8:00–14:00 Uhr"] – eine Zeile je Liefertag-Gruppe */
export const scheduleLines = t.schedule.map((s) => `${s.short} ${s.from}–${s.to} Uhr`);
/** „Mo–Do 8:00–16:00 · Fr 8:00–14:00 Uhr“ – für knappe Stellen (Fußzeile, Menü) */
export const windowLabel = `${t.schedule.map((s) => `${s.short} ${s.from}–${s.to}`).join(" · ")} Uhr`;
/** „Bayreuth 2,50 € · bis 10 km 5 € · darüber auf Anfrage“ */
export const feeLine = `${t.city.name} ${cityFeeLabel} · bis ${nearKmLabel} ${nearFeeLabel} · darüber ${t.beyondTable}`;

export function leadTimeText(): string {
  const unit = t.leadTime.unit === "workdays" ? "Werktagen" : "Tagen";
  return `innerhalb von ${t.leadTime.min}–${t.leadTime.max} ${unit}`;
}

/** Ein Satz für FAQ, Produktseiten und Merkliste */
export function deliverySummary(): string {
  return `Preise gelten bei Lieferung ab ${minCratesWord} Kästen. Die Liefergebühr beträgt in ${t.city.name} ${cityFeeLabel}, bis ${nearKmLabel} Entfernung ${nearFeeLabel}, darüber ${t.beyondTable}. Liefertage: ${scheduleText}, in der Regel ${leadTimeText()}.`;
}

/** Kennzahlen für die prominente Darstellung */
export function deliveryFacts(): Array<{ value: string; label: string }> {
  return [
    { value: `ab ${t.minCrates} Kästen`, label: `Lieferung, in ${t.city.name} ${cityFeeLabel} Liefergebühr` },
    { value: `${t.leadTime.min}–${t.leadTime.max} Werktage`, label: `Lieferzeit, ${t.daysShort}` },
    { value: "bis zum Wunschort", label: "getragen, z. B. in Keller oder Garage" },
  ];
}

/* ——— Gebiete ——— */

export type ZoneStatus = "city" | "surrounding" | "unconfirmed";

export interface Place {
  name: string;
  postcodes: string[];
  /** Ortsmitte (WGS84), gerundet auf ca. 100 m – nur für Entfernung und Karte, keine Gebietsgrenze */
  lat: number;
  lng: number;
  /** Beschriftung links vom Punkt (Karte) */
  labelLeft?: boolean;
  /** Beschriftung zentriert unter dem Punkt (Karte, für Orte am rechten Rand) */
  labelBelow?: boolean;
}

/** Bezugspunkt für den Umkreis: Stadtmitte Bayreuth (Annahme, siehe radius.centre) */
export const centre = { lat: 49.9456, lng: 11.5713 };
/** Firmensitz Bindlach (Ortsmitte; genaue Lage des Esbachgrabens nicht hinterlegt) */
export const seat = { lat: 49.9817, lng: 11.6142 };

export const cityPlace: Place = { name: "Bayreuth", postcodes: ["95444", "95445", "95447", "95448"], lat: 49.9456, lng: 11.5713 };

/**
 * Gemeinden rund um Bayreuth. Koordinaten sind ungefähre Ortsmitten. Die Einstufung leitet sich nur aus der
 * Entfernung ab (siehe SURE_KM / EDGE_KM) – sie ist eine Orientierung, keine Zusage.
 */
export const places: Place[] = [
  { name: "Bindlach", postcodes: ["95463"], lat: 49.9817, lng: 11.6142 },
  { name: "Heinersreuth", postcodes: ["95500"], lat: 49.9667, lng: 11.5283, labelLeft: true },
  { name: "Eckersdorf", postcodes: ["95488"], lat: 49.9333, lng: 11.4986, labelLeft: true },
  { name: "Gesees", postcodes: ["95494"], lat: 49.9034, lng: 11.5374, labelLeft: true },
  { name: "Mistelbach", postcodes: ["95511"], lat: 49.9061, lng: 11.5192, labelLeft: true },
  { name: "Mistelgau", postcodes: ["95490"], lat: 49.9131, lng: 11.4664, labelLeft: true },
  { name: "Hummeltal", postcodes: ["95503"], lat: 49.8795, lng: 11.5107, labelLeft: true },
  { name: "Haag", postcodes: ["95473"], lat: 49.8689, lng: 11.5578 },
  { name: "Emtmannsberg", postcodes: ["95517"], lat: 49.893, lng: 11.6464, labelLeft: true },
  { name: "Seybothenreuth", postcodes: ["95517"], lat: 49.8939, lng: 11.7039 },
  { name: "Weidenberg", postcodes: ["95466"], lat: 49.9419, lng: 11.7186 },
  { name: "Goldkronach", postcodes: ["95497"], lat: 50.0103, lng: 11.6869 },
  { name: "Harsdorf", postcodes: ["95499"], lat: 50.0328, lng: 11.5636 },
  { name: "Neudrossenfeld", postcodes: ["95512"], lat: 50.0167, lng: 11.5, labelLeft: true },
  { name: "Glashütten", postcodes: ["95496"], lat: 49.8858, lng: 11.4483, labelLeft: true },
  { name: "Creußen", postcodes: ["95473"], lat: 49.8447, lng: 11.6256 },
  { name: "Bad Berneck", postcodes: ["95460"], lat: 50.0453, lng: 11.6719 },
  { name: "Himmelkron", postcodes: ["95502"], lat: 50.0636, lng: 11.6003 },
  { name: "Kirchenpingarten", postcodes: ["95466"], lat: 49.934, lng: 11.779, labelBelow: true },
  { name: "Prebitz", postcodes: ["95473"], lat: 49.8336, lng: 11.6836 },
  { name: "Thurnau", postcodes: ["95349"], lat: 50.0258, lng: 11.3925, labelLeft: true },
  { name: "Schnabelwaid", postcodes: ["91289"], lat: 49.8114, lng: 11.5825 },
  { name: "Speichersdorf", postcodes: ["95469"], lat: 49.8706, lng: 11.7781, labelBelow: true },
];

/** Bis hier gilt ein Ort als „Umland bis 10 km“ (Gebühr laut Preisliste) – Luftlinie ab Stadtmitte, Orientierung */
export const SURE_KM = 10;
/** Bis hier „über 10 km – Gebühr auf Anfrage, wir prüfen“; darüber außerhalb des üblichen Gebiets */
export const EDGE_KM = 18;

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export type PlaceTier = "surrounding" | "edge" | "outside";
export function placeTier(p: Place): PlaceTier {
  const d = distanceKm(centre, p);
  return d <= SURE_KM ? "surrounding" : d <= EDGE_KM ? "edge" : "outside";
}

export type PostcodeResult =
  | { status: "city" }
  | { status: "surrounding"; places: Place[] }
  | { status: "unconfirmed"; places: Place[] }
  | { status: "invalid" };

/**
 * PLZ-Abgleich. Teilen sich Orte unterschiedlicher Einstufung eine PLZ, gilt die vorsichtigere.
 * Ergebnis ist eine Orientierung; Lieferung und Gebühr bestätigen wir bei der Bestellung.
 */
export function checkPostcode(input: string): PostcodeResult {
  const plz = input.replace(/\D/g, "");
  if (plz.length !== 5) return { status: "invalid" };
  if (cityPlace.postcodes.includes(plz)) return { status: "city" };
  const matches = places.filter((p) => p.postcodes.includes(plz));
  if (matches.length && matches.every((p) => placeTier(p) === "surrounding")) return { status: "surrounding", places: matches };
  return { status: "unconfirmed", places: matches };
}

export const surroundingPlaces = () => places.filter((p) => placeTier(p) === "surrounding");
export const edgePlaces = () => places.filter((p) => placeTier(p) === "edge");
