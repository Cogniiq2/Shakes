# Security audit

Scope: the repository and local builds (`next start`, `wrangler dev`). Testing was non-destructive and ran
only against local environments. No production or third-party system was probed. This is an engineering
review, not a penetration test or certification, and it does not claim the application is free of
vulnerabilities.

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
| Content-Security-Policy | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` |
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

- **`'unsafe-inline'` in `script-src` and `style-src`.** Next.js emits inline bootstrap scripts on
  prerendered pages, and nonces would force every page to render dynamically. With no user-generated
  content, no third-party origin allowed and no form target, the practical exposure is small, but the CSP
  does not stop an inline-script injection if one were found. Phase 2 moves to nonces.
- **HSTS has no `includeSubDomains` and no `preload`.** Deliberate: sub-domains and the mail setup of
  `schakesbier.de` have not been inspected. Raise it only after the whole domain is confirmed HTTPS-only.
- **Header behaviour on Cloudflare was verified locally, not on a deployed worker.** Re-check with
  `curl -I` on the staging URL (`LAUNCH-CHECKLIST.md`).

## Privacy-relevant behaviour (verified by test)

- No request to any other origin on `/`, `/sortiment/`, `/kontakt/`.
- No cookies, nothing in `localStorage` or `sessionStorage`.
- The postcode check, the search and the e-mail composer run entirely in the browser.

## Recommendations before launch

1. Enable Cloudflare's managed TLS with "Always use HTTPS" and a minimum TLS version of 1.2.
2. Protect the Cloudflare account and the GitHub organisation with two-factor authentication; restrict who
   can push to the deploy branch.
3. Enable Dependabot or Renovate alerts on the repository.
4. Keep SPF, DKIM and DMARC of the mail domain untouched when changing DNS (`LAUNCH-CHECKLIST.md`).
5. Decide on repository visibility (S11).
