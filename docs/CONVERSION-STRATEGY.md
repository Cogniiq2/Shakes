# Conversion strategy

A conversion in Phase 1 is a **qualified enquiry**: a phone call or an e-mail that names articles,
quantities and a place. The site cannot observe either, so it optimises the path and is honest about it.

## Paths by intent

| Visitor | Lands on | Shortest path | Steps |
| --- | --- | --- | --- |
| New household | Home | Postcode check under the hero → collection "Für Zuhause" → Merken → Merkliste → e-mail draft or call | 4 |
| Returning household | Any | Bookmark icon → Merkliste (still stored) → adjust quantities → e-mail draft | 2 |
| Knows the article | Home or search result | Header search by name or article number → product → call | 2 |
| Regular with a list | `/sortiment/?ansicht=liste` | List view, Merken per row → Merkliste | 2 |
| Office | `/firmen-gastronomie/` or "Fürs Büro" | Business enquiry draft (type, head count, interests, rhythm) | 1 |
| Gastronomy | `/firmen-gastronomie/`, `/sortiment/gastro/` | Business enquiry draft or call | 1 |
| Planning a party | "Für Ihre Feier" | Merkliste → call for quantities. Planner exists but is switched off | 2–3 |
| "Do you deliver to me?" | Home | Postcode field in the second screen | 1 |

## Decisions and why

- **Delivery check directly after the hero.** It is the first disqualifying question. Nobody should scroll
  past a carousel to learn they are outside the area.
- **Merkliste instead of a cart.** It removes the real friction (remembering article numbers on the phone)
  without implying a contract. The sentence "Dies ist eine unverbindliche Merkliste. Es wurde noch keine
  Bestellung übermittelt." is always visible.
- **Phone first on product pages and in the mobile bar.** The business takes orders by phone; older
  customers expect it. E-mail is second.
- **Totals are indicative and split.** Goods value and deposit are separate lines; articles without a
  listed deposit are named as such.
- **No urgency, no popularity labels, no counters.** None can be supported by data.
- **One place for delivery terms.** `confirmedDeliveryTerms` in `lib/features.ts`. Once filled, the hero
  strip shows three figures and every FAQ and product page follows.

## What would lift conversion most, in order

1. Confirmed delivery terms shown as figures (client decision B1–B3).
2. Real photos of the owner and a delivery (trust).
3. Product photos for the 50 most requested articles.
4. A verified review link.
5. Measurement, once approved (`ANALYTICS-STRATEGY.md`), to stop guessing.

## Not done on purpose

Recently viewed products (would store data the visitor did not ask for), pop-ups, exit intents, chat
widgets, newsletter capture, a sticky contact bar on every page (the header phone icon and the product-page
bar already cover it without hiding content).
