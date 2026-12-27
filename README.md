# Getränkeservice Schake & Volz – Website (Phase 1)

Public information site for **Getränkeservice Schake & Volz** (Getränkeservice Schake und Volz GmbH, Esbachgraben 3,
95463 Bindlach), a beverage delivery service for Bayreuth and the surrounding area. Successor of "Schake's Bier".
Company data: `lib/business.ts`. Delivery terms and zones: `lib/delivery.ts`. Domain move: `docs/DOMAIN-MIGRATION.md`.
The complete range of the official price list (274 articles, valid from 01.03.2026) with prices, deposit
and unit prices, a delivery-area check, and contact by phone or e-mail.

**Phase 1 has no cart, no checkout, no account and no form that submits.** Orders are placed by phone or
e-mail. Visitors can save articles to a local Merkliste, compare them and send the list as an e-mail draft. The ordering platform and admin are planned as Phase 2 (`docs/PHASE-2-ADMIN-BLUEPRINT.md`).

## Getting started

Requires Node 22 (`.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run build` / `npm start` | Production build and local server |
| `npm run typecheck`, `npm run lint` | Static checks |
| `npm test` | 80 unit and catalogue validation tests |
| `npm run test:e2e` | Build, then about 240 browser, SEO, security and accessibility tests |
| `npm run test:all` | Everything above |
| `npm run cf:build` | OpenNext build for Cloudflare Workers |
| `npm run preview` | OpenNext build and local worker runtime |
| `npm run catalogue:import` | Rebuild the catalogue from the price list PDF (needs `pdftotext`) |
| `npm run images` | Rebuild product images from `assets/product-photos` (provenance: `SOURCES-2026-12.json`; gaps: `docs/IMAGE-GAPS.md`) |
| `npm run brand` | Rebuild logo sprite, favicon and logo files from `assets/brand/` |
| `npm run og` | Rebuild the social preview image |

## Deployment (Cloudflare Workers via OpenNext)

Two Workers from this one repository. Full procedure, verification results and rollback:
`docs/DEPLOYMENT-ARCHITECTURE.md`.

| | Staging `shakes-preview` | Production `shakes` |
| --- | --- | --- |
| Branch | `phase1-production` | `release` |
| Build command | `npx opennextjs-cloudflare build --env preview` | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy --env preview` | `npx opennextjs-cloudflare upload` (never activates) |
| `NEXT_PUBLIC_SITE_ENV` | not set (always `noindex`) | `production` |
| `NEXT_PUBLIC_SITE_URL` | not set | `https://getraenkeservice-bayreuth.de` |
| Activation | automatic | manual promotion of an identified version |

Configuration: `wrangler.jsonc` (production at the top level, staging as environment `preview`) and
`open-next.config.ts`. `WORKER_SELF_REFERENCE` must name the Worker it is deployed to; each environment sets its own.
The build variables live only in the production Worker's build settings, never in the repository.

All pages are prerendered. No database, no secrets.

**Do not promote a production version or attach a domain without explicit approval.** See
`docs/DEPLOYMENT-ARCHITECTURE.md` and `docs/LAUNCH-CHECKLIST.md`.

## Where things are

| Need | Location |
| --- | --- |
| Business facts (address, hours, delivery areas, postcodes) | `lib/site.ts` |
| Public domain and environment | `lib/config.ts` (from `NEXT_PUBLIC_SITE_URL`) |
| Feature switches and confirmed delivery terms | `lib/features.ts` |
| Editorial collections | `data/collections.ts` |
| Merkliste logic | `lib/shortlist/model.ts` |
| Catalogue data | `data/catalogue/variants.json` (generated, do not edit by hand) |
| Photo ↔ article mapping | `data/catalogue/image-map.json` |
| Categories and their colours | `data/categories.ts` |
| Redirects and security headers | `next.config.ts`, `public/_headers` |
| Design tokens | `app/globals.css` |
| Official source documents | `sources/schakesbier.de/` |

## Documentation

| Document | Content |
| --- | --- |
| `docs/PROJECT-SCOPE.md` | What Phase 1 is and is not |
| `docs/COMPETITIVE-INTELLIGENCE.md`, `COMPETITIVE-GAP-MATRIX.md` | Competitor findings and gaps (evidence in `docs/research/`) |
| `docs/CONVERSION-STRATEGY.md`, `COMMERCIAL-OFFER-STRATEGY.md` | Customer paths, offer proposals for the client |
| `docs/SEO-KEYWORD-MAP.md`, `SEO-ARCHITECTURE.md`, `LOCAL-SEO-GROWTH-PLAN.md` | Keyword-to-page map, indexing rules, local plan |
| `docs/ANALYTICS-STRATEGY.md` | Measurement design (switched off) |
| `docs/PHOTOGRAPHY-ART-DIRECTION.md` | Shot list and specifications |
| `docs/PHASE-2-INTEGRATION-ROADMAP.md` | How ordering and admin attach to this code |
| `docs/BASELINE-AUDIT.md` | State of the prototype before this release |
| `docs/CREATIVE-DIRECTION.md` | Palette, type, imagery, voice |
| `docs/MOTION-SYSTEM.md` | Animation inventory and rules |
| `docs/CATALOGUE-VALIDATION.md` | Import, reconciliation, how to load a new price list |
| `docs/ASSET-MANIFEST.md` | Photos, rights status, shot list |
| `docs/ARCHITECTURE.md` | Structure, data flow, decisions |
| `docs/PHASE-2-ADMIN-BLUEPRINT.md` | Ordering platform and admin design |
| `docs/SECURITY-AUDIT.md` | Findings, headers, residual risks |
| `docs/SEO-MIGRATION.md` | Metadata, structured data, redirect map |
| `docs/PERFORMANCE-REPORT.md` | Lighthouse results and method |
| `docs/QA-REPORT.md` | Test results, accessibility, known issues |
| `docs/CLIENT-CONFIRMATION-REQUIRED.md` | Open questions for the client, launch blockers |
| `docs/LAUNCH-CHECKLIST.md` | Steps to go live |
| `docs/ROLLBACK-PLAN.md` | How to undo a release |

## Branches

| Branch | Content |
| --- | --- |
| `phase1-production` | Development and staging (`shakes-preview`) |
| `release` | Approved production state; builds Worker `shakes` (upload only) |
| `phase1-baseline-2026-12-02` | State before the second round |
| `prototype-baseline` | The earlier prototype with simulated shop. Reference only, never deploy |
| `source-documents` | Archived official pages and price list |

## Status

Technically ready for a staging deployment. **Not ready for public launch** until the items marked as
blockers in `docs/CLIENT-CONFIRMATION-REQUIRED.md` are resolved: the legal entity and domain questions, legal data for the Impressum, the
contradiction between price list and service page on delivery terms, usage rights for product photos, and
approval of the German copy.
