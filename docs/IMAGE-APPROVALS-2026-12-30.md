# Image approvals – final package (2026-12-30)

Package: `Schake_Volz_Final_Bildfreigaben_Fritz.zip` (manifest `BILD_MANIFEST.csv`, 17 files).
The decisions below were **explicitly confirmed by the project lead after reviewing the PDF photo references**. This file records
what was approved, what was done with each image and what is still open. Staging only; nothing here is released to production.

All 17 files were checked against the SHA-256 in the manifest before import (17/17 match). Masters are in `assets/product-photos/`,
provenance per file in `assets/product-photos/SOURCES-2026-12e.json`. No watermark was removed, no packshot was generated,
no image was upscaled (the pipeline never enlarges; small originals are also capped to their native pixel height on screen).

## Price-list articles (14 approved, 1 deliberately without photo)

| Art.-Nr. | Article (price list) | Approval | Implementation | Open point |
| --- | --- | --- | --- | --- |
| 1991 | Alasia Perle Spritzig 12x1,0 | Variant B (red cap) | Manufacturer image (RhönSprudel download), transparent PNG, unchanged | – |
| 1992 | Alasia Perle Medium 12x1,0 | Variant B (red cap) | as 1991 | – |
| 1325 | Neue Otto Quelle Still 20x0,5 | Extrastill motif approved for "Still" | File is pixel-identical (same SHA-256) to the image already used for 1326, so 1325 **shares** that asset. 1325 and 1326 stay separate articles with their own numbers and prices. Image note on the product page: label shows "Extrastill" | – |
| 2046 | Bad Brambacher Plus Lemon 12x0,7 | Right bottle (0,7 l glass) | The glass bottle is partly hidden by the PET bottle in front of it; isolating it would require reconstructing hidden parts. **Honest manufacturer group image** used unchanged (incl. "Green Brand" seal), with an image note naming the right glass bottle as the article | Single-bottle packshot would be nicer (optional) |
| 3904 | Frankenbrunnen Gold 20x0,5 | PET 0,5 l, single bottle | Single-bottle image. Public catalogue shows **PET (Mehrweg)**, see "Owner corrections" | Deposit/Mehrweg, see Q40 |
| 3428 | Fritz-Kola Ohne Zucker 24x0,33 | Classic Light (not Super Zero) | Classic Light packshot. Displayed name "Fritz-Kola Classic Light"; price 31,00 € and deposit 3,42 € unchanged. Cutout: the white label merges with the light studio background, so the bottle outline was mirrored about its axis to decide which original pixels to keep – nothing painted in | – |
| 5424 | Aktien Landbier 20x0,5 | Dunkel confirmed | Displayed name "Aktien Landbier Dunkel"; price list name kept as source | – |
| 9311 | König Otto Shui Spritzig 24x0,25 | Right-hand image (neutral cutout) | Effective motif only 64 × 238 px: all three sizes stay at native size; display height capped at native pixels | Larger packshot would help (Q28) |
| 22 | Scheurebe Kabinett Halbtrocken 0,75 BB | Wine motif approved | Image shows a Schlegel bottle; "Bocksbeutel" is **no longer stated** in the shop (price list name unchanged and shown as source) | Bottle shape, Q41 |
| 140 | Spätburgunder Trocken 0,75 BB | Wine motif approved | as 22 | Q41 |
| 30 | Gewürztraminer 0,75 BB | Wine motif approved | as 22 | Q41 |
| 71 | Bacchus 0,25 Henkelbocksbeutel | Wine motif approved | Image shows a small Schlegel bottle; "Henkelbocksbeutel" no longer stated in the shop | Q41 |
| 72 | Spätburgunder trocken 0,25 Henkel-BB | Wine motif approved | as 71 | Q41 |
| 101 | Schmitt Harfensekt 0,75 | Collective approval of remaining wine motifs | Image source and label read **"Blauer Silvaner Sekt extra brut"** (label: "extra trocken"), the price list says "Harfensekt". Name and price **not** changed; image note on the product page states the deviation | **Release blocker Q42** – confirm identity before public release |
| 606 | Perle 0,75 | stays without photo | Typographic placeholder (unchanged) | – |

## Owner corrections (display only)

Stored in `data/catalogue/owner-corrections.json` and applied at runtime by the catalogue repository. The imported price-list
data (`data/catalogue/variants.json`: official name, source page, price, deposit, article number, slug) is **unchanged**; the
product page still shows "Bezeichnung dort: „…“" from the price list and says which field was corrected. Only `name`,
`material`, `packCode` and `packNote` can be corrected; price and deposit cannot (enforced in code and by a unit test).

| Article | Field | Price list | Shown now | Status |
| --- | --- | --- | --- | --- |
| 3904 | material / pack | Glas-MW | PET-MW | Confirmed by project lead; deposit open (Q40) |
| 3428 | name | Fritz-Kola Ohne Zucker | Fritz-Kola Classic Light | Confirmed |
| 5424 | name | Aktien Landbier | Aktien Landbier Dunkel | Confirmed |
| 22, 140, 30 | bottle shape | Bocksbeutel (BB) | not stated | Open (Q41) |
| 71, 72 | bottle shape | Henkelbocksbeutel | not stated | Open (Q41) |

## fritz range

| Variety | Status | Implementation |
| --- | --- | --- |
| fritz-kola Original (3421) | price-list article | unchanged, existing photo, 31,00 € / 3,42 € |
| fritz-kola Classic Light (3428) | price-list article | new photo, see above |
| fritz-limo Orange (3422), Bio-Rhabarberschorle (3424) | price-list articles | unchanged |
| mischmasch kola + orange 0,33 l | **request only** | official manufacturer photo |
| fritz-limo honigmelone 0,33 l | **request only** | official manufacturer photo |
| fritz-limo apfel-kirsch-holunder 0,33 l | **request only** | official manufacturer photo |
| Super Zero | not added | – |

The three new varieties have no Schake & Volz article number, pack, price or deposit. They live in a separate editorial file
(`data/catalogue/request-items.json`), not in the catalogue: no invented IDs, no 0 €, not on the shortlist, not in the order
form, not in the search index, sitemap or product structured data. They appear as "Nur auf Anfrage – Preis auf Anfrage" on the
"Limonaden & Cola" category page and on the fritz product pages, with an email/phone enquiry. Manufacturer online prices are not
customer prices and were not used. To make one orderable: add it to the next price list (number, pack, price, deposit), then
remove it from `request-items.json`.

## Coverage after this package

| Set | With photo | Without |
| --- | ---: | ---: |
| Price-list articles (276) | 275 | 1 (606) |
| Request-only items (3) | 3 | 0 |
