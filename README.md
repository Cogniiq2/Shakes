# Schake's Bier – Website (Phase 1)

Public information site for **Schake's Bier**, Getränkeheimdienst, Teichweg 14, 95448 Bayreuth.
The complete range of the official price list (274 articles, valid from 01.03.2026) with prices, deposit
and unit prices, a delivery-area check, and contact by phone or e-mail.

**Phase 1 has no cart, no checkout, no account and no form that submits.** Orders are placed by phone or
e-mail. The ordering platform and admin are planned as Phase 2 (`docs/PHASE-2-ADMIN-BLUEPRINT.md`).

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
| `npm test` | 44 unit and catalogue validation tests |
| `npm run test:e2e` | Build, then 150+ browser, redirect, security and accessibility tests |
| `npm run test:all` | Everything above |
| `npm run cf:build` | OpenNext build for Cloudflare Workers |
| `npm run preview` | OpenNext build and local worker runtime |
| `npm run catalogue:import` | Rebuild the catalogue from the price list PDF (needs `pdftotext`) |
| `npm run images` | Rebuild product images from `assets/product-photos` |
| `npm run og` | Rebuild the social preview image |

## Deployment (Cloudflare Workers via OpenNext)

Configuration: `wrangler.jsonc` and `open-next.config.ts`. The worker is named **`shakes`**; the
`WORKER_SELF_REFERENCE` binding must carry the same name.

| Setting | Value |
| --- | --- |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Node version | 22 |
| `NEXT_PUBLIC_SITE_ENV` | `production` on the live site only. Every other build is served `noindex` |

All pages are prerendered. No database, no R2 cache, no secrets.

**Do not deploy to the client's domain without explicit approval.** See `docs/LAUNCH-CHECKLIST.md`.

## Where things are

| Need | Location |
| --- | --- |
| Business facts (address, hours, delivery areas, postcodes) | `lib/site.ts` |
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
| `phase1-production` | This release |
| `prototype-baseline` | The earlier prototype with simulated shop. Reference only, never deploy |
| `source-documents` | Archived official pages and price list |

## Status

Technically ready for a staging deployment. **Not ready for public launch** until the items marked as
blockers in `docs/CLIENT-CONFIRMATION-REQUIRED.md` are resolved: legal data for the Impressum, the
contradiction between price list and service page on delivery terms, usage rights for product photos, and
approval of the German copy.
