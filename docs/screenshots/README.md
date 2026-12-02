# Screenshots

Captured 2026-12-02 from a local production build (Chromium, 1440×900, 820×1180 and 390×844).

- `before-*`: state at the start of the second round (commit `ae55fe1`).
- `after-*`: state at the end of the second round.
- `after-carousel-1` … `-5`: the five colour worlds of the carousel; `after-carousel-transition` is a frame
  230 ms into a change.

Full-page captures are not included: sections below the first screen render lazily
(`content-visibility`), which makes stitched full-page images misleading.
