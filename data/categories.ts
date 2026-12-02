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
}

export const categories: Category[] = [
  {
    slug: "wasser", name: "Wasser", short: "Still, medium, spritzig",
    description: "Mineralwasser in Glas und PET – von Adelholzener bis Plose, dazu Wasser mit Geschmack.",
    subcategories: [{ slug: "mineralwasser", name: "Mineralwasser" }, { slug: "wasser-mit-geschmack", name: "Wasser mit Geschmack" }],
    tone: { bg: "#DCE4E0", fg: "#102A23", accent: "#7FA39A", dark: false },
    heroArticles: ["1014", "1131", "1013", "1097"],
  },
  {
    slug: "bier", name: "Bier", short: "Hell, Weisse, Keller, Pils",
    description: "Braukultur aus Bayreuth, Kulmbach und Franken – dazu Klassiker aus ganz Deutschland und Biermischgetränke.",
    subcategories: [{ slug: "biere", name: "Biere" }, { slug: "biermischgetraenke", name: "Biermischgetränke" }],
    tone: { bg: "#B7772C", fg: "#FCFBF8", accent: "#E7B56C", dark: true },
    heroArticles: ["5632", "5425", "5661", "5674"],
  },
  {
    slug: "limonaden-cola", name: "Limonaden & Cola", short: "Cola, Spezi, Limonade",
    description: "Limonaden, Cola und Cola-Mix – Klassiker und Lieblinge für Kühlschrank und Kantine.",
    subcategories: [{ slug: "limonaden-cola", name: "Limonaden, Cola, Cola-Mix" }],
    tone: { bg: "#1B1F1C", fg: "#F6F3ED", accent: "#C0392B", dark: true },
    heroArticles: ["3204", "3291", "3193", "3421"],
  },
  {
    slug: "saefte-schorlen", name: "Säfte & Schorlen", short: "Saft, Schorle, Sport, Tee",
    description: "Säfte, ACE-Getränke, Schorlen, Sportschorlen und Teegetränke.",
    subcategories: [{ slug: "saefte-schorlen", name: "Säfte & Schorlen" }, { slug: "teegetraenke", name: "Teegetränke" }],
    tone: { bg: "#EFD9B4", fg: "#3A2A12", accent: "#D98B2B", dark: false },
    heroArticles: ["4023", "4241"],
  },
  {
    slug: "alkoholfrei-malz", name: "Alkoholfrei & Malz", short: "Alkoholfrei, leicht, Malz",
    description: "Leichte und alkoholfreie Biere sowie Malzgetränke.",
    subcategories: [{ slug: "leicht-alkoholfrei-malz", name: "Leicht, alkoholfrei, Malz" }],
    tone: { bg: "#C9D3BF", fg: "#1D2B1C", accent: "#5E7A4C", dark: false },
    heroArticles: ["6571", "6662"],
  },
  {
    slug: "wein-spirituosen", name: "Wein & Spirituosen", short: "Privat-Weingut Schmitt",
    description: "Weiß- und Rotweine, Sekt, Secco und Brände vom Privat-Weingut Schmitt.",
    subcategories: [{ slug: "weisswein", name: "Weißweine" }, { slug: "rotwein-rose", name: "Rotweine & Rosé" }, { slug: "spezialitaeten", name: "Sekt, Secco & Brände" }],
    tone: { bg: "#693A36", fg: "#F6F3ED", accent: "#C9A27A", dark: true },
    heroArticles: [],
  },
  {
    slug: "gastro", name: "Gastro-Flaschen", short: "Nur auf Vorbestellung",
    description: "Kleine Glasgebinde für die Gastronomie – laut Preisliste nur auf Vorbestellung erhältlich.",
    subcategories: [{ slug: "gastro-flaschen", name: "Gastro-Flaschen" }],
    tone: { bg: "#E4DFD5", fg: "#151917", accent: "#8A7F6C", dark: false },
    heroArticles: ["9933", "9935"],
  },
];

export function getCategory(slug: CategorySlug): Category {
  const c = categories.find((c) => c.slug === slug);
  if (!c) throw new Error(`Unknown category ${slug}`);
  return c;
}
export const isCategory = (s: string): s is CategorySlug => categories.some((c) => c.slug === s);
