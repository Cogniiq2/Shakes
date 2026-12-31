# Client confirmation required

Status 2026-12-16, after the rebranding to **Getränkeservice Schake & Volz**.
Contact for these questions: Markus Volz (managing director).

**L** = blocks the public launch. **N** = should be settled; does not block.
Answers go into `lib/business.ts` (company data) and `lib/delivery.ts` (delivery terms). Pages read their values from there.

## Already confirmed by the client (2026-12) and implemented

| Topic | Confirmed value | Where it is set |
| --- | --- | --- |
| Company | Getränkeservice Schake und Volz GmbH, Amtsgericht Bayreuth HRB 8755 | `lib/business.ts` |
| Managing directors | Achim Schake, Markus Volz | `lib/business.ts` |
| Address | Esbachgraben 3, 95463 Bindlach | `lib/business.ts` |
| Phone / e-mail | 0921 80025432 · info@schakesbier.de (changed 2026-12-31) | `lib/business.ts` |
| Minimum order | 2 crates | `lib/delivery.ts` |
| Fee in Bayreuth | none (from 2 crates) | `lib/delivery.ts` |
| Fee outside Bayreuth | 5–15 € depending on distance | `lib/delivery.ts` |
| Delivery days and time | Mon–Thu 8:00–16:00, Fri 8:00–14:00 (updated 2026-12-31) | `lib/delivery.ts` |
| Lead time | at most 2 days (unit open, see Q5) | `lib/delivery.ts` |
| Area | Bayreuth plus surrounding municipalities within about 15 km | `lib/delivery.ts` |
| Service | crates carried to the desired place; empties from the range collected; self-collection on request | `lib/delivery.ts` |
| Payment | cash, invoice / delivery note; card planned. The order form asks for **cash on delivery or invoice** (required, no preselection, 2026-12-31) | `lib/delivery.ts`, `lib/order/model.ts` |
| Events | individual offers; quantity discounts on request; commission only for large events; no equipment rental | `/veranstaltungen/` |
| Range | price list 01.03.2026 is current | catalogue |
| Special requests (corrected 2026-12-16) | Many drinks outside the regular range can be obtained through the suppliers, but **not every drink on the German market**: some are not available from the regional suppliers. The site therefore makes no procurement or availability promise; it offers to check each request | `SpecialRequest`, FAQ, search, catalogue, `/ueber-uns/`, `/veranstaltungen/` |
| VAT ID (2026-12-16) | The GmbH has **not yet been assigned** a USt-IdNr. The Impressum shows no VAT line until one is assigned; the ordinary tax number (Steuernummer) is not published | `lib/business.ts` (`vatId: null`), `app/impressum/page.tsx` |
| History | about ten years in the market including the predecessor business; restructured in May 2026; no permanent employees | `/ueber-uns/` |

## A. Legal and identity (launch blockers)

| # | Question | Why it matters | Current site behaviour | |
| --- | --- | --- | --- | --- |
| Q1 | Exact registered name: "Getränkeservice Schake **und** Volz GmbH" or "Getränkeservice Schake **&** Volz GmbH"? (Aggregators reported "Getränke Service Schake & Volz GmbH", unverified.) | Impressum must reproduce the register entry exactly | Impressum uses "Getränkeservice Schake und Volz GmbH"; `legalNameConfirmed: false`; brand on the site is "Getränkeservice Schake & Volz" | L |
| Q2 | ~~USt-IdNr.~~ **Settled 2026-12-16:** none assigned yet. Please tell us as soon as the BZSt assigns one, and likewise the **Wirtschafts-Identifikationsnummer** (W-IdNr., § 139c AO, format DE123456789-00001) once it is assigned: § 5 Abs. 1 Nr. 6 DDG requires stating either number in the Impressum if the business has one. The W-IdNr. is being assigned automatically in stages by the BZSt; no application is needed. The ordinary Steuernummer is never published | Required only once assigned | No VAT / W-IdNr. line; fields `vatId`, `economicId` prepared | N (no longer a blocker) |
| Q3 | Statement under § 36 VSBG: willing / not willing to take part in consumer arbitration | Mandatory for businesses with consumer contracts above the size threshold; many small firms still state it | Not stated; Impressum preview note lists it | L |
| Q4 | Review of Impressum and Datenschutz by a lawyer or data-protection adviser; name of the hosting provider contract (Cloudflare) | We do not provide legal certification | Texts are drafts based on the facts above | L |

## B. Delivery terms (open details)

| # | Question | Current site behaviour | |
| --- | --- | --- | --- |
| Q5 | "Within a maximum of 2 days": working days or calendar days? Counted from the order or from the next working day? | "in der Regel innerhalb von maximal zwei Tagen", no unit stated (`leadTime.unit = "unspecified"`) | N |
| Q6 | How is the 5–15 € fee calculated? Fixed zones by place, by km, or set per order? | Range only, "je nach Entfernung"; exact amount "nennen wir Ihnen vor der Bestellung". `feeTable` is prepared for a zone table | N |
| Q7 | 15 km: measured from Bayreuth city centre or from Bindlach? Straight line or driving distance? | Map draws 15 km straight line around Bayreuth centre, labelled "schematisch, keine Gebietsgrenze". The postcode checker only promises "Umland" for places ≤ 12 km straight line; places between 12 and 18 km and postcodes shared with such places are "wir prüfen das" | N |
| Q8 | Please check the place list (`/liefergebiet/`): Umland = Bindlach, Heinersreuth, Eckersdorf, Gesees, Mistelbach, Mistelgau, Hummeltal, Emtmannsberg, Seybothenreuth, Goldkronach, Harsdorf, Neudrossenfeld, Glashütten, Creußen, Haag, Weidenberg. Edge (on request) = Bad Berneck, Himmelkron, Kirchenpingarten, Prebitz, Thurnau, Schnabelwaid, Speichersdorf. Anything to add or remove? | As listed | N |
| Q9 | Does the 2-crate minimum also apply in the surrounding area? | Site states "ab 2 Kästen" generally | N |
| Q10 | Collecting empties without a new order: possible, and at what cost? (The old price list said 4,95 €.) | Not offered on the site; old fee removed | N |
| Q11 | Phone ordering hours (the old Mo–Do 8–18 / Fr 8–11:30 are no longer shown) | Only delivery hours Mon–Fri 7:30–16:00 are shown; `phoneHours: null` | N |
| Q12 | Regular / standing deliveries (weekly, fortnightly) for households and offices? | Only "sprechen Sie uns an"; not advertised as a service | N |
| Q13 | From the old price list, still valid? "Nur sortenreine Kästen, keine Mischkästen" and "Gastro-Flaschen nur auf Vorbestellung" | Still shown on product pages | N |
| Q14 | Self-collection: where (Bindlach?), and is it cheaper ("Abholer günstiger" in the old list)? | "Selbstabholung nach Absprache"; no price difference stated | N |
| Q15 | When will card payment be available? | "Kartenzahlung ist in Vorbereitung" is not shown; only cash and invoice | N |

## C. Brand, domain, profiles

| # | Question | Current state | |
| --- | --- | --- | --- |
| Q16 | ~~Official logo~~ **Delivered 2026-12-18** (vector, `assets/brand/schake-volz-logo-master.ai`) and in use. **Open: the subline reads „GETRANKESERVICE“ without Ä.** Intended (e.g. for international legibility) or an oversight? If an oversight, please send the corrected vector file; we have not altered the artwork | Logo shown as delivered | N |
| Q17 | Google Business Profile: does one exist (old "Schake's Bier" profile?), who has the login, and should it be renamed or newly created? | Not linked | L for local SEO, not for go-live |
| Q18 | New Facebook / Instagram: URLs once they exist | No social links on the site | N |
| Q19 | IONOS access for both domains (or a person who makes the DNS changes with us). Who receives mail for info@getraenkeservice-bayreuth.de today, and is info@schakesbier.de still needed? | See `DOMAIN-MIGRATION.md` | L |
| Q20 | Cloudflare account that will own the worker `shakes` (client's own account recommended) | Not set up | L |
| Q21 | Is the old Jimdo site to be closed, and when? | Redirect plan ready | N |
| Q22 | Approval of all German copy and of the branded draft price list (`docs/drafts/`) | Drafts | L |

## D. Photos and image rights

| # | Question | |
| --- | --- | --- |
| Q23 | **80 photos in use on staging** (26 earlier + 54 manufacturer images imported 2026-12-27). The general partner authorisation is recorded, but each manufacturer's own terms still apply. Needed before launch: a short written confirmation per brand (e-mail naming the brand, "Produktfotos auf getraenkeservice-bayreuth.de", and whether background removal is allowed). Brands: Frankenbrunnen, Mönchshof, Kulmbacher, Adelholzener, Libella, Rhön Sprudel, Deit, fritz-kola, Spezi, Veldensteiner, Bad Brambacher, Gerolsteiner, Neue Otto Quelle, Mezzo Mix, Volvic, Aktien, Gampert Bräu, Huppendorfer, Karamalz, Almdudler, Schmitt, plus the brands of the earlier 26 (Augustiner, Bayreuther, Bionade, Coca-Cola, Frucade, Jever, Maisel, Paulaner, Plose). Per-brand notes: `ASSET-MANIFEST.md` | L |
| Q24 | Access to a dealer image database (e.g. GEDAT getITEM via the wholesaler) would cover most of the 199 missing articles with authorised images | N |
| Q25 | Real photos of the two managing directors, the store/warehouse and the vehicle (photo slots are prepared on `/ueber-uns/`) | N |
| Q26 | Alasia: which bottler supplies you, Bad Liebenwerda ("Ambassador Quelle") or RhönSprudel? The two labels differ and neither says "Perle". A look at the crate (GTIN) settles it | N |
| Q27 | Höllensprudel: their public image download is for editorial use only. Please ask your contact there for written permission for the web shop photos (5 articles) | N |
| Q28 | König Otto / Neue Otto Quelle and Plassenburg: the available images are too small (132 × 350 px) or contain decorative illustrations. Please request clean packshots (≥ 1000 px tall) from your contacts: 17 + 9 articles | N |
| Q30 | Image import 2026-12-28: please confirm in writing (e-mail is enough) that the owners approve the use of the 143 product photos from the research package, including retailer photos, and that background removal/cropping is allowed. Höllensprudel's own terms say editorial use only: a short OK from Höllensprudel is advisable | L |
| Q31 | **Resolved 2026-12-30** by the final image approvals: 14 of the 15 open articles now have an approved photo, 606 "Perle" stays without one. Decisions per article: `docs/IMAGE-APPROVALS-2026-12-30.md`. Follow-ups: Q40–Q43 | – |
| Q32 | Image import 2026-12-30 (final package, 30 articles): same written approval as Q30 for these photos and the edits documented in `assets/product-photos/SOURCES-2026-12c.json` (crop from group shots, cutout from blue background with upright rotation, Plassenburg illustration removed) | L |
| Q40 | **Frankenbrunnen Gold 20 × 0,5 (Art. 3904)**: the website now shows PET (per project lead); the price list says "Glas-MW". Please confirm with Markus: is it PET **Mehrweg**, 20 bottles per crate, and is the deposit really **3,10 €**? (3,10 € = 1,50 € crate + 20 × 0,08 €, the usual glass rate; PET-Mehrweg is usually 0,15 € per bottle.) | Price 16,00 € and deposit 3,10 € shown as printed | N |
| Q41 | Schmitt wines 22, 140, 30 ("BB") and 71, 72 ("Henkelbocksbeutel"): the approved photos show Schlegel bottles. Which bottle shape is delivered? | Shop states no bottle shape; price list name shown as source | N |
| Q42 | **Schmitt "Harfensekt" 0,75 (Art. 101)**: the approved image is "Blauer Silvaner Sekt extra brut". Is Harfensekt this Sekt (same product, different name), or a different one? | Name/price unchanged; image note shows the deviation | **L** |
| Q43 | fritz varieties mischmasch kola + orange, fritz-limo honigmelone, fritz-limo apfel-kirsch-holunder: article number, pack (e.g. 24 × 0,33), price and deposit, if they should become orderable | Shown as "nur auf Anfrage", not orderable | N |
| Q44 | Written image approval (as Q30/Q32) for the 16 new files of the final package, incl. the fritz-kola manufacturer photos and the Classic Light cutout | Recorded as approved by the project lead | L |
| Q45 | Production order emails: which address(es) receive real orders (max. 5), and which Outlook mailbox sends them (the n8n Outlook credential's account)? Recipients must be confirmed by Markus/Achim, not assumed | Production workflow prepared as a copy of staging (`N8N-PRODUCTION.md`); `TO` stays a test mailbox until confirmed | L |

## E. Catalogue (unchanged from earlier rounds)

| # | Item | |
| --- | --- | --- |
| D1 | Article number `4912` is used for two products (Plassenburg Johannisbeer schwarz, Plassenburg Traube Rot/Weiß) | N |
| D2 | Article `4049` Bad Brambacher Vita-Mineral Tropic: PET-MW with 6,50 € deposit, correct? | N |
| D3 | Spellings "Schädelsprengger", "Frankenbrunnen Naturelle" | N |
| D4 | Wines and spirits show no deposit; correct? | N |
| D6 | Regional origin labels for ten brands (see `CATALOGUE-VALIDATION.md`) | N |

## F. Price list 01/2027 and online order requests (2026-12-30)

| # | Question | Current handling | |
| --- | --- | --- | --- |
| Q33 | **Coca-Cola 20 × 0,5 l (Art. 3203) costs 20,00 €** in the new list (was 26,00 €), while Coca-Cola light/zero 20 × 0,5 l cost 27,00 €. Typo? | Shown exactly as printed: 20,00 € | L |
| Q34 | Delivery fee **beyond 10 km**: the list says "2,50 € innerhalb Bayreuth, bis 10 km 5 €" and nothing more. What applies further out (e.g. Creußen, Weidenberg, Goldkronach)? Is the 10 km straight-line or driving distance, from the town centre or from Bindlach? | "auf Anfrage"; postcode check uses straight-line distance from Bayreuth centre | L |
| Q35 | "Preise gelten bei Lieferung ab drei Kästen": is that a hard minimum, or do smaller orders cost more? | Stated as printed; orders below 3 crates can still be requested and are flagged in the email | L |
| Q36 | **Delivery times resolved 2026-12-31** (confirmed via project lead): Mon–Thu 8:00–16:00, Fri 8:00–14:00 – replaces 7:30–16:00 and the price list's "8–16 Uhr". Still open: daily area Bayreuth, Bindlach, Heinersreuth (+ Creußen every 4 weeks on Wednesdays) vs. the ~15 km area confirmed in December | Times shown everywhere from `lib/delivery.ts`; area unchanged | N |
| Q37 | Online order requests: which **email address(es)** should receive them, and which service sends them (Make, n8n, Microsoft 365, …)? Its name and a data processing agreement belong in the privacy notice | Form is live on staging but shows phone/email until `ORDER_WEBHOOK_URL` is set (`docs/ORDER-WEBHOOK.md`) | L |
| Q38 | **Resolved 2026-12-31:** the official customer contact email is **info@schakesbier.de** (as printed in the price list). The website shows it everywhere (contact, Impressum, Datenschutz, footer, structured data, order confirmation). The MX/SPF/DKIM/DMARC of schakesbier.de must stay intact when the old website domain is redirected | Done | – |
| Q39 | Order emails (Phase 1, email only): who operates the n8n instance and where (EU?), which SMTP account sends (authorised sender), which test mailbox receives **staging** requests, and which addresses (max. 5) Markus and Achim confirm for real requests? Operator and email provider must be named in the privacy notice | Website side ready and tested locally against the supplied email-only workflows; waiting for GO and the two staging secrets | L |

