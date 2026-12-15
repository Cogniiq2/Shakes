/**
 * Unternehmensdaten – vom Kunden (Markus Volz, Geschäftsführer) im Dezember 2026 übermittelt.
 * Offene Punkte sind als `null` oder `…Confirmed: false` markiert und in docs/CLIENT-CONFIRMATION-REQUIRED.md gelistet.
 * Nichts in dieser Datei ist geschätzt oder ergänzt.
 */
export const company = {
  /** Marke im Auftritt. Schreibweise (& oder „und“) noch zu bestätigen. */
  brand: "Getränkeservice Schake & Volz",
  /** Kurzform für enge Stellen (Seitentitel, mobile Kopfzeile) */
  shortBrand: "Schake & Volz",
  /** Firmierung wie vom Kunden genannt. Exakte Schreibweise laut Handelsregister noch zu bestätigen. */
  legalName: "Getränkeservice Schake und Volz GmbH",
  legalNameConfirmed: false,
  managingDirectors: ["Achim Schake", "Markus Volz"] as const,
  register: { court: "Amtsgericht Bayreuth", number: "HRB 8755" },
  /** Umsatzsteuer-Identifikationsnummer: noch nicht übermittelt */
  vatId: null as string | null,
  address: { street: "Esbachgraben 3", postalCode: "95463", city: "Bindlach", region: "Bayern", country: "DE" },
  phone: { display: "0921 80025432", href: "tel:+4992180025432", international: "+49 921 80025432" },
  email: "info@getraenkeservice-bayreuth.de",
  /** Telefonische Erreichbarkeit: noch nicht bestätigt. Solange null, werden keine Zeiten genannt. */
  phoneHours: null as null | Array<{ days: string; label: string; open: string; close: string }>,
  /** Offizielles Logo: noch nicht geliefert – bis dahin typografische Wortmarke */
  logo: null as null | string,
  /** Social-Media-Kanäle sind geplant, aber noch nicht eingerichtet */
  social: [] as Array<{ name: string; href: string }>,
  /** Geschichte – nur bestätigte Angaben */
  history: {
    /** ca. zehn Jahre Markterfahrung einschließlich des Vorgängerbetriebs */
    yearsOfExperience: "rund zehn Jahre",
    predecessor: "Schake's Bier",
  },
} as const;
