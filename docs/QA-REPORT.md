# QA report

State: branch `phase1-production`, staging build (`npm run build`), Chromium via Playwright 1.63.

## Final images, price list 01/2027 and order requests (2026-12-30)

| Check | Result |
| --- | --- |
| TypeScript, ESLint | clean |
| Unit tests (vitest) | 105 passed: catalogue = price list 01/2027 (276 rows, regression values read from the rendered PDF), delivery terms exactly as printed, order model/email/webhook (validation, honeypot, server-side prices, HTML escaping, HMAC signature, failure handling), image provenance for all three import batches |
| Price list cross-check | every one of 276 rows compared between `pdftotext -layout` (importer) and an independent `pdftotext -raw` extraction: price, deposit, pack type – 0 mismatches |
| E2E (Playwright, desktop + Pixel 7, staging build) | 269 passed, 3 skipped, 0 failed; new: Merkliste → order form (required fields, focus on first error, live fee by postcode, request carries only IDs and quantities, success clears the Merkliste), "fee on request" beyond 10 km, unconfigured webhook keeps all input, API checks (origin, content type, validation, honeypot, too fast, rate limit, GET 405), axe WCAG 2.2 AA on `/bestellung/` |
| Webhook end to end (local) | real form submission on desktop and mobile → local capture server: signature valid, idempotency key = order reference, totals recalculated on the server (127,00 + 18,50 deposit + 2,50 fee = 148,00 €), Merkliste cleared |
| Email rendering | checked at 760 px and 390 px (fluid layout, Outlook fixed-width fallback, buttons wrap, price-per-unit column hidden on phones) |
| Images | 30 new cutouts and all 252 photos reviewed side by side for consistency; 4 Bionade outlines removed |

Screenshots: `docs/screenshots/merkliste-desktop.webp`, `bestellung-desktop.webp`, `bestellung-mobile.webp`, `bestellung-danke-desktop.webp`, `bestell-email-desktop.webp`, `bestell-email-mobile.webp`, `bestell-email-hinweise.webp`, `images3-sheet.webp`.

## Second product image import (2026-12-28)

| Check | Result |
| --- | --- |
| Package integrity | 206 files: SHA-256 matches the index for every file, all readable, every article exists, none already illustrated |
| Visual review | 177 candidate files on labelled contact sheets; group shots and suspected watermarks at full size; 143 accepted, 29 rejected with reason |
| Output review | All 143 processed images on white and ivory (`docs/screenshots/images2-sheet-*.webp`) |
| Existing photos | 80 earlier photos (all output files) and their manifest entries byte-identical |
| TypeScript, ESLint | clean |
| Unit tests | 83 passed (new: each of the 143 images belongs to exactly its article, including the duplicate article number 4912; provenance complete) |
| E2E (Playwright, desktop + Pixel 7) | 259 passed, 3 skipped by design, two consecutive full runs; axe WCAG 2.2 AA on 17 routes |
| Broken images / failed requests | none on 19 checked page views |
| Visual QA | catalogue grids (beer, water, juices, lemonades, gastro, wine), list view, category pages, product pages (group shot, two-variety pair, small original, Höllensprudel, cropped Kondrauer, ID-mapped Plassenburg 4912), desktop and mobile (`docs/screenshots/images2-*.webp`) |

Fixed during the round: the product-page caption said "Einzelflasche" also for group shots and the klar/trüb pair; it
now reads "Abbildung beispielhaft (Flasche, ggf. mit Glas der Marke)…". The image pipeline no longer upscales small
originals, and the product page never shows a photo larger than its native pixel height.

## Product image import (2026-12-27)

| Check | Result |
| --- | --- |
| Visual review of the source images | All 106 manufacturer files reviewed on labelled contact sheets against article, variety, fill size, material and label; 54 accepted, 48 rejected with reason (`ASSET-MANIFEST.md`) |
| File integrity | SHA-256 of every imported original matches the package index |
| Output review | All 54 processed images reviewed on white and ivory backgrounds (`docs/screenshots/images-import-sheet-*.webp`) |
| Existing photos | 26 existing outputs (78 files) and their manifest entries byte-identical |
| TypeScript, ESLint | clean |
| Unit tests | 82 passed (new: every new image belongs to exactly its article, has provenance, comes from a manufacturer; article 4912 gets no image) |
| E2E (Playwright, desktop + Pixel 7) | 259 passed, 3 skipped by design (keyboard/hover tests on mobile), two consecutive full runs. Includes axe WCAG 2.2 AA on 17 routes and the sitemap/canonical check of all 298 URLs |
| Broken images / failed requests | none on 17 checked page views (category, grid, list, product pages, homepage; desktop and mobile) |
| Visual QA | `docs/screenshots/images-*.webp` |

Defects found and fixed: the bookmark button on product cards (catalogue grid and collection pages) sat outside its
corner and covered the "Aus …" badge on mobile, because the button's base class `relative` overrode the `absolute`
passed in (present since the Merkliste release). Also a timing race in the carousel drag test (3 of 16 repeated runs
failed on mobile before the fix, 30 of 30 passed after): the test now waits for network idle and a stable stage position.

## Rebrand round (2026-12-15)

| Check | Result |
| --- | --- |
| TypeScript, ESLint | clean |
| Unit tests (vitest) | 80 passed (new: postcode zones city / surrounding / unconfirmed / invalid, confirmed delivery terms, company data, no invented fee zones or working days) |
| E2E (Playwright, desktop + Pixel 7) | 239 passed, 3 skipped by design (keyboard and hover tests on mobile). Includes axe WCAG 2.2 AA on 17 routes incl. `/veranstaltungen/`, header fit at 320 px, legacy redirects, sitemap/canonical/title checks for all 298 URLs, old-data absence (old e-mail, Teichweg, old hours, Instagram) |
| Catalogue | 274 articles unchanged, 7 categories, 6 collections; all reachable without JS |
| Host redirects | Verified with `next start` and `wrangler dev`: legacy hosts → one 308 to the new origin with path mapping (see `DOMAIN-MIGRATION.md`) |
| Repo search | No "Schake's Bier", Teichweg, old e-mail, old phone format or Instagram outside history, migration notes, the import script's source reference and the historic PDF |
| Screenshots | `docs/screenshots/rebrand-*.webp` |

Defects found and fixed in this round: logo accessible name (label-in-name), header overflow at 320 px, amber
contrast on the light special-request card, map labels clipped at the edges, e-mail breaking mid-word in the footer,
dark-hero header on `/veranstaltungen/`, redirect catch-all dropping the trailing slash.

## Automated results (second round, 2026-12-02)

| Suite | Command | Result |
| --- | --- | --- |
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | Pass, 0 warnings |
| Unit and data validation | `npm test` | 71 of 71 pass |
| Browser, desktop 1440×900 and mobile (Pixel 7) | `npm run test:e2e` | 229 pass, 3 skipped, 0 fail |
| Production build | `npm run build` | about 300 static pages |
| Production guard | build with `NEXT_PUBLIC_SITE_ENV=production` and no URL | Fails as intended |

First round for comparison: 44 unit, 155 browser tests.

The three skips are intentional and conditional (viewport-specific). No test was weakened, disabled or
stubbed. Tests corrected because the test itself was wrong are named in the commit history; in this round:
the scroll helper stopped before the real page end once sections rendered lazily, and a Punycode literal
in a new test was mistyped.

**Defects the new tests found and that were fixed:** eight article pages shared a title with their Glas/PET
or Gastro twin; the menu button left the screen on phones 400–480 px wide after the Merkliste icon was
added (and again below 360 px); a URL-sync callback reset catalogue filters after every change.

### Added coverage in this round

| Area | Checks |
| --- | --- |
| Merkliste | Nothing stored before saving; add, quantity, totals in cents (goods and deposit separately), notice text, mail draft content, clearing removes the storage key; tampered storage ignored; removed articles and changed prices reported; long lists fall back to copy |
| Catalogue | List view in the URL, comparison dialog with all rows and highlighted litre price, shared filter link never shows unfiltered results, back button restores the category, typo search |
| SEO | Every sitemap URL: 200, self-canonical, unique title, description; all 274 articles linked from category pages without JavaScript; filter URLs canonical to the catalogue; Merkliste noindex; planner 404 |
| Config | Nine invalid production origins rejected, IDN to Punycode, staging defaults |
| Security | Storage payloads, mailto header injection, URL parameter payload, stricter style CSP |
| Header | All controls inside the viewport at 320, 360, 390, 412, 430, 480 px |
| Carousel | Rapid overlapping inputs, vertical gesture does not change the slide |
| Flags | Planner, reviews, analytics off; delivery terms neutral while unconfirmed |

### What the browser tests cover

| Area | Checks |
| --- | --- |
| Every route | Status 200, exactly one visible `h1`, no console error, no failed request, no horizontal scroll, nothing left invisible after scrolling |
| No simulated commerce | `/warenkorb`, `/bestellen`, `/konto` (and sub-paths) redirect; no cart, checkout, login or "sent" wording on any page; no links to those routes |
| Legacy URLs | Eight redirects return 308 and land on 200; the old PDF path delivers a PDF |
| Security | CSP, HSTS without preload/includeSubDomains, nosniff, frame denial, referrer and permissions policy, no `X-Powered-By`; no third-party request; no cookies or web storage; script payload in URL parameters is inert |
| Indexing | Staging is noindex by header, meta and robots; sitemap has 274 product URLs, all canonical; JSON-LD parses and contains no rating |
| Catalogue | 274 items, 24 per page, load more; search by article number, brand, three umlaut spellings, no-result state; filter state in the URL survives reload; shared link restores state; mobile filter sheet focus and Escape; PDF downloads |
| Product page | Price, deposit, unit price, article number; `tel:` and prefilled `mailto:`; wine shows "kein Pfand ausgewiesen" and never 0,00 €; pack variants linked |
| Carousel | Buttons, arrow keys, Home/End, direct selection, wrap-around, drag, no vertical page movement, `touch-action: pan-y`, no autoplay over 6 s, reduced-motion mode, link to product |
| Delivery area | Four postcode outcomes with the non-binding note; map text alternative; town highlight |
| Search overlay | Focus on open, results, Escape, focus returns to the trigger |
| Contact | Composer sends no network request and shows no success claim; phone, e-mail, hours and address match the price list |
| Links | Every internal link found on the ten main pages returns 200 |
| 404 | Unknown paths and unknown product slugs return status 404 |

## Accessibility (WCAG 2.2 AA)

Automated: axe-core with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` on eleven page states,
the carousel in all five colour worlds, the open search and the open mobile menu, each on desktop and mobile.
**0 violations.** Lighthouse accessibility is 100 on all measured pages.

Found and fixed during this work:

| Issue | Fix |
| --- | --- |
| Accent text `#A86F25` and grey `#676B64` below 4.5:1 on light surfaces | Tokens darkened to `#8A5918` and `#5C605A` |
| Large decorative numerals and a muted headline line below 3:1 | Colours raised |
| Logo link: accessible name did not contain its visible text | `aria-label` removed, hidden suffix added |
| Logo link shorter than 44 px on mobile | Minimum height 44 px |
| Product cards started at `h3` under an `h1` | Hidden `h2` added |
| Page content behind an open menu or search stayed reachable | `inert` while an overlay is open |
| Marquee of brand names moved without a pause control | Replaced by a static list |

Manual checks done: keyboard path through header, search, catalogue filters, carousel and composer; skip
link; visible focus ring; reduced-motion behaviour; 200 % zoom at 1280 px without loss of content.

**Not done, and not replaceable by automation:** testing with real screen readers (VoiceOver, NVDA, TalkBack)
and with users. Automated tools find roughly a third to a half of accessibility problems. This is not a
conformance statement.

## Responsive check

A script loaded ten routes at twelve widths (320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440,
1920) and looked for horizontal overflow and elements extending past the viewport: **0 of 120 combinations**
showed either. One layout issue it surfaced, a category tile title colliding with bottles at 1024–1280 px,
was fixed. Full-page screenshots of the homepage, catalogue and product page were reviewed by eye at 390 and
1440 px.

## Cross-browser

Only Chromium was available in this environment. **Safari (iOS, macOS) and Firefox were not tested.**
The features with the highest risk there: `content-visibility`, the `inert` attribute, 3D transforms in the
carousel, `dvh` units. All have fallbacks or broad support, but this needs a real-device pass before launch.

## Cloudflare runtime

`wrangler dev` (workerd) served the OpenNext build locally: all page types returned 200, unknown paths 404,
redirects 308, security headers present on HTML and on static assets, PDF and images delivered.
No remote deployment was made: this environment has no Cloudflare credentials, by design.

## Known issues and limits

| # | Item | Severity |
| --- | --- | --- |
| Q1 | Simulated LCP on mobile product pages is 3.0 s (target 2.5 s); 2.1 s with applied throttling | Low |
| Q2 | Fixed in the second round: shared filter links no longer show unfiltered results | – |
| Q3 | 199 of 224 product families have no photo | Content |
| Q4 | Safari, Firefox and real devices untested | Medium, before launch |
| Q5 | No screen-reader test | Medium, before launch |
| Q6 | Legal data incomplete, source conflicts open, image rights unverified | Launch blockers, see `CLIENT-CONFIRMATION-REQUIRED.md` |
| Q7 | German copy not yet approved by the client | Before launch |
| Q8 | Competitor sites, Google documentation and the client's live site could not be opened from the build environment; research is search-index level | Medium, verify by hand |
| Q9 | Structured data not run through Google's Rich Results Test (needs a public URL) | Before launch |
