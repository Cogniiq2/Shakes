# Launch checklist

Nothing below has been executed. No deployment was made and no DNS record was touched. Going live on the
client's domain requires the project owner's explicit approval.

## 1. Client inputs (blockers)

- [ ] Exact registered name, "und" or "&" (Q1)
- [ ] § 36 VSBG statement (Q3) – not mandatory at ≤ 10 employees; decide whether to add a voluntary statement
- [ ] Impressum and privacy policy reviewed by a qualified person (Q4)
- [ ] Written image permission per manufacturer for every photo in use, or photo removed (Q23)
- [ ] Schmitt "Harfensekt" (Art. 101): identity of the approved "Blauer Silvaner Sekt" image confirmed, or image removed (Q42); written approval for the final image package (Q44)
- [ ] IONOS DNS access or a contact who makes the change; mail setup known (Q19)
- [ ] Cloudflare account for the worker `shakes` (Q20); dashboard build settings per `RELEASE.md` section 1
- [ ] Privacy notice: n8n operator + server location, Microsoft (Outlook) DPA (Q39)
- [ ] Exact registered name confirmed (Q1); Coca-Cola 3203 price confirmed (Q33)
- [ ] German copy and branded price list approved (Q22)

Settled 2026-12: company data, delivery terms, event offer, current price list, VAT ID (none assigned yet:
not a blocker; the Impressum omits the line). References are to
`CLIENT-CONFIRMATION-REQUIRED.md`.

## 2. Content updates after the answers

- [ ] `lib/business.ts`: `legalName`, `legalNameConfirmed: true`, `phoneHours`, `logo`, `social`
- [ ] Later, whenever assigned (not a launch condition): `vatId` (USt-IdNr.) and/or `economicId` (W-IdNr.); the
      Impressum then shows them automatically. Never enter the ordinary Steuernummer
- [ ] `lib/delivery.ts`: `leadTime.unit`, `radius.basis`/`centre`, `feeTable` if a fee table is given
- [ ] `app/impressum/page.tsx`: dispute statement; remove the preview note
- [ ] `app/datenschutz/page.tsx`: hosting provider and processing agreement as actually concluded
- [ ] Remove or replace any photo without confirmed rights; regenerate `npm run og`
- [x] Official logo integrated (2026-12-18). If a corrected file (umlaut) arrives: replace `assets/brand/schake-volz-logo-master.ai`,
      convert with `pdftocairo -svg`, run `npm run brand` and `npm run og`
- [ ] Approved price list to `public/downloads/preisliste-2026-03.pdf`, set `site.priceList.file`, point the legacy
      download redirect to it

## 3. Staging

- [x] Staging Worker `shakes-preview` from branch `phase1-production` (16 Dec 2026, `DEPLOYMENT-ARCHITECTURE.md`)
- [x] No build variables on staging; `noindex` and `Disallow: /` verified on the live staging URL
- [x] Merge the CPU-limit fix (`fix/opennext-static-assets-cache`), 2026-12-31 – [ ] re-test staging under load (`RELEASE.md` 2.3)
- [ ] Enable Cloudflare Access for `shakes` version URLs before the first production upload
- [ ] `curl -I https://<staging>/` shows `X-Robots-Tag: noindex` and the security headers
- [ ] `curl https://<staging>/robots.txt` shows `Disallow: /`
- [ ] Run `E2E_PORT` tests or a manual pass against staging; re-run Lighthouse there
- [ ] Test on real iPhone Safari, Android Chrome, desktop Safari and Firefox
- [ ] Screen-reader pass (VoiceOver or NVDA) through home, catalogue, product, contact
- [ ] Client walks through the site and signs off

## 4. DNS and e-mail (do not break mail)

Full procedure: `DOMAIN-MIGRATION.md`, section 3.

- [ ] Export the complete IONOS zone of both domains before any change
- [ ] Recreate MX, SPF, DKIM, DMARC, autodiscover records unchanged in Cloudflare (DNS only), compare record by record
- [ ] Lower TTL to 300 s a day before the switch
- [ ] Send and receive a test e-mail on **info@schakesbier.de** (the public contact address) before and after the DNS change; check SPF/DKIM/DMARC pass. Do not touch the MX records of schakesbier.de when its website is redirected

## 5. Go-live

Step-by-step runbook with commands: `RELEASE.md`. Gate: `npm run release:check` green.


- [ ] Release procedure in `DEPLOYMENT-ARCHITECTURE.md`, section 6: move `release` to the approved commit; the
      production build (variables set on Worker `shakes` only) uploads a version without activating it
- [ ] Inspect the protected version URL; promote that exact version ID after approval
- [ ] Attach custom domains to Worker `shakes`: apex and www of both domains
- [ ] TLS: full (strict), "Always use HTTPS", minimum TLS 1.2
- [ ] Verify: `/robots.txt` allows crawling, no `X-Robots-Tag: noindex`, `/sitemap.xml` loads with the new origin
- [ ] Verify host redirects with `curl -I` (table in `DOMAIN-MIGRATION.md`, section 2), incl. the old PDF URL
- [ ] Verify phone and e-mail links on a phone
- [ ] Search Console: both Domain properties, new sitemap, Change of Address
- [ ] Google Business Profile: name, phone, website, service area match the site (no second profile)

## 6. First four weeks

- [ ] Day 1 and day 7: Search Console coverage and 404s; add redirects where needed
- [ ] Week 4: Core Web Vitals field data
- [ ] Keep `schakesbier.de` registered and redirecting for at least two years
- [ ] HSTS: only after confirming every sub-domain serves HTTPS, consider `includeSubDomains`. No preload
      without a separate decision

## 7. Ongoing

- [ ] New price list: `CATALOGUE-VALIDATION.md` → "Importing a new price list"
- [ ] Monthly: `npm audit`, dependency updates, re-run `npm run test:all`
