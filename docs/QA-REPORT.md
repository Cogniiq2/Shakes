# QA report

State: branch `phase1-production`, staging build (`npm run build`), Chromium via Playwright 1.63.

## Automated results

| Suite | Command | Result |
| --- | --- | --- |
| Type check | `npm run typecheck` | Pass |
| Lint (ESLint, `eslint-config-next`) | `npm run lint` | Pass, 0 warnings |
| Unit and data validation | `npm test` | 44 of 44 pass |
| Browser, desktop 1440×900 and mobile (Pixel 7) | `npm run test:e2e` | 155 pass, 3 skipped, 0 fail |
| Production build | `npm run build` | 289 static pages |
| Cloudflare build | `npm run cf:build`, `wrangler deploy --dry-run` | Pass |

The three skips are intentional and conditional: two tests apply only to mobile and one only to desktop.
No test was weakened, disabled or stubbed to obtain a pass. Two tests were corrected during the work because
the test itself was wrong (it typed before the page was interactive, and it counted PDF rows with a pattern
that spanned line breaks); both are described in the commit history.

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
| Q2 | A shared link to a filtered catalogue view shows the unfiltered list until the page hydrates | Low |
| Q3 | 199 of 224 product families have no photo | Content |
| Q4 | Safari, Firefox and real devices untested | Medium, before launch |
| Q5 | No screen-reader test | Medium, before launch |
| Q6 | Legal data incomplete, source conflicts open, image rights unverified | Launch blockers, see `CLIENT-CONFIRMATION-REQUIRED.md` |
| Q7 | German copy not yet approved by the client | Before launch |
