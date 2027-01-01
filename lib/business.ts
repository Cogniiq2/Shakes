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
  /** Firmierung laut Handelsregister – von Markus Volz bestätigt (01.01.2027, übermittelt durch die Projektleitung) */
  legalName: "Getränke Service Schake & Volz GmbH",
  legalNameConfirmed: true,
  managingDirectors: ["Achim Schake", "Markus Volz"] as const,
  register: { court: "Amtsgericht Bayreuth", number: "HRB 8755" },
  /**
   * Umsatzsteuer-Identifikationsnummer (§ 27a UStG). Vom Kunden bestätigt (2026-12-16): noch nicht zugeteilt.
   * Erst eintragen, wenn das BZSt sie zugeteilt hat (Format DE + 9 Ziffern). Bis dahin erscheint im Impressum nichts.
   */
  vatId: null as string | null,
  /**
   * Wirtschafts-Identifikationsnummer (§ 139c AO), Format DE + 9 Ziffern + „-“ + 5 Ziffern. Nach § 5 Abs. 1 Nr. 6 DDG
   * im Impressum anzugeben, sobald sie zugeteilt ist (wie die USt-IdNr.). Derzeit nicht bekannt.
   * Die gewöhnliche Steuernummer wird NICHT veröffentlicht und gehört nicht in diese Datei.
   */
  economicId: null as string | null,
  address: { street: "Esbachgraben 3", postalCode: "95463", city: "Bindlach", region: "Bayern", country: "DE" },
  phone: { display: "0921 80025432", href: "tel:+4992180025432", international: "+49 921 80025432" },
  /** Offizielle Kontaktadresse für Fragen, Rückfragen und Fehler (festgelegt 31.12.2026; Postfach der bisherigen Domain) */
  email: "info@schakesbier.de",
  /** Telefonische Erreichbarkeit: noch nicht bestätigt. Solange null, werden keine Zeiten genannt. */
  phoneHours: null as null | Array<{ days: string; label: string; open: string; close: string }>,
  /** Offizielles Logo: noch nicht geliefert – bis dahin typografische Wortmarke */
  /** Offizielles Logo (Reinzeichnung des Kunden, 2026-12); PNG für strukturierte Daten */
  logo: "/brand/schake-volz-logo.png" as null | string,
  /**
   * Dienstleister für Bestellanfragen (Datenschutzerklärung nennt sie namentlich). Nur bestätigte Angaben;
   * `null` = noch offen → blockiert die Freigabe (npm run release:check).
   */
  processors: {
    /**
     * n8n-Instanz, die aus der Anfrage die E-Mail erzeugt (n8n.cogniiq.co). Angaben bestätigt 01.01.2027.
     * Cogniiq ist damit Auftragsverarbeiter der GmbH: AVV zwischen GmbH und Cogniiq (`dpa`) noch abzuschließen.
     */
    automation: {
      service: "n8n",
      operator: "Cogniiq – Lazar Popovic (Einzelunternehmen)" as string | null,
      location: "Hetzner, Nürnberg, Deutschland" as string | null,
      dpa: null as null | { status: "concluded"; date: string },
    },
    /**
     * Versand der Bestell- und Bestätigungs-E-Mails per SMTP über IONOS (smtp.ionos.de, Absender
     * info@getraenkeservice-bayreuth.de) – in Staging getestet, für Produktion bestätigt 01.01.2027.
     * AVV mit IONOS am 01.01.2027 elektronisch im Kundenkonto beauftragt; schriftliche Vertragsbestätigung steht aus.
     */
    email: { provider: "IONOS", dpa: { status: "ordered", date: "2027-01-01", confirmationPending: true } as { status: "ordered" | "concluded"; date: string; confirmationPending: boolean } | null },
  },
  /**
   * Erklärung zur Verbraucherstreitbeilegung (§ 36 VSBG). Pflicht erst ab mehr als 10 Beschäftigten; der Betrieb hat
   * keine festen Angestellten. Eine freiwillige Erklärung ist üblich – Wortlaut vom Kunden/Anwalt freigeben lassen.
   */
  consumerDisputeStatement: null as string | null,
  /** Social-Media-Kanäle sind geplant, aber noch nicht eingerichtet */
  social: [] as Array<{ name: string; href: string }>,
  /** Geschichte – nur bestätigte Angaben */
  history: {
    /** ca. zehn Jahre Markterfahrung einschließlich des Vorgängerbetriebs */
    yearsOfExperience: "rund zehn Jahre",
    predecessor: "Schake's Bier",
  },
} as const;
