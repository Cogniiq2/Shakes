# Client site refresh — schakesbier.de — 2026-12-02

- **Fetch date (UTC):** 2026-12-02T21:03Z (curl, read-only). Previous archive: 2026-12-02T15:12Z (`sources/schakesbier.de/`).
- **Refreshed copies:** `sources/schakesbier.de/refresh-2026-12-02/` (see `MANIFEST.txt` there for sha256 per file).
- **Could not be fetched:** nothing. All 8 requested URLs and the PDF returned HTTP 200.
- **Result in one line:** no visible-text change on any page, same single PDF (byte-identical). The site's own contradictions (below) remain unresolved.

## 1. Pages

Comparison = visible text (tags, script/style stripped, whitespace normalised) against the archived copy.

| Page | URL | HTTP | Visible text | Note |
|---|---|---|---|---|
| Home | https://www.schakesbier.de/ | 200 | unchanged | |
| Sortiment | https://www.schakesbier.de/sortiment/ | 200 | unchanged | |
| Unser Service | https://www.schakesbier.de/unser-service/ | 200 | unchanged | |
| Kontakt/Impressum | https://www.schakesbier.de/kontakt-impressum/ | 200 | unchanged | |
| Öffnungszeiten | https://www.schakesbier.de/kontakt-impressum/%C3%B6ffnungszeiten/ | 200 | unchanged | |
| Impressum/Datenschutzhinweis | https://www.schakesbier.de/kontakt-impressum/impressum-datenschutzhinweis/ | 200 | unchanged | |
| Impressum | https://www.schakesbier.de/kontakt-impressum/impressum-datenschutzhinweis/impressum/ | 200 | unchanged | |
| sitemap.xml | https://www.schakesbier.de/sitemap.xml | 200 | unchanged | byte-identical (sha256 `b8b9120e…`) |

The raw HTML sha256 of every page differs from the archive, but the only differing bytes are a per-request timestamp in two editor asset URLs (`logstate2-css.php?…&t=…`, `logstate-js.php?…&t=…`). File sizes are identical.

## 2. PDF finding

- PDF links on the Sortiment page: **exactly one** — `https://www.schakesbier.de/app/download/12755728/Preisliste+0326.pdf`, link text "Preisliste 0326.pdf", caption "PDF-Dokument [360.7 KB]".
- **No PDF other than "Preisliste 0326" is linked.** No newer price list exists on the site.
- Re-downloaded: HTTP 200, 369360 bytes, 13 pages, sha256 `11c201aec1fa2607b677ac8c23d1e8bd4e686b642b17a2b74783ad32eea79c0d` — **identical** to `sources/schakesbier.de/Preisliste-0326.pdf`.

## 3. Extracted facts (quoted German source text)

Line breaks inside quotes are shown as " / ".

### Legal name(s) — three different forms on the site

| Form | Quote | URL |
|---|---|---|
| e.K. | "Schake's Bier Getränkehandel e.K. / Teichweg 14 / 95448 Bayreuth" | /kontakt-impressum/ |
| Inh. | "Verantwortlich für die Datenverarbeitung ist Schake´s Bier Getränkehandel Inh. Achim Schake, Teichweg 14, 95448 Bayreuth, info@schakesbier.de" | /kontakt-impressum/impressum-datenschutzhinweis/ |
| Short | "Verantwortlich: / Schake's Bier / Achim Schake / Teichweg 14 / 95448 Bayreuth" | /kontakt-impressum/impressum-datenschutzhinweis/ and …/impressum/ |
| Footer | "© Schake's Bier" | all pages |

### Owner
- "Achim Schake" (Impressum, both pages); "Inh. Achim Schake" (Datenschutzerklärung).

### Address
- "Teichweg 14 / 95448 Bayreuth" — consistent on all pages.

### Phone
- "Telefonische Bestellung unter: 0921 800 254 32" (sidebar, all sub-pages); "Telefon: 0921 800 254 32" (Kontakt, Impressum). `tel:` link is malformed: `tel:-0921-800-254-32`.
- PDF: "Bestellhotline: 0921/800 254 32 (Zu den Gebühren Ihres Anbieters ins deutsche Festnetz)".
- "Telefax:" is present but empty (…/impressum/).

### E-mail addresses — two different ones
- "E-Mail: info@schakesbier.de" — /kontakt-impressum/, /kontakt-impressum/impressum-datenschutzhinweis/, Datenschutzerklärung, and PDF ("Oder per Mail: info@schakesbier.de").
- "E-Mail: schakes-bier@gmx.de" — only on /kontakt-impressum/impressum-datenschutzhinweis/impressum/.

### Register court and number — NOT published
- "Eintragung im Handelsregister / Registergericht: [bitte eintragen] / Registernummer: [bitte eintragen]" (…/impressum/). Unfilled template placeholders.

### VAT ID — NOT published
- "Umsatzsteuer-Identifikationsnummer / [bitte eintragen]"; also "Wirtschafts-Identifikationsnummer / [bitte eintragen]" and "Aufsichtsbehörde / [bitte eintragen]" (…/impressum/).

### "GmbH", "Volz", "Bindlach"
- **GmbH:** no occurrence on any fetched page or in the PDF.
- **Volz:** no occurrence on any fetched page or in the PDF.
- **Bindlach:** not on any HTML page. One occurrence in the PDF, as delivery area only: "Liefergebiet: Mo-Fr: Bayreuth, Bindlach, Heinersreuth / Alle 4 Wochen Mittwochs: Pegnitz/Zips/Schnabelwaid/Creußen".

### Opening hours
- "Unsere Öffnungszeiten / Mo - Do 8-18 Uhr / Fr 8-11:30 Uhr" (/kontakt-impressum/öffnungszeiten/).
- PDF agrees: "Montag – Donnerstag: 8:00 – 18:00 Uhr / Freitag: 8:00 – 11:30 Uhr".

### Delivery conditions — website and PDF contradict each other

| Topic | Website (/unser-service/) | PDF Preisliste 0326 (last page) |
|---|---|---|
| Minimum | "Wir liefern ohne weiteren Aufpreis ab 3 Kästen" | "Preise gelten bei Lieferung ab einem Kasten." |
| Fee | "ohne weiteren Aufpreis" (from 3 crates) | "Alle Preise inkl. MWST., keine Liefergebühr" |
| Lead time | "Durch große Lagermöglichkeiten liefern wir innerhalb von 2 bis 3 Werktagen." | "Lieferzeit 1-2 Werktage" |
| Empties | "nehmen auch sämtliches Leergut unserer Marken wieder mit" | "Wir nehmen sämtliches Leergut unseres Sortiments zurück"; "Bei Leergutabholung ohne Lieferung neuer Ware müssen wir eine Gebühr von 4,95€ erheben" |
| Area | "Getränkelieferungen in Bayreuth und Umgebung" | see Liefergebiet quote above |
| Days | — | "Liefertage: Montag – Freitag 8-16 Uhr" |
| Other | "Wir sind nicht brauereigebunden" | "Abholer günstiger."; "Nur sortenreine Kästen bestellbar, keine Mischkästen bestellbar"; "Rechnungen sind -sofern nicht anders vereinbart- sofort bar zu bezahlen"; "Kein Verkauf alkoholischer Getränke an Minderjährige" |

### Instagram / Facebook
- Text only, **no profile link**: "Folgen Sie uns auch auf. / Facebook unter "Schake´s Bier Getränkehandel" / oder / Instagram unter "schakes.bier"" (sidebar of every sub-page; not on Home).
- The only Facebook URL in the markup is the generic share button (`https://www.facebook.com/sharer.php?u=…`, label "Teilen"). No instagram.com or facebook.com profile URL anywhere.

### Google reviews / ProvenExpert
- **None.** No Google review widget, Google Maps/Business link, ProvenExpert widget or link, and no review/rating text on any fetched page.

## 4. Differences that affect the new website

Nothing changed since the archive of earlier today, so there are no new differences. The open points are contradictions inside the client's own material, which the new site must not copy blindly:

1. **Legal form unclear** — "e.K." vs "Inh. Achim Schake" vs plain "Schake's Bier". An e.K. must be in the Handelsregister, yet register court/number are placeholders. Needs client confirmation before the new Impressum is written.
2. **Impressum incomplete** — register, USt-IdNr., W-IdNr., Aufsichtsbehörde all "[bitte eintragen]". The new site needs real values (or confirmed "not applicable").
3. **Two e-mail addresses** — info@schakesbier.de (4 places + PDF) vs schakes-bier@gmx.de (one Impressum page). Confirm which is canonical.
4. **Delivery terms conflict** — 3 crates / 2–3 Werktage (website) vs 1 crate / 1–2 Werktage (PDF 03/26). The PDF is the more recent and more detailed document; confirm with client.
5. **Price list is still 03/26** — nine months old at fetch date; no newer PDF. Prices on the new site inherit that age.
6. **Social profiles are names, not URLs** — exact Facebook/Instagram URLs must be verified separately before linking.
7. **No review source on the official site** — any rating shown on the new site needs an independently verified source.
8. **No "GmbH" or "Volz" anywhere on the official site**; "Bindlach" appears only as a delivery area. Any such attribution elsewhere is not supported by this source.

## Scope note

`/kontakt-impressum/links/` and `/sitemap/` (HTML) are in the earlier archive but were not part of this refresh and were not re-fetched.
