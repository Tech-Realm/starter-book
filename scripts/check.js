#!/usr/bin/env node
'use strict';
/* Dependency-free site checker: node scripts/check.js */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const BOOK = require(path.join(ROOT, 'content.js'));
const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const problems = [];
const bad = (f, m) => problems.push(f + ': ' + m);

function attrs(tag) {
  const o = {}; const re = /([\w:-]+)(?:="([^"]*)")?/g; let m;
  tag = tag.replace(/^<\w+/, '').replace(/\/?>$/, '');
  while ((m = re.exec(tag))) o[m[1]] = m[2] === undefined ? '' : m[2];
  return o;
}
function exists(from, ref) {
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return true;
  return fs.existsSync(path.join(path.dirname(path.join(ROOT, from)), clean));
}
function idsOf(html) { const s = new Set(); (html.match(/\sid="([^"]+)"/g) || []).forEach((x) => s.add(x.slice(5, -1))); return s; }

const htmlByFile = {};
pages.forEach((f) => { htmlByFile[f] = fs.readFileSync(path.join(ROOT, f), 'utf8'); });

pages.forEach((f) => {
  const html = htmlByFile[f];
  // CSP
  const csp = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/) || [])[1];
  if (!csp) bad(f, 'missing CSP meta'); else {
    if (!/script-src 'self'(;|$)/.test(csp)) bad(f, "CSP script-src must be 'self' only");
    if (/unsafe-inline|unsafe-eval/.test(csp)) bad(f, 'CSP allows unsafe-inline/eval');
  }
  // inline scripts and handlers and style
  (html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) || []).forEach((s) => {
    const a = attrs(s.match(/<script\b[^>]*>/)[0]);
    if (a.type === 'application/ld+json') return;
    if (!a.src) bad(f, 'inline script');
    else if (/^(https?:)?\/\//.test(a.src)) bad(f, 'external script ' + a.src);
  });
  if (/\son[a-z]+\s*=\s*"/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) bad(f, 'inline event handler');
  if (/\sstyle\s*=\s*"/i.test(html)) bad(f, 'inline style attribute');
  if (/<style\b/i.test(html.replace(/<svg[\s\S]*?<\/svg>/g, ''))) bad(f, 'inline <style> block');
  // links and assets, external requests
  const tags = html.match(/<(a|link|img|script|source|iframe|form)\b[^>]*>/g) || [];
  const ids = idsOf(html);
  tags.forEach((t) => {
    const a = attrs(t); const name = t.match(/^<(\w+)/)[1];
    const ref = name === 'link' || name === 'a' ? a.href : a.src;
    if (name === 'form' && a.action && /^(https?:)?\/\//.test(a.action)) bad(f, 'form posts to external URL');
    if (!ref) return;
    if (/^(mailto:|tel:)/.test(ref)) return;
    if (/^(https?:)?\/\//.test(ref)) {
      if (name !== 'a') bad(f, 'external request: ' + ref);
      return;
    }
    if (ref.startsWith('#')) { if (ref.length > 1 && !ids.has(ref.slice(1))) bad(f, 'broken anchor ' + ref); return; }
    if (!exists(f, ref)) bad(f, 'broken ' + name + ' ' + ref);
    const hash = ref.split('#')[1];
    if (hash && ref.split('#')[0].endsWith('.html') && htmlByFile[ref.split('#')[0]] && !idsOf(htmlByFile[ref.split('#')[0]]).has(hash)) bad(f, 'broken anchor ' + ref);
  });
  // images
  (html.match(/<img\b[^>]*>/g) || []).forEach((t) => {
    const a = attrs(t);
    if (a.alt === undefined) bad(f, 'img without alt: ' + a.src);
    if (!a.width || !a.height) bad(f, 'img without width/height: ' + a.src);
  });
  (html.match(/<svg\b[^>]*>/g) || []).forEach((t) => { if (!/role="img"/.test(t) && !/aria-hidden/.test(t)) bad(f, 'svg without role=img or aria-hidden'); });
  // headings in order, one h1
  const hs = (html.replace(/<script[\s\S]*?<\/script>/g, '').match(/<h[1-6]\b/g) || []).map((h) => +h[2]);
  if (hs.filter((n) => n === 1).length !== 1) bad(f, 'expected exactly one h1, found ' + hs.filter((n) => n === 1).length);
  let prev = 0; hs.forEach((n) => { if (prev && n > prev + 1) bad(f, 'heading jumps from h' + prev + ' to h' + n); prev = n; });
  // html basics
  if (!/<html lang="/.test(html)) bad(f, 'no lang');
  if (!/name="viewport"/.test(html)) bad(f, 'no viewport');
  // form fields labelled
  (html.match(/<(input|textarea)\b[^>]*>/g) || []).forEach((t) => {
    const a = attrs(t); if (a.type === 'radio' || a.type === 'hidden') return;
    if (!a['aria-label'] && !(a.id && new RegExp('for="' + a.id + '"').test(html))) bad(f, 'unlabelled field ' + (a.id || a.name));
  });
});

// head files
['favicon.svg', 'og.png', 'robots.txt', '_headers', 'assets/cover.png', 'assets/cover.svg', 'assets/author-portrait.svg', BOOK.sample.src].forEach((f) => { if (!fs.existsSync(path.join(ROOT, f))) bad(f, 'missing file'); });
if (fs.existsSync(path.join(ROOT, 'og.png')) && fs.statSync(path.join(ROOT, 'og.png')).size > 150 * 1024) bad('og.png', 'larger than 150 KB');
if (!/index\.html/.test(Object.keys(htmlByFile).join())) bad('index.html', 'missing');

// JSON-LD generated from the data file
const idx = htmlByFile['index.html'] || '';
const ld = (idx.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1];
if (!ld) bad('index.html', 'missing JSON-LD'); else {
  try {
    const g = JSON.parse(ld)['@graph'];
    const book = g.find((x) => x['@type'] === 'Book'), person = g.find((x) => x['@type'] === 'Person');
    if (!book || book.name !== BOOK.title) bad('index.html', 'JSON-LD Book does not match content.js');
    if (!person || person.name !== BOOK.author.name) bad('index.html', 'JSON-LD Person does not match content.js');
  } catch (e) { bad('index.html', 'JSON-LD is not valid JSON'); }
}

// reviews: empty unless the data file says they are real
if (BOOK.reviews.real !== true) {
  if (BOOK.reviews.items.length) bad('content.js', 'reviews.items must be empty while reviews.real is false');
  if (/<blockquote/.test(idx)) bad('index.html', 'review quotes shown but reviews.real is false');
  if (!/Reviews will appear here after launch/.test(idx)) bad('index.html', 'reviews empty state missing');
}
// sample events are marked
BOOK.events.forEach((e) => { if (e.sample && !new RegExp('Sample event').test(idx)) bad('index.html', 'sample event not marked'); });

// CSS: no remote urls; fonts exist
const css = fs.readFileSync(path.join(ROOT, 'assets/css/site.css'), 'utf8');
if (/https?:\/\//.test(css)) bad('site.css', 'remote URL in CSS');
(css.match(/url\("([^"]+)"\)/g) || []).forEach((u) => { const r = u.slice(5, -2); if (!fs.existsSync(path.join(ROOT, 'assets/css', r))) bad('site.css', 'missing ' + r); });
// JS: no network except the newsletter seam, no eval
fs.readdirSync(path.join(ROOT, 'assets/js')).forEach((f) => {
  const s = fs.readFileSync(path.join(ROOT, 'assets/js', f), 'utf8');
  if (/https?:\/\/(?!your-server\.example)/.test(s.replace(/\/\*[\s\S]*?\*\//g, ''))) bad(f, 'hardcoded remote URL');
  if (/\beval\(|new Function\(/.test(s)) bad(f, 'eval');
});

// generated files up to date
const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'build.js'), '--check'], { encoding: 'utf8' });
if (r.status !== 0) bad('build', 'generated files are out of date: run npm run build');

if (problems.length) { console.error(problems.map((p) => 'FAIL ' + p).join('\n')); process.exit(1); }
console.log('check ok: ' + pages.length + ' pages');
