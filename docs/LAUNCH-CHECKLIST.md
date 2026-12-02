# Launch checklist

Nothing below has been executed. No deployment was made and no DNS record was touched. Going live on the
client's domain requires the project owner's explicit approval.

## 1. Client inputs (blockers)

- [ ] Register court and number, VAT ID, exact legal name (A1–A3)
- [ ] Contact e-mail confirmed and monitored (A4)
- [ ] Consumer dispute resolution statement (A5)
- [ ] Privacy policy and Impressum reviewed by a qualified person (A7)
- [ ] Minimum order, delivery fee and delivery time decided (B1–B3)
- [ ] Price list of 01.03.2026 confirmed current (C9)
- [ ] Usage rights for all product photos (E1)
- [ ] German copy approved (F4)
- [ ] Domain, DNS and mail hosting details; Cloudflare account (F1, F2)
- [ ] Legal entity, brand, address and domain decisions (A8–A13)
- [ ] Google Business Profile access (A14)

References are to `CLIENT-CONFIRMATION-REQUIRED.md`.

## 2. Content updates after the answers

- [ ] `lib/site.ts`: legal name, e-mail, delivery terms
- [ ] `app/impressum/page.tsx`: register, VAT ID, dispute statement
- [ ] `app/datenschutz/page.tsx`: hosting provider and processing agreement as actually concluded
- [ ] FAQ arrays on `/privatkunden/` and `/liefergebiet/`
- [ ] Remove or replace any photo without confirmed rights; regenerate `npm run og`
- [ ] Official logo in `components/layout/Logo.tsx`, if supplied

## 3. Staging

- [ ] Create the Cloudflare Workers project, worker name `shakes`, build `npx opennextjs-cloudflare build`,
      deploy `npx opennextjs-cloudflare deploy`, Node 22
- [ ] Do **not** set `NEXT_PUBLIC_SITE_ENV` on staging
- [ ] `curl -I https://<staging>/` shows `X-Robots-Tag: noindex` and the security headers
- [ ] `curl https://<staging>/robots.txt` shows `Disallow: /`
- [ ] Run `E2E_PORT` tests or a manual pass against staging; re-run Lighthouse there
- [ ] Test on real iPhone Safari, Android Chrome, desktop Safari and Firefox
- [ ] Screen-reader pass (VoiceOver or NVDA) through home, catalogue, product, contact
- [ ] Client walks through the site and signs off

## 4. DNS and e-mail (do not break mail)

- [ ] Export the complete current DNS zone before any change
- [ ] Identify MX, SPF (TXT), DKIM and DMARC records and keep them unchanged
- [ ] If the nameservers move to Cloudflare: import the whole zone first and compare record by record
- [ ] Change only the web records (`A`/`AAAA`/`CNAME` for `www` and the apex)
- [ ] Lower TTL to 300 s a day before the switch
- [ ] Send and receive a test e-mail on the business address before and after

## 5. Go-live

- [ ] Set `NEXT_PUBLIC_SITE_ENV=production` **and** `NEXT_PUBLIC_SITE_URL=https://<confirmed domain>` in the production environment and rebuild. The build fails if the URL is missing or invalid
- [ ] Put the preview hostname behind Cloudflare Access so staging is not publicly reachable
- [ ] Attach `www.schakesbier.de`; redirect the apex to `www` (canonical host)
- [ ] TLS: full (strict), "Always use HTTPS", minimum TLS 1.2
- [ ] Verify: `/robots.txt` allows crawling, no `X-Robots-Tag: noindex`, `/sitemap.xml` loads
- [ ] Verify every row of the redirect map in `SEO-MIGRATION.md` with `curl -I`
- [ ] Verify `/warenkorb/`, `/bestellen/`, `/konto/` redirect
- [ ] Verify phone and e-mail links on a phone
- [ ] Search Console: add property, submit sitemap
- [ ] Google Business Profile: website, hours, phone match the site

## 6. First four weeks

- [ ] Day 1 and day 7: Search Console coverage and 404s; add redirects where needed
- [ ] Week 4: Core Web Vitals field data
- [ ] Keep the Jimdo site available (not public) until the new site is stable
- [ ] HSTS: only after confirming every sub-domain serves HTTPS, consider `includeSubDomains`. No preload
      without a separate decision

## 7. Ongoing

- [ ] New price list: `CATALOGUE-VALIDATION.md` → "Importing a new price list"
- [ ] Monthly: `npm audit`, dependency updates, re-run `npm run test:all`
