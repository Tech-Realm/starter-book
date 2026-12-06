#!/usr/bin/env node
'use strict';
/*
 * Static build: turns content.js (+ the chapter fragment) into the HTML pages.
 *   node scripts/build.js          write the files
 *   node scripts/build.js --check  exit 1 if any generated file is out of date
 * No dependencies. Generated files are committed so `./dev.sh` and any static host work without a build.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'content.js'));
const pages = require('./lib/pages.js');
const art = require('./lib/art.js');
const L = require('../assets/js/logic.js');

const out = {
  'index.html': pages.index(B),
  'read.html': pages.read(B),
  'checkout.html': pages.checkout(B),
  'press.html': pages.press(B),
  'factsheet.html': pages.factsheet(B),
  '404.html': pages.notFound(B),
  'favicon.svg': art.faviconSvg(),
  'assets/cover.svg': art.coverSvg(B, { embedFont: true, width: 600, height: 900 }),
  'assets/author-portrait.svg': art.portraitSvg(B),
  'robots.txt': 'User-agent: *\nAllow: /\n\nSitemap: ' + B.site.url + 'sitemap.xml\n',
  'sitemap.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ['', 'read.html', 'press.html'].map((p) => '  <url><loc>' + B.site.url + p + '</loc></url>').join('\n') + '\n</urlset>\n',
  '_headers': '/*\n  Content-Security-Policy: ' + pages.csp(B, true) + '\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  X-Frame-Options: DENY\n\n' +
    '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n'
};

const check = process.argv.includes('--check');
let stale = 0;
Object.keys(out).forEach((f) => {
  const p = path.join(ROOT, f);
  const cur = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (cur === out[f]) return;
  if (check) { console.error('out of date: ' + f); stale++; return; }
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, out[f]);
  console.log('wrote ' + f);
});
if (check) {
  if (stale) { console.error('Run: npm run build'); process.exit(1); }
  console.log('build is up to date');
}
