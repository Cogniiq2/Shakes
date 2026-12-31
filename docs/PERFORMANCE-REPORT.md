# Performance report

## How it was measured

- Lighthouse (current release via `npx lighthouse`), headless Chromium, against `next start` on the same
  machine, built with `NEXT_PUBLIC_SITE_ENV=production`.
- Mobile runs use Lighthouse defaults: simulated slow 4G and 4× CPU slowdown. Desktop runs use `--preset=desktop`.
- One run per page and form factor. Scores move by a few points between runs.
- **These are lab results on a local server.** There is no CDN, no real network and no field data. INP cannot
  be measured in the lab; Total Blocking Time is reported as its proxy. Core Web Vitals from real visitors
  will only exist after launch.

## Targets

| Metric | Target |
| --- | --- |
| LCP | ≤ 2.5 s |
| INP | ≤ 200 ms (field) |
| CLS | ≤ 0.1 |
| Lighthouse performance | mobile ≥ 90, desktop ≥ 95 |
| Lighthouse accessibility, best practices, SEO | ≥ 95 |

## Results

| Page | Form factor | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Transfer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 120 ms | 663 KB |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | 1183 KB |
| `/sortiment/` | mobile | 96 | 100 | 100 | 100 | 0.9 s | 0 | 220 ms | 865 KB |
| `/sortiment/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | 1043 KB |
| product page | mobile | 93 | 100 | 100 | 100 | **3.0 s** | 0 | 110 ms | 412 KB |
| product page | desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 | 0 ms | 653 KB |
| `/privatkunden/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 80 ms | 452 KB |
| `/privatkunden/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | 670 KB |
| `/firmen-gastronomie/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 140 ms | 437 KB |
| `/firmen-gastronomie/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 20 ms | 633 KB |
| `/liefergebiet/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 110 ms | 340 KB |
| `/liefergebiet/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | 413 KB |
| `/ueber-uns/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 100 ms | 526 KB |
| `/ueber-uns/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | 600 KB |
| `/kontakt/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 90 ms | 335 KB |
| `/kontakt/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0.003 | 10 ms | 410 KB |
| `/impressum/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 110 ms | 328 KB |
| `/impressum/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | 407 KB |

Every score target is met on all 18 runs.

### The one miss: LCP on mobile product pages

The simulated LCP is 3.0 s (3.0–3.4 s across runs and products), above the 2.5 s target, although the score
stays at 88–93. The LCP element is the product photo: 33 KB, in the initial HTML, `fetchpriority="high"`.
In the unthrottled trace it paints at 0.24 s.

A second measurement with **applied** throttling (`--throttling-method=devtools`, where the network and CPU
are really slowed instead of modelled) gives:

| Page | Perf | LCP | TBT |
| --- | --- | --- | --- |
| product page | 91 | 2.1 s | 310 ms |
| `/` | 83 | 2.1 s | 550 ms |
| `/sortiment/` | 86 | 2.2 s | 420 ms |

So with real throttling LCP is inside the target on all three, and the weak spot moves to main-thread time.
The honest summary: LCP is probably fine on real phones, JavaScript execution on slow phones is the
remaining cost, and neither statement is proven until field data exists.

## Final images, price list 01/2027 and order requests (2026-12-30)

Lighthouse, production build, local `next start` (mobile unless noted). `/bestellung/` and `/merkliste/` score 66 for SEO by design: both are `noindex`.

| Page | Perf | A11y | BP | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` (two runs) | 88 / 97 | 100 | 100 | 1.1 s | 0 | 200–490 ms (sandbox CPU noise) |
| `/bestellung/` | 96 | 100 | 100 | 0.9 s | 0.001 | 240 ms |
| `/bestellung/` desktop | 100 | 100 | 100 | 0.3 s | 0.005 | 10 ms |
| `/merkliste/` | 92 | 100 | 100 | 0.9 s | 0 | 360 ms |
| `/sortiment/wasser/` | 95 | 100 | 100 | 1.0 s | 0 | 260 ms |
| `/sortiment/bionade-litschi-12x0-33l/` | 98 | 100 | 100 | 2.0 s | 0 | 120 ms |
| `/liefergebiet/` | 94 | 100 | 100 | 0.9 s | 0 | 280 ms |

The loading placeholders of Merkliste and order form now reserve the height of the empty state (CLS 0.058 → 0). The order route is the only server-rendered path; every page stays prerendered.

## Second product image import (2026-12-28)

Production build, `next start`, Lighthouse (current), local machine.

| Page | Mobile perf / a11y / BP / SEO | Mobile LCP · TBT · CLS | Desktop perf · CLS |
| --- | --- | --- | --- |
| `/` | 100 / 100 / 100 / 100 (rerun; first run 92, TBT noise) | 1.1 s · 80 ms · 0 | – |
| `/sortiment/` | 99 / 100 / 100 / 100 | 1.1 s · 110 ms · 0 | 100 · 0 |
| `/sortiment/?kategorie=bier` | 99 / 100 / 100 / 100 | 1.1 s · 130 ms · 0.011 | 100 · 0.043 |
| `/sortiment/bier/` | 100 / 100 / 100 / 100 | 0.9 s · 90 ms · 0 | – |
| `/sortiment/wasser/` | 100 / 100 / 100 / 100 | 0.9 s · 80 ms · 0 | – |
| `/sortiment/eku-hell-20x0-5l/` | 99 / 100 / 100 / 100 | 2.0 s · 80 ms · 0 | – |

The small CLS on filtered catalogue URLs (0.01–0.04, limit 0.1) comes from the results header moving when the URL
filter is applied after hydration, not from images (image boxes have fixed aspect ratios). Worth fixing in a later
round by rendering the filtered list on the server. 143 × 3 new WebP variants are served from the asset store; the
worker bundle is unchanged.

## Product image import (2026-12-27)

Production build, `next start`, Lighthouse (current), throttled mobile profile and desktop preset, local machine.

| Page | Mobile perf / a11y / BP / SEO | Mobile LCP · TBT · weight | Desktop perf |
| --- | --- | --- | --- |
| `/` | 99 / 100 / 100 / 100 (two reruns; a first run scored 89 with TBT 430 ms, noise) | 1.1 s · 120–150 ms · 737 KB | 100 |
| `/sortiment/` | 99 / 100 / 100 / 100 | 0.9 s · 140 ms · 932 KB | 100 |
| `/sortiment/wasser/` | 99 / 100 / 100 / 100 | 0.9 s · 130 ms · 534 KB | – |
| `/sortiment/bier/` | 100 / 100 / 100 / 100 | 0.9 s · 80 ms · 567 KB | 100 |
| `/sortiment/?kategorie=limonaden-cola` (grid) | 99 / 100 / 100 / 100 | 0.9 s · 140 ms · 1392 KB | – |
| `/sortiment/frankenbrunnen-spritzig-12x0-7l/` | 99 / 100 / 100 / 100 | 2.0 s · 90 ms · 546 KB | – |

CLS 0 everywhere. Cards load the 600 px variant (about 30 KB each, lazy below the first row); product pages use
`srcset` with 600/1000/1600 px. New images add 162 static files (54 × 3 variants, 9.0 MB total on disk, served
from the asset store, not the worker); worker bundle unchanged at 1.33 MB gzip.

## Rebrand round (2026-12-15)

Production build (`NEXT_PUBLIC_SITE_ENV=production`, origin `https://getraenkeservice-bayreuth.de`), `next start`,
Lighthouse (current) with the default throttled mobile profile and the desktop preset, one run each, local machine.

| Page | Mobile perf / a11y / BP / SEO | Mobile LCP · TBT | Desktop perf |
| --- | --- | --- | --- |
| `/` | 94 / 100 / 100 / 100 | 1.1 s · 290 ms | 100 |
| `/sortiment/` | 98 / 100 / 100 / 100 | 0.9 s · 160 ms | 100 |
| `/sortiment/bayreuther-hell-20x0-5l/` | 99 / 100 / 100 / 100 | 1.7 s · 140 ms | 100 |
| `/liefergebiet/` | 99 / 100 / 100 / 100 | 0.9 s · 110 ms | 100 |
| `/veranstaltungen/` | 95 / 100 / 100 / 100 | 0.9 s · 260 ms | 100 |
| `/kontakt/` | 99 / 100 / 100 / 100 | 0.9 s · 110 ms | – |
| `/ueber-uns/` | 99 / 100 / 100 / 100 | 0.9 s · 100 ms | – |

CLS 0 everywhere. Local lab numbers; field data after launch decide. Worker bundle: 1.32 MB gzip (Cloudflare limit for
the free plan is 3 MB).

## Second round (after Merkliste, list view, comparison, category and collection pages)

Same method, one run each, production-mode build with a placeholder origin.

| Page | Form factor | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Transfer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | 99 | 100 | 100 | 100 | 1.0 s | 0 | 130 ms | 710 KB |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | 1205 KB |
| `/sortiment/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 90 ms | 826 KB |
| `/sortiment/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | 1072 KB |
| `/sortiment/bier/` (category) | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 100 ms | 544 KB |
| `/sortiment/bier/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | 685 KB |
| article page | mobile | 93 | 100 | 100 | 100 | **3.2 s** | 0 | 80 ms | 468 KB |
| `/auswahl/fuer-zuhause/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 110 ms | 527 KB |
| `/firmen-gastronomie/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 130 ms | 453 KB |
| `/liefergebiet/` | mobile | 97 | 100 | 100 | 100 | 0.9 s | 0 | 200 ms | 355 KB |
| `/merkliste/` | mobile | not measured (run aborted twice with a Lighthouse navigation error) | 100 | 100 | 66 (noindex by design) | – | – | – | 454 KB |

The new features did not cost performance: homepage transfer rose by about 50 KB. The article-page LCP
finding from the first round is unchanged and still open (simulated 3.0–3.4 s, 2.1 s with applied
throttling).

**Budgets to hold** (mobile, transferred): homepage ≤ 800 KB, catalogue ≤ 900 KB, article page ≤ 500 KB,
JavaScript per page ≤ 260 KB, CLS 0, Lighthouse mobile performance ≥ 90.

## What changed the numbers

| Change | Effect |
| --- | --- |
| Removed three.js, react-three-fiber and the WebGL story | About 600 KB less JavaScript on the homepage |
| Removed cart, checkout and account code | Smaller shared bundle |
| Hero headline and lede no longer animate | Mobile homepage LCP 7.3 s → 4.5 s in the first measurement |
| Removed the whole-page fade | LCP 4.5 s → 1.0 s. The fade made the browser skip the real LCP element |
| Scroll reveals as server markup + CSS + one observer | TBT 800 ms → about 200 ms on the homepage |
| Three image sizes with `srcset` | Homepage transfer 1246 KB → 663 KB on mobile |
| `content-visibility: auto` below the first section | Less layout and paint work at load; fewer lazy images fetched |
| Catalogue no longer remounts when URL filters sync | `/sortiment/` mobile LCP 4.8 s → 1.0 s |
| Header search and its index load on first use | 134 KB not fetched on a normal visit |

First mobile homepage measurement of this release, before these changes: performance 57, LCP 7.3 s, TBT 800 ms.

## Page weight (mobile homepage, transferred)

About 663 KB: images roughly 390 KB, JavaScript 240 KB, fonts 58 KB, HTML 40 KB, CSS 17 KB.

## Remaining opportunities

1. **JavaScript on the homepage.** The header, hero parallax, carousel and delivery checker all hydrate at
   load. Deferring the carousel until it nears the viewport would cut main-thread time further.
2. **RSC payload.** The catalogue page ships 274 summaries twice (HTML and hydration data), about 357 KB
   uncompressed. Server-side filtering would remove it at the cost of a dynamic route.
3. **Photos.** Several source photos are low resolution; better sources would also compress better.
4. **After launch.** Enable Cloudflare compression (Brotli) and HTTP/3, check Core Web Vitals in Search
   Console after four weeks, and re-run this matrix against the deployed staging URL before go-live.

## Worker CPU limit (found 16 Dec 2026 on Cloudflare)

The account runs on the Workers Free plan (10 ms CPU per request). `open-next.config.ts` configures no incremental
cache, so the Worker re-renders every prerendered page on every request (`x-nextjs-cache: MISS`).

Observed on both Workers with the same build (`shakes` version #17 and `shakes-preview`):

- 7-day log of `shakes`: 12 of 159 invocations ended in `exceededCpu`.
- 36 sequential page requests: 23 × 200, 10 × 500, 3 × 503 ("Worker exceeded resource limits") on each Worker.
  After a CPU kill the same isolate answers 500 for a short time (OpenNext cache `get` in the stack), then recovers.
- Freshly deployed Worker: RSC prefetch requests failed for the first minutes.

Real visitors would see intermittent error pages and failed client-side navigation. This is a launch blocker.

Fix prepared on branch `fix/opennext-static-assets-cache` (not merged): OpenNext's read-only static-assets
incremental cache with cache interception serves the prerendered HTML and RSC data from the Worker's own assets.
No R2, no KV, no cost. Locally (`wrangler dev`) the response time per page drops from about 75–150 ms to about
17–25 ms; `noindex` and `robots.txt` are unchanged. To be verified on `shakes-preview` under the real CPU limit
before it goes into a release. The alternative is the Workers Paid plan (higher CPU limit), which costs money.

**Merged 2026-12-31** into `phase1-production` (`open-next.config.ts`). Verified locally in the Workers runtime with
the production build: pages are served from the cache (no render, no "Failed to set" errors), response time per
page about 7–16 ms instead of 23–82 ms without the cache; security headers, canonical, robots and redirects
unchanged (`RELEASE.md` section 4). Note: the cache files are copied into the assets by OpenNext's
`populateCache` step, which `opennextjs-cloudflare deploy`/`upload` run automatically – a bare `wrangler deploy`
after `build` would skip it and fall back to rendering. Real CPU time can only be measured on Cloudflare:
check the staging logs for `exceededCpu` before the release. No paid plan needed.

## Cold starts and the order API (2026-12-31, after the staging metrics)

Staging (version `6a35443b`, 102 invocations): 0 % errors, CPU P99 19 ms. The cache fix covers pages, client
navigation data and prefetch segments. What still loaded the 4.5 MB Next server bundle was the **order API** and
**unknown URLs (404)**; the first such request in a fresh isolate cost 140–300 ms (order) and 260 ms (404) locally,
about 25× the documented 10 ms. On a low-traffic site the order is usually the first request in its isolate that
needs the server, so the checkout was the most exposed request – and production also gets constant bot probes
(404s).

Fix without a paid plan: own Worker entry `worker/index.ts` (wraps OpenNext's entry). `POST /api/bestellung/`
runs `lib/order/handler.ts` directly (same function as the Next route); unknown URLs get the prerendered 404 page
after OpenNext's routing (redirects and cache keep priority). Measured locally in the Workers runtime:

| Request | Before (cold isolate) | After (cold isolate) | Warm |
| --- | --- | --- | --- |
| Order (incl. webhook round trip) | 140–300 ms | 40 ms | 13 ms |
| Unknown URL (404) | 260 ms | 12 ms | 8–10 ms |
| Cached page | 7–20 ms | unchanged | unchanged |

Parsing a cache entry costs ≤ 2.2 ms even for the 1 MB catalogue entry; redirect matching (163 rules in
production) is cached by OpenNext and negligible. Remaining risk: a cold isolate's first cached page; observe
`exceededCpu` in Workers → Metrics after launch. Next lever if needed (not done, larger change): serve the
prerendered HTML as static assets so the Worker is not invoked at all for pages.
