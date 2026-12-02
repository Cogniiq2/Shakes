# Rollback plan

## What can be rolled back, and to what

| Level | Target | When |
| --- | --- | --- |
| A | Previous deployment of the new site | A bad release after launch |
| B | The old Jimdo site | The new site must come down entirely |
| C | Repository state | A bad commit before deployment |

## Preserved states

| State | Where |
| --- | --- |
| Prototype before this release | Branch `prototype-baseline` (commit `79211c0`) |
| Earlier default branch | `claude/elegant-dirac-jcdl13`, untouched by this work |
| Official source documents | Branch `source-documents`, merged into `phase1-production` |
| State before the second round (Merkliste, categories, SEO) | Branch `phase1-baseline-2026-12-02` (commit `ae55fe1`) |
| This release | Branch `phase1-production` |

No history was rewritten and no branch was deleted or force-pushed.

**Do not roll production back to `prototype-baseline`.** It contains the simulated checkout and forms.
It exists for reference and comparison only.

## A. Roll back a deployment (minutes)

Cloudflare keeps previous versions of a worker.

1. Dashboard → Workers & Pages → `shakes` → Deployments → select the last good version → Rollback.
   Or: `npx wrangler deployments list` then `npx wrangler rollback <version-id>`.
2. Check `/`, `/sortiment/`, one product page and `/kontakt/`.
3. Revert the faulty commit in git (`git revert <sha>`), so the next deploy does not bring it back.

The site is static and has no database, so a rollback loses no data.

## B. Return to the Jimdo site (DNS change, up to the TTL)

Precondition: the Jimdo contract and site are still active. Keep them for at least four weeks after launch.

1. Restore the web DNS records from the zone export taken before launch (`LAUNCH-CHECKLIST.md`, step 4).
2. Leave MX, SPF, DKIM and DMARC records alone.
3. Wait for the TTL (300 s if lowered as planned), then check the site and send a test e-mail.
4. In Search Console, expect the old URLs to return; the redirects only exist on the new site.

## C. Roll back in the repository

- Single change: `git revert <sha>` and push. Never rewrite published history.
- Catalogue: `data/catalogue/variants.json` is versioned. `git checkout <sha> -- data/catalogue` restores a
  previous price list; run `npm test`, then commit.
- Images: same for `public/products` and `data/product-images.json`.

## Triggers

Roll back level A without discussion if any of these appear after a release: wrong prices or deposits,
a page that cannot be loaded, contact links that do not work, the site becoming indexable on staging or
non-indexable on production, a security header missing.

## After a rollback

Write down what happened and why, add a test that would have caught it, and only then deploy again.
