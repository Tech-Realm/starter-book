#!/usr/bin/env node
'use strict';
/*
 * Optional: regenerate cover.png, cover-thumb.png and og.png from content.js.
 * Needs Playwright, which is NOT a dependency of this template. Run it with any Playwright you already have:
 *   NODE_PATH=/path/to/node_modules node scripts/make-assets.js
 * (or `npm i --no-save playwright` once, then run it, then delete node_modules).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'content.js'));
const art = require('./lib/art.js');
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { console.error('Playwright not found. See the note at the top of this file.'); process.exit(1); }

const font = 'file://' + path.join(ROOT, 'assets/fonts/newsreader-latin-wght-normal.woff2');
const fontItalic = 'file://' + path.join(ROOT, 'assets/fonts/newsreader-latin-wght-italic.woff2');
const faces = '@font-face{font-family:Newsreader;font-weight:200 800;src:url("' + font + '")}@font-face{font-family:Newsreader;font-style:italic;font-weight:200 800;src:url("' + fontItalic + '")}';

async function shot(browser, html, w, h, out) {
  const tmp = path.join(os.tmpdir(), 'starter-book-' + process.pid + '.html');
  fs.writeFileSync(tmp, html);
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('file://' + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  await page.close();
  fs.unlinkSync(tmp);
  console.log('wrote ' + path.relative(ROOT, out) + ' (' + Math.round(fs.statSync(out).size / 1024) + ' KB)');
}

(async () => {
  const browser = await chromium.launch();
  const cover = (w, h) => '<style>' + faces + 'html,body{margin:0}svg{display:block}</style>' + art.coverSvg(B, { width: w, height: h });
  await shot(browser, cover(1200, 1800), 1200, 1800, path.join(ROOT, 'assets/cover.png'));
  await shot(browser, cover(160, 240), 160, 240, path.join(ROOT, 'assets/cover-thumb.png'));
  const og = '<style>' + faces + 'html,body{margin:0}body{width:1200px;height:630px;background:#0b2527;color:#eae7dc;font-family:Newsreader,Georgia,serif;display:flex;align-items:center;position:relative;overflow:hidden}' +
    '.t{padding-left:80px;width:700px}h1{font-size:112px;line-height:.95;font-weight:420;letter-spacing:-3px;margin:0}h1 b{font-weight:560;display:block}' +
    'p{margin:26px 0 0;font-size:34px;font-style:italic;opacity:.85}.a{font-style:normal;letter-spacing:6px;font-size:24px;text-transform:uppercase;margin-top:34px;color:#e9b84a;opacity:1}' +
    '.c{position:absolute;right:90px;top:50%;transform:translateY(-50%) rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.45);border-radius:4px;overflow:hidden}</style>' +
    '<div class="t"><h1>' + B.titleLines.map((l, i) => i ? '<b>' + l + '</b>' : l).join('') + '</h1><p>' + B.subtitle + '</p><p class="a">' + B.author.name + '</p></div><div class="c">' + art.coverSvg(B, { width: 330, height: 495 }) + '</div>';
  await shot(browser, og, 1200, 630, path.join(ROOT, 'og.png'));
  await browser.close();
})();
