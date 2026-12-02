# SEO and migration

## On-page state

| Item | Implementation |
| --- | --- |
| Titles | Unique per page (tested), homepage "Getränkelieferdienst Bayreuth | Schake's Bier", template `%s | Schake's Bier Bayreuth` |
| Descriptions | Unique per page; product pages include price, deposit and article number |
| Canonicals | Every page, with trailing slash, on the configured origin |
| Headings | Exactly one `h1` per page (tested), ordered headings |
| Sitemap | `/sitemap.xml`: 10 core pages, 7 categories, 6 collections, 274 articles (see `SEO-ARCHITECTURE.md`) |
| robots.txt | Production: allow all, sitemap listed. Staging: `Disallow: /` |
| Open Graph / Twitter | Site-wide image `/og.jpg` (1200×630); product pages use the product photo when one exists |
| Language | `lang="de"`, `og:locale de_DE` |
| Structured data | `Store` on every page (name, legal name, address, phone, e-mail, opening hours, area served). `Product` + `Offer` (price, currency, validity start) and `BreadcrumbList` on product pages |
| Internal linking | Categories, brands, pack variants and related products link to each other; footer lists all categories |
| Performance | See `PERFORMANCE-REPORT.md` |

Deliberately **absent** from structured data:

- `aggregateRating` / `review`: the figure "4.9 from 16 reviews" could not be verified. Publishing unverified
  ratings risks a manual action and is misleading.
- `availability`: stock is unknown.
- `priceValidUntil`: the list has no end date.

## Staging protection

Anything not built with `NEXT_PUBLIC_SITE_ENV=production` sends `X-Robots-Tag: noindex, nofollow`, a
`noindex` meta tag and a blocking `robots.txt`. The production build was checked locally: robots opens and
the Lighthouse SEO score is 100 on all measured pages.

## Redirect map from the current site (Jimdo)

Source URLs were taken from the archived sitemap in `sources/schakesbier.de/`.

| Old URL | New URL | Type |
| --- | --- | --- |
| `/` | `/` | same |
| `/sortiment/` | `/sortiment/` | same |
| `/unser-service/` | `/privatkunden/` | 308 |
| `/kontakt-impressum/` | `/kontakt/` | 308 |
| `/kontakt-impressum/öffnungszeiten/` | `/kontakt/` | 308 |
| `/kontakt-impressum/links/` | `/` | 308 |
| `/kontakt-impressum/impressum-datenschutzhinweis/` | `/datenschutz/` | 308 |
| `/kontakt-impressum/impressum-datenschutzhinweis/impressum/` | `/impressum/` | 308 |
| `/sitemap/` | `/sortiment/` | 308 |
| `/app/download/<id>/Preisliste+0326.pdf` | `/downloads/schakes-bier-preisliste-2026-03.pdf` | 307 (target changes with each list) |

Also redirected: the prototype's product URLs (`/sortiment/<photo-name>/`) and the removed commerce routes.
All redirects are covered by `tests/e2e/site.spec.ts`.

## Domain: nothing is assumed

The new domain is unconfirmed. Neither `getränke-bayreuth.de` nor `getraenke-bayreuth.de` could be shown
to belong to the client (no website, no search-index entry, registry not queried). The code contains no
domain: the origin comes from `NEXT_PUBLIC_SITE_URL`, validated in `lib/config.ts`.

| Rule | Implementation |
| --- | --- |
| One place | Canonicals, sitemap, robots, JSON-LD ids and URLs, Open Graph all read `siteOrigin` |
| No guessing | A production build without the variable fails; non-https, paths, credentials, ports, `workers.dev` and placeholder TLDs are rejected |
| Never from the request | The Host header is not used anywhere |
| Umlaut domains | May be entered in Unicode; the Punycode form is used technically. Google treats both as equivalent. Pick one host (with or without `www`) and redirect the other |

An exact-match domain is not a ranking advantage by itself. The reason to move would be branding and
memorability, weighed against the risk below.

## Two scenarios

**A. Stay on schakesbier.de.** Lowest risk. Only the URL map below applies. Recommended unless the business
is really being renamed.

**B. Move to the new domain.** Needs control of the old domain's DNS. Then:

1. Launch the new site on the new domain with the redirects from this repository.
2. On the old domain, 301 every old URL to its **specific** new equivalent (table below), not to the homepage.
   One hop only: old URL → final new URL.
3. Keep the old domain registered and redirecting for at least a year, preferably permanently.
4. Search Console: verify both domains as Domain properties in the same account, submit the new sitemap,
   then use the Change of Address tool (domain-level moves only; needs the homepage redirect in place).
5. Update Google Business Profile website URL, directory listings and social profiles to the new domain.
6. Do not touch MX, SPF, DKIM or DMARC of the old domain while mail still runs on it.

If the client does **not** control the old domain: no redirects are possible. Then keep the old site online
with a visible link to the new one for as long as possible, update every citation by hand, and expect the
new domain to start without inherited signals.

Rankings normally fluctuate for some weeks after a domain change even when everything is done correctly.

## Migration steps

1. Before the switch: export Search Console data for the current property (top queries, top pages), note
   current rankings for "Getränkelieferdienst Bayreuth", "Getränkeheimdienst Bayreuth", "Schake's Bier".
2. Deploy to staging, crawl it (for example with Screaming Frog) for broken links and redirect chains.
3. Switch DNS. Verify each row of the redirect map with `curl -I` against the live domain.
4. Submit `/sitemap.xml` in Search Console; request indexing of `/` and `/sortiment/`.
5. Update the Google Business Profile: website URL, hours, phone. NAP must match the site exactly:
   Schake's Bier, Teichweg 14, 95448 Bayreuth, 0921 800 254 32.
6. Watch coverage and 404 reports for four weeks. Add redirects for any old URL that still receives traffic.

## Expectations and risks

- The old site had 9 URLs; the new one has 283 indexable pages. Product pages target long-tail queries
  (brand + pack + Bayreuth) that the old site could not rank for.
- 199 product pages have no photo and share a similar layout. They are not thin (unique price, pack, unit
  price, article number), but photos and a sentence of real description per product would strengthen them.
- Jimdo URLs outside the sitemap (image and download paths) may exist. Check server logs or Search Console
  after launch.
- Rankings usually fluctuate for a few weeks after a platform change even with correct redirects.

## Later improvements

Real photos and a short owner story for local relevance; a Google Business Profile link once the profile
URL is confirmed; FAQ structured data if Google shows it for this type of site; a page per regional brand if
search demand justifies it.
