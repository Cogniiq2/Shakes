/**
 * Redaktionelle Zusammenstellungen („Unsere Auswahl“). Reine Empfehlungen: keine Pakete, keine Mischkästen,
 * keine Aussage über Verkaufszahlen. Jede Nummer verweist auf einen Artikel der Preisliste (per Test abgesichert).
 * Phase 2 kann dasselbe Modell für echte, freigegebene Pakete erweitern.
 */
export interface Collection {
  slug: string;
  title: string;
  /** Kurzzeile unter dem Titel */
  line: string;
  /** Für wen und wofür */
  purpose: string;
  body: string[];
  /** Offizielle Artikelnummern in gewünschter Reihenfolge */
  articles: string[];
  tone: { bg: string; fg: string; accent: string; dark: boolean };
  /** Passende weiterführende Seiten */
  links: Array<{ href: string; label: string }>;
  enquirySubject: string;
}

export const collections: Collection[] = [
  {
    slug: "fuer-zuhause",
    title: "Für Zuhause",
    line: "Der Vorrat für die Woche",
    purpose: "Eine Grundausstattung für den Haushalt: Wasser, etwas Fruchtiges, etwas für den Feierabend.",
    body: [
      "Wer regelmäßig liefern lässt, bestellt meist dieselben Kästen. Diese Auswahl ist ein Ausgangspunkt: Mineralwasser mit und ohne Kohlensäure, eine Apfelschorle, ein Spezi und ein Helles aus Bayreuth.",
      "Merken Sie sich, was passt, passen Sie die Mengen an und schicken Sie uns die Liste als Anfrage. Leergut aus unserem Sortiment nehmen wir wieder mit.",
    ],
    articles: ["1013", "1131", "4023", "3291", "5425", "6662"],
    tone: { bg: "#EDE5D6", fg: "#151917", accent: "#8A5918", dark: false },
    links: [{ href: "/privatkunden", label: "So funktioniert die Lieferung nach Hause" }, { href: "/liefergebiet", label: "Liefergebiet prüfen" }],
    enquirySubject: "Anfrage: Getränke für zuhause",
  },
  {
    slug: "fuers-buero",
    title: "Fürs Büro",
    line: "Besprechung, Küche, Empfang",
    purpose: "Getränke, die im Arbeitsalltag gebraucht werden: Wasser in mehreren Varianten und eine kleine Auswahl an Erfrischungen.",
    body: [
      "Im Büro zählt, dass immer etwas da ist und für jede Person etwas dabei ist. Deshalb besteht diese Auswahl vor allem aus Mineralwasser, ergänzt um Schorle, Cola und eine Limonade in kleinen Flaschen.",
      "Mengen und Liefertermine stimmen wir mit Unternehmen persönlich ab.",
    ],
    articles: ["1015", "1014", "1097", "4023", "3204", "3193"],
    tone: { bg: "#DEE4E1", fg: "#132A2E", accent: "#1F5D6B", dark: false },
    links: [{ href: "/firmen-gastronomie", label: "Getränke für Unternehmen" }, { href: "/sortiment/wasser", label: "Alle Mineralwässer" }],
    enquirySubject: "Anfrage: Getränke fürs Büro",
  },
  {
    slug: "mineralwasser",
    title: "Mineralwasser für jeden Tag",
    line: "Still, medium, spritzig",
    purpose: "Ein Überblick über gängige Mineralwässer in Glas und PET, um Sorte und Flaschengröße zu vergleichen.",
    body: [
      "Bei Wasser entscheiden meist drei Dinge: Kohlensäure, Flaschengröße und Glas oder PET. Die Auswahl zeigt bekannte Brunnen nebeneinander, jeweils mit Preis je Liter.",
      "Im vollständigen Sortiment finden Sie alle Mineralwässer der Preisliste und können nach Material und Flaschengröße filtern.",
    ],
    articles: ["1013", "1014", "1015", "1072", "1097", "1131", "1182"],
    tone: { bg: "#DCE7E8", fg: "#132A2E", accent: "#1F5D6B", dark: false },
    links: [{ href: "/sortiment/wasser", label: "Alle Mineralwässer" }, { href: "/sortiment?kategorie=wasser&sort=literpreis&ansicht=liste", label: "Nach Literpreis sortiert ansehen" }],
    enquirySubject: "Anfrage: Mineralwasser",
  },
  {
    slug: "fraenkische-klassiker",
    title: "Fränkische Klassiker",
    line: "Bayreuth, Kulmbach, Fränkische Schweiz",
    purpose: "Biere von Brauereien aus der Region, vom Hellen über Kellerbier bis zum Weißbier.",
    body: [
      "Oberfranken hat eine der dichtesten Brauereilandschaften überhaupt. Im Sortiment von Schake's Bier sind Marken aus Bayreuth, Kulmbach und der Fränkischen Schweiz fest vertreten.",
      "Die Auswahl stellt typische Sorten nebeneinander. Kein Verkauf alkoholischer Getränke an Minderjährige.",
    ],
    articles: ["5425", "5661", "5632", "5674", "5422", "5364", "5611", "5472", "5581", "7670"],
    tone: { bg: "#102A23", fg: "#F6F3ED", accent: "#D9A04E", dark: true },
    links: [{ href: "/sortiment/bier", label: "Alle Biere" }, { href: "/sortiment?kategorie=bier&region=1", label: "Nur Biere aus der Region" }],
    enquirySubject: "Anfrage: Fränkische Biere",
  },
  {
    slug: "alkoholfreie-erfrischung",
    title: "Alkoholfreie Erfrischung",
    line: "Limonade, Cola, Schorle, alkoholfreies Bier",
    purpose: "Für alle, die Abwechslung zum Wasser suchen, ohne Alkohol.",
    body: [
      "Alkoholfrei ist längst mehr als eine Verlegenheitslösung. Hier stehen Limonaden und Cola neben Apfelschorle und alkoholfreien Bieren.",
      "Im Sortiment blendet der Filter „Ohne Alkohol“ alle alkoholhaltigen Getränke aus.",
    ],
    articles: ["3193", "3421", "3760", "3261", "4241", "6571", "6662", "6670"],
    tone: { bg: "#F2EADB", fg: "#151917", accent: "#8A5918", dark: false },
    links: [{ href: "/sortiment/alkoholfrei-malz", label: "Alkoholfreies Bier und Malz" }, { href: "/sortiment/limonaden-cola", label: "Limonaden und Cola" }],
    enquirySubject: "Anfrage: Alkoholfreie Getränke",
  },
  {
    slug: "fuer-ihre-feier",
    title: "Für Ihre Feier",
    line: "Eine Auswahl zum Zusammenstellen",
    purpose: "Getränke, die bei privaten Feiern häufig gemeinsam gebraucht werden. Mengen und Lieferung besprechen wir persönlich.",
    body: [
      "Für eine Feier braucht es vor allem genug Wasser und Alkoholfreies, dazu Bier nach Geschmack der Gäste. Diese Auswahl ist eine Gedankenstütze, kein fertiges Paket.",
      "Rufen Sie an, wenn Sie unsicher sind, wie viel Sie brauchen. Wir beraten Sie und stimmen den Liefertermin mit Ihnen ab.",
    ],
    articles: ["1013", "1015", "4023", "3204", "3291", "5425", "5661", "6662"],
    tone: { bg: "#3A1D12", fg: "#F6F3ED", accent: "#F0A148", dark: true },
    links: [{ href: "/kontakt", label: "Persönlich beraten lassen" }, { href: "/liefergebiet", label: "Liefergebiet prüfen" }],
    enquirySubject: "Anfrage: Getränke für eine Feier",
  },
];

export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);
