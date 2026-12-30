import { features } from "./features";

/**
 * Messpunkte für Nutzungsereignisse – anbieterneutral und standardmäßig AUS (features.analytics = false).
 * Es ist kein Anbieter eingebunden; ohne registrierten Empfänger passiert nichts und es verlässt nichts den Browser.
 *
 * Regeln (siehe docs/ANALYTICS-STRATEGY.md):
 * - Niemals personenbezogene Daten, Freitext aus Anfragen, E-Mail-Adressen, Telefonnummern oder exakte Postleitzahlen.
 * - Ein Klick auf Telefon oder E-Mail ist ein Interesse-Signal, keine Bestellung und keine gesendete Nachricht.
 */
export type AnalyticsEvent =
  | "catalogue_search"
  | "catalogue_filter"
  | "catalogue_view_change"
  | "category_select"
  | "product_view"
  | "compare_open"
  | "shortlist_add"
  | "shortlist_copy"
  | "shortlist_email_draft"
  | "order_checkout_open"
  | "order_request_sent"
  | "email_draft_open"
  | "phone_click"
  | "postcode_check"
  | "business_enquiry_draft"
  | "planner_complete"
  | "pricelist_download";

/** Nur grobe, nicht personenbezogene Merkmale (z. B. Kategorie, Ergebnisart). Werte sind kurze Kennungen. */
export type AnalyticsProps = Partial<Record<"category" | "result" | "view" | "source" | "count_bucket", string>>;

type Sink = (event: AnalyticsEvent, props: AnalyticsProps) => void;
let sink: Sink | null = null;

/** Wird erst nach Freigabe eines Anbieters (und, falls nötig, Einwilligung) aufgerufen. */
export function registerAnalyticsSink(fn: Sink) {
  sink = fn;
}

export function track(event: AnalyticsEvent, props: AnalyticsProps = {}) {
  if (!features.analytics || !sink) return;
  try { sink(event, props); } catch { /* Messung darf die Website nie stören */ }
}
