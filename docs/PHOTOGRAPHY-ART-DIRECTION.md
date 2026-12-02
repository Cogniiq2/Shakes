# Photography art direction

Verified coverage on 2026-12-02: **25 of 224 product families** have a photo (26 article numbers mapped).
All 26 files were supplied by the project owner; **none has documented usage rights**
(`ASSET-MANIFEST.md`). There is no photo of the owner, the premises or a vehicle.

Allowed sources only: photos taken for this project, client-supplied material, manufacturer press material
with written permission for commercial web use, licensed stock. Not allowed: images taken from other
retailers, images assumed to be free, generated bottles or labels, generated people or premises.

## A. Product photos

**Goal:** every photo can sit next to the existing ones without looking different.

| Property | Specification |
| --- | --- |
| Subject | One bottle, upright, label facing the camera, cap on |
| Angle | Straight on, lens at label height, no tilt. 85–100 mm equivalent, about 2 m distance, so the bottle does not bulge |
| Light | One large soft source from front-left, a white card on the right, a thin rim light for the glass edge. No hard reflections across the label |
| Background | White or light grey, seamless. The site removes it automatically |
| State | Clean, dry bottle. No condensation spray unless the whole series has it |
| Format | Portrait, bottle fills 85 % of the height, at least 2000 px high, sRGB. JPG on white or PNG/WebP with transparency |
| File name | `<artikelnummer>.jpg`, for example `5632.jpg` |
| Consistency | Same height on the stand, same light for the whole session. Shoot a grey card first |

A phone on a tripod with a light tent is enough if the points above are kept. About two minutes per bottle.

**Order of work** (most visible first):

1. Carousel and hero products (done, replace the two low-resolution ones: Libella Orange, Frankenbrunnen Medium).
2. The 38 beer families without a photo, regional brands first: Aktien, Becher Bräu, EKU, Kapuziner, Krug Bräu, remaining Kulmbacher and Mönchshof sorts.
3. Mineral water: remaining Adelholzener, Frankenbrunnen, Gerolsteiner, Bad Brambacher packs.
4. Articles the owner names as most ordered.
5. Soft drinks and juices.
6. Wine and spirits (26 bottles, different proportions: shoot as their own series).
7. Everything else. The full list by brand is in `ASSET-MANIFEST.md`.

Until a photo exists, the catalogue shows a typographic tile and the compact list view works without
images. No article is hidden for lack of a photo.

## B. Business photos

**Mood:** daylight, calm, real work. Bottle green, wood, glass, crates. No posed handshakes, no stock smiles.

| # | Shot | Placement | Orientation / minimum size | Notes |
| --- | --- | --- | --- | --- |
| 1 | Achim Schake at work, waist up, looking at the camera | Über uns hero, homepage | Portrait 4:5, 2400 px high | Natural light from the side, store room behind, slightly out of focus |
| 2 | Same, working (loading, checking a list) | Über uns | Landscape 3:2, 3000 px wide | Not looking at the camera |
| 3 | Store room with stacked crates | Über uns, Firmen | Landscape 16:9, 3200 px wide | Wide, straight verticals, lights on |
| 4 | Delivery vehicle, three-quarter view, logo readable | Liefergebiet, homepage | Landscape 3:2 | Clean vehicle, no number plate legible or permission to show it |
| 5 | Carrying crates to a front door | Privatkunden hero | Portrait 4:5 | Customer's face not needed; permission for the house |
| 6 | Taking empties back | Privatkunden, homepage | Landscape 3:2 | Hands and crates |
| 7 | Detail: crate labels, bottle necks in a row | Section dividers | Landscape 16:9 | Shallow depth of field |
| 8 | A business delivery (office kitchen or bar), if a customer agrees | Firmen & Gastronomie | Landscape 3:2 | Written consent of the customer |
| 9 | Exterior of the premises with door or sign | Kontakt | Landscape 3:2 | Only if customers may come by |

Deliver as JPG, full resolution, unedited apart from exposure. The site crops and compresses.

## C. Permissions to collect

- Written consent of every recognisable person (name, date, "use on website and social media").
- Property release where a customer's premises are shown.
- For manufacturer images: an e-mail from the brand or its press portal terms, filed with the image name.
- Record each in `ASSET-MANIFEST.md` (source, date, permission, restrictions).

## D. Where photos go in the code

Search for `REAL BUSINESS PHOTO RECOMMENDED HERE`. Today those places show compositions of real product
photos (`components/visual/Scene.tsx`). Product photos: drop files into `assets/product-photos/`, add the
article number to `data/catalogue/image-map.json`, run `npm run images`.
