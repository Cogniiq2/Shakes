# Creative direction

## Position

A regional drinks merchant run by a named owner, not a delivery start-up. The site should feel like a
well-made printed price list that happens to move: calm surfaces, confident type, real bottles, plain German.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| `bottle` | `#102A23` | Primary dark surface, primary buttons |
| `ink` | `#151917` | Body text, footer |
| `ivory` | `#F6F3ED` | Page background |
| `paper` | `#FCFBF8` | Cards, raised surfaces |
| `amber` | `#C88A38` | Accent on dark surfaces, primary CTA on dark |
| `amber-deep` | `#8A5918` | Accent text on light surfaces (5.4:1 on ivory) |
| `muted` | `#5C605A` | Secondary text (5.8:1 on ivory, 5.1:1 on stone) |
| `stone`, `line` | `#E8E4DC`, `#DDD7CC` | Dividers, quiet fills |

`amber` is never used for small text on light backgrounds: it fails contrast there. That is why two ambers exist.

Each category has its own tone (`data/categories.ts`), used only on its tile and as a faint tint behind product
photos. The carousel has five product environments, defined in `components/home/Sections.tsx` (`SHOWCASE`).

## Type

- **Manrope** (600 for display, 400–500 for text): all functional type.
- **Instrument Serif italic**: one accent phrase per headline, large numerals, never body copy.
- Both are self-hosted through `next/font`; no request leaves the domain.
- Display sizes are fluid (`clamp`), tracking tightens with size, numerals in prices are tabular.

## Imagery

- Only real product photographs, cut out and placed on studio-like surfaces. No drawn or generated bottles.
- A product without a photo gets a typographic monogram tile and the note "Produktfoto folgt" on its page.
- No stock photos of people, vans or warehouses. Places where a real business photo would help are marked in
  code with `REAL BUSINESS PHOTO RECOMMENDED HERE` and listed in `ASSET-MANIFEST.md`.

## Shape and layout

- Radii are small and consistent: 10 px controls, 12–14 px panels. Nothing is pill-shaped except filter chips.
- Borders and whitespace separate content; shadows appear only on hover and under bottles.
- Asymmetric 12-column layouts on desktop; single column with generous type on mobile.

## Voice

Short German sentences, "Sie" form. Facts over adjectives. No superlatives, no invented popularity
("beliebt", "Bestseller"), no testimonials, no counters, no urgency. Where something is unconfirmed the copy
says what happens instead ("Den Termin stimmen wir bei Ihrer Bestellung ab").

## Deliberately avoided

Gradient-mesh SaaS backgrounds, glass cards everywhere, emoji, fake metrics, auto-playing sliders, marquee
tickers (the prototype had one; it is now a static list), fade-in on every element, WebGL for its own sake.

## Second-round review

What was kept: palette, type pairing, real-bottle compositions, the carousel, small radii.

What was changed and why:

| Before | Problem | Now |
| --- | --- | --- |
| Three-step "so geht's" row and a product grid on the homepage | Generic pattern, pushed the delivery answer down | Postcode check under the hero, editorial collections, four numbered reasons as a typographic list |
| Brand names as a moving ticker, later as two brand walls | Repetition | One regional brand list |
| White text on the amber beer tile used as a page hero | Contrast below 4.5:1 for body text | Beer page uses bottle green; amber stays for the tile with large type only |
| Catalogue only as photo grid | 199 monogram tiles look unfinished | Compact list view where a missing photo does not matter; category pages are lists by design |
| Logo with tagline on phones | Pushed the menu off-screen at 400–480 px | Tagline from 640 px, word mark only below 400 px |

Still weak, stated plainly: audience and about sections rely on compositions of the same product photos
because no real business photography exists. That is the largest remaining visual gap and cannot be solved
in code.
