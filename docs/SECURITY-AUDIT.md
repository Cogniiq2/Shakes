# Security audit

Scope: the repository and local builds (`next start`, `wrangler dev`). Testing was non-destructive and ran
only against local environments. No production or third-party system was probed. This is an engineering
review, not a penetration test or certification, and it does not claim the application is free of
vulnerabilities.

## Rebrand round (2026-12-15)

- New input surface: the "Wunschgetränk" composer. Like the other composers it only builds a `mailto:` draft or copies
  text; nothing is sent from the site. Subject lines are stripped of CR/LF/TAB and length-limited; the body is
  length-limited; the link is dropped above 1,900 characters (copy fallback). Covered by E2E (no network request, no
  success message).
- Host-based redirects read the Host header only to choose a redirect for three fixed legacy hosts; destinations are
  constant (the configured origin), so there is no open redirect. Canonicals and other URLs never use the Host header.
- No IONOS identifiers, credentials or secrets in the repository or the site (searched).
- `npm audit --omit=dev`: 0 vulnerabilities. Full tree: 7 advisories (4 moderate, 3 high) in development tooling only
  (`ws` via the local Workers runtime, `terser`); not shipped. Fixing them changes much of the lockfile, so it belongs
  in a separate dependency-update change with a full re-test.
- HSTS unchanged (no `includeSubDomains`, no `preload`).
- Known limit: on Cloudflare, static files are served from the asset store before the worker runs, so files such as
  `/og.jpg` on a legacy host return 200 instead of a redirect. HTML pages and the old download URL do redirect. PDFs
  carry `X-Robots-Tag: noindex`. Optional hardening: a zone-level redirect rule in the old zone.

## Attack surface

Phase 1 is a static site. There is no database, no login, no session, no cookie, no form that submits, no
file upload, no server-side handling of user input, no third-party script, no secret. The realistic risks
are supply chain, misconfiguration, content injection through data files, and misleading content.

## Findings and status

| # | Area | Finding | Severity | Status |
| --- | --- | --- | --- | --- |
| S1 | Dependencies | Baseline had 17 advisories, 2 critical, including `next` 16.0.0–16.4.4 | High | **Fixed.** `next` 16.4.6, three.js stack removed. `npm audit --omit=dev`: 0 |
| S2 | Dependencies (build tooling) | 7 advisories remain (3 moderate, 4 high) in `wrangler`, `miniflare`, `@opennextjs/cloudflare`, `@opennextjs/aws`, `terser`, `@node-minify/terser`, `ws` | Low in context | **Open, accepted.** These run on the developer or CI machine, not in the worker. The offered fix is a breaking downgrade. Re-check on each tooling update |
| S3 | Secrets | Scan of all 19 commits on all branches for key patterns (AWS, GitHub, Google, Slack, JWT, private keys, generic `secret=`/`token=`) and for sensitive file names | – | **None found.** No rotation or history rewrite needed |
| S4 | Headers | Only `nosniff` and `Referrer-Policy` on assets, nothing on HTML | Medium | **Fixed**, see below |
| S5 | Misleading UI | Simulated checkout and forms reported success without sending anything | High (trust, consumer law) | **Fixed.** Removed |
| S6 | Indexing of staging | Preview builds were indexable | Medium | **Fixed.** noindex by header, meta and robots unless `NEXT_PUBLIC_SITE_ENV=production` |
| S7 | Injection through JSON-LD | Catalogue strings were written into `<script>` with `JSON.stringify` only | Low | **Fixed.** `components/seo/JsonLd.tsx` escapes `<` |
| S8 | URL parameters | Filter state comes from the query string | Low | **Mitigated.** `filtersFromParams` whitelists category, brand, sort, material and deposit values, limits `q` to 80 characters; React escapes output. Covered by unit and e2e tests with a script payload |
| S9 | External links | `target="_blank"` links | Low | All carry `rel="noopener noreferrer"` |
| S10 | Old routes | `/warenkorb`, `/bestellen`, `/konto` | Medium | **Fixed.** 308 redirects, tested including sub-paths |
| S11 | Public repository | The repository is public and contains the client's price list and archived pages | Info | Content is already public on schakesbier.de. Decide whether the repo should be private |
| S12 | E-mail address exposure | Address is in `mailto:` links | Info | Accepted: it is the published contact address. Spam filtering is the mail provider's job |

## Response headers

HTML responses (`next.config.ts`), verified in `wrangler dev`:

| Header | Value |
| --- | --- |
| Content-Security-Policy | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` |
| Strict-Transport-Security | `max-age=15552000` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | camera, microphone, geolocation, payment, usb, sensors and topics disabled |
| Cross-Origin-Opener-Policy / Resource-Policy | `same-origin` |
| X-Robots-Tag | `noindex, nofollow` outside production |
| X-Powered-By | removed |

Static assets (`public/_headers`): `nosniff`, `X-Frame-Options`, `Referrer-Policy`, HSTS,
`Permissions-Policy`, `Cross-Origin-Resource-Policy`, long-lived caching for hashed files.

### Residual risks, stated plainly

- **`'unsafe-inline'` in `script-src`.** Next.js emits inline bootstrap scripts on prerendered pages whose
  content differs per page. Nonces would force every page to render dynamically; hashes would need one
  header per page, generated at build time, which the worker's static routing does not support today.
  **Styles were tightened in this round:** inline `<style>` elements are now forbidden (`style-src 'self'`);
  only style attributes remain allowed, which the animation library needs and which cannot run script. With no user-generated
  content, no third-party origin allowed and no form target, the practical exposure is small, but the CSP
  does not stop an inline-script injection if one were found. Phase 2 moves to nonces.
- **HSTS has no `includeSubDomains` and no `preload`.** Deliberate: sub-domains and the mail setup of
  `schakesbier.de` have not been inspected. Raise it only after the whole domain is confirmed HTTPS-only.
- **Header behaviour on Cloudflare was verified locally, not on a deployed worker.** Re-check with
  `curl -I` on the staging URL (`LAUNCH-CHECKLIST.md`).

## Second review (after Merkliste, comparison, category pages)

| # | Area | Finding | Status |
| --- | --- | --- | --- |
| S13 | Local storage | The Merkliste reads data a user or another script could have altered | **Mitigated.** `parseStored` accepts only ids matching `^[a-z0-9-]{1,80}$`, clamps quantities to 1–99, caps 60 entries and 20 kB, drops duplicates and unknown shapes. Values are rendered as text by React. Unit and browser tests include a script payload |
| S14 | `mailto:` construction | User text flows into subject and body | **Mitigated.** Both are `encodeURIComponent`-encoded; line breaks are stripped from subjects; a test asserts no `cc`/`bcc`/`to` parameter can be injected. The recipient is fixed |
| S15 | Open redirects | New routes and the origin setting | **None.** All redirect targets are fixed internal paths; the origin is never taken from the request; `absoluteUrl` rejects anything that is not an internal path |
| S16 | Domain configuration | A wrong or preview domain could become canonical | **Mitigated.** Build-time validation, tested with nine invalid values |
| S17 | Inline script for filter links | One new inline script (`dataset.shopPending`) | Static string, no user input. Covered by the existing `script-src` |
| S18 | Exposed files | `.env`, `.git`, `package.json`, `wrangler.jsonc`, data and source folders, source maps | **Not served** (404). No source maps are emitted |
| S19 | Build-tool advisories | 7 remain (wrangler, miniflare, @opennextjs/cloudflare, @opennextjs/aws, terser, @node-minify/terser, ws) | **Open.** Assessed, not dismissed: they affect the local dev server and build machine (a malicious page or network peer could attack `wrangler dev`; terser can leak source through source maps, which are not emitted here). None of this code is in the deployed worker. Mitigation: do not expose `wrangler dev` to a network, build in CI, update when fixed versions exist. `npm audit fix --force` would downgrade the toolchain and is not applied |
| S20 | Third parties | Analytics abstraction added | No provider, no request. Test still asserts zero third-party requests and zero cookies |
| S21 | Clipboard | "Copy" buttons | Write-only, user-initiated; nothing is read from the clipboard |

Reference used for the checklist: OWASP Top 10 categories (injection, security misconfiguration, vulnerable
components, integrity failures) as far as they apply to a static site without authentication.

## Privacy-relevant behaviour (verified by test)

- No request to any other origin on `/`, `/sortiment/`, `/kontakt/`.
- No cookies. Nothing in `localStorage` or `sessionStorage` on a normal visit; one key appears only after the
  visitor saves an article to the Merkliste and is removed by "Merkliste leeren".
- The postcode check, the search and the e-mail composer run entirely in the browser.

## Recommendations before launch

1. Enable Cloudflare's managed TLS with "Always use HTTPS" and a minimum TLS version of 1.2.
2. Protect the Cloudflare account and the GitHub organisation with two-factor authentication; restrict who
   can push to the deploy branch.
3. Enable Dependabot or Renovate alerts on the repository.
4. Keep SPF, DKIM and DMARC of the mail domain untouched when changing DNS (`LAUNCH-CHECKLIST.md`).
5. Decide on repository visibility (S11).
