# Local SEO growth plan

No ranking is promised. Local visibility depends on relevance, distance and prominence; the site controls
only part of the first and third.

## Update 2026-12-15: rebrand confirmed

The client confirmed the new identity: Getränkeservice Schake und Volz GmbH (brand "Getränkeservice Schake & Volz"),
Esbachgraben 3, 95463 Bindlach, 0921 80025432, info@getraenkeservice-bayreuth.de, domain getraenkeservice-bayreuth.de.
The old brand "Schake's Bier", the Teichweg address and the old number are discontinued. Consequences:

1. **Citations:** every directory listed below shows Teichweg 14 and the old number. Update or close each one to the
   new NAP, starting with the ones that rank for "Getränkelieferdienst Bayreuth". Keep a sheet with URL, login,
   date changed.
2. **Google Business Profile:** edit the existing profile (if it exists, Q17) rather than creating a new one; change
   name, phone, website; set as service-area business with Bayreuth and the surrounding municipalities from
   `/liefergebiet/`; keep the reviews. If the old profile cannot be recovered, create one new profile and mark the
   old one as permanently closed only after the new one is verified.
3. **New social profiles** (Facebook/Instagram are planned): use exactly the same name, phone, website; add them as
   `sameAs` in the JSON-LD and to the footer once live (`company.social`).
4. Service area: the 15 km area (see `lib/delivery.ts`), not a list of distant towns.

## What was known before the rebrand (2026-12-02)

| Item | State |
| --- | --- |
| Google Business Profile | **Not verifiable from here.** Only third-party directories were visible. Client must confirm the profile, its name, category, address and who owns it |
| Reviews | A ProvenExpert profile "Schake's Bier Getränkeheimdienst" appears in search results (reported). A rating of 4.86/5 was seen on one directory, sourced from a third party. Nothing is shown on the site |
| Citations found | Das Örtliche, Sellwerk, Cylex, meinestadt, finde-offen, business-branchenbuch, wogibtswas, YellowMap, firmeneintrag.de, infoisinfo. All show Teichweg 14 and the same number |
| Inconsistencies | Three name variants ("… Getränkehandel", "… Getränkeheimdienst e.K.", "Achim Schake Getränke-Heimservice"); one listing uses the GMX address; one shows Friday hours only; a second phone entry "Schake Gert" at the same address |
| Not found | Gelbe Seiten, 11880, golocal entries |
| Legal entity | Aggregators report a spin-off into "Getränke Service Schake & Volz GmbH", HRB 8755, Bindlach (see `CLIENT-CONFIRMATION-REQUIRED.md`). No citation shows it yet |

Details and URLs: `docs/research/identity-2026-12-02.md`.

Verified on the client's live site the same day (`docs/research/client-site-refresh-2026-12-02.md`): no
mention of a GmbH, of Volz or of a Bindlach address; register and VAT fields still read "[bitte
eintragen]"; three name forms and two e-mail addresses are in use; the phone link is malformed
(`tel:-0921-800-254-32`); no review widget or review link.

## Google Business Profile

1. **Decide the type first.** If customers can walk in at set hours: storefront or hybrid (address shown,
   service area added). If not: service-area business with the address hidden. Do not show a store room as
   a shop.
2. **One profile only.** Never one per town. Service areas are entered as towns or postcodes: Bayreuth and the
   municipalities listed as Umland on `/liefergebiet/`.
3. **Name** exactly as on the door and the Impressum. No "Getränkelieferdienst Bayreuth" appended: keyword
   additions can get a profile suspended.
4. **Category:** the closest delivery-oriented beverage category available as primary; secondary ones only
   if they are true.
5. Phone, website, hours identical to the site. Hours on the profile are when the business is reachable for
   customers.
6. Photos: the real ones from `PHOTOGRAPHY-ART-DIRECTION.md`. Products or services: the seven categories.
7. **If the legal entity or address changes:** edit the existing profile or transfer its ownership. Do not
   create a new one; reviews stay with the profile. A move to Bindlach would change the address, which is
   a normal edit.
8. Reply to every review, briefly and personally.

## Reviews

Ask every satisfied customer, the same way, for example with a card in the delivery or a line on the
invoice. Do not offer anything in return, do not ask only happy customers, do not write reviews in-house.
On the site: a plain link to the verified profile once confirmed (`features.reviews`), no star markup.

## Timeline

**Before launch**
- Confirm entity, name, address, phone, e-mail (blockers A1–A4).
- Claim and correct the Google Business Profile.
- Export Search Console data of the current site if a property exists; otherwise verify the domain now.

**First 30 days**
- Submit the sitemap, inspect home, catalogue, the seven categories.
- Correct the ten citations to one name, one phone format, one e-mail. Add Gelbe Seiten and 11880.
- Add the Bing Places and Apple Business Connect listings with identical data.
- Start asking for reviews.

**Days 30–90**
- Read Search Console queries; adjust titles and intros of pages that get impressions but few clicks.
- Add real photos to site and profile.
- Supplier references: ask the regional breweries in the range whether they list delivery partners.
- Local links that exist anyway: clubs or events the business supplies or sponsors, chamber or trade
  association member pages.

**Months 3–6**
- Write the supporting content listed in `SEO-KEYWORD-MAP.md` together with the owner.
- Reconsider separate pages for office and gastronomy if there is confirmed, distinct content.
- Review which article pages receive search traffic and prioritise their photos.

## Measurement

| Question | Source |
| --- | --- |
| Are pages indexed? | Search Console → Pages |
| Which queries show the site? | Search Console → Performance, filter by "bayreuth" |
| Do people call from the profile? | Business Profile → Performance (calls, website clicks, direction requests) |
| Real-user speed | Search Console → Core Web Vitals after about four weeks |
| Enquiries | Counted by the business: ask "how did you find us" on the phone for the first three months |

Never buy links, never exchange them in bulk, never invent partnerships.
