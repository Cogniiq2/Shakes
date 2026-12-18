import { LOGO } from "./logo-paths";

/**
 * Logo-Pfade einmal pro Seite. Alle Logo-Instanzen referenzieren sie per <use>, erben die Textfarbe
 * (currentColor) und haben keinen Hintergrund – das Logo sitzt so auf hellen wie dunklen Flächen.
 */
export function BrandSprite() {
  return (
    <svg aria-hidden focusable="false" className="pointer-events-none absolute size-0 overflow-hidden">
      <defs>
        <path id="sv-p-word" d={LOGO.wordD} />
        <symbol id="sv-word" viewBox={`0 0 ${LOGO.word.w} ${LOGO.word.h}`}>
          <use href="#sv-p-word" />
        </symbol>
        <symbol id="sv-full" viewBox={`0 0 ${LOGO.full.w} ${LOGO.full.h}`}>
          <use href="#sv-p-word" />
          <path d={LOGO.ruleD} />
          <path d={LOGO.subD} />
        </symbol>
      </defs>
    </svg>
  );
}

/** Logo-Grafik ohne Link. variant „full“ = mit Linie und Unterzeile, „word“ = nur SCHAKE & VOLZ. */
export function BrandMark({ variant, className }: { variant: "full" | "word"; className?: string }) {
  const { w, h } = LOGO[variant];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden focusable="false" fill="currentColor" className={className} preserveAspectRatio="xMinYMid meet">
      <use href={`#sv-${variant}`} />
    </svg>
  );
}
