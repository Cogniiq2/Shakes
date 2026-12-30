/**
 * Zentrale Website-Konfiguration. Unternehmensdaten: lib/business.ts · Lieferung: lib/delivery.ts.
 * Offene Punkte: docs/CLIENT-CONFIRMATION-REQUIRED.md
 */
import { absoluteUrl, isProduction, siteOrigin } from "./config";
import { company } from "./business";

export { absoluteUrl, isProduction };
export { checkPostcode, type PostcodeResult } from "./delivery";

export const site = {
  name: company.brand,
  shortName: company.shortBrand,
  legalName: company.legalName,
  descriptor: "Getränkeservice für Bayreuth und Umgebung",
  claim: "Persönlich geliefert. Bis an den Wunschort.",
  /** Öffentlicher Origin – ausschließlich aus lib/config.ts (NEXT_PUBLIC_SITE_URL) */
  url: siteOrigin,
  address: company.address,
  phone: company.phone,
  email: company.email,
  /**
   * Preisliste 01/2027: vom Kunden übergeben (Dezember 2026), bereits unter dem neuen Namen herausgegeben.
   * Preise, Pfand und Liefergebühren der Website entsprechen exakt diesem Dokument (lib/delivery.ts).
   * Das PDF nennt noch die frühere E-Mail-Adresse – für den Kontakt gilt die Adresse dieser Website.
   */
  priceList: {
    label: "Preisliste, gültig ab 01.01.2027",
    validFrom: "2027-01-01",
    validFromLabel: "01.01.2027",
    file: "/downloads/schake-volz-preisliste-2027-01.pdf",
    note: "Preise gelten bei Lieferung ab drei Kästen. Für Rückfragen erreichen Sie uns über die Kontaktdaten auf dieser Website.",
  },
} as const;

export const mailto = (subject: string, body?: string) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.address.street}, ${site.address.postalCode} ${site.address.city}`)}`;

export const mainNav = [
  { href: "/sortiment", label: "Sortiment" },
  { href: "/privatkunden", label: "Privatkunden" },
  { href: "/firmen-gastronomie", label: "Firmen & Gastronomie" },
  { href: "/veranstaltungen", label: "Feste & Vereine" },
  { href: "/liefergebiet", label: "Liefergebiet" },
  { href: "/ueber-uns", label: "Über uns" },
] as const;
