# Analytics strategy

**State: prepared, switched off.** No analytics provider is loaded, no request leaves the browser, and a
test asserts that no third-party request is made. `features.analytics` is `false` and no receiver is
registered.

## What exists in code

`lib/analytics.ts` exposes `track(event, props)`. Calls are placed at the points below. Without approval
they do nothing.

| Event | Fired when | Means | Does not mean |
| --- | --- | --- | --- |
| `shortlist_add` | An article is saved | Interest in an article | An order |
| `shortlist_copy` | The list text is copied | Intent to send a request | A sent request |
| `shortlist_email_draft` | The mail link is clicked | A draft was opened | An e-mail was sent |
| `business_enquiry_draft` | Business draft opened | B2B interest | A lead |
| `phone_click` | A phone link is clicked | Intent to call | A call or an order |
| `compare_open`, `catalogue_view_change` | UI use | Feature adoption | – |
| `planner_complete` | Planner result sent to mail | Event interest | – |

Defined in the type but not wired yet: `catalogue_search`, `catalogue_filter`, `category_select`,
`product_view`, `postcode_check`, `email_draft_open`, `pricelist_download`. Wire them when a provider is
chosen, so no dead calls accumulate.

## Data rules (enforced by the type)

Properties are limited to five coarse keys: `category`, `result`, `view`, `source`, `count_bucket`.
Never sent: search text, postcodes, names, e-mail addresses, phone numbers, enquiry content, article lists.
A postcode check would report only `result: regular | scheduled | outside`.

## Choosing a provider

| Option | Consent needed | Note |
| --- | --- | --- |
| Cloudflare Web Analytics | Generally none (no cookies, no cross-site id) | Page views and vitals only, no custom events. Easiest start |
| Self-hosted or EU cookieless tool (for example Plausible) | Usually none in its default mode | Custom events possible. Needs a processing agreement and a CSP entry |
| Google Analytics 4 | Yes, with a consent banner | Only if advertising attribution is planned |

Whichever is chosen: update the privacy policy, the CSP (`script-src`, `connect-src`), and get the legal
position checked. No marketing pixel is added without a campaign that needs it.

## What counts as success in Phase 1

Only the business can count real leads. For the first three months, note for each new customer how they
found the business. Site events are indicators of interest, to be read next to that list, never reported as
leads or revenue.

## Phase 2

Orders get an id; the same `track` abstraction can carry an order value bucket for attribution. Revenue
reporting belongs in the order database, not in web analytics, and must keep goods and deposits separate.
