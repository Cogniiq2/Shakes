# SEO and migration

## On-page state

| Item | Implementation |
| --- | --- |
| Titles | Unique per page, template `%s | Schake's Bier Bayreuth`; product pages "Name Gebinde" |
| Descriptions | Unique per page; product pages include price, deposit and article number |
| Canonicals | Every page, with trailing slash, on `https://www.schakesbier.de` |
| Headings | Exactly one `h1` per page (tested), ordered headings |
| Sitemap | `/sitemap.xml`: 9 pages + 274 product pages |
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
