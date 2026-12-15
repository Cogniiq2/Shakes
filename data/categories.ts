import type { CategorySlug } from "@/lib/catalogue/types";

export interface Category {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  /** Unterkategorien aus der Preisliste (slug → Anzeigename) */
  subcategories: Array<{ slug: string; name: string }>;
  /** Art Direction: eigene Farbwelt je Kategorie */
  tone: { bg: string; fg: string; accent: string; dark: boolean };
  /** Artikelnummern für die Bildkomposition (nur mit Originalfoto) */
  heroArticles: string[];
  /** Seitentitel und Einleitung der Kategorieseite – sachlich, ohne Produktversprechen */
  seoTitle: string;
  intro: string[];
}

export const categories: Category[] = [
  {
    slug: "wasser", name: "Wasser", short: "Still, medium, spritzig",
    description: "Mineralwasser in Glas und PET – von Adelholzener bis Plose, dazu Wasser mit Geschmack.",
    subcategories: [{ slug: "mineralwasser", name: "Mineralwasser" }, { slug: "wasser-mit-geschmack", name: "Wasser mit Geschmack" }],
    tone: { bg: "#DCE4E0", fg: "#102A23", accent: "#7FA39A", dark: false },
    heroArticles: ["1014", "1131", "1013", "1097"],
    seoTitle: "Mineralwasser liefern lassen in Bayreuth",
    intro: ["Mineralwasser gehört zu dem, was unsere Kunden am häufigsten bestellen. Sie finden stille, medium und spritzige Wässer bekannter Brunnen, in Glas-Mehrweg ebenso wie in PET.", "Alle Preise gelten je Kasten oder Gebinde. Den Grundpreis je Liter sehen Sie bei jedem Artikel, so lassen sich Flaschengrößen ehrlich vergleichen."],
  },
  {
    slug: "bier", name: "Bier", short: "Hell, Weisse, Keller, Pils",
    description: "Braukultur aus Bayreuth, Kulmbach und Franken – dazu Klassiker aus ganz Deutschland und Biermischgetränke.",
    subcategories: [{ slug: "biere", name: "Biere" }, { slug: "biermischgetraenke", name: "Biermischgetränke" }],
    tone: { bg: "#B7772C", fg: "#FCFBF8", accent: "#E7B56C", dark: true },
    heroArticles: ["5632", "5425", "5661", "5674"],
    seoTitle: "Bier aus Bayreuth, Kulmbach und ganz Deutschland",
    intro: ["Bier, vor allem aus der Region, bestellen unsere Kunden am häufigsten. Helles aus Bayreuth, Kellerbier aus Kulmbach und Weißbier stehen neben Pils aus dem Norden.", "Marken aus der Region sind entsprechend gekennzeichnet. Kein Verkauf alkoholischer Getränke an Minderjährige."],
  },
  {
    slug: "limonaden-cola", name: "Limonaden & Cola", short: "Cola, Spezi, Limonade",
    description: "Limonaden, Cola und Cola-Mix – Klassiker und Lieblinge für Kühlschrank und Kantine.",
    subcategories: [{ slug: "limonaden-cola", name: "Limonaden, Cola, Cola-Mix" }],
    tone: { bg: "#1B1F1C", fg: "#F6F3ED", accent: "#C0392B", dark: true },
    heroArticles: ["3204", "3291", "3193", "3421"],
    seoTitle: "Limonaden, Cola und Spezi im Kasten",
    intro: ["Von der klassischen Cola über Spezi bis zur Zitronenlimonade: Erfrischungsgetränke vieler Hersteller, überwiegend in Glas-Mehrweg.", "Für Büro, Feier oder den Vorrat zuhause. Geliefert wird in sortenreinen Kästen."],
  },
  {
    slug: "saefte-schorlen", name: "Säfte & Schorlen", short: "Saft, Schorle, Sport, Tee",
    description: "Säfte, ACE-Getränke, Schorlen, Sportschorlen und Teegetränke.",
    subcategories: [{ slug: "saefte-schorlen", name: "Säfte & Schorlen" }, { slug: "teegetraenke", name: "Teegetränke" }],
    tone: { bg: "#EFD9B4", fg: "#3A2A12", accent: "#D98B2B", dark: false },
    heroArticles: ["4023", "4241"],
    seoTitle: "Säfte, Schorlen und Teegetränke",
    intro: ["Apfelschorle, Fruchtsäfte, Sportgetränke und Eistee. Vieles davon gibt es in mehreren Flaschengrößen.", "Tipp: In der Listenansicht des Sortiments können Sie nach Literpreis sortieren und Gebinde direkt vergleichen."],
  },
  {
    slug: "alkoholfrei-malz", name: "Alkoholfrei & Malz", short: "Alkoholfrei, leicht, Malz",
    description: "Leichte und alkoholfreie Biere sowie Malzgetränke.",
    subcategories: [{ slug: "leicht-alkoholfrei-malz", name: "Leicht, alkoholfrei, Malz" }],
    tone: { bg: "#C9D3BF", fg: "#1D2B1C", accent: "#5E7A4C", dark: false },
    heroArticles: ["6571", "6662"],
    seoTitle: "Alkoholfreies Bier, Leichtbier und Malzgetränke",
    intro: ["Alkoholfreie Biere und Weißbiere, leichte Varianten und Malzgetränke, darunter mehrere Sorten regionaler Brauereien."],
  },
  {
    slug: "wein-spirituosen", name: "Wein & Spirituosen", short: "Privat-Weingut Schmitt",
    description: "Weiß- und Rotweine, Sekt, Secco und Brände vom Privat-Weingut Schmitt.",
    subcategories: [{ slug: "weisswein", name: "Weißweine" }, { slug: "rotwein-rose", name: "Rotweine & Rosé" }, { slug: "spezialitaeten", name: "Sekt, Secco & Brände" }],
    tone: { bg: "#693A36", fg: "#F6F3ED", accent: "#C9A27A", dark: true },
    heroArticles: [],
    seoTitle: "Wein, Sekt und Brände vom Privat-Weingut Schmitt",
    intro: ["Weißweine, Rotweine und Rosé, Sekt, Secco und Brände vom Privat-Weingut Schmitt. Die Preise gelten je Flasche.", "Für diese Artikel weist die Preisliste kein Pfand aus. Kein Verkauf an Minderjährige, Spirituosen erst ab 18 Jahren."],
  },
  {
    slug: "gastro", name: "Gastro-Flaschen", short: "Nur auf Vorbestellung",
    description: "Kleine Glasgebinde für die Gastronomie – laut Preisliste nur auf Vorbestellung erhältlich.",
    subcategories: [{ slug: "gastro-flaschen", name: "Gastro-Flaschen" }],
    tone: { bg: "#E4DFD5", fg: "#151917", accent: "#8A7F6C", dark: false },
    heroArticles: ["9933", "9935"],
    seoTitle: "Gastro-Flaschen für die Gastronomie",
    intro: ["Kleine Glasflaschen in Gastronomie-Gebinden. Laut Preisliste sind diese Artikel nur auf Vorbestellung erhältlich.", "Für die Auswahl und Mengen beraten wir Gastronomiebetriebe persönlich."],
  },
];

export function getCategory(slug: CategorySlug): Category {
  const c = categories.find((c) => c.slug === slug);
  if (!c) throw new Error(`Unknown category ${slug}`);
  return c;
}
export const isCategory = (s: string): s is CategorySlug => categories.some((c) => c.slug === s);
