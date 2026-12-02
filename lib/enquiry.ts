/**
 * Anfrage-Entwürfe für Geschäftskunden. Reine Textbausteine: Es wird nichts gesendet oder gespeichert.
 * Die Felder sind so gewählt, dass Phase 2 daraus ein Geschäftskonto mit wiederkehrender Bestellung ableiten kann.
 */
export const BUSINESS_TYPES = ["Büro / Unternehmen", "Praxis / Kanzlei", "Gastronomie", "Hotel / Pension", "Verein / Einrichtung", "Sonstiges"] as const;
export const HEADCOUNT = ["bis 10", "11–25", "26–50", "51–100", "über 100"] as const;
export const RHYTHMS = ["einmalig", "wöchentlich", "alle zwei Wochen", "monatlich", "nach Bedarf"] as const;
export const INTERESTS = ["Mineralwasser", "Säfte & Schorlen", "Limonaden & Cola", "Bier", "Alkoholfreies Bier", "Wein & Sekt", "Gastro-Flaschen"] as const;

export interface BusinessEnquiry {
  type: string;
  headcount: string;
  interests: string[];
  quantity: string;
  rhythm: string;
  place: string;
  company: string;
  name: string;
  phone: string;
  notes: string;
}

const clean = (s: string, max: number) => s.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

export function businessEnquirySubject(e: Pick<BusinessEnquiry, "type" | "company">): string {
  // Zeilenumbrüche im Betreff werden entfernt (kein Einschleusen zusätzlicher Kopfzeilen über mailto)
  return clean(`Geschäftskundenanfrage: ${e.type}${e.company ? ` – ${e.company}` : ""}`, 120);
}

export function businessEnquiryBody(e: BusinessEnquiry): string {
  const guests = e.type === "Gastronomie" || e.type === "Hotel / Pension" ? "Gäste / Plätze (ca.)" : "Personen (ca.)";
  const rows: Array<[string, string]> = [
    ["Art des Betriebs", clean(e.type, 60)],
    [guests, clean(e.headcount, 20)],
    ["Interesse an", e.interests.map((i) => clean(i, 40)).join(", ")],
    ["Geschätzte Menge je Lieferung", clean(e.quantity, 120)],
    ["Gewünschter Lieferrhythmus", clean(e.rhythm, 40)],
    ["Lieferort (PLZ / Ort)", clean(e.place, 80)],
    ["Firma / Betrieb", clean(e.company, 100)],
    ["Ansprechperson", clean(e.name, 80)],
    ["Telefon für Rückfragen", clean(e.phone, 40)],
  ];
  return [
    "Guten Tag,",
    "",
    "wir interessieren uns für eine Getränkebelieferung und bitten um ein unverbindliches Angebot.",
    "",
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    ...(e.notes.trim() ? ["", "Weitere Hinweise:", e.notes.trim().slice(0, 1200)] : []),
    "",
    "Freundliche Grüße",
    clean(e.name, 80),
  ].join("\n").trimEnd() + "\n";
}
