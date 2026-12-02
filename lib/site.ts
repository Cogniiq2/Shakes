/**
 * Zentrale Unternehmens- und Lieferkonfiguration – einzige Quelle für NAP, Zeiten, Liefergebiet.
 * Quelle: Preisliste gültig ab 01.03.2026 und schakesbier.de (archiviert unter sources/).
 * Offene Punkte: docs/CLIENT-CONFIRMATION-REQUIRED.md
 */
import { absoluteUrl, isProduction, siteOrigin } from "./config";

export { absoluteUrl, isProduction };

export const site = {
  name: "Schake's Bier",
  legalName: "Schake's Bier Getränkehandel e.K.",
  descriptor: "Getränkeheimdienst Bayreuth",
  claim: "Regional geliefert. Persönlich betreut.",
  owner: "Achim Schake",
  /** Öffentlicher Origin – ausschließlich aus lib/config.ts (NEXT_PUBLIC_SITE_URL) */
  url: siteOrigin,
  address: { street: "Teichweg 14", postalCode: "95448", city: "Bayreuth", region: "Bayern", country: "DE" },
  geo: { lat: 49.9339, lng: 11.5906 },
  phone: { display: "0921 800 254 32", href: "tel:+4992180025432", international: "+49 921 80025432" },
  email: "info@schakesbier.de",
  social: { instagram: { handle: "@schakes.bier", href: "https://www.instagram.com/schakes.bier/" } },
  /** Telefonische Bestellannahme (Preisliste 03/2026) */
  hours: [
    { days: "Mo–Do", label: "Montag bis Donnerstag", open: "08:00", close: "18:00", schema: ["Monday", "Tuesday", "Wednesday", "Thursday"] },
    { days: "Fr", label: "Freitag", open: "08:00", close: "11:30", schema: ["Friday"] },
  ],
  delivery: {
    days: "Montag bis Freitag",
    window: "8–16 Uhr",
    emptiesOnlyFeeCents: 495,
  },
  priceList: {
    label: "Preisliste, gültig ab 01.03.2026",
    validFrom: "2026-03-01",
    validFromLabel: "01.03.2026",
    file: "/downloads/schakes-bier-preisliste-2026-03.pdf",
  },
} as const;

export const mailto = (subject: string, body?: string) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${site.address.street}, ${site.address.postalCode} ${site.address.city}`)}`;

export type AreaTier = "regular" | "scheduled";

export interface DeliveryArea {
  name: string;
  tier: AreaTier;
  /** Postleitzahlen der Gemeinde. Zips ist ein Ortsteil von Pegnitz (gleiche PLZ). */
  postcodes: string[];
  /** Ortsmitte (WGS84) – Grundlage der maßstäblichen Kartendarstellung */
  lat: number;
  lng: number;
  note: string;
}

export const deliveryAreas: DeliveryArea[] = [
  { name: "Bayreuth", tier: "regular", postcodes: ["95444", "95445", "95447", "95448"], lat: 49.9456, lng: 11.5713, note: "Montag bis Freitag" },
  { name: "Bindlach", tier: "regular", postcodes: ["95463"], lat: 49.9817, lng: 11.6142, note: "Montag bis Freitag" },
  { name: "Heinersreuth", tier: "regular", postcodes: ["95500"], lat: 49.9667, lng: 11.5283, note: "Montag bis Freitag" },
  { name: "Creußen", tier: "scheduled", postcodes: ["95473"], lat: 49.8447, lng: 11.6256, note: "Alle vier Wochen mittwochs" },
  { name: "Schnabelwaid", tier: "scheduled", postcodes: ["91289"], lat: 49.8114, lng: 11.5825, note: "Alle vier Wochen mittwochs" },
  { name: "Zips", tier: "scheduled", postcodes: ["91257"], lat: 49.7936, lng: 11.5486, note: "Alle vier Wochen mittwochs" },
  { name: "Pegnitz", tier: "scheduled", postcodes: ["91257"], lat: 49.7561, lng: 11.5411, note: "Alle vier Wochen mittwochs" },
];

export type PostcodeResult =
  | { status: "regular"; areas: DeliveryArea[] }
  | { status: "scheduled"; areas: DeliveryArea[] }
  | { status: "outside" }
  | { status: "invalid" };

/** PLZ-Abgleich auf Gemeindeebene. Kein verbindliches Lieferversprechen – Details klärt das Telefonat. */
export function checkPostcode(input: string): PostcodeResult {
  const plz = input.replace(/\D/g, "");
  if (plz.length !== 5) return { status: "invalid" };
  const matches = deliveryAreas.filter((a) => a.postcodes.includes(plz));
  if (matches.length === 0) return { status: "outside" };
  const regular = matches.filter((a) => a.tier === "regular");
  if (regular.length) return { status: "regular", areas: regular };
  return { status: "scheduled", areas: matches };
}

export const mainNav = [
  { href: "/sortiment", label: "Sortiment" },
  { href: "/auswahl", label: "Auswahl" },
  { href: "/privatkunden", label: "Privatkunden" },
  { href: "/firmen-gastronomie", label: "Firmen & Gastronomie" },
  { href: "/liefergebiet", label: "Liefergebiet" },
  { href: "/ueber-uns", label: "Über uns" },
] as const;
