/**
 * Schalter für Funktionen, die eine Freigabe des Kunden brauchen. Alles hier ist bewusst konservativ:
 * Nicht bestätigte Angebote und Zusagen werden nicht öffentlich gezeigt (siehe docs/CLIENT-CONFIRMATION-REQUIRED.md).
 */
export const features = {
  /** Unverbindliche Merkliste mit lokaler Speicherung im Browser */
  shortlist: true,
  /** Produktvergleich im Sortiment */
  compare: true,
  /** Redaktionelle Zusammenstellungen („Unsere Auswahl“) */
  collections: true,
  /** Getränkeplaner – Veranstaltungsangebot vom Kunden bestätigt (Dezember 2026) */
  planner: true,
  /** Anzeige geprüfter Bewertungen – erst mit bestätigtem Profil-Link und Freigabe (E6) */
  reviews: false,
  /** Reichweitenmessung – erst mit freigegebenem Anbieter und Datenschutztext */
  analytics: false,
} as const;
