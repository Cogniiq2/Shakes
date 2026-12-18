# Domain migration: schakesbier.de → getraenkeservice-bayreuth.de

Status 2026-12-15. Nothing in this document has been executed. DNS is unchanged; nothing is deployed to either domain.
Both domains are registered at IONOS (client statement). No IONOS identifiers or credentials belong in this repository.

## 1. Decision: canonical host

**Recommendation: `https://getraenkeservice-bayreuth.de` (without www).**

| | Apex (recommended) | www |
| --- | --- | --- |
| Length in print, on the vehicle, on the phone | shorter | 4 characters longer |
| Cloudflare Workers custom domain | works on the apex when the zone is on Cloudflare | works |
| Cookie scoping | irrelevant (the site sets no cookies) | irrelevant |
| If DNS had to stay at IONOS | apex cannot CNAME to a worker | www could CNAME, but Workers still need the zone on Cloudflare |

Both options need the zone on Cloudflare (see 3), so the usual argument for www does not apply. The other host
(`www.getraenkeservice-bayreuth.de`) answers with a single 308 to the apex.

Set at build time: `NEXT_PUBLIC_SITE_URL=https://getraenkeservice-bayreuth.de`, `NEXT_PUBLIC_SITE_ENV=production`.
Canonicals, sitemap, robots, JSON-LD ids and Open Graph all read this value.

## 2. What the code already does

`next.config.ts` → `hostRedirects()` is active only when `NEXT_PUBLIC_SITE_URL` is the new domain. For requests whose
Host is `schakesbier.de`, `www.schakesbier.de` or `www.getraenkeservice-bayreuth.de` it answers with 308 to the
canonical origin:

| Request (legacy host) | Target | Hops |
| --- | --- | --- |
| `/` | `https://getraenkeservice-bayreuth.de/` | 1 |
| `/unser-service/` | `…/privatkunden/` | 1 |
| `/kontakt-impressum/` and sub-pages | `…/kontakt/`, `…/datenschutz/`, `…/impressum/` | 1 |
| `/sitemap/` | `…/sortiment/` | 1 |
| `/app/download/<id>/Preisliste+0326.pdf` | `…/downloads/schakes-bier-preisliste-2026-03.pdf` | 1 |
| `/sortiment/<old prototype slug>/` | current article page | 1 |
| any other page path with trailing slash | same path on the new domain | 1 |
| files (`/og.jpg`, PDFs) | same path on the new domain | 1 |
| legacy paths **without** trailing slash (`/unser-service`) | first the framework's own trailing-slash 308 on the old host, then the mapping | 2 |

The two-hop case comes from Next.js' built-in trailing-slash redirect, which runs before custom redirects.
Google follows up to ten hops; two 308s keep all signals. If single-hop is required for these few URLs, add them as
Cloudflare Bulk Redirects in the old zone (rule list in section 6).

Verified locally on 2026-12-15 with `curl -H "Host: schakesbier.de"` against `next start`; see the handover.
The redirects only take effect once the domains point to the worker.

## 3. DNS: what has to happen (needs explicit approval)

Cloudflare Workers custom domains and routes require the zone to use Cloudflare's nameservers. The registrar can stay
IONOS; only the nameservers change.

**For each of the two domains:**

1. In IONOS, export or screenshot the **complete** DNS zone (A, AAAA, CNAME, MX, TXT, SRV). This is the reference.
2. Add the domain to the client's Cloudflare account (free plan is sufficient). Cloudflare's import is not reliable
   for every record type: compare record by record with the export.
3. Recreate **unchanged** and set to "DNS only" (grey cloud):
   - all `MX` records,
   - the SPF `TXT` record on the apex,
   - all DKIM records (IONOS uses CNAMEs under `_domainkey`),
   - the `_dmarc` `TXT` record,
   - `autodiscover` / `autoconfig` CNAMEs and any SRV records for mail clients.
   Values must be copied from the export, not from memory or from this document.
4. Lower the TTLs in IONOS to 300 s a day before the switch.
5. Switch the nameservers in IONOS to the two Cloudflare nameservers.
6. Test mail in both directions (external → info@…, info@… → external) and check SPF/DKIM/DMARC pass in the
   received headers, before and after the switch.
7. Only then attach the domains to the worker: Workers → `shakes` → Settings → Domains & Routes → Custom domain for
   `getraenkeservice-bayreuth.de`, `www.getraenkeservice-bayreuth.de`, `schakesbier.de`, `www.schakesbier.de`.
   Cloudflare creates the proxied DNS records and certificates itself. Do not create conflicting A/CNAME records.

Existing website records on the old domain (Jimdo) are replaced by the worker in step 7. Mail is not affected as long
as step 3 is complete.

**HSTS:** stays at `max-age=15552000` without `includeSubDomains` and without `preload` until every subdomain of both
domains is confirmed to serve HTTPS.

**Lower-risk alternative for the old domain:** leave `schakesbier.de` at IONOS and use IONOS' HTTP forwarding to
`https://getraenkeservice-bayreuth.de/`. That keeps mail untouched but loses the path mapping (everything lands on the
homepage). Acceptable only because the old site has nine URLs; the move to Cloudflare remains the better option.

## 4. Search Console

1. Verify both domains as **Domain properties** (DNS TXT record, added in Cloudflare after the switch or in IONOS
   before it).
2. Before the switch, export top queries and pages of the old property.
3. After the redirects are live: submit `https://getraenkeservice-bayreuth.de/sitemap.xml` in the new property.
4. In the old property, run **Change of Address** to the new property. Preconditions: the old homepage returns a
   permanent redirect to the new homepage (it does), both properties are verified in the same account.
5. Watch "Pages" and "404" reports for four weeks; add a redirect for any old URL that still gets impressions.

## 5. Google Business Profile

See `LOCAL-SEO-GROWTH-PLAN.md`. In short: confirm whether a profile exists for "Schake's Bier" (Q17). If yes, rename
it to the name the business uses in practice (vehicle, invoices, phone greeting), change phone, website and address,
and set it up as a **service-area business** (address hidden, service areas Bayreuth and the surrounding
municipalities). A name that the business does not use in the real world risks suspension.
Website field: `https://getraenkeservice-bayreuth.de/`. Do not create a second profile.

## 6. PDF URLs

| URL | Now | After approval of the branded price list |
| --- | --- | --- |
| Old Jimdo download `/app/download/<id>/Preisliste+0326.pdf` | 308 → historic PDF | 308 → new PDF |
| `/downloads/schakes-bier-preisliste-2026-03.pdf` | historic PDF, unaltered, linked with a note about the former name and current terms | keep available (history), remove from navigation |
| `/downloads/preisliste-2026-03.pdf` | not published; draft in `docs/drafts/` | becomes the linked price list (`site.priceList.file`) |

PDFs are served with `X-Robots-Tag: noindex` so the old PDF cannot outrank the website for delivery terms.

## 7. Launch order

1. Client answers Q1, Q3, Q4, Q19, Q20 (Q2, VAT ID, settled: none assigned yet) (`CLIENT-CONFIRMATION-REQUIRED.md`).
2. Production build with the two variables on Worker `shakes` (upload only) and inspection on its
   Access-protected version URL. A production build is **indexable on every hostname that serves it**: there is no
   host-based `noindex`, so it must never be reachable on a public `*.workers.dev` address
   (`DEPLOYMENT-ARCHITECTURE.md`, sections 4 and 6).
3. DNS move for `getraenkeservice-bayreuth.de` (section 3), attach custom domains, run the checks in
   `LAUNCH-CHECKLIST.md`.
4. DNS move or forwarding for `schakesbier.de`.
5. Search Console and Google Business Profile.
6. Keep `schakesbier.de` registered and redirecting for at least two years.
