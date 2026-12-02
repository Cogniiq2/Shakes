# Motion system

Library: **Motion** (`motion/react`) for interactive pieces, plain CSS for everything that only reveals.
GSAP and three.js are not used. three.js was removed: the pinned WebGL story cost about 600 KB and a 520svh
scroll distance and said nothing the hero and carousel do not say with photographs.

## Principles

1. Motion answers an action or marks one hierarchy change. It never plays for its own sake.
2. The largest content on screen at load is never animated. Fading the hero headline delayed LCP by over a
   second in measurement; the page-level fade hid LCP candidates from the browser entirely.
3. Nothing hijacks scrolling. No pinning, no scroll-jacking, `touch-action: pan-y` on draggable stages.
4. `prefers-reduced-motion` is honoured everywhere: `MotionConfig reducedMotion="user"`, CSS media queries,
   and explicit crossfade variants in the carousel.
5. Content must be visible without JavaScript.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--ease-premium` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default for reveals and hovers |
| Reveal | 850 ms, 24 px rise | Scroll reveals |
| Stagger gap | 60–120 ms | Lists up to 12 items |
| Micro | 150–300 ms | Buttons, chips, toggles |
| Spring (carousel) | stiffness 150, damping 19, mass 0.9 | Bottle settle, about 700 ms |
| Spring (UI) | stiffness 420, damping 36 | Category pill |

## Inventory

| # | Element | File | Technique | Reduced motion |
| --- | --- | --- | --- | --- |
| 1 | Hero | `components/home/Hero.tsx` | Headline and lede static. Eyebrow, CTAs and bottles rise by CSS. Bottles follow the pointer by a few pixels on mouse devices | No rise, no parallax |
| 2 | Signature flip carousel | `components/home/Showcase.tsx` | One state `[index, direction]` drives bottle, colour world, background word, text and progress. Outgoing bottle tilts, rotates on Y and exits; incoming enters from the other side and settles on a spring | Crossfade only, drag disabled |
| 3 | Scroll reveals | `components/ui/Reveal.tsx`, `RevealObserver.tsx` | Server-rendered markup, CSS transitions, one IntersectionObserver for the whole page | Everything visible immediately |
| 4 | Category tiles | `components/shop/CategoryCard.tsx` | Bottles lift 3 % on hover, staggered 50 ms | Static |
| 5 | Catalogue | `components/shop/ShopClient.tsx` | Only the active-category pill animates. Cards do not animate: 274 items, paginated by 24 | – |
| 6 | Product stage | `components/shop/ProductGallery.tsx` | Photo follows the mouse by up to 12 px | Static |
| 7 | Delivery map | `components/sections/DeliveryMap.tsx` | Static SVG; matched town gets a pulsing ring | Ring does not pulse |
| 8 | Postcode check | `components/sections/DeliveryChecker.tsx` | Result panel expands; input shakes once on invalid entry | Instant |
| 9 | Micro-interactions | `components/ui/Button.tsx` and others | Arrow swap, 3 % press scale, underline draw, FAQ plus-to-cross | Colour change only |

## The carousel in detail

- **Inputs**: swipe, mouse drag, previous/next buttons, Left/Right/Home/End keys, direct selection through a
  tab list. All five are covered by `tests/e2e/features.spec.ts`.
- **No autoplay.** A test waits six seconds and asserts the slide has not changed.
- **Timing**: exit 500 ms, enter on a spring of roughly 700 ms, colour world 700 ms.
- **2.5D only**: a flat photo rotated on Y with perspective 1100 px. No 3D model.
- **Preloading**: the two neighbouring photos are requested after each change.
- **Accessibility**: `aria-roledescription="Karussell"`, tabs with roving tabindex, a polite live region
  announcing "2 von 5: Name", contrast checked by axe in all five colour worlds.
- **Scroll safety**: dragging moves the page by 0 px vertically in the test.

## Why the pinned scroll story is gone

It ran a second product showcase next to the hero and the catalogue, needed WebGL for a first impression,
and took control of a long scroll distance. The carousel keeps the idea (one bottle, one mood at a time) and
puts the visitor in control.

## Second-round changes

- **Carousel gesture energy.** The speed of the swipe sets spring stiffness and exit duration (factor 1 to
  1.8), so a fast flick resolves faster than a slow drag. Mostly vertical gestures never change the slide.
- **Background word** no longer uses `popLayout`, which injected a `<style>` element; both words now share
  one grid cell. This allowed a stricter CSP.
- **Interrupted and repeated gestures** are handled by one state `[index, direction]`; a new input during a
  transition simply retargets. Covered by the rapid-input test.
- **Not adopted:** shared-element view transitions between catalogue and product page. The Motion view
  API depends on the browser View Transitions API, which is not available in every engine the site must
  support, and the site could not be tested outside Chromium. Revisit after a cross-browser pass.
- **References:** the two studio case studies named in the brief could not be opened from the build
  environment and are not in the search index; nothing is claimed about them. Motion's drag,
  AnimatePresence and layout documentation was consulted through index snippets
  (`docs/research/seo-guidance-2026-12-02.md`).
- GSAP and WebGL remain unused: nothing here needs a timeline scrubber or 3D.
