# SEO architecture

Guidance used: Google Search Central documentation as summarised in
`docs/research/seo-guidance-2026-12-02.md`. That summary was taken from search-index snippets of the official
pages, not from the live pages; points marked "check live" there should be re-read before relying on them.

## Indexable URL set (298 in the sitemap, plus the search index file)

| Type | Count | Pattern | Canonical | In sitemap |
| --- | --- | --- | --- | --- |
| Core pages | 11 | `/`, `/sortiment/`, `/auswahl/`, `/privatkunden/`, `/firmen-gastronomie/`, `/veranstaltungen/`, `/liefergebiet/`, `/ueber-uns/`, `/kontakt/`, `/impressum/`, `/datenschutz/` | self | yes |
| Category pages | 7 | `/sortiment/<kategorie>/` | self | yes |
| Collections | 6 | `/auswahl/<slug>/` | self | yes |
| Articles | 274 | `/sortiment/<artikel-slug>/` | self | yes |
| Search index | 1 | `/search-index.json` | – | no (data file) |

Not indexable: `/merkliste/` (noindex, follow), `/getraenkeplaner/` (308 to `/veranstaltungen/#planer`), the PDF
(`X-Robots-Tag: noindex`), all redirects.

A test fetches every sitemap URL and asserts status 200, a self-referencing canonical, a unique title and a
description of at least 50 characters.

## Entity and local signals (rebrand 2026-12)

- One `LocalBusiness` entity (`@id` = origin + `/#business`) on every page: brand "Getränkeservice Schake & Volz",
  `legalName`, Bindlach address, phone, e-mail, `identifier` Handelsregister HRB 8755, `areaServed` = City Bayreuth
  plus a 15 km `GeoCircle`, `paymentAccepted` "Barzahlung, Rechnung". No `openingHours` (unconfirmed), no ratings,
  no `sameAs` (no verified profiles yet).
- NAP is identical everywhere it appears (header phone, footer, contact, Impressum, JSON-LD); all values come from
  `lib/business.ts`.
- Bindlach is stated as the company seat; Bayreuth is the service focus. No page claims a Bayreuth street address.
- No location pages per municipality (doorway risk); the area page lists every place with its postcode and zone.

## Category pages and the shared path level

Categories and articles share `/sortiment/<slug>/`. Seven slugs are categories; a unit test fails if an
article slug ever equals a category slug or a reserved word. Category pages are fully server-rendered and
list **every** article of the category as an ordinary link, so all 274 articles are reachable without
JavaScript within two clicks of the homepage. A test parses the HTML of the seven pages and checks that
all 274 article URLs are present.

## Filters, search and parameters

| URL | Treatment | Reason |
| --- | --- | --- |
| `/sortiment/?kategorie=…&marke=…&q=…&ansicht=…` | Canonical points to `/sortiment/`; not in sitemap | Interactive state, unlimited combinations |
| Links to brand filters from category pages | `rel="nofollow"` | Avoids inviting crawl of parameter space |
| Category entry points | Real pages `/sortiment/<kategorie>/` | The crawlable equivalent of the main filters |

Not used: `robots.txt` disallow for parameters together with `noindex`. Google cannot read a `noindex` on a
URL it may not crawl, so the two are never combined. If parameter crawling ever shows up in server logs,
add a `Disallow: /sortiment/?*` rule and rely on that alone.

## Variant canonicalisation

Every pack variant is indexable with a self-canonical, including Glas/PET and Gastro twins. Reasons: price,
deposit, unit price and article number differ, and people search for specific packs. Twins get distinct
titles ("… 20 × 0,5 L Glas" / "… PET"); a test enforces unique titles. If Search Console later shows Google
folding variants together, the fallback is to canonicalise a family to its most common pack.

## Metadata

- Central: `app/layout.tsx` (defaults, `metadataBase` from the validated origin), per page `metadata` or
  `generateMetadata`.
- Homepage title: "Getränkelieferdienst Bayreuth | Schake's Bier". Template elsewhere:
  "%s | Schake's Bier Bayreuth".
- Open Graph image: `/og.jpg`; article pages use the product photo when one exists.
- No keywords meta tag, no stuffing. "Bayreuth" appears where it is true and useful.

## Structured data

| Type | Where | Notes |
| --- | --- | --- |
| `Store` (LocalBusiness subtype) | every page | name, legal name, address, phone, e-mail, founder, hours, area served. Stable `@id` `<origin>/#business` |
| `WebSite` | every page | `@id` `<origin>/#website`, publisher → business |
| `BreadcrumbList` | category and article pages | four levels on article pages |
| `ItemList` | category and collection pages | article URLs in order |
| `Product` + `Offer` | article pages | name, sku, brand, category, image, price, currency, `priceValidFrom`, seller |

Deliberately absent, with reasons:

- **`aggregateRating` / `review`**: self-serving ratings on a LocalBusiness are not eligible for stars, and
  the rating itself is unverified.
- **`availability`**: unknown.
- **`FAQPage`**: per the documentation log, FAQ rich results stopped appearing in 2026; the markup would
  have no effect.
- **Merchant-listing properties** (shipping, returns): this is an enquiry site, so article pages are
  product-snippet territory, not merchant listings.

Open point: the opening hours in the markup are the hours published on the old site as "Öffnungszeiten".
If the premises are not open to walk-in customers, they should move to `contactPoint.hoursAvailable`
(client question in `CLIENT-CONFIRMATION-REQUIRED.md`). Alcohol: beer and wine are not on Google's list of
excluded product-snippet categories as far as the summary shows; "check live" applies.

Validation done: all JSON-LD blocks parse in tests. **Not done:** Google's Rich Results Test and the
Schema.org validator need a public URL; run them on staging.

## Internal linking

| From | To |
| --- | --- |
| Home | categories, collections, delivery area, both audience pages, contact |
| Category | every article of the category, filter view, related collections, other categories, delivery area |
| Collection | its articles, matching category, audience page, other collections |
| Article | category (breadcrumb), pack variants, related articles, delivery area, price list |
| Audience pages | catalogue, delivery area, contact |
| Footer | seven categories, five service pages, legal pages |

Maximum click depth from home to any article: 2. No orphan pages (link-crawl test).

## Staging isolation

Outside production: `X-Robots-Tag: noindex, nofollow`, `noindex` meta and a blocking `robots.txt`. Here the
combination is intentional: nothing on staging should be crawled at all, and the header also covers
non-HTML files. Stronger protection (Cloudflare Access on the preview hostname) is recommended and listed
in the launch checklist. A production build refuses to start without a confirmed origin, and refuses
`workers.dev` hosts, so a preview cannot become the canonical site by accident.
