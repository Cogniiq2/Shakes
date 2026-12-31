# Deployment architecture

Status: 16 Dec 2026, verified against the live Cloudflare configuration. The website is **not launched**: no
custom domain is attached, nothing is indexable, the nameservers are unchanged.

`<sub>` below stands for the account's workers.dev subdomain (not written here on purpose).

## 1. Two Workers, one codebase

| | Staging | Production |
| --- | --- | --- |
| Worker | `shakes-preview` | `shakes` |
| Source branch | `phase1-production` | `release` |
| Build command | `npx opennextjs-cloudflare build --env preview` | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy --env preview` | `npx opennextjs-cloudflare upload` (uploads a version, never activates it) |
| Build variables | none | `NEXT_PUBLIC_SITE_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://getraenkeservice-bayreuth.de` |
| Activation | automatic on every push | manual promotion of an identified version only |
| `WORKER_SELF_REFERENCE` | → `shakes-preview` | → `shakes` |
| workers.dev | on: `https://shakes-preview.<sub>.workers.dev` | **off** |
| Version URLs | off | **off** until Cloudflare Access protects them (section 4) |
| Custom domain | never | `getraenkeservice-bayreuth.de` after launch approval only |
| Indexing | `noindex, nofollow` (header and meta), `robots.txt: Disallow: /` | indexable, canonical origin `https://getraenkeservice-bayreuth.de` |

Both Workers build from the same repository and the same `wrangler.jsonc`. The `preview` environment in
`wrangler.jsonc` produces the Worker name `shakes-preview` and its own self-reference; `services` is not inherited
by Wrangler environments, which is why it is repeated there.

Why two Workers and not one: canonical URLs, robots rules and `noindex` are compiled into the bundle at build time
(`lib/config.ts`, `app/robots.ts`, `next.config.ts`). A staging build can therefore never be promoted to production
by mistake, because it lives in another Worker, and the production build variables exist only on the production
Worker's build settings.

## 2. Effective configuration (verified)

- `wrangler.jsonc` read with Wrangler 4.170.0 `unstable_readConfig`:
  - top level → name `shakes`, `workers_dev: false`, `preview_urls: false`, self-reference `shakes`;
  - `--env preview` → name `shakes-preview`, `workers_dev: true`, `preview_urls: false`, self-reference `shakes-preview`.
  Both keep `main: .open-next/worker.js`, assets `.open-next/assets` (binding `ASSETS`), compatibility date
  `2026-09-25`, flags `nodejs_compat`, `global_fetch_strictly_public`.
- `wrangler deploy --dry-run` and `wrangler versions upload --dry-run` list the same bindings.
- Cloudflare API, after the first staging deployment: `shakes-preview` binds `WORKER_SELF_REFERENCE → shakes-preview`;
  `shakes` binds `WORKER_SELF_REFERENCE → shakes`.
- Workers Builds: `shakes` has exactly one trigger (branch `release`); `shakes-preview` has exactly one trigger
  (branch `phase1-production`). Neither has wildcard, preview-branch or pull-request builds.

Observed behaviour to remember:

- `wrangler deploy` applies `workers_dev` and `preview_urls` from the config. `wrangler versions upload` does
  **not** change them. The production pipeline only uploads, so its routes were switched off in the dashboard as
  well; the explicit `false` in `wrangler.jsonc` keeps a manual `wrangler deploy` from switching them back on.
- `wrangler versions deploy` (promotion) does not change routes.

## 3. Production build output (verified locally, never uploaded)

A local production build with the two variables produced:

- `<link rel="canonical">` on every page → `https://getraenkeservice-bayreuth.de/…`
- `robots` meta `index, follow` (Merkliste `noindex, follow`), no `X-Robots-Tag: noindex`
- `robots.txt`: `Allow: /`, `Sitemap: https://getraenkeservice-bayreuth.de/sitemap.xml`
- `sitemap.xml`: every `<loc>` on `https://getraenkeservice-bayreuth.de`
- JSON-LD (`LocalBusiness`, `WebSite`, `Product`, `BreadcrumbList`): all identifiers on the official origin
- no `workers.dev` and no `schakesbier.de` URL anywhere in the output
- host redirects for `www.getraenkeservice-bayreuth.de`, `schakesbier.de`, `www.schakesbier.de` compiled in

Known defect (not changed here): `og:url` on sub-pages is the home page URL instead of the page's own URL.

## 4. Protecting production release candidates

A production-configured version is indexable on **any** hostname that serves it. There is no host check in the
application; the canonical URL points to the official domain, but that is not access control.

Current state:

- `shakes` has no public hostname: workers.dev off, version URLs off, no route, no custom domain.
- Cloudflare Access (Zero Trust) is **not enabled** on the account. Production release candidates therefore cannot
  yet be inspected safely, and no production-configured version has been uploaded.

To enable inspection of release candidates (owner action, then one config change):

1. Enable Zero Trust on the account (Free plan, up to 50 users). This is an account-level step for the owner.
2. Worker `shakes` → Access → *Protect this Worker behind Access* → **Previews only**, policy: allow the named
   e-mail addresses. Scope is this one Worker; the later public domain stays open.
3. Switch version URLs on for `shakes` (dashboard → Settings → Domains & Routes → Version URLs → Enable) and set
   `"preview_urls": true` at the top level of `wrangler.jsonc` in the same change.
4. Verify: an anonymous request to a version URL is redirected to the Access login; a signed-in request reaches the
   site.

Do not use "All traffic" for production: it would also lock the public domain after launch.

## 5. Branch isolation

| Push to | Builds | Result |
| --- | --- | --- |
| `phase1-production` | `shakes-preview` only | staging deployed automatically |
| `release` | `shakes` only | production version uploaded, **not** active |
| any other branch | nothing | — |

`release` must be protected on GitHub; not yet done (section 9 lists the required settings).

Enforced in the repository as well (2026-12-31): `scripts/guard-build.mjs` runs before every `next build`, also inside
`opennextjs-cloudflare build`, and reads the Workers Builds variables `WORKERS_CI` / `WORKERS_CI_BRANCH`:
a production build (`NEXT_PUBLIC_SITE_ENV=production`) only from `release` and only for
`https://getraenkeservice-bayreuth.de`; `release` never as a non-production build; unknown branch → stop.
The dashboard settings in `RELEASE.md` section 1 remain required; the guard makes a misconfiguration fail loudly.

## 6. Release procedure

1. Finish the work on `phase1-production`; run `npm run test:all`.
2. Review `https://shakes-preview.<sub>.workers.dev`.
3. Client and owner approve the staging state.
4. Record the exact approved commit: `git rev-parse origin/phase1-production`.
5. Fast-forward `release` to that commit, no force-push:
   `git fetch origin && git push origin <approved-sha>:refs/heads/release`
   (refused if `release` is not an ancestor, which is what we want).
6. The production build runs on `shakes` and uploads a version. Nothing becomes active.
7. Read the new version ID and its commit: dashboard → `shakes` → Deployments → Versions, or the build log
   (`Worker Version ID: …`). Confirm the build used the approved commit.
8. Open the protected version URL (requires section 4).
9. Check: canonical, `og:url`, `robots.txt`, `sitemap.xml` on the official origin; no `noindex`; prices; contact
   links; legal pages; mobile.
10. Record the currently active deployment and version:
    `npx wrangler deployments status --name shakes`.
11. Obtain explicit deployment approval for that version ID.
12. Promote exactly that version:
    `npx wrangler versions deploy <version-id>@100% --name shakes --message "release <sha>" -y`
    (dashboard: `shakes` → Deployments → the version → Deploy).
13. Smoke test: `/`, `/sortiment/`, a product page, `/kontakt/`, `/robots.txt`, `/sitemap.xml`, response headers.
14. If a critical check fails, roll back (section 7).

Never promote "the latest" version without reading its ID and commit.

## 7. Rollback

| What | How | Restores |
| --- | --- | --- |
| Worker application version | `npx wrangler versions deploy <previous-version-id>@100% --name shakes -y` or `npx wrangler rollback <previous-version-id> --name shakes -m "<reason>"`; dashboard: Deployments → previous version → Deploy | code and build-time config of that version, within seconds |
| Worker routes / custom domain | dashboard → `shakes` → Settings → Domains & Routes | which hostnames reach the Worker |
| Build settings | dashboard → Worker → Settings → Build (branch, commands, variables) | future builds only |
| Environment configuration | revert the `wrangler.jsonc` commit (`git revert`), then redeploy | bindings and routes on the next deploy |
| DNS | registrar / Cloudflare zone, see `DOMAIN-MIGRATION.md` and the private DNS backup | name resolution, after TTL |
| External resources / future databases | their own backups and migrations | not covered by a Worker rollback |

A Worker version rollback restores only the Worker. It does not undo DNS, build settings, routes or external data.

Syntax verified with Wrangler 4.170.0 (`wrangler versions deploy --help`, `wrangler rollback --help`).

## 8. Build credentials

Both Workers currently build with the account's existing build token "bolagio-cafe build token". It is account-wide
(Workers Scripts, KV, R2, D1, Queues and more on the account; Workers Routes, SSL and Email Routing on every zone), has
no expiry, and also builds other Workers in the account. It must not be revoked or rotated without moving those
Workers first.

Recommended (requires the owner's approval, as it creates new credentials):

- one build token per project: "shakes build token" for both Shakes Workers, or one each for `shakes` and
  `shakes-preview` if staging and production must be revocable separately;
- permissions: Account → Workers Scripts Write, Account Settings Read; User → User Details Read, Memberships Read.
  No zone permissions while no route or custom domain is deployed from the pipeline (custom domains are attached in
  the dashboard);
- an expiry date and a calendar reminder to renew;
- then switch the two triggers to the new token. Cloudflare cannot restrict a token to a single Worker script, so a
  per-project token limits *what* it can do and lets it be revoked alone; it cannot limit *which* Worker it touches.

## 9. Open items

- Enable Zero Trust and Access for `shakes` version URLs (section 4) before any production-configured upload.
- Protect `release` on GitHub: Settings → Rules → Rulesets → New branch ruleset, target `release`:
  restrict deletions, block force pushes, require linear history. Bypass: repository admins.
- Runtime CPU limit: **fixed 2026-12-31** (static-assets incremental cache merged, see `PERFORMANCE-REPORT.md`).
  Confirm on `shakes-preview` under the real Free-plan limit (`RELEASE.md` section 2, step 3).
- Own Worker entry `worker/index.ts` (`wrangler.jsonc` → `main`): order API and 404 without loading the Next
  server (CPU limit, see `PERFORMANCE-REPORT.md`). It mirrors `.open-next/worker.js`; `@opennextjs/cloudflare` is
  pinned (1.21.2) – compare both files on every OpenNext update. The build writes
  `worker/build-env.generated.json` (production/staging), because `NEXT_PUBLIC_*` exist only at build time.
- Compatibility flag `fetch_redirect_error` is set permanently in `wrangler.jsonc` (both environments): the order
  webhook uses `redirect: "error"`, so a redirect from the n8n URL is rejected without contacting the target.
- Dedicated build token (section 8).
