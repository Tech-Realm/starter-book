# AGENTS.md

Static author / book-launch site: HTML + CSS + vanilla JS, no framework, no dependencies.
`content.js` is the one data file. `npm run build` (also run by `./dev.sh`) regenerates the pages from it using
`scripts/lib/pages.js`, `scripts/lib/art.js` and the chapter fragment in `content/`. The generated HTML is committed.
Change copy, prices, dates, links and chapters in `content.js`; change markup in `scripts/lib/pages.js`; then rebuild.
Reviews stay empty unless `reviews.real` is true. Never invent reviews, quotes or retailers. Keep it keyless and static.
`npm test` must pass: it checks links, CSP, no inline scripts, alt text and sizes, headings, and runs the logic tests.

<!-- logicpacks:start -->
## LogicPacks: how to run and change this repo
Run on mocks (no keys, no account): `./dev.sh`. There are no paid APIs and no keys in this template.
Or: `uvx logicpacks@latest add github.com/Tech-Realm/starter-book --clone`, then `./lp-mock.sh &` and `./lp-run.sh ./dev.sh`.
- Pack: `.logicpacks/pack.yaml`. Rules: `.logicpacks/rules.yaml`.
- Keys (names only): none.
- Keys rule: never paste or print key values, never commit `.env`. Add a real key with `logicpacks key add NAME`.
- Super Skill `make-it-look-great`: `.logicpacks/skills/make-it-look-great/SKILL.md` (read it before any UI change).
- Before you finish: serve it with `./dev.sh`, check 390 px and 1440 px wide, and run `npm test`.
<!-- logicpacks:end -->
