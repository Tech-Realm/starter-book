'use strict';
/* Generated artwork: cover, author portrait, favicon. Pure functions that return SVG strings. */
const fs = require('fs');
const path = require('path');

const C = { ink: '#0b2527', ink2: '#123a3b', ink3: '#1c4d4d', chalk: '#eae7dc', gold: '#e9b84a' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = (n) => Math.round(n * 10) / 10;

/** One wavy ledger line across the cover. */
function waveLine(i, y0, amp, wl, w) {
  const phase = (i * 23) % wl;
  let x = -phase;
  let d = 'M' + r1(x) + ' ' + r1(y0);
  let up = i % 2 === 0;
  while (x < w + wl) {
    d += ' Q' + r1(x + wl / 2) + ' ' + r1(y0 + (up ? -amp : amp) * 2) + ' ' + r1(x + wl) + ' ' + r1(y0);
    x += wl;
    up = !up;
  }
  return d;
}

function fontFaceCss() {
  const f = fs.readFileSync(path.join(__dirname, '../../assets/fonts/newsreader-latin-wght-normal.woff2')).toString('base64');
  return '@font-face{font-family:Newsreader;font-weight:200 800;src:url(data:font/woff2;base64,' + f + ') format("woff2")}';
}

/** Typographic cover, 600 x 900. embedFont=true makes a standalone file that carries its own font. */
function coverSvg(book, opts) {
  opts = opts || {};
  const lines = book.titleLines;
  const W = 600, H = 900;
  const serif = "Newsreader, 'Iowan Old Style', Georgia, serif";
  let waves = '';
  const N = 26;
  for (let i = 0; i < N; i++) {
    const y = 388 + i * 17;
    const amp = 1.2 + i * 0.42;
    const wl = 96 + i * 3;
    const gold = i === 8;
    const op = gold ? 1 : r1(0.14 + (i / N) * 0.5);
    waves += '<path d="' + waveLine(i, y, amp, wl, W) + '" fill="none" stroke="' + (gold ? C.gold : C.chalk) +
      '" stroke-width="' + (gold ? 2.4 : 1.2) + '" stroke-opacity="' + op + '"/>';
  }
  const sizes = [104, 140];
  let title = '';
  lines.forEach((ln, i) => {
    const size = sizes[i] || 100;
    const y = 168 + (i === 0 ? 0 : 128);
    title += '<text x="52" y="' + y + '" font-family="' + serif + '" font-size="' + size + '" font-weight="' + (i === 0 ? 380 : 520) +
      '" letter-spacing="-2" fill="' + C.chalk + '">' + esc(ln) + '</text>';
  });
  const style = opts.embedFont ? '<style>' + fontFaceCss() + '</style>' : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + (opts.width || W) + '" height="' + (opts.height || H) +
    '" role="img" aria-label="' + esc('Cover of ' + book.title + ', a novel by ' + book.author.name) + '">' + style +
    '<defs><clipPath id="cv"><rect width="' + W + '" height="' + H + '"/></clipPath>' +
    '<linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.ink2 + '"/><stop offset="1" stop-color="' + C.ink + '"/></linearGradient></defs>' +
    '<g clip-path="url(#cv)"><rect width="' + W + '" height="' + H + '" fill="url(#cs)"/>' + waves +
    '<circle cx="468" cy="318" r="24" fill="' + C.gold + '"/>' + title +
    '<text x="54" y="' + (168 + 128 + 52) + '" font-family="' + serif + '" font-size="28" font-style="italic" fill="' + C.chalk + '" fill-opacity="0.78">' + esc(book.subtitle) + '</text>' +
    '<rect x="0" y="806" width="' + W + '" height="94" fill="' + C.ink + '" fill-opacity="0.82"/>' +
    '<text x="54" y="866" font-family="' + serif + '" font-size="27" font-weight="500" letter-spacing="7" fill="' + C.chalk + '">' + esc(book.author.name.toUpperCase()) + '</text>' +
    '</g></svg>';
}

/** Abstract author portrait: a tall arch filled with tide bands and a low sun. No face, no photo. */
function portraitSvg(book, opts) {
  opts = opts || {};
  const W = 400, H = 500;
  const label = 'Abstract portrait artwork for ' + book.author.name + ': a tall arch of tide-coloured bands under a pale sun';
  let bands = '';
  const cols = [C.ink3, C.ink2, '#17494a', C.ink2, '#163f40', C.ink3, C.ink2, C.ink];
  for (let i = 0; i < 16; i++) {
    const y = 250 + i * 17;
    const amp = 3 + i * 0.7;
    const col = cols[i % cols.length];
    bands += '<path d="' + waveLine(i, y, amp, 90 + i * 4, W).replace(/^M/, 'M') + ' L' + (W + 200) + ' ' + (H + 40) + ' L-200 ' + (H + 40) + ' Z" fill="' + col + '"/>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + (opts.width || W) + '" height="' + (opts.height || H) +
    '" role="img" aria-label="' + esc(label) + '"><defs><clipPath id="arch"><path d="M70 470 V210 A130 130 0 0 1 330 210 V470 Z"/></clipPath></defs>' +
    '<rect width="' + W + '" height="' + H + '" fill="' + C.chalk + '"/>' +
    '<g clip-path="url(#arch)"><rect x="60" y="60" width="280" height="420" fill="' + C.ink + '"/>' +
    '<circle cx="200" cy="235" r="62" fill="' + C.gold + '"/>' + bands + '</g>' +
    '<path d="M70 470 V210 A130 130 0 0 1 330 210 V470" fill="none" stroke="' + C.ink + '" stroke-width="3"/>' +
    '<path d="M44 470 H356" stroke="' + C.ink + '" stroke-width="3"/></svg>';
}

function faviconSvg() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="12" fill="' + C.ink + '"/>' +
    '<path d="M8 36 Q20 28 32 36 T56 36" fill="none" stroke="' + C.chalk + '" stroke-width="3" stroke-linecap="round" stroke-opacity=".6"/>' +
    '<path d="M8 46 Q20 38 32 46 T56 46" fill="none" stroke="' + C.gold + '" stroke-width="3.5" stroke-linecap="round"/>' +
    '<circle cx="40" cy="18" r="6" fill="' + C.gold + '"/></svg>';
}

module.exports = { coverSvg, portraitSvg, faviconSvg, C, esc };
