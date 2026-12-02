# Client confirmation required

Questions only Achim Schake can answer. Until then the site uses the neutral wording shown.
**L** = blocks public launch. **N** = should be settled, does not block.

## A. Legal data (launch blockers)

| # | Item | What we found | Needed | |
| --- | --- | --- | --- | --- |
| A1 | Register entry | The current Impressum shows "[bitte eintragen]" for Registergericht and Registernummer. The contact page names the firm "Schake's Bier Getränkehandel e.K.", which implies a register entry | Registergericht and HRA number, or confirmation that none exists | L |
| A2 | VAT ID | "[bitte eintragen]" for USt-IdNr. and W-IdNr. | The number, or confirmation that none is held | L |
| A3 | Legal name | "Schake's Bier" (Impressum) vs "Schake's Bier Getränkehandel e.K." (contact page). The site uses the latter | Exact registered name | L |
| A4 | Contact e-mail | Impressum: `schakes-bier@gmx.de`. Price list and brief: `info@schakesbier.de`. The site uses `info@` | Which address receives customer mail, and that it is monitored | L |
| A5 | Consumer dispute resolution | No statement found | The § 36 VSBG statement (willing / not willing to take part in arbitration) | L |
| A6 | Supervisory authority | "[bitte eintragen]" | Whether any applies | N |
| A7 | Privacy policy | Rewritten to describe the new site truthfully (no cookies, no tracking, no forms) | Review by a lawyer or data-protection adviser; confirm the hosting provider and its data-processing agreement | L |

## A2. Company identity (new findings, launch blockers)

Reported by commercial-register aggregators on 2026-12-02; **not verified against an official extract**
(`docs/research/identity-2026-12-02.md`). The site keeps the existing identity until you decide.

| # | Item | What was found | Needed | |
| --- | --- | --- | --- | --- |
| A8 | Legal entity | "Getränke Service Schake & Volz GmbH", AG Bayreuth HRB 8755, Esbachgraben 3, 95463 Bindlach, first entry reported 17.08.2026, spin-off from the e.K. reported 18.09.2026 | Which entity operates the delivery service today? Official register extract | L |
| A9 | Sole proprietorship | Registered as "Schake´s Bier Getränkeheimdienst e. K.", HRA 4615 (the website says "Getränkehandel e.K.") | Does it still exist? Exact name | L |
| A10 | Brand | Site says "Schake's Bier" | Does the consumer brand stay, or change with the GmbH? | L |
| A11 | Address | Teichweg 14, Bayreuth on every listing; Bindlach only in the register data | Legal seat, operating location, and whether customers may visit either | L |
| A12 | New domain | Reported as bought; neither spelling resolves to a site | Exact domain, registrar account, and whether the old domain stays under your control | L |
| A13 | Old domain | schakesbier.de on Jimdo | Who can change its DNS and redirects | L |
| A14 | Google Business Profile | Not visible from here | Does one exist, under which name and login? | L for local SEO |
| A15 | Opening vs. contact hours | Published as "Öffnungszeiten" | Are these walk-in hours or phone hours? | N |

## B. Conflicts between official sources

| # | Topic | Price list 03/2026 | Website "Unser Service" | Site wording now | |
| --- | --- | --- | --- | --- | --- |
| B1 | Minimum order | "Preise gelten bei Lieferung ab einem Kasten" | "liefern ohne weiteren Aufpreis ab 3 Kästen" | "Mindestmenge und Lieferkonditionen nennen wir Ihnen bei der Bestellung" | L |
| B2 | Delivery fee | "keine Liefergebühr" | Free from 3 crates (implies a fee below) | Not stated | L |
| B3 | Delivery time | "Lieferzeit 1-2 Werktage" | "innerhalb von 2 bis 3 Werktagen" | "Den Termin stimmen wir bei Ihrer Bestellung ab" | N |

Once decided, the answers go into `lib/site.ts` and the FAQ arrays on `/privatkunden/` and `/liefergebiet/`.

## C. Facts taken from the price list, please confirm they still apply

| # | Statement on the site | |
| --- | --- | --- |
| C1 | Reachable Mo–Do 8:00–18:00, Fr 8:00–11:30; delivery Mo–Fr 8–16 | N |
| C2 | Regular delivery: Bayreuth, Bindlach, Heinersreuth. Every four weeks on Wednesday: Pegnitz, Zips, Schnabelwaid, Creußen | N |
| C3 | Postcodes used by the checker: 95444, 95445, 95447, 95448 (Bayreuth), 95463, 95500, 95473, 91289, 91257. Are all Bayreuth districts and all parts of these municipalities served? | N |
| C4 | Empties collected without a delivery cost 4,95 € | N |
| C5 | Payment: cash on delivery unless agreed otherwise. Are card, invoice or transfer offered? | N |
| C6 | Pickup: the list says "Abholer günstiger". The site says "Abholung nach Absprache". Pickup hours and pickup prices? | N |
| C7 | Only single-variety crates, no mixed crates | N |
| C8 | Gastro bottles only on pre-order | N |
| C9 | The price list of 01.03.2026 is still the current one | L |

## C2. Commercial features built but switched off until approved

| # | Feature | Switch | Decision needed |
| --- | --- | --- | --- |
| C10 | Delivery terms as figures (from X crates, fee, lead time) | `confirmedDeliveryTerms` in `lib/features.ts` | B1–B3 |
| C11 | Beverage planner for parties | `features.planner` | Do you offer event supply? Return of unopened crates? |
| C12 | Review link or display | `features.reviews` | Which profile is official (Google, ProvenExpert)? |
| C13 | Usage measurement | `features.analytics` | Yes or no, and which provider |
| C14 | Recurring delivery for households and offices | not built as an offer; the business enquiry asks for a preferred rhythm | Do you offer standing orders? |
| C15 | Upper floors, lift, carrying service | not stated | Any restriction? |
| C16 | Equipment rental, goods on commission | not stated | Offered? |
| C17 | First-order or referral incentive | not shown | See `COMMERCIAL-OFFER-STRATEGY.md` |
| C18 | Most-ordered articles | collections say "Unsere Auswahl" | A list of real top sellers, if you want them featured |

## D. Catalogue

| # | Item | |
| --- | --- | --- |
| D1 | Article number `4912` is used for two products (Plassenburg Johannisbeer schwarz, Plassenburg Traube Rot/Weiß). Correct numbers? | N |
| D2 | Article `4049` Bad Brambacher Vita-Mineral Tropic: PET-MW with 6,50 € deposit, correct? | N |
| D3 | Spellings "Schädelsprengger", "Frankenbrunnen Naturelle" | N |
| D4 | Wines and spirits show no deposit in the list. Correct that none applies? | N |
| D5 | The old Sortiment page names brands that are not in the price list (Flensburger, Warsteiner, Erdinger, Evian, Radeberger, Weltenburger, Zirndorfer). Still available on request? They are not shown | N |
| D6 | Regional origin labels for ten brands (see `CATALOGUE-VALIDATION.md`). Agreed? | N |
| D7 | Are all 274 items currently deliverable? The site shows no stock information and says so | N |

## E. Images and brand

| # | Item | |
| --- | --- | --- |
| E1 | Usage rights for the 26 product photos (manufacturer permission or press-kit terms) | L |
| E2 | Official logo as vector file. A typeset word mark is used meanwhile | N |
| E3 | Photos of the owner, premises and vehicle | N |
| E4 | Missing product photos: 199 families, shot list in `ASSET-MANIFEST.md` | N |
| E5 | Instagram "schakes.bier" and Facebook "Schake´s Bier Getränkehandel" are named in text on the current website (verified 2026-12-02), without links. The new site links Instagram only. Confirm both profile URLs | N |
| E6 | Google reviews: a figure of 4.9 from 16 reviews was mentioned but could not be verified, so no rating is shown. If a link to the Google profile is wanted, send the profile URL | N |

## F. Operations

| # | Item | |
| --- | --- | --- |
| F1 | Who owns the domain and DNS, and where is mail hosted? Needed so the switch does not interrupt e-mail | L |
| F2 | Cloudflare account that will own the worker `shakes` | L |
| F3 | Is the Jimdo contract to be cancelled, and when? | N |
| F4 | Approval of all German copy | L |
