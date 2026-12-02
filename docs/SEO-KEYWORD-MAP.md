# SEO keyword map

**No search volumes, difficulty scores or rankings are given.** No Search Console, Keyword Planner or SEO
data provider was available. The clusters are qualitative: German phrasing a local customer would
plausibly use, checked against what currently appears for six of the queries in a US-located search index
(`docs/research/seo-guidance-2026-12-02.md`, section "search intent"). Validate with Search Console data
four weeks after launch and reprioritise.

One cluster has exactly one target page. That is the rule that prevents cannibalisation.

| Cluster | Example queries | Intent | Audience | Target page | Content on the page | Conversion | Evidence | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Local delivery service | Getränkelieferdienst Bayreuth, Getränkeheimdienst Bayreuth, Getränkelieferung Bayreuth, Getränke liefern lassen Bayreuth | Find a provider | Households | `/` | Title and H1 context, postcode check, terms, categories | Postcode check, call | Results are mostly directories: an owned page with real content has room | P1 |
| Delivery area | Getränkelieferdienst Bindlach, Heinersreuth, Creußen, Pegnitz, Schnabelwaid | Is my town served | Households | `/liefergebiet/` | Map, all seven places with postcodes and rhythm | Postcode check | Not enough distinct facts per town for separate pages | P1 |
| Home delivery how-to | Getränke nach Hause liefern, Getränke bestellen Bayreuth | How it works | Households | `/privatkunden/` | Four steps, FAQ | Merkliste, call | – | P2 |
| Water | Mineralwasser liefern lassen Bayreuth, Wasserkisten liefern lassen, Mineralwasser bestellen Bayreuth | Buy water regularly | Households, offices | `/sortiment/wasser/` | 69 articles, unit prices, intro | Merken | "Wasser liefern lassen Bayreuth" alone resolves to mains-water pages: the page says Mineralwasser | P1 |
| Regional beer | Bier aus Bayreuth, fränkisches Bier Bayreuth, regionales Bier liefern | Buy local beer | Households | `/sortiment/bier/` (list), `/auswahl/fraenkische-klassiker/` (editorial) | Category intro; collection with ten regional beers | Merken | Different intents: full list vs. recommendation | P2 |
| Soft drinks, juice | Limonade Kasten, Spezi Kasten, Apfelschorle Kasten Bayreuth | Buy by crate | Households | `/sortiment/limonaden-cola/`, `/sortiment/saefte-schorlen/` | Category pages | Merken | – | P3 |
| Alcohol-free | alkoholfreies Bier Kasten, Malzbier | Buy | Households | `/sortiment/alkoholfrei-malz/` | Category page | Merken | – | P3 |
| Office | Getränke fürs Büro Bayreuth, Bürowasser Bayreuth, Getränkeservice Unternehmen | Supplier for a company | Businesses | `/firmen-gastronomie/` (section Unternehmen) | Benefits, business enquiry | Enquiry draft | One page for both B2B audiences until each has enough confirmed content | P2 |
| Gastronomy | Getränkelieferant Gastronomie Bayreuth, Getränke für Restaurants | Supplier | Gastronomy | `/firmen-gastronomie/` (section Gastronomie), `/sortiment/gastro/` | Same page; Gastro bottle list | Enquiry draft | "Getränkegroßhandel" is not used: not confirmed as accurate | P2 |
| Product + pack | Bayreuther Hell Kasten Preis, Adelholzener Classic 12x0,75 | Price check | Households | Article page | Price, deposit, price per litre, pack table | Merken, call | 274 pages, each self-canonical | P2 |
| Brand | Schake's Bier, Schakes Bier Bayreuth, Achim Schake Getränke | Navigational | Existing customers | `/`, `/kontakt/`, `/ueber-uns/` | NAP, hours | Call | Must keep working through the domain change | P1 |
| Party | Getränke für Feier Bayreuth, Getränke Party liefern | Quantity and delivery | Households | `/auswahl/fuer-ihre-feier/` | Recommendation, advice by phone | Call | Event service unconfirmed: no dedicated service page | P3 |
| Price list | Schake's Bier Preisliste | Navigational | Existing customers | `/sortiment/` | PDF link | Download | Old PDF URL redirects | P2 |

## Pages deliberately not created

| Idea | Decision | Reason |
| --- | --- | --- |
| `/wasserlieferung/` | Not created | Same intent as `/sortiment/wasser/`; two pages would compete |
| `/getraenke-fuers-buero/`, `/gastronomie/` | Not created yet | Would duplicate `/firmen-gastronomie/`. Split once each has confirmed, distinct content (terms, references, photos) |
| `/liefergebiet/<ort>/` × 5–7 | Not created | Only name, postcode and rhythm differ. That is the textbook doorway pattern |
| 52 brand pages | Not created | Most brands have 1–3 articles. Brand filter links exist and are `nofollow`; revisit for the five largest brands with real copy |
| `/getraenkeplaner/` | Built, returns 404 | Event offer unconfirmed |

## Supporting content worth writing later (needs the client)

Delivery terms explained with figures; how empties and deposit work; a short text per regional brewery
written with the owner; standing orders for offices.
