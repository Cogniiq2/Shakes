import type React from "react";

/**
 * Seitenhülle. Bewusst ohne Einblend-Animation: Ein Fade über den gesamten Inhalt verzögert die
 * Darstellung der wichtigsten Inhalte (LCP) – siehe docs/PERFORMANCE-REPORT.md.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
