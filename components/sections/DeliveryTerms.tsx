import { deliveryFacts, deliverySummary } from "@/lib/delivery";

/** Lieferkonditionen an einer Stelle – Werte aus lib/delivery.ts (vom Kunden bestätigt). */
export const deliveryTermsText = deliverySummary;
export const deliveryTermsFacts = deliveryFacts;

export function DeliveryTermsNote() {
  return <>{deliverySummary()}</>;
}
