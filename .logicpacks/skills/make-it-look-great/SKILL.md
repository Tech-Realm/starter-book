---
name: make-it-look-great
description: Restyle or extend the starter-book site in its literary look (ink-teal cover colour, fog paper, Newsreader serif, Instrument Sans UI, one gold accent, 3D cover mock) while keeping it static, keyless and LCP under 1.5 s on mobile. Use before changing content.js, scripts/lib/ or assets/.
---
# Make it look great (starter-book)

The cover and the reader are the stars. Everything else is quiet. One accent (gold), one dark colour (the cover's ink), one paper colour.

## Where the look lives

- `assets/css/site.css` lines 7-22: colour tokens, fonts, easing. Never add a new hex outside the tokens.
- `scripts/lib/art.js` (`coverSvg`): the typographic cover. The cover and `cover.png` / `og.png` come from it.
- `scripts/lib/pages.js`: all page markup (`index`, `read`, `checkout`, `press`, `factsheet`). Edit here, then `npm run build`.
- `assets/css/site.css` `.stage` block: the CSS 3D book (face, spine, page edge, shadow).
- `content.js`: every word, price, date and link.

Run it and look: `./dev.sh`, open http://127.0.0.1:5360 at 1440 and 390 wide.

## Colour

| token | value | use |
|---|---|---|
| `--ink` | `#0b2527` | cover colour, hero, footer, primary buttons, text |
| `--ink-2` / `--ink-3` | `#123a3b` / `#1c4d4d` | hero glow, hover on ink |
| `--chalk` | `#eae7dc` | text on ink |
| `--fog` / `--paper` | `#eceee9` / `#f7f8f5` | page and card surfaces |
| `--gold` | `#e9b84a` | the ONE accent, taken from the cover's waterline and sun |
| `--gold-ink` | `#6e5000` | gold-family text on light backgrounds (AA contrast) |

Gold fills only on dark or as button backgrounds; use `--gold-ink` for text on light. No gradients except the hero glow, no drop shadows heavier than the book itself.

## Type

- Book voice: **Newsreader** (variable, roman + italic) for titles, blurb, chapter text. Headlines weight 380-520, tight tracking (-0.015em to -0.03em), lining numerals.
- UI voice: **Instrument Sans** for buttons, labels, forms, tags. Sentence case. No all-caps labels except the author name on the cover.
- Reading text: 62-68 characters per line, line-height 1.65-1.7, drop cap on the first paragraph only, indent paragraphs instead of spacing them (reader).
- Fonts are self-hosted woff2 (OFL) in `assets/fonts/`; three files max. No font CDN.

## Composition and motion

- Hero is the cover: dark field, huge two-line title, hook line, two buttons, countdown. One orchestrated moment: the book turns in once on load and tilts toward the pointer (`assets/js/home.js`). Nothing else moves on its own.
- Sections alternate fog and a slightly darker tint; the newsletter and footer are ink. Left-aligned text, one 1120 px column.
- Numbers only where the content is a sequence (chapter list). Empty states are designed, not hidden: reviews show a dashed box with a way forward.
- Everything respects `prefers-reduced-motion` (book is static, smooth scroll off).

## Content rules (important)

- Reviews are an empty state unless `reviews.real` is `true` in `content.js`. Never write or ship invented reviews, press quotes or retailer logos.
- Sample events carry `sample: true` and show a "Sample event" tag. ISBNs are marked `placeholder: true`.
- The checkout is a test: the "no real payment, nothing is sent" banner must stay on every checkout state and the receipt.
- To use real payment or retailer links, fill `paymentLinks` in `content.js`; do not edit the checkout code to hide the test banner while it is still a mock.

## Mobile (390 px)

Design at 390 first. No horizontal scroll, tap targets >= 44 px, inputs 16 px+, the hero shows cover, title and the primary button without scrolling. The header collapses to the title, one button and a native `<details>` menu.

## Speed and safety

- LCP element is the h1 (text); the cover is inline SVG, no raster above the fold. Fonts preloaded. First load stays under 300 KB.
- Strict CSP: no inline scripts, handlers or style attributes. Set styles from JS with `style.setProperty` only. `_headers` is generated with the same policy.
- Internal URLs stay relative so the site works from a sub-path.

## Checklist before you finish

- [ ] `npm run build` then `npm test` passes (links, CSP, alt text, headings, empty reviews, logic tests).
- [ ] 390 px and 1440 px screenshots of home, reader, checkout confirmation and press kit look right.
- [ ] Only token colours; gold is the single accent per view.
- [ ] Reader: size and theme persist, position is remembered, keys J/K/+/-/T work.
- [ ] Reduced motion shows a still page.
- [ ] No keys, no analytics, no third-party requests.
