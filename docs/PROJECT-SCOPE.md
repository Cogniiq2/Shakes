# Project scope

Website for **Schake's Bier**, Getränkeheimdienst, Teichweg 14, 95448 Bayreuth.
Working branch: `phase1-production`. Prototype preserved on branch `prototype-baseline`.

## Phase 1 (this release): public information site

In scope and built:

| Area | What exists |
| --- | --- |
| Routes | `/`, `/sortiment/`, `/sortiment/[slug]/` (274 pages), `/privatkunden/`, `/firmen-gastronomie/`, `/liefergebiet/`, `/ueber-uns/`, `/kontakt/`, `/impressum/`, `/datenschutz/`, 404 |
| Catalogue | All 274 rows of the official price list valid from 01.03.2026, with price, deposit, unit price per litre, pack, material, article number, source page |
| Finding products | Search by name, brand, article number (umlaut-tolerant), seven categories, sub-categories, brand / bottle size / Glas-PET / Mehrweg-Einweg / alcohol-free filters, five sort orders, shareable URL state, pagination, PDF download |
| Contact | Phone (`tel:`), e-mail (`mailto:`), an e-mail composer that opens the visitor's own mail client |
| Delivery area | To-scale SVG map from real coordinates, postcode check with non-binding wording |
| Platform | Next.js 16 on Cloudflare Workers via OpenNext, worker name `shakes` |

Explicitly **not** in Phase 1, and removed from the prototype:

- Cart, add-to-cart, quantity pickers, cart drawer, mobile cart bar
- Checkout, order confirmation, payment UI
- Customer account, login
- Contact and lead forms that showed a success state without sending anything
- Star rating (4.9 / 16 reviews): the source of that figure could not be verified

Requests to `/warenkorb`, `/bestellen`, `/konto` are permanently redirected (see `next.config.ts`).

### Added in the second round

Merkliste (local, non-binding), list view, comparison, price and regional filters, typo-tolerant search,
seven category pages, six editorial collections, business enquiry draft, centrally configured origin,
feature switches. Built but switched off: beverage planner, review display, analytics, delivery terms as
figures.

## Phase 2 (planned for early 2027): ordering platform and admin

Documentation only in this release, see `PHASE-2-ADMIN-BLUEPRINT.md`. No database, no auth, no payment code
has been added. The only Phase 2 preparation in code is the `CatalogueRepository` interface in `lib/catalogue`.

## Ground rules that shaped the work

1. Nothing about the business is invented. Every fact on the site traces to the price list PDF or the archived
   pages under `sources/schakesbier.de/`. Where the two disagree, the site uses neutral wording and the
   question is listed in `CLIENT-CONFIRMATION-REQUIRED.md`.
2. A UI element never claims something happened that did not happen (no fake "sent", no fake stock).
3. Staging is never indexable. Only a build with `NEXT_PUBLIC_SITE_ENV=production` opens robots.
4. Nothing was deployed and no DNS was touched. Going live needs explicit approval (`LAUNCH-CHECKLIST.md`).

## Status of the eleven stages

| # | Stage | Status |
| --- | --- | --- |
| 1 | Branch, baseline, audit | Done |
| 2 | Source research and archiving | Done |
| 3 | Catalogue reconstruction and validation | Done |
| 4 | Creative direction and motion system | Done |
| 5 | Remove simulated commerce | Done |
| 6 | Pages, catalogue UI, signature carousel, map | Done |
| 7 | Automated tests | Done (44 unit, 153 e2e/a11y) |
| 8 | Security, legal, SEO review | Done, with client inputs outstanding |
| 9 | Performance and accessibility | Done, results in `PERFORMANCE-REPORT.md`, `QA-REPORT.md` |
| 10 | Cloudflare/OpenNext verification | Done locally (build, dry-run, `wrangler dev`); no remote deploy |
| 11 | Documentation and handover | Done |
