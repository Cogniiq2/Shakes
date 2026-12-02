# Catalogue validation and reconciliation

## Source

| | |
| --- | --- |
| Document | `Preisliste 0326.pdf`, 13 pages, created 2026-03-01 |
| Retrieved from | `https://www.schakesbier.de/app/download/12755728/Preisliste+0326.pdf` (the only list linked on the Sortiment page) |
| Archived copy | `sources/schakesbier.de/Preisliste-0326.pdf`, text layout in `Preisliste-0326.layout.txt` |
| Public download | `/downloads/schakes-bier-preisliste-2026-03.pdf` |
| Price validity | from 01.03.2026 |

## Result

| Check | Value |
| --- | --- |
| Product rows in the PDF | 274 |
| Variants imported | 274 |
| Rows the parser could not read | 0 |
| Product families | 224 |
| Brands | 52 |
| Rows with deposit | 248 |
| Rows without a listed deposit (`-`) | 26, all Privat-Weingut Schmitt |
| Duplicate article numbers | 1 (`4912`) |

Rows per PDF page: 20, 25, 23, 23, 25, 23, 25, 22, 25, 20, 20, 21, 2 (total 274).

| Category | Variants | Sub-categories |
| --- | --- | --- |
| Wasser | 69 | Mineralwasser 62, Wasser mit Geschmack 7 |
| Limonaden & Cola | 61 | 61 |
| Säfte & Schorlen | 39 | Säfte & Schorlen 36, Teegetränke 3 |
| Bier | 49 | Biere 44, Biermischgetränke 5 |
| Alkoholfrei & Malz | 13 | 13 |
| Wein & Spirituosen | 26 | Weißwein 11, Rotwein & Rosé 6, Sekt/Secco/Brände 9 |
| Gastro-Flaschen | 17 | 17 |

Packaging codes: Glas-MW 176, PET-MW 42, PET-EW 30, Glas 26.

## Record structure

One record per sellable variant in `data/catalogue/variants.json` (type `VariantRecord` in
`lib/catalogue/types.ts`): stable `id`, `articleNumber` as string, `familyId`, `slug`, `officialName`
(verbatim from the PDF), display `name`, `brand`, `variety`, `category`, `subcategory`, `quantity`,
`volumeMl`, `totalVolumeMl`, `priceCents`, `depositCents` (or `null`), `depositStatus`, `material`,
`returnType`, `packCode`, `unitType`, `alcohol`, `regionalOrigin`, `preorderOnly`, `published`,
`source {document, version, page, url}`, `priceValidFrom`, `verification`.

Rules:

- Money is integer cents, volume integer millilitres. No floating-point prices anywhere.
- A missing deposit is `null` with `depositStatus: "not-listed"`. It is shown as "kein Pfand ausgewiesen",
  never as 0,00 €.
- There are no stock, availability or rating fields. A test fails if one appears.
- Images are attached by article number through `data/catalogue/image-map.json`, never by position.

## Explicit resolutions

| Case | Resolution |
| --- | --- |
| Article `4912` appears twice (Plassenburg Johannisbeer schwarz 6×1,0 and Plassenburg Traube Rot/Weiß 6×1,0) | Both kept. IDs are `sb-4912-<familyId>`, so they stay distinct. Lookup by article number returns both. Listed for client correction |
| Same product in several packs | One family, several variants, cross-linked on the product page |
| Same pack in Glas and PET or as a Gastro bottle | Slug suffix `-pet-einweg`, `-glas-mehrweg`, `-gastro` |
| Abbreviations in the source ("Bad Bram.", "Maisels", "Neum Lammsbräu") | Normalised for display, original string kept in `officialName` and shown on the product page |

## Probable source errors (not corrected, reported)

| Article / text | Observation |
| --- | --- |
| `4912` | Used for two different products |
| `4049` Bad Brambacher Vita-Mineral Tropic | Listed as PET-MW with a 6,50 € deposit, unusual for that pack |
| "Schädelsprengger" | Probably "Schädelsprenger" |
| "Frankenbrunnen Naturelle" | Usually "Naturell" |
| "Neum Lammsbräu" | Abbreviation of Neumarkter Lammsbräu |

Prices and deposits were not altered in any of these cases.

## Editorial additions (not from the price list)

- `regionalOrigin` for ten brands: Bayreuther, Maisel's, Aktien, Becher Bräu (Bayreuth); Kulmbacher,
  Mönchshof, EKU, Kapuziner, Plassenburg (Kulmbach); Krug Bräu (Fränkische Schweiz). Set in the `REGIONAL`
  table of the importer. Awaiting client confirmation.
- `alcohol` class and `category` mapping, derived from the price-list section headings.
- `preorderOnly` for the 17 Gastro bottles, from the list's own note "nur auf Vorbestellung erhältlich".

## Automated validation

`npm test` runs `tests/unit/catalogue.test.ts` (and `logic.test.ts`), 44 tests:

- Row count equals an independent regular-expression count over the PDF text, and the sorted list of article
  numbers matches the source exactly.
- Unique IDs and slugs, URL-safe slugs, article numbers are strings.
- Integer and plausible price, deposit, volume and quantity; `totalVolumeMl = quantity × volumeMl`.
- 26 null deposits, none equal to 0.
- Category, sub-category and packaging code are consistent with return type.
- Every image mapping points at an existing article and existing files.
- Re-running the importer reproduces `variants.json` byte for byte.

Regression cases read by hand from the PDF:

| Article | Product | Pack | Price | Deposit |
| --- | --- | --- | --- | --- |
| 1014 | Adelholzener Sanft | 12 × 0,75 L | 12,00 € | 3,30 € |
| 1131 | Plose Naturale | 6 × 1 L | 12,00 € | 2,40 € |
| 1182 | Volvic Naturelle | 6 × 1,5 L | 14,00 € | 3,00 € |
| 3193 | Bionade Holunder | 12 × 0,33 L | 16,00 € | 2,46 € |
| 3204 | Coca-Cola | 24 × 0,33 L | 24,00 € | 5,10 € |
| 1097 | Gerolsteiner Sprudel | 12 × 0,75 L | 15,00 € | 3,30 € |

All six pass.

## Importing a new price list

Requires `pdftotext` (poppler-utils).

```bash
npm run catalogue:import -- --pdf sources/schakesbier.de/Preisliste-MMYY.pdf \
  --version 2026-09 --valid-from 2026-09-01 --url "https://www.schakesbier.de/…"
npm test
```

1. The importer exits with an error if any row that looks like a product cannot be parsed. Nothing is
   skipped silently.
2. Read `data/catalogue/import-report.json` (counts, duplicates, problems) and the git diff of
   `variants.json`: every price change is visible line by line.
3. New brands must be added to the brand table in `scripts/import-pricelist.mjs`; the importer names any
   row whose brand it does not know.
4. Update the six regression rows in the test if those prices changed, copy the PDF to `public/downloads/`
   and update `site.priceList` in `lib/site.ts`.
5. Slugs are derived from name and pack. If a product is renamed, add a redirect in `next.config.ts`.

## Re-verification on 2026-12-02

The catalogue was reconciled again without changes to the data: 274 rows, article numbers identical to the
PDF text, six regression rows, 26 null deposits, one duplicate number (4912), unit prices recomputed from
cents and millilitres, every image mapping resolving to existing files (now three sizes per photo). The
importer reproduces `variants.json` byte for byte. A separate session with access to the client's website re-fetched it at 21:03 UTC: the Sortiment page links
exactly one PDF, "Preisliste 0326", byte-identical to the archived file (sha256 `11c201ae…`). No newer list
is published. Whether a newer list exists offline remains client item C9.
Report: `docs/research/client-site-refresh-2026-12-02.md`.

New guards: no article slug may equal a category slug or reserved path; collections may reference only
existing article numbers.

## Limits

The import is as correct as the PDF text layer. It has been cross-checked by count and by article number,
and six rows by eye. It has not been checked line by line by a person against a printed list; a one-time
client review of the generated catalogue is recommended before launch.
