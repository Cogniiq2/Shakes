# SEO keyword map

**No search volumes, difficulty scores or rankings are given.** No Search Console, Keyword Planner or SEO
data provider was available. The clusters are qualitative: German phrasing a local customer would
plausibly use, checked against what currently appears for six of the queries in a US-located search index
(`docs/research/seo-guidance-2026-12-02.md`, section "search intent"). Validate with Search Console data
four weeks after launch and reprioritise.

One cluster has exactly one target page. That is the rule that prevents cannibalisation.

| Cluster | Example queries | Intent | Audience | Target page | Content on the page | Conversion | Evidence | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Local delivery service | Getränkeservice Bayreuth, Getränkelieferdienst Bayreuth, Getränkeheimdienst Bayreuth, Getränkelieferung Bayreuth, Getränkelieferant Bayreuth | Find a provider | Households, all | `/` | Title "Getränkeservice & Getränkelieferdienst Bayreuth", eyebrow "Getränkeservice Bayreuth", confirmed terms (ab 2 Kästen frei in Bayreuth, bis an den Wunschort, Leergut), postcode check | Postcode check, call | Results are mostly directories: an owned page with real content has room | P1 |
| Delivery area and cost | Lieferkosten Getränke Bayreuth, Getränkelieferdienst Bindlach / Heinersreuth / Weidenberg … | Is my town served, what does it cost | Households | `/liefergebiet/` | Map, 1 + 16 + 7 places with postcodes, fee per zone (0 € / 5–15 € / on request) | Postcode check | Not enough distinct facts per town for separate pages. Bindlach is named as company seat, Bayreuth is the target | P1 |
| Home delivery how-to | Getränke bestellen Bayreuth, Getränke nach Hause liefern | How it works | Households | `/privatkunden/` | Steps, confirmed terms, payment, FAQ | Merkliste, call | – | P1 |
| Water | Mineralwasser liefern lassen Bayreuth, Wasserkisten liefern lassen, Mineralwasser bestellen Bayreuth | Buy water regularly | Households, offices | `/sortiment/wasser/` | 69 articles, unit prices, intro naming water as most-ordered category (client) | Merken | "Wasser liefern lassen Bayreuth" alone resolves to mains-water pages: the page says Mineralwasser | P1 |
| Regional beer | Bier aus Bayreuth, fränkisches Bier Bayreuth, regionales Bier liefern | Buy local beer | Households | `/sortiment/bier/` (list), `/auswahl/fraenkische-klassiker/` (editorial) | Category intro; collection with ten regional beers | Merken | Different intents: full list vs. recommendation | P2 |
| Soft drinks, juice | Limonade Kasten, Spezi Kasten, Apfelschorle Kasten Bayreuth | Buy by crate | Households | `/sortiment/limonaden-cola/`, `/sortiment/saefte-schorlen/` | Category pages | Merken | – | P3 |
| Alcohol-free | alkoholfreies Bier Kasten, Malzbier | Buy | Households | `/sortiment/alkoholfrei-malz/` | Category page | Merken | – | P3 |
| Office | Getränke fürs Büro Bayreuth, Bürowasser Bayreuth, Getränkeservice Unternehmen, Einrichtungen | Supplier for a company | Businesses | `/firmen-gastronomie/` (section Unternehmen) | Benefits, business enquiry | Enquiry draft | One page for both B2B audiences until each has enough confirmed content | P2 |
| Gastronomy | Getränkelieferant Gastronomie Bayreuth, Getränke für Restaurants | Supplier | Gastronomy | `/firmen-gastronomie/` (section Gastronomie), `/sortiment/gastro/` | Same page; Gastro bottle list | Enquiry draft | "Getränkegroßhandel" is not used: not confirmed as accurate | P2 |
| Product + pack | Bayreuther Hell Kasten Preis, Adelholzener Classic 12x0,75 | Price check | Households | Article page | Price, deposit, price per litre, pack table | Merken, call | 274 pages, each self-canonical | P2 |
| Brand | Schake & Volz, Getränkeservice Schake Volz, (legacy) Schake's Bier | Navigational | Existing customers | `/`, `/kontakt/`, `/ueber-uns/` | NAP, both directors, predecessor sentence | Call | Legacy brand: redirects + GBP rename, no keyword copy (see `DOMAIN-MIGRATION.md`) | P1 |
| Events | Getränke für Veranstaltungen Bayreuth, Getränke Vereinsfest, Getränke Kommission Bayreuth | Supplier for an event | Households, clubs, companies | `/veranstaltungen/` | Individual offer, quantity discounts on request, commission for large events, no equipment rental, planner | Enquiry, call | Confirmed 2026-12. `/auswahl/fuer-ihre-feier/` stays as product recommendation and links here | P2 |
| Price list | Preisliste Getränke Bayreuth, (legacy) Schake's Bier Preisliste | Navigational | Existing customers | `/sortiment/` | PDF link | Download | Old PDF URL redirects | P2 |

## Pages deliberately not created

| Idea | Decision | Reason |
| --- | --- | --- |
| `/wasserlieferung/` | Not created | Same intent as `/sortiment/wasser/`; two pages would compete |
| `/getraenke-fuers-buero/`, `/gastronomie/` | Not created yet | Would duplicate `/firmen-gastronomie/`. Split once each has confirmed, distinct content (terms, references, photos) |
| `/liefergebiet/<ort>/` × 5–7 | Not created | Only name, postcode and rhythm differ. That is the textbook doorway pattern |
| 52 brand pages | Not created | Most brands have 1–3 articles. Brand filter links exist and are `nofollow`; revisit for the five largest brands with real copy |
| `/getraenkeplaner/` | 308 → `/veranstaltungen/#planer` | Planner lives on the events page; a separate thin URL is not needed |
| `/getraenkeservice-bayreuth/`, `/getraenkelieferdienst-bayreuth/` … | Not created | All primary terms share one intent and belong on `/`; keyword-variant pages would be duplicates |
| Special procurement page | Not created | The "Wunschgetränk" request sits on `/kontakt/#wunschgetraenk` and below the catalogue. It offers to check availability through the suppliers and promises nothing (client correction 2026-12-16) |

## Supporting content worth writing later (needs the client)

How empties and deposit work; a short text per regional brewery
written with the owner; standing orders for offices.
