# Phase 2 integration roadmap

How the ordering platform and the admin attach to what exists. Design only; nothing is provisioned.
Data model and admin functions: `PHASE-2-ADMIN-BLUEPRINT.md`.

## Target shape

| Part | Host (to be decided) | Access | Data |
| --- | --- | --- | --- |
| Public site (this repository) | confirmed domain | public | read-only catalogue, no customer data |
| Ordering | `bestellen.<domain>` or `/bestellen` in a second app | customers, optional account | writes orders through server-side endpoints only |
| Admin | `intern.<domain>`, behind Cloudflare Access | staff with MFA | full access by role |
| Database | managed Postgres in the EU (for example Supabase) | never from the public site with elevated keys | system of record |
| Automation | n8n or queue workers | server-side only | notifications, exports |

The public site must keep working if ordering or the database is down. It therefore keeps reading a
published snapshot of the catalogue, never live tables.

## Seams already in the code

| Seam | File | Phase 2 use |
| --- | --- | --- |
| Catalogue access | `lib/catalogue/types.ts` → `CatalogueRepository` | Database-backed implementation; the UI does not change |
| Stable ids | `VariantRecord.id`, `articleNumber` as string, `familyId`, `slug` | Primary keys carry over; URLs stay |
| Money and volume | integer cents, millilitres | Same in the database |
| Deposit as nullable | `depositCents: number \| null` | Deposit ledger separate from revenue |
| Enquiry selection | `lib/shortlist/model.ts` → `ShortlistEntry { id, qty, p }` | Becomes the prefill of a cart. It is never an order by itself |
| Collections | `data/collections.ts` | Table `collections` with items; approved bundles as a separate type |
| Delivery rules | `lib/site.ts` (areas, postcodes), `lib/features.ts` (`DeliveryTerms`) | Tables `delivery_areas`, `postcodes`, rules per area |
| Business enquiry | `lib/enquiry.ts` | Fields map to a business account request with rhythm |
| Origin and environment | `lib/config.ts` | Each app gets its own origin variable |
| Feature flags | `lib/features.ts` | Move to remote config when the admin exists |
| Analytics | `lib/analytics.ts` | Order events with value buckets, after consent rules are settled |

## Rules for the build

1. **Orders store snapshots.** Each order line copies name, pack, article number, price, deposit and VAT
   rate at the time of ordering. Later price lists never change old orders.
2. **Revenue and deposits are separate ledgers.** Deposit charged, deposit returned, balance per customer.
3. **VAT is per product, not global.** Do not assume one rate; take rates from the accountant.
4. **Authorisation in the database.** Row-level security for every table; the public key can read published
   catalogue rows only. Service keys exist only in server-side code and secret stores.
5. **Every admin change is logged** with actor, time, before and after.
6. **No personal data in the public app or in analytics.**
7. **Backups and a tested restore** before the first real order.

## Sequence

| Step | Result | Depends on |
| --- | --- | --- |
| 0 | Decisions: order request or binding checkout, payment methods, legal texts commissioned | Client, lawyer |
| 1 | Database schema, import of `variants.json`, read-only admin | 0 |
| 2 | Public site reads a published snapshot generated from the database (same repository interface) | 1 |
| 3 | Price-list upload with diff and publish in the admin | 1 |
| 4 | Ordering app: cart from Merkliste, postcode gate, order request, confirmation mail | 0, 1 |
| 5 | Orders inbox, delivery notes, status | 4 |
| 6 | Delivery rules, fixed days, standing orders | 5 |
| 7 | Accounts for businesses, agreed prices, invoices | 5 |
| 8 | Deposit ledger, reports for the tax adviser | 5 |
| 9 | Online payment, if wanted | 4, provider contract |

## Migration checks

Row counts equal (274), ids and slugs unchanged, the six regression prices identical, every URL in the
current sitemap still answers 200, the catalogue tests run unchanged against the new repository.
