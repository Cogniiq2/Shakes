# Competitive intelligence

Inspected 2026-12-02. Full evidence with source URLs and quotes: `docs/research/competitors-2026-12-02.md`.

## Evidence quality: read first

The build environment could not open the competitor sites (hosts outside its network allowlist). Every
finding below comes from **search-index text of the competitors' own pages**, some of it months old.
Nothing was seen on a live page. Labels: **INDEXED** = text returned from the competitor's own URL by a
search index. **UNVERIFIED** = could not be established. Design quality, mobile behaviour, Lighthouse and
markup of the competitor sites could **not** be assessed and are not claimed anywhere in this document.
To close this gap, open the listed URLs by hand or allow the two hosts in the cloud environment and rerun.

## 1. The two competitors are one group (INDEXED, strong)

| | getraenke-keil.com | hier-gibts-bier.de |
| --- | --- | --- |
| Entity | Getränke Keil GmbH, HRB 7571 | HGB Vertriebs GmbH, HRB 7570 (one indexed Impressum variant shows Keil's instead) |
| Address | Markgrafenallee 28, 95448 Bayreuth | same |
| Directors | Barthelmes, Keil, Körber | Barthelmes, Körber |
| Role | Local drinks market and delivery ("Heimdienst") | Nationwide mail-order shop for Franconian beer |

Keil's homepage points to the shop for orders; the shop's legal pages show Keil's phone number. The Bayreuth
"vor Ort" page describes the physical market at the same address, not a separate delivery service.

**Consequence:** the only direct competitor for local delivery is Keil's Heimdienst. The beer shop competes
for a different need (shipping speciality beer by parcel) and is not a Phase 1 target.

## 2. Keil Heimdienst conditions (INDEXED, https://getraenke-keil.com/heimdienst/)

| Condition | Indexed wording (German, shortened) | Status vs. the brief |
| --- | --- | --- |
| Free delivery | "Ab 8 Kästen pro Lieferung … frei Haus" | Confirmed |
| Below that | "Lieferpauschale in Höhe von 15 Euro" | Confirmed |
| Days | "Zustelltage: Dienstag, Mittwoch & Donnerstag" | Confirmed |
| Deadline | "Bestellfrist für eine Zustellung in der Folgewoche Freitagmittag um 12 Uhr" | Confirmed |
| Upper floors | With lift included, without lift excluded | Paraphrase only |
| Empties only | "keine reinen Leergut-Fahrten" | Confirmed |
| Standing order | "Dauerauftrag", e.g. every second week | Confirmed |
| Loyalty | Customer card of the market: 1 point per euro, 100 points = 2 € | Corrected: not stated for deliveries |
| Ordering | Phone or e-mail, no online cart | – |
| Payment, postcode list, hard minimum | not found | Unverified |

**Audience caveat:** the page is framed for businesses "in Bayreuth und Umgebung"; the homepage also
mentions private doors. Separate household terms were not found. A comparison with Schake's household terms
is therefore not like for like until this is read on the live page.

## 3. Other observations (INDEXED)

- **Keil:** WordPress, about eight pages, assortment as a PDF list, no product pages, no category or
  location pages. Event logistics with goods on commission and rental (benches, glasses, fridges, cooling
  trailer, tap systems).
- **hier-gibts-bier.de:** very likely Shopware 5. Product pages with base price per litre, deposit per
  bottle, ABV and reviews. Flat shipping 7,90 € (pages disagree on the free-shipping threshold), minimum
  order 15 €, no pickup. Gift packs, a beer subscription, company gifts. Duplicate URL variants are indexed
  (www/non-www, `/de/` `/en/`, legacy `.html`, affiliate parameters).
- **Search results** (US index, no local pack visible) for the main local queries are dominated by
  directories and review portals; almost no supplier's own delivery page ranks. A ProvenExpert profile for
  "Schake's Bier Getränkeheimdienst" appears at or near the top for five of six queries tested.

## 4. Where Schake's can win

| Lever | Why it is open |
| --- | --- |
| Delivery terms | If the price-list terms are confirmed (from one crate, no fee, Mon–Fri, 1–2 working days, empties-only pickup for 4,95 €), they beat every indexed Keil condition. **Not publishable until confirmed** (B1–B3) |
| Catalogue | Keil's local assortment is a PDF. Schake's has 274 searchable, comparable article pages with unit prices |
| Preparing an order | Neither local offer has a tool to assemble a request. The Merkliste does this without pretending to be a shop |
| Local search | Category pages and article pages target long-tail queries nobody local covers with real pages |
| Clarity | One business, one phone number, one purpose. The competitor's presence is split across two brands |

## 5. Where the competitor is ahead

Online ordering and payment (beer shop), event rental and commission, standing orders as a published
offer, reviews with volume (Trusted Shops profile reported, unconfirmed), a physical market, far more
product photography. These are addressed in `COMPETITIVE-GAP-MATRIX.md` and `COMMERCIAL-OFFER-STRATEGY.md`.

## 6. Schake's own published terms (verified on the live site and PDF, 2026-12-02)

| Topic | Website "Unser Service" | Price list 03/2026 |
| --- | --- | --- |
| Minimum / fee | "Wir liefern ohne weiteren Aufpreis ab 3 Kästen" | "Preise gelten bei Lieferung ab einem Kasten", "keine Liefergebühr" |
| Lead time | "innerhalb von 2 bis 3 Werktagen" | "Lieferzeit 1-2 Werktage" |
| Days | – | "Liefertage: Montag – Freitag 8-16 Uhr" |
| Empties only | – | 4,95 € |

Even the weaker reading (free from three crates, two to three days) is ahead of the indexed competitor
terms (free from eight crates, three delivery days, weekly deadline). Which reading applies is the client's
decision; until then the site states neither.

## 7. Rules followed

No competitor text, image or code was copied. No traffic, ranking, revenue or conversion figure is stated,
because none could be measured. The site does not name competitors or make comparative claims.
