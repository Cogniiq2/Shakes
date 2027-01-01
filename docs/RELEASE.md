# Production release – runbook

Target: **https://getraenkeservice-bayreuth.de** (Worker `shakes`). Prepared 2026-12-31.
**Nothing in this file has been executed.** Production deploy and DNS changes need the project owner's explicit,
written approval for a specific version ID.

Related: `DEPLOYMENT-ARCHITECTURE.md` (Workers, versions, section 6/7), `DOMAIN-MIGRATION.md` (DNS, mail),
`ROLLBACK-PLAN.md`, `LAUNCH-CHECKLIST.md`, `CLIENT-CONFIRMATION-REQUIRED.md`.

## 0. Sign-off (gate for `npm run release:check`)

Tick a line only when the confirmation is on file (e-mail or signed note). `npm run release:check` reads these
lines and the data in `lib/business.ts`; it must be green before step 3.

**Owner decision 2027-01-02:** the project lead instructed the production upload (step 3, **not** activation) while
two gates are still open: the Art. 28 AVV between the GmbH and Cogniiq, and Q4 (legal review). Both stay unticked and
documented here; `npm run release:check` is red on exactly these two. Activation (step 3.8) is a separate decision.

- [ ] Q4 Impressum and Datenschutz reviewed and released by a qualified person (name, date)
- [x] Q33 Coca-Cola 20 × 0,5 l (Art. 3203) at 20,00 € – confirmed by Markus Volz as part of "product prices correct" (relayed by the project lead, 01.01.2027)
- [x] Bildrechte image permissions for all photos in use (Q23, Q30, Q32, Q44) – confirmed by Markus Volz (relayed by the project lead, 01.01.2027). Keep his written statement (e-mail/message) with the project files
- [x] Q45 production n8n workflow: owner emails to **info@schakesbier.de**, receipt separately to the customer; sending tested successfully (IONOS SMTP, both email types) – confirmed by the project lead 01.01.2027

Data that `release:check` reads from `lib/business.ts` / the catalogue:

| Item | Where | Status 2027-01-01 |
| --- | --- | --- |
| Q1 exact registered name | `company.legalName`, `legalNameConfirmed: true` | **done** – "Getränke Service Schake & Volz GmbH" (Markus Volz, 01.01.2027) |
| Q39 n8n operator + server location | `company.processors.automation.operator` / `.location` | **done** – Cogniiq – Lazar Popovic (Einzelunternehmen), Hetzner, Nürnberg |
| Art. 28 AVV GmbH ↔ Cogniiq (n8n; website hosting if the Cloudflare account is Cogniiq's) | `company.processors.automation.dpa: { status: "concluded", date }` | **open** |
| Q39 data processing agreement (AVV) with IONOS for order emails | `company.processors.email.dpa` | **done** – ordered electronically 01.01.2027; follow-up: file IONOS's written confirmation when it arrives |
| Q42 Harfensekt (101) image identity | image note removed from `data/catalogue/owner-corrections.json` | **done** – Markus Volz confirmed the image (01.01.2027) |

Not blockers (decide, then fill in): § 36 VSBG statement (`company.consumerDisputeStatement`; obligatory only above
10 employees, the company has none), phone hours, social profiles.

## 1. Cloudflare settings (dashboard, once)

| Worker | Setting | Value |
| --- | --- | --- |
| `shakes` | Settings → Build → Production branch | `release` |
| `shakes` | Settings → Build → Non-production branch builds | **off** |
| `shakes` | Build variables | `NEXT_PUBLIC_SITE_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://getraenkeservice-bayreuth.de` |
| `shakes` | Build command / deploy command | `npx opennextjs-cloudflare build` / `npx opennextjs-cloudflare upload` (uploads a version, never activates) |
| `shakes` | Variables & Secrets (runtime), see `N8N-PRODUCTION.md` | `ORDER_WEBHOOK_URL` = production workflow URL (`…/webhook/schake-volz-email-production-v1`), `ORDER_WEBHOOK_SECRET` (secret, ≥ 32 characters, same value as the n8n Header Auth credential of the **production** workflow) |
| `shakes-preview` | Production branch | `phase1-production`; no build variables; staging secrets only |

Variables survive deployments: `wrangler.jsonc` sets `keep_vars: true` (2027-01-02). Without it, every
`deploy`/`versions upload` deletes dashboard **text** variables that are not in the file – `ORDER_WEBHOOK_URL` would
vanish and the order form would fall back to "phone/email". Secrets (`ORDER_WEBHOOK_SECRET`) are always kept.
Recommended anyway: store `ORDER_WEBHOOK_URL` as type **Secret** too. After the first production upload, check
`shakes` → Settings → Variables and Secrets: both names still listed.

Defence in depth, independent of the dashboard: `scripts/guard-build.mjs` runs before every `next build`
(also inside `opennextjs-cloudflare build`). On Workers Builds it stops a production build that is not from
`release`, any build of `release` without `NEXT_PUBLIC_SITE_ENV=production`, a production build for another URL,
and any CI build whose branch is unknown. The failed `shakes` builds from `phase1-production` on 30/31 Dec were
the production Worker building the staging branch; with the build variables above set on `shakes`, the guard stops
such a build at once with a clear message. Even without it, `upload` never activates a version.

## 2. Staging acceptance (`shakes-preview`)

1. Push the approved state to `phase1-production`; staging builds.
2. On the staging URL: `curl -sI <staging>/ | grep -i -E "x-robots-tag|content-security"` → `noindex` + CSP;
   `curl -s <staging>/robots.txt` → `Disallow: /`.
3. CPU fix: open 30+ pages in a row (or `for p in … ; do curl -s -o /dev/null -w "%{http_code}\n" …; done`);
   expect only `200`. Workers → `shakes-preview` → Logs: no `exceededCpu`.
4. One real order on staging (cart → address → payment → send): exactly one `[TEST]` owner e-mail (and a `[TEST]` receipt if an address was entered) with
   payment method, delivery times and all items.
5. Owners walk through the site on a phone and sign off (`LAUNCH-CHECKLIST.md` section 3).

## 3. Release

1. `npm run test:all` and `npm run release:check` green on the approved commit.
2. `git fetch origin && git push origin <approved-sha>:refs/heads/release` (fast-forward only, never force).
3. Workers Builds builds `shakes` and uploads a **version** (not active). The build log shows
   `✓ Build-Wächter: Produktion aus Branch „release“`.
4. Read the version ID and commit (dashboard → `shakes` → Deployments → Versions).
5. Record the current active version: `npx wrangler deployments status --name shakes`.
6. Inspect the version (protected version URL, `DEPLOYMENT-ARCHITECTURE.md` section 4).
7. **Approval by the project owner for exactly this version ID.**
8. `npx wrangler versions deploy <version-id>@100% --name shakes --message "release <sha>" -y`
9. DNS / custom domains: `DOMAIN-MIGRATION.md` section 3 (mail records of both domains untouched).

## 3a. DNS snapshot before and after (mail safety)

```sh
node scripts/launch-verify.mjs dns  dns-before.json    # before any change (plus the full IONOS zone export!)
# … nameserver switch …
node scripts/launch-verify.mjs dns  dns-after.json
node scripts/launch-verify.mjs compare dns-before.json dns-after.json   # must print "Mail-Einträge identisch"
node scripts/launch-verify.mjs site                     # all checks of section 4, exit code 0 = pass
```

The snapshot covers NS, A/AAAA, www, MX, SPF/TXT, DMARC, common DKIM selectors (IONOS, Microsoft 365),
autodiscover/autoconfig of both domains, via DNS-over-HTTPS (`cloudflare-dns.com`). It does not replace the IONOS
zone export: selectors or records with unusual names only appear there. Keep the JSON files outside the repository.

## 4. Verification after go-live (all verified locally on the production build, 2026-12-31)

```sh
O=https://getraenkeservice-bayreuth.de
curl -sI $O/ | grep -i -E "^HTTP|x-robots-tag|content-security-policy|strict-transport"   # 200, NO x-robots-tag
curl -s $O/robots.txt                                       # Allow: / + Sitemap: $O/sitemap.xml
curl -s $O/sitemap.xml | grep -c "<loc>"                    # 300 URLs, all $O/…/ (no cart, order, filters)
curl -s $O/sortiment/bier/ | grep -o '<link rel="canonical"[^>]*>'   # $O/sortiment/bier/
curl -sI $O/warenkorb/ | grep -i robots; curl -s $O/warenkorb/ | grep -o 'noindex'   # cart is noindex
for h in schakesbier.de www.schakesbier.de www.getraenkeservice-bayreuth.de; do curl -sI https://$h/ | grep -i -E "^HTTP|^location"; done
#   → 308 + location: $O/ (one hop)
curl -sI https://schakesbier.de/kontakt-impressum/impressum-datenschutzhinweis/impressum/ | grep -i location   # $O/impressum/
curl -sI https://schakesbier.de/merkliste/ | grep -i location      # $O/warenkorb/
```

Then: one real order (production workflow, recipients confirmed by the owners), `tel:` and `mailto:info@schakesbier.de`
links on a phone, Search Console (sitemap, change of address), Google Business Profile.

Local verification 2026-12-31 (production build in the Workers runtime, `wrangler dev`): 86/86 checks on 11 pages
(status, security headers, no `X-Robots-Tag`, canonical, robots meta, no staging text, e-mail), robots.txt,
sitemap (300 URLs, sample all 200), 404, API 405, PDF `noindex`; host redirects via `curl` with `Host` header:
6/6 single-hop 308. Old Jimdo paths *without* trailing slash take two hops (Next.js adds the slash first);
both hops are 308 and end on the right page.

## 4a. Launch day on a phone (getraenkeservice-bayreuth.de only)

`schakesbier.de` (mail for info@schakesbier.de, old Jimdo site) is **not touched** in this step; its redirect is a
separate, later decision (IONOS forwarding keeps mail untouched; moving its zone to Cloudflare enables the path
mapping).

**Mail on this domain is live (01.01.2027):** every order email and customer receipt is sent by IONOS SMTP as
`info@getraenkeservice-bayreuth.de`. Whatever MX, SPF (`TXT v=spf1 …`), DKIM (`…._domainkey` CNAME/TXT), DMARC and
autodiscover records IONOS has today must exist **identically** in the Cloudflare zone, grey cloud, before the
nameservers change. A missing SPF/DKIM record would push order emails into spam or get them rejected; a missing MX
would stop incoming mail for that address. Copy every value from IONOS → Domains → getraenkeservice-bayreuth.de →
DNS, never from memory.

**Before (record the answers – they are the backup if the IONOS export is not available on the phone):**
open each link, screenshot the JSON:
- https://dns.google/resolve?name=getraenkeservice-bayreuth.de&type=NS
- https://dns.google/resolve?name=getraenkeservice-bayreuth.de&type=MX
- https://dns.google/resolve?name=getraenkeservice-bayreuth.de&type=TXT
- https://dns.google/resolve?name=_dmarc.getraenkeservice-bayreuth.de&type=TXT
- https://dns.google/resolve?name=autodiscover.getraenkeservice-bayreuth.de&type=CNAME
- https://dns.google/resolve?name=www.getraenkeservice-bayreuth.de&type=A
- https://dns.google/resolve?name=getraenkeservice-bayreuth.de&type=DS (DNSSEC: if an answer appears, DNSSEC is
  on at IONOS → switch it **off** in IONOS and wait for the DS record to disappear before changing nameservers)

**Cloudflare app/web → zone getraenkeservice-bayreuth.de → DNS:** every MX/TXT/CNAME from the lookups above exists
with the same value and **grey cloud (DNS only)**. Overview page shows the two assigned nameservers
(prepared: `bingo.ns.cloudflare.com`, `clyde.ns.cloudflare.com` – must match exactly).

**IONOS → Domains → getraenkeservice-bayreuth.de → Nameserver → custom:** enter the two Cloudflare nameservers.
Wait until Cloudflare shows the zone **Active** (minutes to hours).

**Cloudflare → Workers → shakes → Settings → Domains & Routes → Add custom domain:**
`getraenkeservice-bayreuth.de` and `www.getraenkeservice-bayreuth.de`. Cloudflare creates DNS + certificate.
SSL/TLS → Full (strict), Always Use HTTPS on, minimum TLS 1.2.

**Mail test right after the switch:** place one staging order with your own address as the customer (owner
email + receipt both arrive), open the receipt → "show original"/"Quelltext": `spf=pass`, `dkim=pass`,
`dmarc=pass`. Send one email from outside to info@getraenkeservice-bayreuth.de if that mailbox receives mail.

**DNS rollback (if web or mail breaks):** IONOS → Domains → getraenkeservice-bayreuth.de → Nameserver → back to
"IONOS nameservers" (the default; the exact names are in the NS screenshot taken before). The IONOS zone is untouched by
the switch, so web and mail return to today's state within the TTL. Worker-only problems: `wrangler rollback` (section 5)
– no DNS change needed.

**After:** open `https://getraenkeservice-bayreuth.de/` and `http://www.getraenkeservice-bayreuth.de/` (→ apex,
https), the MX link again (unchanged), send one email to and from any address on that domain if one exists, place one
real order, then Search Console (Domain property, sitemap). The full scripted check is
`node scripts/launch-verify.mjs site` (any computer with Node).

## 5. Rollback

- Worker: `npx wrangler rollback <previous-version-id> --name shakes -m "<reason>"` (seconds).
- DNS back to Jimdo: `ROLLBACK-PLAN.md` B (up to the TTL; mail records are never part of a rollback).
- Order e-mails failing: unset `ORDER_WEBHOOK_URL` on `shakes` → the form shows phone and e-mail instead of
  sending (`not-configured`), no redeploy needed.
