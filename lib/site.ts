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
   * Preisliste: Preise vom Kunden als aktuell bestätigt (Dezember 2026). Das Dokument wurde noch unter dem
   * früheren Namen „Schake's Bier“ herausgegeben und nennt überholte Lieferbedingungen – es bleibt unverändert
   * als historisches Original verfügbar, mit klarem Hinweis.
   */
  priceList: {
    label: "Preisliste, gültig ab 01.03.2026",
    validFrom: "2026-03-01",
    validFromLabel: "01.03.2026",
    file: "/downloads/schakes-bier-preisliste-2026-03.pdf",
    note: "Die Preisliste wurde noch unter dem früheren Namen Schake's Bier herausgegeben. Die Preise sind aktuell; für Lieferung und Zahlung gelten die Angaben auf dieser Website.",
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
