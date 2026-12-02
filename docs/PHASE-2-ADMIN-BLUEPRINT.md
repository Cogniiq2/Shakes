# Phase 2 blueprint: ordering platform and admin (target early 2027)

Design document only. Nothing here is implemented. How it attaches to the existing code: `PHASE-2-INTEGRATION-ROADMAP.md`.

Additions since the first version: `collections` and `collection_items` (editorial selections, later approved bundles), `enquiry_selections` (a customer's Merkliste, explicitly not an order), `recurring_orders` (customer, items, rhythm, next date), `vat_rates` per product, `deposit_ledger` (charged, returned, balance per customer), `roles` and `permissions`, `notification_events`. Orders store immutable snapshots of name, pack, price, deposit and VAT rate per line.

## Goal

Customers place real orders online. Achim Schake maintains prices, products and delivery rules himself
without a developer and without a deploy.

## Recommendation in one paragraph

Keep Next.js on Cloudflare. Add a managed Postgres with row-level security and built-in auth (Supabase, EU
region) as the system of record. Start with **order requests confirmed by the business, paid on delivery**,
which matches how the business works today, and add online payment only if order volume justifies the fees,
reconciliation work and refund handling. Build the admin as a protected area of the same application.

The strongest argument against going further at first: a full shop with live stock, online payment and
slot booking is a different business process, not a website feature. Ship the smallest loop that replaces
the phone call, measure, then extend.

## Data model

Money in integer cents, volumes in millilitres, as in Phase 1.

| Table | Key columns | Notes |
| --- | --- | --- |
| `products` | id, family_slug, name, brand_id, category_id, alcohol_class, regional_origin, published | One row per product family |
| `variants` | id, product_id, article_number (text), slug, quantity, volume_ml, material, return_type, unit_type, preorder_only, published | `article_number` is not unique by itself; uniqueness is on `id` |
| `prices` | variant_id, price_cents, deposit_cents (nullable), valid_from, valid_to, price_list_id | History is kept. The current price is the row valid today |
| `price_lists` | id, version, valid_from, source_file, imported_at, imported_by | One row per import, links to the stored PDF |
| `brands`, `categories` | id, slug, name, sort | |
| `images` | id, variant_id or product_id, storage_path, width, height, licence_status, source | Licence status is mandatory |
| `delivery_areas` | id, name, tier, schedule_rule, min_crates, fee_cents | Replaces `lib/site.ts` |
| `postcodes` | postcode, delivery_area_id | |
| `customers` | id, auth_user_id, type (private / business / gastro), name, phone, email | |
| `addresses` | id, customer_id, street, postcode, city, floor, notes | |
| `orders` | id, customer_id, address_id, status, requested_date, confirmed_slot, payment_method, totals in cents, notes, created_at | Status: requested, confirmed, out for delivery, delivered, cancelled |
| `order_items` | order_id, variant_id, quantity, price_cents, deposit_cents | Prices copied at order time |
| `empties_returns` | order_id, deposit_class, quantity, credit_cents | Recorded by the driver or office |
| `audit_log` | id, actor, action, entity, entity_id, before, after, at | Every admin change |

## Migration from Phase 1

1. Create the schema. Load `data/catalogue/variants.json` with a one-off script; `id`, `slug` and
   `article_number` carry over unchanged, so URLs stay stable.
2. Implement `DatabaseCatalogueRepository` against the existing `CatalogueRepository` interface
   (it becomes async) and switch the export in `lib/catalogue/index.ts`.
3. Move catalogue pages to incremental static regeneration with on-demand revalidation when a price is saved.
   This needs the OpenNext incremental cache (R2 or KV) that Phase 1 deliberately omits.
4. Keep the PDF importer: it becomes "upload a price list, review the diff, publish" in the admin.

## Admin functions, in order of value

1. **Price list import with diff**: upload PDF, see added, removed and changed rows, confirm, publish with a
   validity date. Rejects the upload if any row cannot be parsed.
2. **Edit a single product**: price, deposit, published flag, pre-order flag, photo.
3. **Orders inbox**: new requests, confirm with a delivery slot, print a delivery note, mark delivered.
4. **Delivery rules**: areas, postcodes, minimum crates, fees, the four-week Wednesday tour calendar.
5. **Customers**: history, usual order, notes.
6. **Empties**: record returns and credit.
7. **Audit log** and CSV export for the tax adviser.

## Customer functions

Cart of whole crates (single-variety), postcode gate before checkout, delivery date request, age
confirmation for alcohol with an ID check on delivery, order confirmation by e-mail, reorder of the last
order, optional account.

## Security requirements for Phase 2

- Role-based access (owner, staff, driver) enforced in the database with row-level security, not only in the UI.
- Admin sign-in with multi-factor authentication. No shared passwords.
- All mutations through server actions or route handlers with schema validation, CSRF protection,
  rate limiting and a bot check on public forms (for example Cloudflare Turnstile).
- CSP with nonces, since pages become dynamic. Removes the `'unsafe-inline'` compromise of Phase 1.
- Secrets only in Cloudflare and database secret stores. Never in the repository.
- Daily backups, a tested restore, and a retention schedule for customer data.

## Legal work that Phase 2 triggers

Phase 1 avoids these by not concluding contracts online. Phase 2 does not.

- Distance-selling duties: general terms, withdrawal information and its exceptions, order button wording
  ("zahlungspflichtig bestellen"), confirmation e-mail.
- Price display with unit prices in cart and checkout, deposit shown separately.
- Age verification for alcohol sales.
- Privacy policy and records of processing for customer accounts and orders; data-processing agreements
  with every provider; cookie consent if anything beyond strictly necessary storage is used.
- Accessibility (BFSG) applies in full to an online shop unless the micro-enterprise exemption holds.
- If online payment is added: payment provider contract, strong customer authentication, refunds.

All of this needs a lawyer. It is the largest non-technical cost of Phase 2.

## Rough sequence

| Step | Content | Depends on |
| --- | --- | --- |
| 0 | Decide order-request vs full checkout; legal engagement | Client |
| 1 | Database, auth, repository swap, admin read-only | 0 |
| 2 | Price import with diff, product editing | 1 |
| 3 | Order requests, e-mail notifications, orders inbox | 1, legal texts |
| 4 | Delivery rules, slots, empties | 3 |
| 5 | Accounts, reorder | 3 |
| 6 | Online payment (optional) | 3, provider contract |

## Open decisions for the client

Order request or binding checkout. Payment methods. Who processes orders and how fast. Whether prices differ
for pickup, business and gastronomy customers. Whether stock is tracked at all.
