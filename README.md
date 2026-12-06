# starter-book

[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/Tech-Realm/starter-book/edit)

A fast static author and book-launch website: a 3D cover mock, launch countdown, chapter list, a real sample-chapter reader, a test checkout, a press kit, newsletter sign-up, FAQ and an empty reviews state. HTML, CSS and vanilla JavaScript. No framework, no dependencies, no keys.

Live demo: https://book.demo.logicpacks.io/

![starter-book screenshot](docs/screenshot.png)

Open as a pack: https://logicpacks.io/Tech-Realm/starter-book

All content (the novel *The Salt Ledger*, the author, the imprint, the shops, the chapter text) is invented placeholder material written for this template.

## Run it (one command, no keys)

```bash
./dev.sh
```

Open http://127.0.0.1:5360. It rebuilds the pages from `content.js` (needs Node) and serves them with `python3 -m http.server`. Set `PORT` to change the port. `npm run dev` does the same.

## Test

```bash
npm test
```

Runs a dependency-free site checker (links and assets resolve, no external requests, CSP meta on every page, no inline scripts or handlers, images have alt text and dimensions, headings in order, reviews empty unless marked real, generated files up to date) and `node --test` logic tests (countdown before and after launch, price and total calculation, form validation, reading-time estimate). No network, a few seconds.

## Pages

| page | what it does |
|---|---|
| `index.html` | hero with the 3D cover and countdown, about, chapter list, formats, sample teaser, author, reviews, events, newsletter, FAQ |
| `read.html` | sample-chapter reader: size and light / sepia / dark themes that persist, progress bar, reading time, J / K / + / - / T keys, remembers your place, pre-order end card |
| `checkout.html` | test checkout: format, quantity, details, confirmation with the payload it would send, printable receipt |
| `press.html` | press kit: descriptions and bios with copy buttons, facts, downloads, contact |
| `factsheet.html` | one-page print-styled fact sheet |
| `404.html` | not found page |

## Make it yours in 10 minutes

1. **Edit `content.js`.** It is the only file with words in it: title, `titleLines` (how the title breaks on the cover), author and bios, `launch.date`, prices per format, chapter list, facts, events, FAQ, press text and contact. Every comment in the file says what to change.
2. **Set the launch date** (`launch.date`, an ISO time). Before it the site shows a countdown and "Pre-order"; after it, it switches to "Out now" and "Buy now" by itself.
3. **Swap the sample chapter.** Replace `content/chapter-1.html` (plain `h2`, `p`, `em`, `hr`) or point `sample.src` at another file.
4. **Add buy links.** Paste your retailer or payment link into `paymentLinks` (one constant per format). Buttons for that format then go straight there and skip the test checkout. Add shop names and URLs to `retailers`.
5. **Add real reviews** when you have them: set `reviews.real` to `true` and add items (`quote`, `source`, `outlet`, `url`). Until then the page shows "Reviews will appear here after launch" and the tests refuse invented ones.
6. **Replace the events** with real dates (or delete them for an empty state) and set `site.url` to your public address.
7. **Rebuild:** `npm run build` (or just run `./dev.sh`). This regenerates the HTML, the JSON-LD `Book` and `Person`, `cover.svg`, `author-portrait.svg`, `_headers`, `robots.txt` and `sitemap.xml`.
8. **Regenerate the images** if you changed the title: `node scripts/make-assets.js` (with a local Playwright on its module path) writes `assets/cover.png`, `assets/cover-thumb.png` and `og.png` (needs a local Playwright; the template itself has no dependencies).
9. **Change the look** in `assets/css/site.css` (tokens at the top) and the cover in `scripts/lib/art.js`.
10. Run `npm test`, then deploy the folder.

## What is mocked

- **Checkout.** It takes no payment and sends nothing. It validates the form, shows the order payload and a printable receipt. A commented seam in `assets/js/checkout.js` marks where a real provider call goes; the simpler route is pasting links into `paymentLinks`.
- **Newsletter.** It validates the address and shows the payload it would send. Put a form-service URL in `newsletter.endpoint` and it posts JSON there (the build adds that origin to the CSP).
- **Retailers, events, ISBNs, contact email, publisher.** Clearly marked placeholders.
- **Reviews.** Empty by design.

## Deploy

Upload the folder to any static host (Cloudflare Pages, GitHub Pages, Netlify, an S3 bucket). There is nothing to build for the host: the generated pages are committed. `_headers` carries the same strict Content-Security-Policy as the pages plus `nosniff`, referrer, permissions and frame headers (Cloudflare Pages and Netlify read it). All internal URLs are relative, so a sub-path works. A `Dockerfile` serves the folder on `$PORT` (default 8080).

## Performance

Measured on the home page with Playwright mobile emulation (390x844, 4x CPU throttle): LCP about 0.2 s, CLS 0, first-load transfer about 230 KB (fonts 152 KB). The LCP element is the title text; the cover is inline SVG.

## What is inside

```
content.js              the one data file (also loaded by the pages)
content/chapter-1.html  the sample chapter fragment
index.html read.html checkout.html press.html factsheet.html 404.html   generated pages
assets/css/site.css     tokens, type, layout, 3D book, reader themes, print
assets/js/              logic.js (pure functions, tested), site.js, home.js, reader.js, checkout.js, theme-init.js
assets/fonts/           Newsreader, Instrument Sans (woff2, OFL)
scripts/                build.js, check.js, make-assets.js, lib/ (page templates and artwork)
tests/                  node --test logic tests
.logicpacks/            repo pack: pack.yaml, rules.yaml, Super Skill make-it-look-great
```

## Make it look great

The repo carries a Super Skill for agents: `.logicpacks/skills/make-it-look-great/SKILL.md`. Point your agent at it before it restyles or extends the site.

## Start from this template

```bash
uvx logicpacks@latest remix github.com/Tech-Realm/starter-book
```

## License

MIT. Fonts (Newsreader, Instrument Sans) are under the SIL Open Font License 1.1, see `assets/fonts/LICENSE.txt`.

## Deploy in one command

`./deploy.sh` publishes the site to Cloudflare Pages in your own account (it copies only the served files into `dist/`). Any static host works too.
