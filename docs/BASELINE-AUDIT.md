# Baseline audit (prototype before this release)

Baseline commit `79211c0`, preserved as branch `prototype-baseline`. Measured with `next start` and Playwright
(Chromium, local machine, uncompressed bytes).

## What the prototype was

A polished frontend demo: 44 hand-entered products, drawn-then-photographed bottles, a WebGL scroll story,
and a complete but simulated shop (cart in localStorage, checkout, account, forms with success states).

## Findings

| # | Finding | Severity | Resolution in this release |
| --- | --- | --- | --- |
| B1 | `/warenkorb`, `/bestellen`, `/konto` returned 200 and showed a working-looking checkout that sent nothing | Critical (misleading) | Code removed, routes redirect |
| B2 | Contact and lead forms showed "sent" without any backend | Critical (misleading) | Replaced by tel/mailto and an e-mail composer |
| B3 | Catalogue held 44 of 274 price-list items, prices typed by hand, some "auf Anfrage" | High | Full import from the PDF with validation tests |
| B4 | Rating 4.9 / 16 shown and usable for structured data, source unverified | High | Removed everywhere |
| B5 | Delivery promise "1–2 Werktage" and other terms stated as fact although official sources disagree | High | Neutral wording, question passed to client |
| B6 | `npm audit`: 17 vulnerabilities, 2 critical (incl. `next` 16.0.0–16.4.4) | High | Production deps now 0; 7 remain in build tooling |
| B7 | No security headers beyond two in `_headers`; no CSP, no HSTS | Medium | Full header set for HTML and assets |
| B8 | No staging protection: robots allowed everything | Medium | noindex by default, opt-in production flag |
| B9 | 520svh pinned WebGL story duplicated the hero's job, pulled ~600 KB of three.js, hijacked a long scroll distance | Medium | Removed; one user-controlled carousel instead |
| B10 | Delivery map was a hand-drawn sketch with an invented river and motorway | Medium | Projected from WGS84 coordinates |
| B11 | No automated tests, no lint configuration | Medium | vitest, Playwright, axe, ESLint |
| B12 | Small accent text `#A86F25` on ivory had 3.8:1 contrast | Medium (WCAG 1.4.3) | Darkened to `#8A5918` (5.4:1) |
| B13 | Legal pages were placeholders; privacy text described a cart in localStorage | Medium | Rewritten to match the real architecture; open items flagged |
| B14 | Facebook link pointed to an unverified profile | Low | Removed |

## Baseline measurements

| Page | Viewport | LCP | CLS | Requests | Transfer (uncompressed) | JS | Images |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | 1676 ms | 0 | 34 | 2371 KB | 779 KB | 926 KB |
| `/` | desktop | 1720 ms | 0 | 58 | 2827 KB | 807 KB | 1251 KB |
| `/sortiment/` | mobile | 1280 ms | 0 | – | 1724 KB | – | – |
| product page | mobile | ~220 ms | 0 | – | – | – | – |
| `/liefergebiet/` | mobile | – | – | – | ~1122 KB | – | – |
| `/kontakt/` | mobile | – | – | – | ~1107 KB | – | – |

These are unthrottled local numbers and are not comparable to the Lighthouse figures in
`PERFORMANCE-REPORT.md`. The like-for-like comparison there is page weight: the homepage went from 2371 KB
uncompressed to about 660 KB transferred on mobile.

No horizontal overflow and no console errors were found in the baseline.
