# Competitive gap matrix

A = Getränke Keil Heimdienst. B = hier-gibts-bier.de (same group, mail-order). Evidence level for A and B
is search-index text only (see `COMPETITIVE-INTELLIGENCE.md`). "Status" refers to the Schake's side.

## 1. Strengths to preserve

| Dimension | A | B | Schake's now | Why it matters | Status |
| --- | --- | --- | --- | --- | --- |
| Full local price transparency | PDF list | Shop prices for beer only | 274 articles with price, deposit, price per litre | Customers can decide before calling | Verified by tests |
| Performance | not measured | not measured | Lighthouse mobile 93–99, desktop 100 (lab) | Fast on phones | Measured locally |
| Honest UI | – | – | No fake cart, no fake success | Trust, consumer law | Verified by tests |
| Signature carousel | not assessed | not assessed | Swipe, drag, keys, tabs | Brand character | Verified by tests |

## 2. Weaknesses remediated in this release

| Dimension | Weakness | Solution | Customer benefit | Complexity | Approval | Priority | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Preparing an order | Customer had to write articles down | Merkliste with quantities, totals, e-mail draft, copy | Request in a minute | Medium | None | P1 | Done |
| Returning customers | Nothing was remembered | Merkliste persists locally until cleared | Reorder without searching | Low | None | P1 | Done |
| Known-item lookup | Only a photo grid | Compact list view, sort by price per litre | Fast for regulars | Low | None | P1 | Done |
| Comparing packs | Not possible | Family table on product pages, four-way comparison | Clear value choice | Medium | None | P2 | Done |
| Search errors | Exact match only | Typo tolerance, more synonyms | Finds "Bayreuhter" | Low | None | P2 | Done |
| Crawlability | Catalogue behind client-side filters | Seven server-rendered category pages linking all 274 articles | Findable in search | Medium | None | P1 | Done |
| Delivery question | Answer far down the page | Postcode check directly under the hero | Immediate answer | Low | None | P1 | Done |
| B2B enquiry | Generic contact text | Structured business enquiry draft | Better first contact | Low | None | P2 | Done |
| Inspiration | Only the full list | Six editorial collections | Starting point for new customers | Medium | None | P2 | Done |
| Domain change | Origin hard-coded | Central validated origin, build fails without it | Safe migration | Low | Domain | P1 | Done, awaiting domain |
| Phones 400–480 px | Menu button pushed off-screen by a new icon | Header fixed, regression test at six widths | Usable navigation | Low | None | P1 | Done |

## 3. Opportunities that need client approval before they may be shown

| Dimension | A | Schake's (if confirmed) | Proposed presentation | Commercial impact | Approval item | Priority |
| --- | --- | --- | --- | --- | --- | --- |
| Minimum order | free from 8 crates | from 1 crate | Three large figures under the hero and on product pages (already built, switched by `confirmedDeliveryTerms`) | Likely the strongest single argument | B1 | P1 |
| Delivery fee | 15 € below threshold | none | same | High | B2 | P1 |
| Delivery days | Tue–Thu | Mon–Fri | same | Medium | C1 | P1 |
| Lead time | order by Friday noon for next week | 1–2 working days | same | High | B3 | P1 |
| Empties only | not offered | 4,95 € | Already stated (price list) | Medium | C4 | P2 |
| Standing order | offered | unknown | Section and enquiry option exist as a wish field | Retention | New: recurring delivery | P2 |
| Reviews | Trusted Shops (reported) | ProvenExpert profile exists (reported) | Link to verified profile, no stars in markup | Trust | E6 | P2 |
| Upper floors | no lift excluded | unknown | State the rule plainly | Trust | New: floors | P2 |
| Events | rental and commission | unknown | Planner and event enquiry are built but switched off | New revenue | New: events | P3 |

## 4. Remaining weaknesses not solvable in code

| Dimension | Weakness | Needed | Priority |
| --- | --- | --- | --- |
| Product photos | 199 of 224 families without photo | Rights-cleared photos (`PHOTOGRAPHY-ART-DIRECTION.md`) | P1 |
| Authentic imagery | No photo of owner, premises, vehicle | A half-day shoot | P1 |
| Legal identity | Possible move to a GmbH in Bindlach, reported by aggregators | Client confirmation, register extract | P1, launch blocker |
| Local presence | Google Business Profile not verifiable from here | Client access | P1 |

## 5. Phase 2 opportunities

| Dimension | B today | Phase 2 answer |
| --- | --- | --- |
| Online ordering | Full shop | Order requests confirmed by the business, then checkout |
| Recurring orders | Subscription | Standing orders per customer |
| Business accounts | Company gift packs | Accounts with agreed prices and invoices |
| Loyalty | Points card (market) | Only if delivery economics allow |
