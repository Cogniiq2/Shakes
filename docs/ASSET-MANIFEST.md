# Asset manifest

## Logo (delivered 2026-12-18)

| File | Purpose |
| --- | --- |
| `assets/brand/schake-volz-logo-master.ai` | Client's vector master (Illustrator, PDF-compatible), unaltered |
| `assets/brand/schake-volz-logo-master.svg` | `pdftocairo -svg` conversion: 27 paths, one colour `#363A17`, no background |
| `components/brand/logo-paths.ts` | Generated path data (coordinates rounded to 0.1 unit, glyphs unchanged) |
| `public/brand/schake-volz-logo.svg` / `-white.svg` | Full logo in original colour / white, for press and partners |
| `public/brand/schake-volz-logo.png` | 1320 px on white, referenced as `logo` in the structured data |
| `app/icon.svg` | Favicon: monogram built from the logo's own S, & and V glyphs, ivory on bottle green |
| `public/og.jpg` | Social preview with the full logo in ivory |

Use on the site: one inline SVG sprite per page (`BrandSprite`), every instance inherits the text colour
(bottle green on light, ivory on dark), so there is no background box and no colour mismatch with the palette. The
original olive `#363A17` is kept for the standalone files. Header: full logo from 1024 px; below that only the
„SCHAKE & VOLZ“ line, because the letter-spaced subline would be under 5 px tall on a phone. Widths step from 104 px
(320 px screens) to 256 px. Footer: full logo plus the word mark as a faint watermark.

Rebuild everything with `npm run brand`, then `npm run og` and `npm run pricelist:draft`.

**Open point:** the subline reads „GETRANKESERVICE“ (no Ä). Shown as delivered; question Q16 to the client.

## Final image approvals + fritz range (2026-12-30, staging only)

Source: `Schake_Volz_Final_Bildfreigaben_Fritz.zip` – 14 price-list articles explicitly approved by the project lead after
reviewing the PDF photo references, plus 3 new fritz varieties as request-only items. All 17 files match the manifest SHA-256.
JPEG originals are stored unchanged; PNG originals as lossless WebP (pixel-identical); the Classic Light packshot is stored as a
documented cutout. 1325 shares the 1326 asset (identical file). 2046 uses the manufacturer group image unchanged, with an image
note. Shui (9311) has an effective motif of 64 × 238 px and is shown at native size only. Provenance:
`assets/product-photos/SOURCES-2026-12e.json`; decisions and open points: `docs/IMAGE-APPROVALS-2026-12-30.md`.
Coverage: 275 / 276 price-list articles, 3 / 3 request-only items.

## Rest24 image package (2026-12-30, staging only)

Source: the client's "Rest24" package for the 24 open articles (A/B import candidates; the two copies of the ZIP were
byte-identical; the C reference ZIP was used for identification only). 15 files, all verified (SHA-256, readable,
article exists, nothing already imaged overwritten), each compared by eye with its article.

**Result: 9 new photos. 261 of 276 articles have a photo (95 %); 15 remain** (`docs/IMAGE-GAPS.md`).

| Article | Treatment |
| --- | --- |
| Bad Brambacher Medium / Naturell 9 × 1 l PET, Spritzig / Naturell 12 × 0,7 l glass | Single bottles, background cut out by the pipeline. The 1 l PET render is identical in design to the 0,5 l PET bottle (as with the 1 l Spritzig imported earlier); the source is the 9 × 1 l product page |
| Kondrauer Prickelnd / Medium 12 × 0,75 l, Prickelnd 20 × 0,5 l (new in 01/2027) | Manufacturer cutouts, unchanged |
| Krug Bräu Urstoff 20 × 0,5 l | Only the bottle cut from the retailer photo (bottle + glass with retailer logo on a beige gradient); label untouched |
| König Otto Apfelschorle 20 × 0,5 l | Neutral manufacturer cutout "Apfel Vital" (manufacturer: classic apple spritzer); small original (≈ 304 px after trim), not enlarged |

Not used: NOQ "Still" 1325 (the image is the Extrastill bottle already shown for the separate article 1326),
Aktien Landbier (variety awaits confirmation), tilted marketing shots (Apfelschorle, Shui), Shui neutral at 234 px,
the Krug group shot. Provenance: `assets/product-photos/SOURCES-2026-12d.json`.

## Final product image import (2026-12-30, staging only)

Source: the client's "Letzte 51" package (index + A/B/C ZIPs): 62 files for 50 of the 51 open articles; 1 article (D)
had no image. All files verified (SHA-256, readable, article exists, no imaged article overwritten); every candidate
compared by eye with its article (brand, variety, fill size, glass/PET, pack, label).

**Result: 30 new photos. With the switch to the price list 01/2027 (276 articles, Volvic Touch Kirsche delisted, three
new Kondrauer articles) 252 of 276 articles have a photo (91 %).** Gaps: `docs/IMAGE-GAPS.md`.

| Treatment | Articles |
| --- | ---: |
| Used unchanged (transparent or background cut out by the pipeline) | 25 |
| Gourmet 0.25 l Medium/Spritzig: front bottle isolated from the manufacturer's group shot (0.75 l bottle and crate removed; right contour mirrored on the bottle axis because the 0.75 l bottle stands behind it) | 2 |
| Bad Brambacher Medium 0.7 l: bottle cropped from "bottle + crate" | 1 |
| Krug Bräu Hell 0.33 l: cut from the blue studio background, shadow removed, set upright (15.5°), no upscaling | 1 |
| Plassenburg Traube rot/weiß: both varieties side by side, background illustration removed (silhouette of the identical red bottle used for the white one, because the illustration showed through its clear neck) | 1 |

Not used (31 of 62 files): from A/B, an alternative crate photo (a single bottle existed), two crate-only
400 × 266 px images, the Shui bottle at 234 px and a "Kraft-Stoff" label for the article "Urstoff"; plus all 26 C
reference files (4 with the retailer watermark "tgh24.de", which is never removed or cropped away; 2 PET images for a
glass article; the rest with open questions on variety, bottler or Bocksbeutel shape). Details per file: `assets/product-photos/SOURCES-2026-12c.json` and the
rejection list in `docs/image-gaps.csv`.

**Uniformity pass:** all 252 cutouts were reviewed side by side. The four Bionade 0.33 l manufacturer images carried a
baked-in white "sticker" outline that no other product has; it was removed (only pure-white pixels reachable from the
transparent edge, plus remnants outside the bottle), bottle and label untouched.

Rights: the owners' approval was relayed by the project lead (Q32 asks for it in writing).

## Second product image import (2026-12-28, staging only)

Source: the client's "Restbilder" package (index + 10 ZIP files; the two "B_02" archives were byte-identical), 206
files for the 194 articles without a photo. The client confirmed that the owners want these images used.

**Result: 143 new photos. 223 of 274 articles now have a photo (81 %). 51 remain without one.**

Every file was checked: SHA-256 against the package index, readable format, article exists, article not already
illustrated. Each of the 177 candidate files (A, B and the five Höllensprudel files from C) was reviewed visually on
labelled contact sheets for brand, variety, fill size, glass/PET, pack and label; group shots and suspected
watermarks were inspected at full size. Each processed output was reviewed again on white and on the site's ivory.

| Decision | Articles | Notes |
| --- | ---: | --- |
| Imported unchanged (transparent or cut out from a light background) | 121 | as in the first import |
| Imported as the manufacturer's group shot (bottle with its own branded glass) | 6 | EKU Hell, Krug Bräu Festbier/Lager/Pils, Maisel's Edelhopfen, Veldensteiner Weißbier: bottle and glass overlap, so no clean single crop exists |
| Cropped to the single article bottle | 3 | Kondrauer Medium 0.25 l (next to a 0.75 l bottle), Frankenbrunnen Limit Orange (next to its crate), Frucade Cola-Mix (cast shadow) |
| Plassenburg: embedded fruit illustration removed | 7 | Mask = opaque bottle body + cone for neck and cap; bottle and label untouched |
| Plassenburg Apfelsaft klar/trüb | 1 | Both varieties side by side in one image, because the article covers both |
| Höllensprudel (5) | 5 | Imported at the owners' request; the manufacturer's public download terms say editorial use only, so written confirmation from Höllensprudel is still advisable |
| **Rejected after review** | **29** | see `docs/image-gaps.csv`; main reasons: retailer watermarks (meibier.de, BEOWEIN, background text), wrong pack or label, other products in the shot, tilted marketing shots, too small, group shots with two bottle sizes, Wikimedia photos needing attribution, Plassenburg Traube (illustration shows through the clear neck) |
| Not imported: C (open question) / D | 21 / 1 | as classified in the package (variety or pack unclear, watermarks, PET vs glass, wine bottle shape) |

Article number 4912 is used for two Plassenburg products; the image map now accepts the stable article id
(`sb-4912-plassenburg-johannisbeer-schwarz`) before the article number, and the second product (Traube rot/weiß)
stays without an image.

The pipeline no longer upscales: the 600 px card variant is capped at the source height, and the product page shows
a photo at most at its native pixel height. 35 of the new photos are 489–598 px tall (sharp in cards, slightly
smaller on the product page). Masters: `assets/product-photos/<catalogue-slug>.*` (JPEG/WebP originals unchanged,
PNG stored as visually lossless WebP, anything over 2400 px reduced). Provenance per article (all source files,
URLs, original SHA-256, rights note, processing, review): `assets/product-photos/SOURCES-2026-12b.json`.
The 80 earlier photos and their manifest entries are byte-identical.

**Rights:** 105 of the 143 come from retailer pages, 38 from manufacturer/bottler pages. The owners' approval is recorded; it
does not replace the rights holders' own terms. Before launch, keep a written note of that approval and, where
possible, confirmation from the manufacturers (above all Höllensprudel) or replace retailer photos with originals
from GEDAT getITEM.

## Product image import (2026-12-27, staging only)

Source: the client's research package (11 ZIP files, 269 image files for 248 articles without a photo; index
`DATEIZUORDNUNG.csv`, `ARTIKELSTATUS_alle_248.csv`, `RESTLISTE_Referenz_oder_kein_Bild.csv`).

**Result: 54 new product photos. 80 of 274 articles now have a photo (before: 26). 194 remain without one.**

| Folder in the package | Files | Decision |
| --- | --- | --- |
| `01_Herstellerbilder` (manufacturer/bottler) | 102 articles, 106 files | 54 imported after individual review, 48 rejected (reasons below) |
| `02_Drittquellen_Nutzungsrechte_pruefen` (retailers) | 82 articles, 87 files | **Not imported**: no documented permission from the rights holder |
| `03_Referenzbilder_nicht_importieren` | 60 articles, 76 files | **Not imported**: reference only, by definition |
| no file | 4 articles | gap |

### Review per image

Each manufacturer image was checked visually against its catalogue article for brand, variety, fill size,
material (glass/PET), and label; the file's SHA-256 was verified against the package index. An image was imported only
if everything matched and the bottle is at least 600 px tall after trimming (the smallest existing photo is 660 px).

| Rejected | Articles | Reason |
| --- | --- | --- |
| Höllensprudel | 5 | Public download terms: editorial use only. Needs individual commercial permission |
| König Otto, Neue Otto Quelle (except Extra Still) | 17 | 132 × 350 px: too small for the catalogue; NOQ "Still" additionally shows the Extra Still label (wrong product) |
| Bionade | 4 | Cut-outs with a white contour line ("sticker" look), Kräuter also 130 × 433 px |
| Plassenburg | 9 | Fruit illustration baked in behind the bottle, bottle about 500 px; two articles cover two varieties (clear/cloudy, red/white) while the image shows one |
| Alasia | 2 | Two bottlers (Bad Liebenwerda / RhönSprudel) with different labels; neither label says "Perle". Check GTIN on the delivered crate |
| Vita Malz | 1 | Overview image of a 0.33 l bottle; article is 20 × 0.5 l |
| Veldensteiner Weißbier | 1 | 124 × 300 px |
| Schmitt wines (except Pinot Grigio) | 9 | 81–212 × 300 px; vintage/label not verified |

### Processing (licence-aware)

| Source | Processing | Articles |
| --- | --- | --- |
| Transparent PNG/WebP/AVIF from the manufacturer | Transparent margin trimmed, scaled, WebP. **No change to the depicted product** (relevant for Mönchshof/Kulmbacher, whose terms forbid alteration) | 49 |
| Photo on a solid light background | Background removed with the existing pipeline (an edit: listed so the client can confirm it is covered) | 5: fritz-limo, fritz-spritz, Spezi Zero, Veldensteiner Landbier, Veldensteiner Pils |

Stored masters: `assets/product-photos/<catalogue-slug>.*`. Masters taller than 2400 px were reduced to 2400 px and
all PNG masters stored as lossless WebP (every visible pixel verified identical), because the site output is capped
at 1600 px. Gerolsteiner Medium was AVIF and converted losslessly. Output per photo: 1600 / 1000 / 600 px WebP, as for the
existing photos. The 26 existing photos and their manifest entries were left byte-identical.

Provenance per file (article, variant id, source page, image URL, original SHA-256, rights note, processing, review
date): `assets/product-photos/SOURCES-2026-12.json`. File name = catalogue slug, and a unit test checks that each
image belongs to exactly that article.

### Rights status of the imported photos

The client's general statement that partners authorised their images is recorded. It does not replace the
manufacturers' own terms, so **written confirmation per brand remains a launch condition** (Q23):

| Brand | Photos | Note from the research / our processing |
| --- | --- | --- |
| Frankenbrunnen | 13 | Public findability is not a licence; confirm web/marketing use |
| Mönchshof | 5 | Terms forbid alteration: images used unaltered (trim/scale only) |
| Kulmbacher | 2 | Check terms on editing and retailer use; used unaltered |
| Adelholzener | 4 | Public terms restrict non-private use: personal retailer permission needed |
| Libella | 6 | Regional bottler: confirm the delivered variant and the bottler's rights |
| Rhön Sprudel | 4 | Document web/marketing use and editing |
| Deit | 3 | as above |
| fritz-kola (fritz-limo, fritz-spritz) | 2 | as above; background removed |
| Spezi | 1 | as above; background removed |
| Veldensteiner | 2 | as above; background removed |
| Bad Brambacher | 2 | as above |
| Gerolsteiner, Neue Otto Quelle, Mezzo Mix, Volvic, Aktien, Gampert Bräu, Huppendorfer, Karamalz, Almdudler | 1 each | as above |
| Privat-Weingut Schmitt | 1 | Confirm current vintage/label against stock |

### Remaining gaps

`docs/image-gaps.csv` lists all 194 articles without a photo with status, reason and next step; summary in
`docs/IMAGE-GAPS.md`.

## Product photographs

The first 26 photographs (before the 2026-12 import) were supplied by the project owner in the chat session. **Usage rights are not verified
for any of them.** Most appear to be manufacturer press or shop images. Before launch the client needs either
written permission from each manufacturer or the manufacturers' official press-kit terms. See
`CLIENT-CONFIRMATION-REQUIRED.md`.

### Rights status (2026-12-15)

The client stated that the partners have generally authorised the use of their product images. That statement is
recorded, but it does **not** establish per-image rights: manufacturer terms differ and several are editorial-only.
Status per brand of the 26 photos in use:

| Brand (photos) | Official source found | Published terms (from search snippets, check live) | Status |
| --- | --- | --- | --- |
| Kulmbacher, Mönchshof | mönchshof.de/downloads, kulmbacher-brauerei-ag.de/presse | "einfaches Nutzungsrecht honorarfrei", no alteration; Impressum requires express consent for further use (conflict) | Written OK needed |
| Bayreuther Brauhaus | bayreuther-brauhaus.de/service-downloads (password via Maisel marketing service) | Downloads described for private, non-commercial use | Written OK needed |
| Maisel's Weisse | portal.maiselandfriends.com (B2B login) | Not found | Request portal access + written OK |
| Frankenbrunnen | frankenbrunnen.de (press) | "Abdruck honorarfrei" (editorial wording) | Written OK needed |
| Adelholzener | adelholzener.de (download overview, press) | Private use only; written permission for other use | Written OK required |
| Gerolsteiner | Mediathek | Journalistic use and partners, with credit "© Gerolsteiner Brunnen" | Partner use plausible; confirm in writing |
| Spezi (Riegele), fritz-kola, Jever, Paulaner and others | Newsrooms / none | Editorial only or none found | Written OK needed |

Background removal (our pipeline) is an alteration in the strict sense; Kulmbacher's terms forbid "verändern oder
entstellen". Ask explicitly whether a cut-out on a neutral background is acceptable.

**Recommended route:** (1) one e-mail per manufacturer from the client, naming the brands, the domain and the use
(product pages of a beverage delivery service), asking for written consent and the preferred credit; (2) ask the
wholesaler about access to GEDAT getITEM, the trade master-data pool with authorised pack shots (~30,000 articles),
which would close most of the 199 gaps. Full notes and URLs: `docs/research/media-sources-2026-12-15.md`.

**No new images were acquired in this round.** Manufacturer sites were not reachable from the build environment, and
no source offered terms that allow use without asking. Water and regional beer remain the priority for gaps.

Pipeline: `assets/product-photos/<name>.*` → `npm run images` → `public/products/<name>.webp` (max 1600 px
high), `-md.webp` (1000 px), `-sm.webp` (600 px) and `data/product-images.json`. The background is removed
automatically; labels are never redrawn.

| Asset | Article no. | Source file | Source px | Source size | Output lg/md/sm (KB) | Quality note |
| --- | --- | --- | --- | --- | --- | --- |
| adelholzener-apfelschorle | 4023 | adelholzener-apfelschorle.webp | 557×2000 | 235 KB | 150 / 61 / 29 | Good |
| adelholzener-classic-gastro | – | adelholzener-classic-gastro.webp | 726×2000 | 112 KB | 94 / 43 / 22 | Not mapped: 0,25 L bottle is not in the price list |
| adelholzener-classic | 1013 | adelholzener-classic.jpg | 1000×1000 | 79 KB | 75 / 70 / 31 | 1000 px square source, acceptable, better file welcome |
| adelholzener-naturell | 1015 | adelholzener-naturell.png | 654×2000 | 387 KB | 151 / 58 / 28 | Good |
| adelholzener-sanft | 1014 | adelholzener-sanft.png | 655×2000 | 418 KB | 165 / 62 / 29 | Good |
| augustiner-hell | 5411 | augustiner-hell.jpg | 649×1925 | 242 KB | 139 / 57 / 29 | Good |
| bayreuther-hell | 5425 | bayreuther-hell.webp | 646×2000 | 231 KB | 154 / 66 / 33 | Good |
| bionade-holunder | 3193 | bionade-holunder.webp | 454×1800 | 148 KB | 106 / 42 / 21 | Good |
| coca-cola-zero | 9935 | coca-cola-zero.jpg | 516×2000 | 163 KB | 87 / 42 / 23 | Good |
| coca-cola | 3204, 9933 | coca-cola.jpg | 516×2000 | 163 KB | 87 / 43 / 24 | Good |
| frankenbrunnen-medium | 1072 | frankenbrunnen-medium.png | 237×800 | 183 KB | 30 / 27 / 22 | Low resolution (800 px), replace |
| fritz-kola | 3421 | fritz-kola.jpg | 1958×1958 | 100 KB | 97 / 45 / 24 | Staged shot with ice, differs in style |
| frucade-apfelschorle | 4241 | frucade-apfelschorle.jpg | 1000×1000 | 108 KB | 71 / 64 / 32 | 1000 px square source, acceptable |
| gerolsteiner-sprudel | 1097 | gerolsteiner-sprudel.webp | 474×1800 | 93 KB | 74 / 34 / 19 | Good |
| jever-fun | 6571 | jever-fun.jpg | 537×2000 | 281 KB | 160 / 60 / 27 | Good |
| jever-pils | 5571 | jever-pils.jpg | 538×2000 | 296 KB | 166 / 61 / 27 | Good |
| kulmbacher-lager-hell | 5632 | kulmbacher-lager-hell.jpg | 481×1772 | 73 KB | 180 / 72 / 32 | Good |
| libella-orange | 3261 | libella-orange.png | 192×674 | 52 KB | 34 / 31 / 30 | Low resolution (674 px), replace |
| maisels-weisse-alkoholfrei | 6662 | maisels-weisse-alkoholfrei.webp | 549×2000 | 239 KB | 160 / 67 / 31 | Good |
| maisels-weisse-original | 5661 | maisels-weisse-original.webp | 530×2000 | 291 KB | 185 / 71 / 32 | Good |
| moenchshof-kellerbier | 5674 | moenchshof-kellerbier.webp | 502×1772 | 219 KB | 180 / 73 / 35 | Good |
| moenchshof-natur-radler | 7670 | moenchshof-natur-radler.webp | 502×1772 | 220 KB | 178 / 73 / 35 | Good |
| paulaner-spezi | 3760 | paulaner-spezi.webp | 456×1800 | 225 KB | 160 / 59 / 26 | Good |
| plose-naturale | 1131 | plose-naturale.jpg | 583×2000 | 157 KB | 77 / 30 / 16 | Good |
| spezi-original | 3291 | spezi-original.webp | 503×2000 | 138 KB | 85 / 39 / 21 | Good |
| volvic-naturelle | 1182 | volvic-naturelle.webp | 491×1800 | 218 KB | 157 / 57 / 26 | Good |

Rejected earlier: an EKU photo carrying a third-party watermark. It is not in the repository.

Coverage: 25 of 224 product families have a photo (26 article numbers mapped, because Coca-Cola serves both
the crate and the Gastro bottle). The remaining 199 families show a neutral monogram tile.

## Other assets

| Asset | Origin | Licence status |
| --- | --- | --- |
| `public/downloads/schakes-bier-preisliste-2026-03.pdf` | Official price list from schakesbier.de | Client's own document; redistribution on the new site to be confirmed |
| `public/og.jpg` | Generated by `npm run og` from the product photos | Inherits the photo rights question |
| `app/icon.svg` | Drawn for this project | Project-owned |
| Word mark in `components/layout/Logo.tsx` | Typeset placeholder | Replace with the official logo when supplied as vector |
| Fonts Manrope, Instrument Serif | Google Fonts via `next/font`, self-hosted at build | SIL Open Font License 1.1 |
| Icons | lucide-react | ISC |
| Delivery map | Generated from coordinates in `lib/site.ts` | Project-owned, no map tiles or third-party data |

No stock photography, no AI-generated imagery and no third-party scripts are used.

## Real photographs that would lift the site

Marked in code with `REAL BUSINESS PHOTO RECOMMENDED HERE`.

1. Achim Schake, portrait at work (Über uns, homepage about section)
2. The premises at Teichweg 14, exterior and store room
3. Delivery vehicle, a delivery being carried to a door
4. Crates stacked, empties being taken back
5. A catering or office delivery situation (Firmen & Gastronomie)

## Shot list for missing product photos

Specification so new photos match the existing set: single bottle, straight-on, label centred, neutral or
white background, even soft light, no props, at least 2000 px on the long side, PNG/WebP with transparency
or JPG on white. One bottle per file, named after the article number.

Suggested order: first the 38 beer families without a photo (most visible category), then water, then the rest.

- **Adelholzener** (4): Johannisbeere (4021); Kirsche Sport (4029); Lemon Sport (4020); Orange Sport (4900)
- **Afri Cola** (1): Afri Cola (9551)
- **Aktien** (2): Zwick'l (5422); Landbier (5424)
- **Alasia** (2): Perle Spritzig (1991); Perle Medium (1992)
- **Almdudler** (1): Almdudler (9900)
- **Bad Brambacher** (26): Spritzig (1041, 1044, 1047); Medium (1042, 1045, 1048); Naturell (1043, 1046, 1049); Sanft (1040); Naturell Apfel (2041); Naturell Waldbeeren (2043); Lemon (2044, 2045); Plus Lemon (2046); Colamix (3041); Cola (3042); Orangenlimo (3043); Zitronenlimo (3044); Gartenlimo Zitrone (3045, 3048); Gartenlimo Orange (3046, 3049); Gartenlimo Pink Grapefruit (3047, 3040); Gartenlimo Schwarze Johannisbeere (3630); Apfelschorle (4041); ACE (4042); Vita-Mineral Balance (4044); Vita-Mineral Sport (4045); Vita-Mineral Aktiv (4046); Vita-Mineral Apfel-Zitrone (4047); Vita-Mineral Tropic (4049); Gourmet Spritzig (9927); Gourmet Medium (9928); Gourmet Naturell (9929)
- **Basinus** (2): Aktiv (1331); Medium (1332)
- **Becher Bräu** (1): Mann's Dunkel (5364)
- **Bionade** (4): Kräuter (3191); Litschi (3192); Ingwer-Orange (3194); Zitrone-Bergamotte (3195)
- **Coca-Cola** (1): light (3208, 3209, 3481)
- **Deit** (3): Citro (3221); Orange (3222); Tropische Früchte (3228)
- **EKU** (2): Pils (5471); Hell (5472)
- **Fanta** (1): Orange (3231, 9937, 9938)
- **Frankenbrunnen** (10): Spritzig (1079, 1071, 1075); Naturell (1910); Sanft (1073, 1077); Naturelle (1074, 1078); Gold (3071, 3904); Silber (3072, 3902, 3905); Limit Orange (3074); Limit Zitro klar (3076); Raspa Orange (3901); Mexi (3903, 3906)
- **fritz-kola** (3): Fritz-Limo Orangenlimonade (3422); Fritz-Limo Bio-Rhabarberschorle (3424); Fritz-Kola Ohne Zucker (3428)
- **Frucade** (3): Orange (3241); Zitrone (3242); Cola-Mix (3243)
- **Gampert Bräu** (1): Förster Pils (5860)
- **Gerolsteiner** (2): Medium (1092, 1098); Naturell (1096)
- **Höllensprudel** (3): Classic (1191, 1108); Medium (1192, 1109); Naturell (1193)
- **Huppendorfer** (1): Vollbier (5349)
- **Kapuziner** (4): Hefeweisse (5581); Hefeweizen Dunkel (5583); Leichte Weisse (6581); Weisse alkoholfrei (6582)
- **Karamalz** (1): Karamalz (6800)
- **Kondrauer** (1): Medium (1124, 1129, 9974)
- **König Otto** (16): Sprudel Forte (1321); Sprudel Andante (1322); Sprudel Piano (1323); Orange (3317); Zitrone (3318); Orange Kalorienarm (3313); King's Cola (3316); King's Mix (3315); Apfelschorle (4311); Vital-Cassis (4313); Apfel-Kirsch (4314); Red Mix (4315); ACE (4316); BIO Apfel-Birne (4317); CITRO Sportler (4318); Shui Spritzig (9311)
- **Krug Bräu** (7): Lagerbier (5611); Pils (5612); Urstoff (5613); Hell (5614, 5616); Festbier (5615); Bernsteinradler (7611); Gaas Seidla (7612)
- **Kulmbacher** (6): Pils (5631); Export (5633); Feinmild (5634); Festbier (5635); Leicht (6631); Alkoholfrei (6632)
- **Libella** (8): Zitrone (3262); Cola-Mix (3264); Cola-Mix Fit (3268); Apfelschorle (4261); ACE Orange-Karotte (4262); Iso-Sport (4263); Iso-Sport Kirsch (4264); Eistee Pfirsich (8260)
- **Löschzwerg** (1): Cola-Weizen (7642)
- **Maisel's** (3): Kristallweizen (5662); Extra Edelhopfen (5665); Weisse Light (6661)
- **Mezzo Mix** (1): Mezzo Mix (3271, 9940, 9941)
- **Mönchshof** (10): Original (5671); Lager (5672); Landbier (5673); Bayrisch Hell (5675); Schwarzbier (5676); Bockbier (5677); Zwick'l (5678); Märzen (5679); Naturtrüb Alkoholfrei (6670); Naturradler Alkoholfrei (7671)
- **Neue Otto Quelle** (3): Spritzig (1324); Still (1325); Extra Still (1326)
- **Neumarkter Lammsbräu** (2): Bio Kristall Medium (1200); Lammsbräu Alkoholfrei (6201)
- **Plassenburg** (9): Apfelsaft klar/Trüb (4894); Sauerkirsche (4891); Orangensaft Direkt (4896); Orangensaft (4895); Johannisbeer schwarz (4912); Apfel-Kirsche (4890); Banane (4913); Maracuja (4911); Traube Rot/Weiß (4912)
- **Plose** (1): Medium (1132)
- **Privat-Weingut Schmitt** (24): Pinot Grigio (600); Sauvignon Blanc (602); Perle (606); Bacchus (608, 71); Müller-Thurgau trocken (609); Silvaner trocken (603); Winzerschoppen Müller-Thurgau-Silvaner (61); Silvaner Kabinett trocken (10); Scheurebe Kabinett Halbtrocken (22); Rieslaner Spätlese Lieblich (37); Winzerschoppen Rotwein trocken (150); Abendrot Cuvée (155); Spätburgunder Trocken (140, 72); Cabernet Dorsa Trocken (148); Rotling Rosé (159); Sangria "Fiesta Franconia" (104); Gewürztraminer (30); Harfensekt (101); Secco Weiß (103); Fruchtiger Weincocktail (105); Obstler 40% vol. (201); Zwetschgenwasser 42% vol. (202); Williams-Birne 40% vol. (204); Himbeer 40% vol. (217)
- **Pyraser** (6): Waldquelle Spritzig (1481); Waldquelle Sanft (1482); Waldquelle Zitronenlimonade (3812); Waldquelle ColaMix (3817); Waldquelle ColaMix Zuckerfrei (3818); Waldquelle Apfelschorle trüb (4482)
- **Residenz Quelle** (3): Sprudelnd (1141, 1145); Medium (1142, 1146); Naturell (1147)
- **Rhön Sprudel** (4): Original (1151); Medium (1152); Rhön Apple Plus (4151); Rhön Cassis Plus (4153)
- **Schädelsprengger** (1): Hell (5320)
- **Scherdel** (1): Premium Pilsner (5711)
- **Simon Bräu** (1): Hell (5310)
- **Spezi** (1): Original Zero (3292)
- **Sprite** (1): Sprite (3301, 9942, 9943)
- **St. Leonhards** (3): St. Leonhardsquelle Medium (1161); St. Leonhardsquelle Still (1162); St. Leonhard Sonnenquelle (1163)
- **Veldensteiner** (3): Landbier (5312); Weißbier Hell (5314); Pils (5316)
- **Vita Malz** (1): Vita Malz (6810)
- **Volvic** (4): Touch Rote Früchte (2183); Touch Kirsche (2184); Tee Pfirsich (8181); Tee Zitrone (8182)

Coverage re-verified 2026-12-02: 25 of 224 families, unchanged. No photo was added in this round because no
rights-cleared material was available. Shooting guide: `PHOTOGRAPHY-ART-DIRECTION.md`.
