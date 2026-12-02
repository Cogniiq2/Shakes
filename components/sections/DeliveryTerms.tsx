import { confirmedDeliveryTerms as t } from "@/lib/features";
import { formatCents } from "@/lib/catalogue/format";

/**
 * Lieferkonditionen an einer Stelle. Solange der Kunde sie nicht bestätigt hat (lib/features.ts),
 * erscheint eine neutrale Formulierung; danach automatisch die konkreten Werte.
 */
export function deliveryTermsText(): string {
  if (!t) return "Lieferung in Bayreuth und Umgebung. Mindestmenge, Liefertermin und Konditionen stimmen wir bei Ihrer Bestellung mit Ihnen ab.";
  const fee = t.feeCents === 0 ? "ohne Liefergebühr" : t.freeFromCrates ? `ab ${t.freeFromCrates} Kästen ohne Liefergebühr, darunter ${formatCents(t.feeCents)}` : `Liefergebühr ${formatCents(t.feeCents)}`;
  const lead = t.leadTimeWorkdays[0] === t.leadTimeWorkdays[1] ? `${t.leadTimeWorkdays[0]}` : `${t.leadTimeWorkdays[0]}–${t.leadTimeWorkdays[1]}`;
  return `Lieferung ab ${t.minCrates === 1 ? "einem Kasten" : `${t.minCrates} Kästen`}, ${fee}, in der Regel innerhalb von ${lead} Werktagen.`;
}

export function DeliveryTermsNote() {
  return <>{deliveryTermsText()}</>;
}

/** Kennzahlen für prominente Darstellung – nur vorhanden, wenn bestätigt */
export function deliveryTermsFacts(): Array<{ value: string; label: string }> | null {
  if (!t) return null;
  return [
    { value: t.minCrates === 1 ? "ab 1 Kasten" : `ab ${t.minCrates} Kästen`, label: "Mindestmenge" },
    { value: t.feeCents === 0 ? "0 €" : formatCents(t.feeCents), label: t.feeCents === 0 ? "Liefergebühr" : t.freeFromCrates ? `Liefergebühr unter ${t.freeFromCrates} Kästen` : "Liefergebühr" },
    { value: `${t.leadTimeWorkdays[0]}–${t.leadTimeWorkdays[1]} Werktage`, label: "Lieferzeit" },
  ];
}
