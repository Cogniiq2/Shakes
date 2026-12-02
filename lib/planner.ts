/**
 * Getränkeplaner für private Feiern – Schätzhilfe, standardmäßig deaktiviert (features.planner).
 * Die Annahmen sind bewusst einfach, offen einsehbar und anpassbar. Sie sind Richtwerte, keine Zusage.
 * Gerechnet wird nur Alkoholfreies; Bier und Wein hängen zu stark von den Gästen ab und werden beraten.
 */
export interface PlannerInput {
  guests: number;
  hours: number;
  /** Warmes Wetter oder Feier im Freien */
  warm: boolean;
  /** Anteil Wasser an den alkoholfreien Getränken, 0–1 */
  waterShare: number;
}
export interface PlannerAssumptions {
  /** Liter Alkoholfreies je Person in der ersten Stunde */
  firstHourLitres: number;
  /** Liter je Person für jede weitere Stunde */
  perHourLitres: number;
  /** Zuschlag bei Wärme */
  warmFactor: number;
  /** Sicherheitsreserve */
  reserve: number;
}
export const DEFAULT_ASSUMPTIONS: PlannerAssumptions = { firstHourLitres: 0.5, perHourLitres: 0.25, warmFactor: 1.3, reserve: 1.1 };

export interface PlannerResult {
  totalLitres: number;
  waterLitres: number;
  softLitres: number;
  /** Kästen bei 12 × 0,75 L (Wasser) bzw. 20 × 0,5 L (Erfrischungsgetränke), aufgerundet */
  waterCrates: number;
  softCrates: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

export function planBeverages(input: PlannerInput, a: PlannerAssumptions = DEFAULT_ASSUMPTIONS): PlannerResult {
  const guests = Math.round(clamp(input.guests, 1, 500));
  const hours = clamp(input.hours, 1, 12);
  const share = clamp(input.waterShare, 0, 1);
  const perPerson = (a.firstHourLitres + a.perHourLitres * (hours - 1)) * (input.warm ? a.warmFactor : 1);
  const total = Math.round(guests * perPerson * a.reserve * 10) / 10;
  const water = Math.round(total * share * 10) / 10;
  const soft = Math.round((total - water) * 10) / 10;
  return { totalLitres: total, waterLitres: water, softLitres: soft, waterCrates: Math.ceil(water / 9), softCrates: Math.ceil(soft / 10) };
}
