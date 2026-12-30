# Architecture

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, React 19, TypeScript 5) | Static prerendering now, server features available for Phase 2 |
| Styling | Tailwind CSS 4, tokens in `app/globals.css` | One source for the design system |
| Motion | `motion` for interactive parts, CSS for reveals | See `MOTION-SYSTEM.md` |
| Hosting | Cloudflare Workers via `@opennextjs/cloudflare`, worker `shakes` | Edge delivery, no servers to run |
| Data | Validated JSON committed to the repository | No database is justified for a price list that changes a few times a year |
| Tests | vitest, Playwright, axe-core | `QA-REPORT.md` |

Every page is prerendered at build time: about 300 static outputs (274 article pages, 7 category pages, 6 collections, 11 further pages). The worker
serves them and applies redirects and headers. There is no runtime data fetch, no API route with side
effects, no cookie, no session.

## Directory map

```
app/                    Routes. layout.tsx (metadata, JSON-LD), sitemap.ts, robots.ts,
                        search-index.json/route.ts (static search index)
components/
  home/                 Hero, Showcase (flip carousel), Sections, DeliveryBlock
  shop/                 ShopClient, FilterPanel, filters.ts, ProductCard, ProductDetail, ProductGallery
  sections/             DeliveryMap, DeliveryChecker, AreaExplorer, EnquiryComposer, PageHero, ContactCTA
  layout/               Header, MobileMenu, SearchOverlay, Footer, Providers
  ui/                   Button, Reveal (server), RevealObserver, Parallax, Form, FAQAccordion
  visual/               ProductPhoto, ProductVisual, Scene
  seo/                  JsonLd
data/
  catalogue/            variants.json, import-report.json, image-map.json
  categories.ts         Seven categories, tones, tile compositions
  product-images.json   Generated image manifest
lib/
  config.ts             Validated public origin and environment (NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SITE_ENV)
  features.ts           Feature flags and the slot for confirmed delivery terms
  catalogue/            types, repository, formatting, search (typo-tolerant)
  shortlist/            Merkliste model: parsing, totals in cents, text and mailto
  enquiry.ts            Business enquiry draft
  planner.ts            Beverage planner logic (feature off)
  analytics.ts          Event abstraction, no provider, off
  site.ts               Business facts, delivery areas, postcode check, mailto helper
scripts/                import-pricelist.mjs, prepare-product-images.mjs, generate-og-image.mjs
sources/schakesbier.de/ Archived official pages and the price list PDF
tests/                  unit/ (vitest), e2e/ (Playwright + axe)
docs/                   This documentation
```

## Catalogue data flow

```
Preisliste.pdf ──pdftotext──▶ scripts/import-pricelist.mjs ──▶ data/catalogue/variants.json
                                                              └▶ import-report.json
assets/product-photos ──▶ scripts/prepare-product-images.mjs ──▶ public/products/*.webp
                                                              └▶ data/product-images.json
image-map.json (article number → photo)
            │
            ▼
lib/catalogue/local-repository.ts  implements  CatalogueRepository
            │
            ▼
lib/catalogue/index.ts   export const catalogue        ◀── the only import the UI uses
```

`CatalogueRepository` (`all`, `bySlug`, `byArticleNumber`, `family`, `inCategory`, `brands`, `related`,
`meta`) is the seam for Phase 2: a database-backed implementation replaces `LocalCatalogueRepository` in one
line and no component changes. Client components never import the full data set; they receive
`VariantSummary` objects as props or fetch `/search-index.json` on demand.

## Rendering decisions

| Concern | Decision |
| --- | --- |
| Catalogue list | Server passes 274 summaries to one client component. Filtering, sorting and search run in memory. 24 cards per step |
| URL state | `history.replaceState` writes filters. A small `ParamsBridge` inside `Suspense` reads `useSearchParams`, so the page stays static and the list is not remounted |
| Header search | Loaded with `next/dynamic` on first open; the index is fetched then, cached in memory |
| Scroll reveals | Server components plus CSS. No per-element hydration |
| Images | Plain `<img>` with `srcset` over three pre-built WebP sizes. The Next image optimiser is off (`images.unoptimized`), so no image worker is needed |
| Fonts | `next/font`, self-hosted, `display: swap` |
| Forms | None that submit. The e-mail composer builds a `mailto:` link in the browser |

## Configuration

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_ENV=production` | Opens `robots.txt`, removes `noindex` meta and `X-Robots-Tag`, hides preview-only notes on legal pages. Anything else is treated as staging |
| `NEXT_PUBLIC_SITE_URL` | The confirmed public origin, for example `https://www.example.de`. **Required for production**: the build fails without it or with an invalid value. Optional on previews (defaults to `http://localhost:3000`); set it to the preview URL if social previews should work there |
| `NEXT_STATIC_EXPORT=1` | Optional static export to `/out` (`npm run build:static`). Redirects and headers from `next.config.ts` do not apply there, and the order endpoint cannot run there |
| `ORDER_WEBHOOK_URL` (secret, runtime) | Target for order requests from `/bestellung/` (`app/api/bestellung/route.ts`). Unset = the form shows phone and email instead. See `docs/ORDER-WEBHOOK.md` |
| `ORDER_WEBHOOK_SECRET` (secret, runtime) | **Required** (≥ 32 chars): sent as `X-SV-Webhook-Token` (n8n Header Auth); also keys the `X-SV-Signature` HMAC. Without it the form fails closed |

The only secrets are the two webhook values above, set as Cloudflare Worker secrets (never in the repository). Nothing needs a `.env` file.

## Redirects and headers

Defined in `next.config.ts` (HTML responses through the worker) and `public/_headers` (static assets, which
Cloudflare serves without invoking the worker). Both were verified in `wrangler dev`.

## Commands

```bash
npm run dev               # local development
npm run build             # Next build
npm run cf:build          # OpenNext build for Cloudflare
npm run preview           # OpenNext build + local worker
npm run typecheck && npm run lint
npm test                  # 44 unit tests
npm run test:e2e          # build + 153 browser tests
npm run catalogue:import  # rebuild the catalogue from the PDF
npm run images            # rebuild product images
npm run og                # rebuild the social preview image
```

## Order requests

Merkliste (localStorage, IDs + quantities) → `/bestellung/` (`components/order/OrderForm.tsx`) → `POST /api/bestellung/` (the only server route). The route validates (`lib/order/model.ts`), recalculates every amount from the catalogue, renders the owners' email (`lib/order/email.ts`) and posts it once to the n8n workflow "E-Mail direkt" (`lib/order/webhook.ts`), which answers 200 only after SMTP accepted the email. No queue, no automatic retry. Nothing is stored server-side. Details and payload: `docs/ORDER-WEBHOOK.md`.

## Module boundaries

| Module | May import | Must not |
| --- | --- | --- |
| `lib/catalogue`, `lib/shortlist`, `lib/enquiry`, `lib/planner` | each other, `data/` | React, browser APIs (pure, unit-tested) |
| `lib/config`, `lib/features`, `lib/site` | – | anything request-dependent |
| `components/*` | `lib/*`, `data/*` | the raw catalogue JSON (only through `lib/catalogue`) |
| Client components | `VariantSummary` props or `/search-index.json` | the full repository |

Client-side storage: one key, `schakes-merkliste:v1`, written only after the visitor saves an article.
View mode, filters and comparison live in the URL or in memory.

## Known trade-offs

- **Deep links to filtered catalogue views**: the page is static, so the filter is applied on hydration. A
  small inline script hides the result list until then, so the unfiltered list never shows (tested).
- **CSP uses `'unsafe-inline'` for scripts** (not for style elements any more), see `SECURITY-AUDIT.md`.
- **Catalogue changes need a deploy.** That is intended for Phase 1 and is what Phase 2 replaces.
- **RSC payload duplicates content in the HTML**: the homepage document is about 400 KB uncompressed, 39 KB gzipped.
