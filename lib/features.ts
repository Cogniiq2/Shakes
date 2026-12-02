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
  /** Getränkeplaner für Feiern – erst nach Freigabe des Veranstaltungsangebots (C10) */
  planner: false,
  /** Anzeige geprüfter Bewertungen – erst mit bestätigtem Profil-Link und Freigabe (E6) */
  reviews: false,
  /** Reichweitenmessung – erst mit freigegebenem Anbieter und Datenschutztext */
  analytics: false,
} as const;

/**
 * Bestätigte Lieferkonditionen. Solange `null`, zeigt die Website neutrale Formulierungen.
 * Nach Freigabe hier eintragen – Startseite, Liefergebiet, Produktseiten und FAQ übernehmen die Werte automatisch.
 */
export interface DeliveryTerms {
  /** Mindestmenge in Kästen */
  minCrates: number;
  /** Liefergebühr in Cent (0 = keine) */
  feeCents: number;
  /** Ab dieser Kastenzahl entfällt die Gebühr (null = Gebühr gilt nie bzw. immer) */
  freeFromCrates: number | null;
  /** Lieferzeit in Werktagen, z. B. [1, 2] */
  leadTimeWorkdays: [number, number];
}
export const confirmedDeliveryTerms: DeliveryTerms | null = null;
