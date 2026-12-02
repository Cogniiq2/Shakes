# SEO research: German local beverage delivery site (as of 2026-12-02)

## 0. Method and limits (read first)

- **WebFetch was blocked for every host tried** (`developers.google.com`, `support.google.com`, `web.dev` all failed DNS resolution: outside this session's allowed network domains). No page was opened directly.
- Everything below comes from **WebSearch result snippets** (US-located index). Quotes are the fragments the search tool returned from the named pages. They are short and may come from cached copies; wording should be re-checked on the live page before it is cited in a client document.
- Confidence labels: **[snippet]** = wording returned by search from the official page; **[secondary]** = from trade press or third-party; **[not verified]** = could not be confirmed at all.
- To verify directly, these hosts must be allowed in the session network settings: developers.google.com, support.google.com, web.dev, motion.dev, gsap.com, www.wagemut.studio, studio-arva.com.

---

## A. Local business structured data

URL: https://developers.google.com/search/docs/appearance/structured-data/local-business

- **Required:** only `name` (search summary of the page; older versions also listed `address` as required, so check the live table). [snippet]
- **Recommended:** `address` (PostalAddress), `geo`, `openingHoursSpecification`, `telephone`, `url`, `priceRange`, `menu` (food establishments only), plus `aggregateRating`/`review` with a restriction (below). [snippet]
- **openingHoursSpecification:** each entry has `dayOfWeek`, `opens`, `closes` in hh:mm:ss; `validFrom`/`validThrough` for seasonal hours; 24h = opens 00:00, closes 23:59. [snippet]
- **Sub-type:** "use the most specific LocalBusiness sub-type possible"; one LocalBusiness per location. [snippet]
- **Service-area business without storefront:** no explicit Google Search wording was found on omitting `address` for SABs. `areaServed` is a schema.org property ("geographic area where a service or offered item is provided", supersedes `serviceArea`) but is not in Google's documented LocalBusiness property list. [not verified on Google's page]
- **aggregateRating / review:** `review` and `aggregateRating` are "only recommended for sites that capture reviews about other local businesses". [snippet]
- **Self-serving rule** (https://developers.google.com/search/docs/appearance/structured-data/review-snippet and https://developers.google.com/search/blog/2019/09/making-review-rich-results-more-helpful): "If the entity that's being reviewed controls the reviews about itself, their pages that use LocalBusiness or any other type of Organization structured data are ineligible for star review feature." Covers markup placed directly or "via an embedded third-party widget". [snippet]

Consequence: emit one `LocalBusiness` (a specific sub-type if one fits) with name, address, geo, telephone, url, opening hours; do NOT put `aggregateRating` on the business itself. If the business has no customer-facing premises, keep the markup consistent with what the Business Profile shows; `areaServed` is harmless but gives no documented rich-result benefit.

## B. Product structured data

URLs:
- Intro: https://developers.google.com/search/docs/appearance/structured-data/product
- Product snippets: https://developers.google.com/search/docs/appearance/structured-data/product-snippet
- Merchant listings: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
- Variants: https://developers.google.com/search/docs/appearance/structured-data/product-variants

- **Difference:** product snippets are for product pages where people cannot directly purchase (more review options, e.g. pros/cons on editorial reviews). Merchant listings are for pages where a shopper can buy from you (richer data: sizing, shipping, returns). [snippet]
- **Product snippet required:** `name` plus at least one of `review`, `aggregateRating`, `offers` ("You only need to provide one of review, aggregateRating, and offers"). Offer or AggregateOffer accepted; price needed in the Offer; `priceCurrency` recommended. [snippet]
- **Merchant listing required:** `name`, `image`, `offers` as a single `Offer` (not AggregateOffer) "as the merchant has to be the seller of the product"; price required and "merchant listing experiences require a price greater than zero"; `priceCurrency` required. [snippet]
- **Variants:** ProductGroup + Product, following the merchant listing or product snippet required lists. [snippet]
- **Enquiry-only Offer:** no official sentence found that addresses phone/e-mail ordering explicitly. The documented split is "can purchase on the page" vs "cannot". An enquiry-only page is on the product-snippet side. [inference from snippet]
- **Restricted products:** the product snippet page excludes products that are "widely prohibited or regulated"; the examples returned are "firearms and weapons, recreational drugs, tobacco and vaping products, and gambling-related products". **Alcohol is not in the returned example list.** [snippet]
- **Alcohol in Merchant Center / free listings** (https://support.google.com/merchants/answer/12077694, https://support.google.com/merchants/answer/6150139): alcohol is "allowed with limitations"; Germany is in the allowed-country list; the policy "applies to free listings"; no targeting of people below legal drinking age; specific Google product categories required. Google's change log says Shopping ads and free listings policies were to be consolidated in September 2026, so the page may have moved. [snippet]

Consequence: mark variant pages up as `Product` with an `Offer` carrying the real price, EUR and availability only if a real, visible price is shown on the page; treat the result as product-snippet eligibility, not merchant listings, and do not add shipping/return markup that implies online checkout. Beer/wine pages are not excluded by the wording found, but confirm the live "content guidelines" list.

## C. FAQ and HowTo rich results

- **2023 state:** FAQ rich results "will only be shown for well-known, authoritative government and health websites"; HowTo limited to desktop, then removed. https://developers.google.com/search/blog/2023/08/howto-faq-changes [snippet]
- **Current state (changed in 2026):** the documentation updates log carries a notice dated 8 May 2026 that the FAQ rich result "will no longer appear in Google Search starting May 7, 2026", and a June 2026 entry that the FAQ rich result documentation was removed. https://developers.google.com/search/updates [snippet]. Trade press (Search Engine Land, SE Roundtable, SEJ) reports the same, plus removal of the Search Console report and Rich Results Test support in June 2026 and API support in August 2026. [secondary]
- Google's standing line on unused markup: "there's no need to proactively remove it. Structured data that's not being used does not cause problems for Search, but also has no visible effects". [snippet]
- **HowTo:** deprecated since 2023, no rich result.

Consequence: your belief was correct until May 2026; now FAQ rich results are gone for all sites. Keep visible FAQ content for users; FAQPage markup is optional and earns no SERP feature. Do not build HowTo markup.

## D. Site move with URL changes

URL: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
Tool: https://support.google.com/webmasters/answer/9370220

- **Key steps** (from the doc's structure as summarised): prepare the new site, build an old-to-new URL mapping, start the move with server-side permanent redirects, update canonicals/internal links/sitemaps, monitor both properties in Search Console. [snippet, structure not quoted verbatim]
- **Redirect duration:** "Keep the redirects for as long as possible, generally at least 1 year. This timeframe allows Google to transfer all signals to the new URLs." Consider keeping them indefinitely for users. [snippet]
- **Change of Address tool:** only for domain or subdomain changes; not needed for HTTP to HTTPS, www/non-www, or path changes on the same domain. "You must be an owner of both the old and new properties in Search Console" with the same Google account. Works "only on properties at the domain level"; "does not move any subdomains below the specified domain (including www)". Pre-work: "implement a 301 redirect from your old homepage to your new homepage". Help page says "Maintain the redirects for at least 180 days" and the tool's effect lasts 180 days. [snippet; help page copy may be dated]
- **Redirect types** reference: https://developers.google.com/search/docs/crawling-indexing/301-redirects

Consequence: map every old URL 1:1 to its new equivalent with 301/308, keep redirects at least 12 months (preferably permanently), keep the old domain registered, and use Change of Address only if the hostname itself changes.

## E. Canonicalisation, faceted navigation, noindex and robots.txt

- **Canonical methods and strength** (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls): redirects are "a strong signal that the target of the redirect should become canonical"; `rel="canonical"` link annotations are "a strong signal"; sitemap inclusion is "a weak signal that helps the URLs that are included in a sitemap become canonical". Use the link element or the HTTP header, not both. [snippet]
- **Do not use robots.txt for canonicalisation**; Google "may still index URLs that are disallowed in robots.txt without their content". **Do not use noindex** "to prevent selection of a canonical page within a single site, because it will completely block the page from Search". [snippet]
- **Faceted navigation doc has moved** to https://developers.google.com/crawling/docs/faceted-navigation (Dec 2024 blog: https://developers.google.com/search/blog/2024/12/crawling-december-faceted-nav). If filter URLs are not needed in Search, "you can prevent their crawling" with robots.txt; URL fragments for filters have "no impact on crawling (positive or negative)"; `rel="canonical"` "may, over time, decrease the crawl volume of non-canonical versions"; `rel="nofollow"` only works if every link to those URLs carries it. [snippet]
- **noindex + robots.txt** (https://developers.google.com/search/docs/crawling-indexing/block-indexing): for noindex to work "the page or resource must not be blocked by a robots.txt file, and it has to be otherwise accessible to the crawler". noindex inside robots.txt is unsupported since 2019. [snippet]

Consequence: for a static site, do filtering client-side with fragments or state (no crawlable `?filter=` URLs). If query-parameter filter URLs must exist, pick ONE control: robots.txt disallow (saves crawl, no canonical consolidation) OR crawlable with self-consistent `rel=canonical` to the unfiltered page. Never combine robots.txt disallow with noindex on the same URL. Each of the 274 variant pages gets a self-referencing absolute canonical.

## F. Sitemaps

URL: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
Blog: https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping

- "Google ignores `<priority>` and `<changefreq>` values." [snippet]
- Google uses `<lastmod>` "if it's consistently and verifiably accurate"; it should reflect "the date and time of the last significant update to the page". [snippet]
- Every URL listed in a sitemap is treated as a suggested canonical. [snippet]

Consequence: emit only canonical, indexable, 200-status absolute URLs; omit `priority` and `changefreq`; set `lastmod` from real content change dates (not build time), otherwise leave it out.

## G. Doorway abuse and scaled content abuse

URL: https://developers.google.com/search/docs/essentials/spam-policies

- **Doorway abuse:** "when sites or pages are created to rank for specific, similar search queries. They lead users to intermediate pages that are not as useful as the final destination." Listed example: "Having multiple domain names or pages targeted at specific regions or cities that funnel users to one page". [snippet]
- **Keyword stuffing example on the same page:** "Blocks of text that list cities and regions that a web page is trying to rank for". [snippet]
- **Scaled content abuse:** "when many pages are generated for the primary purpose of manipulating search rankings and not helping users", regardless of whether produced by automation, humans or both; Search Console help phrases it as "creating large amounts of unoriginal content that provides little to no value to users". Introduced March 2024 (https://developers.google.com/search/blog/2024/03/core-update-spam-policies). [snippet]
- 2015 doorway guidance asks whether pages are "an integral part of the site's user experience" or exist only for search engines (https://developers.google.com/search/blog/2015/03/an-update-on-doorway-pages). [snippet]
- Side note: a new spam policy on "back button hijacking" was announced April 2026 (https://developers.google.com/search/blog/2026/04/back-button-hijacking); relevant if any history manipulation is planned in page transitions. [title only]

Consequence: only publish a city/district page where it carries facts that differ per place (delivery days, minimum order, delivery fee, postcode list, pickup or deposit rules, local references). No template pages with only the place name swapped, no city-list text blocks, and no extra domains pointing at the same content.

## H. IDN (umlaut) domains and exact-match domains

- **IDN:** "Google treats the Punycode version of a hostname as being equivalent to the unencoded version, so you don't need to redirect or canonicalize them separately." Use UTF-8 for path and query. https://developers.google.com/search/blog/2015/07/googles-handling-of-new-top-level [snippet; 2015, no newer dedicated doc found]
- 2009 Q&A recommends Punycode rather than percent-encoding for hostnames: https://developers.google.com/search/blog/2009/08/advanced-q-from-appropriately-named-smx [snippet]
- **Exact-match domains:** no Search Central documentation page states a ranking advantage. Statements found are from Google staff via social media, reported by trade press: John Mueller, 2017: "there is no magic EMD bonus"; 2020: "There's no secret (or public) SEO-bonus for having your keywords in the domain name." Matt Cutts, 2012: low-quality exact-match domains get reduced visibility. Sources: https://www.seroundtable.com/google-emd-bonus-rank-24108.html , https://www.searchenginejournal.com/google-no-seo-bonus-for-keyword-based-domains/438324/ [secondary]

Consequence: pick ONE hostname form as canonical and use it identically in canonicals, sitemap, hreflang, structured data and the Business Profile; write the `xn--` form wherever a tool, DNS record, certificate or e-mail system needs ASCII. Do not expect a ranking gain from the keyword domain; if the umlaut domain is secondary, 301 it to the main one rather than mirroring.

## I. Google Business Profile

Guidelines: https://support.google.com/business/answer/3038177
Service areas: https://support.google.com/business/answer/9157481
Address: https://support.google.com/business/answer/2853879
Reviews across profiles: https://support.google.com/business/answer/3098204
Ownership transfer: https://support.google.com/business/answer/3415281
Review policy: https://support.google.com/contributionpolicy/answer/7400114 and https://support.google.com/contributionpolicy/answer/16597558

- **Service-area business:** one that visits or delivers to customers but does not serve them at its address. "If you're a service-area business, you should hide your business address from customers." [snippet]
- **Hybrid:** serves customers at the address AND delivers; "can show their storefront address and designate a service area". Rule: "If you serve customers at your business address and also have a service area: Enter both"; "If you don't serve customers at your business address: Remove your address and only enter your service area." [snippet]
- **Service area definition:** by city, postal code or other area; "You can't set your service area as a radius"; overall area "shouldn't extend farther than about 2 hours of driving time from where your business is based". A numeric cap (commonly cited as 20 areas) was NOT confirmed in the results. [snippet / not verified]
- **Business name:** "Including unnecessary information in your business name isn't permitted, and could result in the suspension of your Business Profile." Name must match real-world signage and branding. [snippet]
- **Change of ownership:** transfer primary ownership of the existing profile to the new owner; this keeps profile data including reviews. New owners/managers wait 7 days before managing all features. [snippet]
- **Move of address:** same business name at a new location: reviews move with the profile (edit the address, do not create a new profile). If a duplicate was created by mistake, reviews can be moved by contacting support. [snippet]
- **Rename:** minor name change keeps reviews; a change that amounts to a new business is treated as a new business. A change of legal entity alone is not addressed in the wording found. [snippet / community reports are anecdotal]
- **Incentivised reviews:** merchants may not offer "incentives such as payment, discounts, free of cost goods and/or services in exchange for posting any review or revision or removal of a negative review"; may not "discourage or prohibit negative reviews, or selectively solicit positive reviews from customers". [snippet]

Consequence: if customers can collect at the premises during stated hours, run it as a hybrid (address shown plus service areas by town/postcode); if delivery only, hide the address. Use the real trading name with no "Getränkelieferdienst Bayreuth" additions. On an entity or owner change, keep the existing profile and transfer ownership; never open a second profile. Ask all customers for reviews without rewards or filtering.

## J. Core Web Vitals

URLs: https://web.dev/articles/vitals , https://web.dev/articles/defining-core-web-vitals-thresholds , https://developers.google.com/search/docs/appearance/core-web-vitals

- LCP: good at or below 2.5 s; poor above 4.0 s.
- INP: good at or below 200 ms; poor above 500 ms.
- CLS: good at or below 0.1; poor above 0.25.
- Assessed at the 75th percentile of page views (field data, mobile and desktop separately); an origin passes when the 75th percentile of all three is "good". [snippet]

Consequence: budget animation work against INP and CLS: reserve image dimensions, animate transform/opacity only, keep drag and scroll handlers off the main-thread hot path, and do not let the LCP image depend on client-side JavaScript.

---

## Reference URLs (none could be loaded; WebFetch blocked)

| URL | Status | What is known |
|---|---|---|
| https://www.wagemut.studio/en/projects/poura | Not loaded, not found in search index | Wagemut is a Düsseldorf creative studio (Webflow-based portfolio). An Awwwards entry "Poura - The new DRINKCULTURE" (Honorable Mention, 13 Jan 2023) exists at https://www.awwwards.com/sites/poura-the-new-drinkculture but the results did not show a Wagemut credit. Motion style unverified. |
| https://studio-arva.com/work/rebar/ | Not loaded, not found in search index | Nothing could be established. |
| https://motion.dev/docs/react-drag | Exists in search index | Drag gesture guide (see API notes). |
| https://motion.dev/docs/react-animate-presence | Exists in search index | Exit animations (see API notes). |
| https://motion.dev/docs/react-layout-animations | Exists in search index | FLIP layout animations, `layout`, `layoutId` shared elements. |
| https://gsap.com/docs/v3/Plugins/ScrollTrigger/ | Exists in search index | Scroll-linked animation: `scrub`, `pin`, `snap`, `toggleActions`. |

### Motion (motion.dev) API notes, from search snippets

- **Drag callbacks:** "Each callback is provided with the original PointerEvent, and an info object" containing `point`, `delta`, `offset`, `velocity` (velocity = current pointer velocity). `onDragEnd(event, info)` therefore exposes `info.velocity.x/y` and `info.offset.x/y` for swipe thresholds.
- **dragMomentum:** on by default; on release Motion runs an inertia animation from pointer velocity; disable with `dragMomentum={false}`.
- **dragSnapToOrigin:** boolean, default false; element animates back to its origin when the drag ends.
- **dragTransition:** tunes the inertia (power, min/max, bounce stiffness/damping, timeConstant).
- `dragConstraints` / `dragElastic`: listed as features ("Elastic constraints") but exact wording not returned.
- New vanilla `drag()` API (https://motion.dev/docs/drag) uses `onEnd` with the same info object.
- **AnimatePresence `mode`:** `"sync"` (default, in and out simultaneously), `"wait"` (entering child waits for the exiting one; one child at a time), `"popLayout"` (exiting element is popped out of document flow so siblings reflow; pair with `layout`; custom component children need forwardRef, and the parent needs a non-static position).
- **AnimatePresence `custom`:** passes data to dynamic variants of exiting components whose props can no longer update, e.g. `exit: (direction) => ({ x: direction < 0 ? 300 : -300, opacity: 0 })`.
- **`propagate`:** when true, children's exit animations also fire when a parent AnimatePresence removes this one.
- **View transitions:** documented. `animateView` (vanilla): https://motion.dev/docs/animate-view ; React `AnimateView` component: https://motion.dev/docs/react-animate-view . Search summary states: requires React and React DOM 19.3 or later, imported from a separate entry point (not `motion/react`), no longer needs Motion+ membership, enter/exit triggered by wrapping state changes in `startTransition`, `transition` prop accepts Motion transition options, limited to CSS-animatable values because it animates view-transition pseudo-elements. `layoutId` measures layout and uses FLIP; AnimateView morphs browser snapshots. The exact import path and the React version requirement must be checked on the live page and against the Next.js version in the repo before use.

### GSAP ScrollTrigger notes, from search snippets

- `toggleActions`: four actions for onEnter, onLeave, onEnterBack, onLeaveBack; default `"play none none none"`.
- `scrub`: true links progress to scroll; a number is the catch-up time in seconds. Use scrub OR toggleActions, not both.
- `pin`, `snap` (progress values 0 to 1, or `"labels"`).

---

## German search-intent check (US-located results, no volumes)

Results may differ substantially from google.de in Germany; the local pack (Maps) is not visible in this tool and is likely the dominant feature for these queries.

**Observed across all five commercial queries:** results are dominated by directories and review portals. Almost no supplier's own website ranks with a dedicated delivery page.

| Query | Top organic results seen | Page type |
|---|---|---|
| Getränkelieferdienst Bayreuth | reviewhero.io/de/getraenkelieferant/bayreuth; provenexpert.com (Schake's Bier Getränkeheimdienst); sellwerk.de (Getränke Rausch); golocal.de/bayreuth/getraenkevertrieb; dasoertliche.de; werkenntdenbesten.de/getraenkemarkt/bayreuth; getraenke-hoffmann.de (job PDF); gelbeseiten.de; cylex.de; kaufda.de (guide article) | Directory city/category pages, review profile, business profile, job PDF, generic guide |
| Getränkeheimdienst Bayreuth | provenexpert.com (Schake's); golocal.de; dasoertliche.de (lists Abstoß Werner GmbH, Teichweg 14); sellwerk.de; werkenntdenbesten.de; prospektangebote.de (Fristo); cylex.de; gelbeseiten.de; meinprospekt.de | Review profile, directories, leaflet aggregators |
| Getränke liefern lassen Bayreuth | provenexpert.com; golocal.de; reviewhero.io; getraenke-hoffmann.de (two job PDFs); werkenntdenbesten.de; sellwerk.de; kaufda.de guide; dasoertliche.de | Same directory set plus chain job PDFs |
| Wasser liefern lassen Bayreuth | stadtwerke-bayreuth.de (PDFs); zfk.de (water price news); lfu.bayern.de; kurier.de/thema/Trinkwasser; sellwerk.de (Stadtwerke profile) | Utility and public-authority pages; intent read as mains water supply, no beverage supplier |
| Getränke Büro Bayreuth | provenexpert.com; golocal.de; werkenntdenbesten.de; cylex.de; getraenke-hoffmann.de (job PDF); gelbeseiten.de; dasoertliche.de; oeffnungszeitenbuch.de (Sagasser) | Directories, opening-hours aggregators; no office-delivery page |
| Getränkelieferant Gastronomie Bayreuth | provenexpert.com; reviewhero.io; golocal.de; werkenntdenbesten.de; sellwerk.de; meininger.de (trade news, Geins group); dasoertliche.de; about-drinks.com (job); bayern-international.de (Lippert Getränkefachgroßhandel company profile) | Directories, trade press, company database entry |

Local names that appear in these results: Schake's Bier Getränkeheimdienst (ProvenExpert profile ranks first or near first on five of six queries), Abstoß Werner GmbH, Markgrafen-Getränkevertrieb, Getränke Rausch, Lippert / Cash Getränke, Getränke Hoffmann, Sagasser, Fristo, Keil.

Readings (inference, not measured):
- A well-built own-site page per intent (home delivery, office, gastronomy) faces weak own-site competition in this index; directories fill the gap.
- "Wasser liefern lassen Bayreuth" is ambiguous; in this index it resolves to mains water. Use "Mineralwasser" / "Wasserkisten liefern" wording to disambiguate.
- Third-party profiles (ProvenExpert, Das Örtliche, Gelbe Seiten, golocal, Cylex, sellwerk) rank for the brand-plus-service terms, so NAP data there must match the site and the Business Profile.

---

## Open items to re-check once the hosts are reachable

1. Live required/recommended tables on the LocalBusiness, product-snippet and merchant-listing pages (especially whether `address` is required and the full restricted-products list).
2. Exact step list and wording on the site-move page.
3. GBP guidelines: numeric service-area cap; any wording on change of legal entity.
4. motion.dev: `AnimateView` import path and React version requirement; `dragConstraints`/`dragElastic` details.
5. The two studio reference sites (wagemut, studio-arva): load and describe motion.
6. Re-run the six queries from a German location, including the local pack.
