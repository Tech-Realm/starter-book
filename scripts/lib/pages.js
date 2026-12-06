'use strict';
/* HTML templates. Each function returns a whole page as a string. Edit the markup here, then `npm run build`. */
const fs = require('fs');
const path = require('path');
const L = require('../../assets/js/logic.js');
const art = require('./art.js');
const esc = art.esc;
const ROOT = path.join(__dirname, '../..');

function money(B, price) { return L.formatMoney(L.toCents(price), B.currency, B.locale); }
function fmt(B, id) { return B.formats.filter((f) => f.id === id)[0]; }
function primaryFormat(B) { return B.formats[0]; }
function readChapter(B) { return fs.readFileSync(path.join(ROOT, B.sample.src), 'utf8').trim(); }
function chapterMinutes(B) { return L.readingMinutes(readChapter(B)); }
function chapterTitle(B) { const m = readChapter(B).match(/<h2[^>]*>([\s\S]*?)<\/h2>/); return m ? m[1].replace(/<[^>]+>/g, '') : B.sample.label; }
function firstWords(html, n) {
  const text = html.replace(/<h2[\s\S]*?<\/h2>/, '').replace(/<hr\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.split(' ').slice(0, n).join(' ');
}
function isoDay(d) { return new Date(d + 'T12:00:00Z'); }
function longDate(B, d) { return isoDay(d).toLocaleDateString(B.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }
function origin(u) { try { return new URL(u).origin; } catch (e) { return ''; } }

function csp(B, forHeaders) {
  const connect = ["'self'"];
  if (B.newsletter.endpoint) connect.push(origin(B.newsletter.endpoint));
  const parts = ["default-src 'none'", "script-src 'self'", "style-src 'self'", "img-src 'self' data:", "font-src 'self'",
    'connect-src ' + connect.join(' '), "manifest-src 'self'", "form-action 'self'", "base-uri 'none'"];
  if (forHeaders) parts.push("frame-ancestors 'none'");
  return parts.join('; ');
}

function jsonLd(B) {
  const url = B.site.url;
  const person = { '@type': 'Person', '@id': url + '#author', name: B.author.name, description: B.author.bio50 };
  const book = {
    '@type': 'Book', '@id': url + '#book', name: B.title, alternativeHeadline: B.subtitle, description: B.press.short,
    author: { '@id': url + '#author' }, publisher: { '@type': 'Organization', name: B.publisher.name },
    inLanguage: B.language === 'English' ? 'en' : B.site.lang, genre: B.genre, datePublished: B.launch.date.slice(0, 10),
    image: url + 'cover.png', url: url,
    workExample: B.formats.map((f) => ({
      '@type': 'Book', bookFormat: f.id === 'ebook' ? 'https://schema.org/EBook' : f.id === 'hardcover' ? 'https://schema.org/Hardcover' : 'https://schema.org/Paperback',
      name: B.title + ' (' + f.label + ')',
      offers: { '@type': 'Offer', price: f.price.toFixed(2), priceCurrency: B.currency, availability: 'https://schema.org/PreOrder', url: url }
    }))
  };
  const pages = B.facts.filter((f) => f.k === 'Pages')[0];
  if (pages) book.numberOfPages = parseInt(pages.v, 10);
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [book, person] }, null, 2).replace(/</g, '\\u003c');
}

function head(B, o) {
  const url = B.site.url;
  const title = o.title ? o.title + ' - ' + B.title : B.title + ', a novel by ' + B.author.name;
  const desc = o.desc || B.press.short;
  const ogTitle = o.ogTitle || (B.title + ', a novel by ' + B.author.name);
  return '<!doctype html>\n<html lang="' + esc(B.site.lang) + '">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<meta http-equiv="Content-Security-Policy" content="' + esc(csp(B)) + '">\n' +
    '<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(desc) + '">\n' +
    '<meta name="theme-color" content="' + esc(B.site.themeColor) + '">\n' +
    (o.noindex ? '<meta name="robots" content="noindex">\n' : '') +
    '<link rel="icon" href="favicon.svg" type="image/svg+xml">\n' +
    '<meta property="og:type" content="' + (o.page === 'index' ? 'book' : 'website') + '">\n<meta property="og:title" content="' + esc(ogTitle) + '">\n' +
    '<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + esc(url + 'og.png') + '">\n' +
    '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' +
    '<meta property="og:image:alt" content="' + esc('Cover of ' + B.title + ' by ' + B.author.name) + '">\n' +
    '<meta property="og:url" content="' + esc(url + (o.file && o.file !== 'index.html' ? o.file : '')) + '">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<link rel="preload" href="assets/fonts/newsreader-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n' +
    '<link rel="preload" href="assets/fonts/instrument-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n' +
    (o.earlyScript ? '<script src="assets/js/' + o.earlyScript + '"></script>\n' : '') +
    '<link rel="stylesheet" href="assets/css/site.css">\n' +
    (o.ld ? '<script type="application/ld+json">\n' + jsonLd(B) + '\n</script>\n' : '') +
    '</head>\n';
}

function scripts(extra) {
  const list = ['content.js', 'logic.js', 'site.js'].concat(extra);
  return list.map((s) => '<script src="' + (s === 'content.js' ? '' : 'assets/js/') + s + '" defer></script>').join('\n');
}

function buyLabel(B, formatId) {
  const f = fmt(B, formatId);
  return '<span data-when="before">Pre-order</span><span data-when="out" hidden>Buy now</span>' + (f ? '' : '');
}

function bar(B, o) {
  const f = primaryFormat(B);
  const links = [
    ['The book', 'index.html#book'], ['Sample', 'read.html'], ['Author', 'index.html#author'],
    ['Events', 'index.html#events'], ['Press', 'press.html']
  ];
  const nav = links.map((l) => '<li><a href="' + l[1] + '"' + (o.current === l[1] ? ' aria-current="page"' : '') + '>' + l[0] + '</a></li>').join('');
  return '<header class="bar' + (o.ink ? ' bar--ink' : '') + '">\n<div class="wrap bar__in">\n' +
    '<a class="mark" href="index.html">' + esc(B.title) + '</a>\n' +
    '<nav class="bar__nav" aria-label="Primary"><ul>' + nav + '</ul></nav>\n' +
    '<a class="btn btn--gold btn--sm" href="' + esc(L.buyHref(B, f.id)) + '">' + buyLabel(B, f.id) + '</a>\n' +
    '<details class="menu"><summary>Menu</summary><ul>' + nav + '</ul></details>\n</div>\n</header>\n';
}

function footer(B) {
  return '<footer class="foot">\n<div class="wrap foot__in">\n<div>\n<p class="foot__title">' + esc(B.title) + '</p>\n<p>A novel by ' + esc(B.author.name) +
    '. Published by ' + esc(B.publisher.name) + '.</p>\n<p class="foot__small">' + esc(B.publisher.note) + ' Sample content. Built from the starter-book template (MIT).</p>\n</div>\n' +
    '<ul class="foot__links"><li><a href="read.html">Read chapter one</a></li><li><a href="checkout.html">Pre-order</a></li><li><a href="press.html">Press kit</a></li><li><a href="index.html#faq">FAQ</a></li></ul>\n</div>\n</footer>\n';
}

function bookMock(B) {
  const cover = art.coverSvg(B, { width: 600, height: 900 });
  return '<div class="stage" data-stage>\n<div class="book">\n<div class="book__face">' + cover + '</div>\n' +
    '<div class="book__spine" aria-hidden="true"></div>\n<div class="book__pages" aria-hidden="true"></div>\n<div class="book__back" aria-hidden="true"></div>\n</div>\n<div class="stage__shadow" aria-hidden="true"></div>\n</div>';
}

/* ---------------------------------------------------------------- index */
function index(B) {
  const f0 = primaryFormat(B);
  const mins = chapterMinutes(B);
  const chapter = readChapter(B);
  const teaser = firstWords(chapter, B.sample.teaserWords);
  const blurb = B.blurb.map((p, i) => '<p' + (i === 0 ? ' class="lede"' : '') + '>' + esc(p) + '</p>').join('\n');
  const facts = B.facts.map((f) => '<div><dt>' + esc(f.k) + '</dt><dd>' + esc(f.v) + (f.placeholder ? ' <span class="tag">Placeholder</span>' : '') + '</dd></div>').join('\n');
  const chapters = B.chapters.map((c) => '<li><span class="ch__t">' + esc(c.title) + '</span><span class="ch__l">' + esc(c.line) + '</span></li>').join('\n');
  const formats = B.formats.map((f) => {
    const link = B.paymentLinks[f.id];
    return '<li class="fmt"><div><h3 class="fmt__n">' + esc(f.label) + '</h3><p class="fmt__d">' + esc(f.note) + '</p></div>' +
      '<p class="fmt__p">' + money(B, f.price) + '</p>' +
      '<a class="btn btn--ink" href="' + esc(L.buyHref(B, f.id)) + '"' + (link ? ' rel="noopener"' : '') + '>' + buyLabel(B, f.id) + '<span class="sr"> the ' + esc(f.label.toLowerCase()) + '</span></a></li>';
  }).join('\n');
  const shops = B.retailers.map((r) => r.url
    ? '<li><a href="' + esc(r.url) + '" rel="noopener">' + esc(r.name) + '</a></li>'
    : '<li><span class="shop--soon">' + esc(r.name) + '</span> <span class="tag">Link coming</span></li>').join('\n');
  const reviews = B.reviews.real && B.reviews.items.length
    ? '<ul class="quotes">' + B.reviews.items.map((r) => '<li><blockquote><p>' + esc(r.quote) + '</p><footer>' +
      (r.url ? '<a href="' + esc(r.url) + '" rel="noopener">' : '') + esc(r.source) + (r.outlet ? ', ' + esc(r.outlet) : '') + (r.url ? '</a>' : '') + '</footer></blockquote></li>').join('') + '</ul>'
    : '<div class="empty"><p class="empty__t">Reviews will appear here after launch.</p><p class="empty__d">Want to know when they do? <a href="#newsletter">Join the newsletter</a>.</p></div>';
  const events = B.events.length
    ? '<ul class="events">' + B.events.map((e) => {
      const d = isoDay(e.date);
      return '<li class="event"><time class="event__date" datetime="' + esc(e.date) + '"><span class="event__d">' + d.getUTCDate() + '</span><span class="event__m">' +
        d.toLocaleDateString(B.locale, { month: 'short', timeZone: 'UTC' }) + ' ' + d.getUTCFullYear() + '</span></time><div><h3 class="event__t">' + esc(e.title) + '</h3><p class="event__p">' + esc(e.place) + '</p></div>' +
        (e.sample ? '<span class="tag">Sample event</span>' : '') + '</li>';
    }).join('\n') + '</ul>'
    : '<div class="empty"><p class="empty__t">No events announced yet.</p><p class="empty__d">Dates will be listed here. <a href="#newsletter">Join the newsletter</a> to hear first.</p></div>';
  const faq = B.faq.map((q) => '<details class="qa"><summary>' + esc(q.q) + '</summary><p>' + esc(q.a) + '</p></details>').join('\n');
  const long = B.author.long.map((p) => '<p>' + esc(p) + '</p>').join('\n');

  return head(B, { page: 'index', file: 'index.html', ld: true }) +
    '<body class="home">\n<a class="skip" href="#main">Skip to content</a>\n' + bar(B, { ink: true }) +
    '<main id="main">\n' +
    '<section class="hero" aria-labelledby="t">\n<div class="wrap hero__grid">\n<div class="hero__text">\n' +
    '<h1 id="t" class="hero__title">' + B.titleLines.map((l) => '<span>' + esc(l) + '</span>').join(' ') + '</h1>\n' +
    '<p class="hero__by">' + esc(B.subtitle) + ' by ' + esc(B.author.name) + '</p>\n' +
    '<p class="hero__hook">' + esc(B.hook) + '</p>\n' +
    '<div class="hero__cta"><a class="btn btn--gold" href="' + esc(L.buyHref(B, f0.id)) + '">' + buyLabel(B, f0.id) + '<span class="sr"> the ' + esc(f0.label.toLowerCase()) + '</span></a>' +
    '<a class="btn btn--ghost" href="read.html">Read chapter one</a></div>\n' +
    '<div class="launch" data-launch="' + esc(B.launch.date) + '">\n' +
    '<div data-when="before"><p class="launch__line">Publishes <time datetime="' + esc(B.launch.date) + '">' + esc(B.launch.label) + '</time></p>\n' +
    '<ol class="count" aria-label="Time until publication"><li><b data-unit="days">--</b><span>days</span></li><li><b data-unit="hours">--</b><span>hours</span></li><li><b data-unit="minutes">--</b><span>minutes</span></li><li><b data-unit="seconds">--</b><span>seconds</span></li></ol></div>\n' +
    '<div data-when="out" hidden><p class="outnow">Out now</p><p class="launch__line">Published ' + esc(B.launch.label) + '. Thank you for reading.</p></div>\n</div>\n</div>\n' +
    '<div class="hero__book">' + bookMock(B) + '</div>\n</div>\n</section>\n' +

    '<section id="book" class="sec" aria-labelledby="h-book">\n<div class="wrap two">\n<div class="two__main">\n<h2 id="h-book">About the book</h2>\n<div class="prose">\n' + blurb + '\n</div>\n</div>\n' +
    '<aside class="facts" aria-labelledby="h-facts"><h3 id="h-facts">Book facts</h3><dl>\n' + facts + '\n</dl></aside>\n</div>\n' +
    '<div class="wrap inside">\n<h3 class="h-inside">What is inside</h3>\n<ol class="chapters">\n' + chapters + '\n</ol>\n</div>\n</section>\n' +

    '<section id="buy" class="sec sec--tint" aria-labelledby="h-buy">\n<div class="wrap">\n<h2 id="h-buy">Choose your format</h2>\n<ul class="fmts">\n' + formats + '\n</ul>\n' +
    '<div class="shops"><h3>Also from</h3><ul>' + shops + '</ul></div>\n<p class="note">Buttons open the <a href="checkout.html">test checkout</a>: no real payment. Add retailer links in <code>content.js</code> and they go straight there.</p>\n</div>\n</section>\n' +

    '<section id="sample" class="sec" aria-labelledby="h-sample">\n<div class="wrap sample">\n<div class="sample__side">\n<h2 id="h-sample">Read the first chapter</h2>\n<p>' + esc(chapterTitle(B)) + '. About ' + mins + ' minutes, free, no sign-up.</p>\n<a class="btn btn--ink" href="read.html">Open the reader</a>\n</div>\n' +
    '<div class="sample__page" aria-hidden="true"><p>' + esc(teaser) + '</p></div>\n</div>\n</section>\n' +

    '<section id="author" class="sec sec--tint" aria-labelledby="h-author">\n<div class="wrap author">\n<div class="author__art">' + art.portraitSvg(B, { width: 400, height: 500 }) + '</div>\n<div class="author__text">\n<h2 id="h-author">' + esc(B.author.name) + '</h2>\n<p class="author__tag">' + esc(B.author.tagline) + '</p>\n<div class="prose">' + long + '</div>\n<p><a href="press.html">Press kit and author bios</a></p>\n</div>\n</div>\n</section>\n' +

    '<section id="reviews" class="sec" aria-labelledby="h-reviews">\n<div class="wrap">\n<h2 id="h-reviews">Reviews</h2>\n' + reviews + '\n</div>\n</section>\n' +

    '<section id="events" class="sec sec--tint" aria-labelledby="h-events">\n<div class="wrap">\n<h2 id="h-events">Events</h2>\n' + events + '\n</div>\n</section>\n' +

    '<section id="newsletter" class="sec sec--ink" aria-labelledby="h-news">\n<div class="wrap news">\n<div>\n<h2 id="h-news">' + esc(B.newsletter.heading) + '</h2>\n<p>' + esc(B.newsletter.text) + '</p>\n</div>\n' +
    '<form class="signup" data-signup novalidate>\n<label for="su-email">Email address</label>\n<div class="signup__row"><input id="su-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required aria-describedby="su-msg"><button class="btn btn--gold" type="submit">Notify me</button></div>\n' +
    '<p id="su-msg" class="msg" role="status"></p>\n<div class="payload" data-payload hidden><p class="payload__t">Demo only: nothing was sent. This is what a real sign-up would send.</p><pre data-payload-text></pre></div>\n</form>\n</div>\n</section>\n' +

    '<section id="faq" class="sec" aria-labelledby="h-faq">\n<div class="wrap faq">\n<h2 id="h-faq">Questions</h2>\n<div>' + faq + '</div>\n</div>\n</section>\n' +
    '</main>\n' + footer(B) + scripts(['home.js']) + '\n</body>\n</html>\n';
}

/* ----------------------------------------------------------------- read */
function read(B) {
  const mins = chapterMinutes(B);
  const body = readChapter(B).replace(/<h2/, '<h1').replace(/<\/h2>/, '</h1>');
  const f0 = primaryFormat(B);
  return head(B, { page: 'read', file: 'read.html', title: B.sample.label + ': ' + chapterTitle(B), desc: 'Read ' + B.sample.label.toLowerCase() + ' of ' + B.title + ' free, in a reader with adjustable type and themes.', earlyScript: 'theme-init.js' }) +
    '<body class="reader">\n<a class="skip" href="#chapter">Skip to the chapter</a>\n<div class="progress" aria-hidden="true"><div class="progress__bar" data-progress></div></div>\n' +
    '<header class="rbar"><div class="rbar__in">\n<a class="rbar__back" href="index.html" aria-label="' + esc(B.title) + ', back to the book"><span class="rbar__full">' + esc(B.title) + '</span><span class="rbar__short" aria-hidden="true">Book</span></a>\n' +
    '<div class="rbar__tools" role="group" aria-label="Reading settings">\n' +
    '<button type="button" class="chip" data-size-step="-1" aria-label="Smaller text">A<small>-</small></button>' +
    '<button type="button" class="chip chip--big" data-size-step="1" aria-label="Larger text">A<small>+</small></button>' +
    '<span class="seg" role="group" aria-label="Theme"><button type="button" class="chip" data-theme-set="light" aria-pressed="true">Light</button><button type="button" class="chip" data-theme-set="sepia" aria-pressed="false">Sepia</button><button type="button" class="chip" data-theme-set="dark" aria-pressed="false">Dark</button></span>\n</div>\n</div></header>\n' +
    '<main>\n<article id="chapter" class="chapter" tabindex="-1" aria-label="' + esc(B.sample.label) + '">\n<p class="chapter__meta">' + esc(B.title) + ', ' + esc(B.sample.label.toLowerCase()) +
    '. <span data-mins-total="' + mins + '">' + mins + ' min read</span><span data-mins-left hidden></span></p>\n<div class="prose prose--book" data-prose>\n' + body + '\n</div>\n' +
    '<aside class="endcard" aria-labelledby="end-t" data-end>\n<h2 id="end-t">That was ' + esc(B.sample.label.toLowerCase()) + '.</h2>\n<p>The rest of ' + esc(B.title) + ' comes out ' + esc(B.launch.label) + '.</p>\n' +
    '<div class="endcard__cta"><a class="btn btn--gold" href="' + esc(L.buyHref(B, f0.id)) + '"><span data-when="before">Continue to pre-order</span><span data-when="out" hidden>Continue to buy</span></a><a class="btn btn--ghost-ink" href="index.html#book">Back to the book</a></div>\n</aside>\n</article>\n' +
    '<p class="keys">Keys: J or K to page down and up, plus and minus for text size, T to change theme.</p>\n' +
    '<p class="toast" data-toast role="status" hidden>Picked up where you left off. <button type="button" class="linkbtn" data-restart>Start from the top</button></p>\n</main>\n' +
    scripts(['reader.js']) + '\n</body>\n</html>\n';
}

/* ------------------------------------------------------------- checkout */
function checkout(B) {
  const opts = B.formats.map((f, i) => '<label class="opt"><input type="radio" name="format" value="' + esc(f.id) + '"' + (i === 0 ? ' checked' : '') + '><span class="opt__in"><span class="opt__n">' + esc(f.label) + '</span><span class="opt__d">' + esc(f.note) + '</span><span class="opt__p">' + money(B, f.price) + '</span></span></label>').join('\n');
  const field = (id, label, extra) => '<div class="field" data-field="' + id + '"><label for="f-' + id + '">' + label + '</label><input id="f-' + id + '" name="' + id + '" ' + (extra || 'type="text"') + ' aria-describedby="e-' + id + '"><p class="err" id="e-' + id + '" role="alert"></p></div>';
  return head(B, { page: 'checkout', file: 'checkout.html', title: 'Pre-order (test checkout)', desc: 'Test checkout for ' + B.title + '. No real payment is taken and nothing is sent.', noindex: true }) +
    '<body class="plain">\n<a class="skip" href="#main">Skip to content</a>\n' + bar(B, {}) +
    '<main id="main" class="wrap co">\n<h1 class="page-title">Pre-order ' + esc(B.title) + '</h1>\n' +
    '<p class="testbanner" role="note"><strong>Test checkout: no real payment, nothing is sent.</strong> It shows what a real order would contain.</p>\n' +
    '<div class="co__grid" data-co>\n<form class="co__form" data-form novalidate>\n' +
    '<fieldset class="fs"><legend>1. Choose a format</legend><div class="opts">' + opts + '</div></fieldset>\n' +
    '<fieldset class="fs"><legend>2. Quantity</legend><div class="qty"><button type="button" class="qty__b" data-qty="-1" aria-label="One fewer">-</button><input id="f-qty" name="qty" type="number" min="1" max="20" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" class="qty__b" data-qty="1" aria-label="One more">+</button></div></fieldset>\n' +
    '<fieldset class="fs"><legend>3. Your details</legend>\n' + field('name', 'Full name', 'type="text" autocomplete="name"') + field('email', 'Email address', 'type="email" autocomplete="email" inputmode="email"') +
    '<div data-delivery>\n' + field('address', 'Delivery address', 'type="text" autocomplete="street-address"') + '<div class="field-row">' + field('city', 'City', 'type="text" autocomplete="address-level2"') + field('postal', 'Postal code', 'type="text" autocomplete="postal-code"') + '</div>' + field('country', 'Country', 'type="text" autocomplete="country-name"') + '</div>\n' +
    '<div class="field"><label for="f-note">Note for the publisher (optional)</label><textarea id="f-note" name="note" rows="3"></textarea></div>\n</fieldset>\n' +
    '<button class="btn btn--ink btn--wide" type="submit" data-submit>Place test order</button>\n<p class="msg" data-formmsg role="status"></p>\n</form>\n' +
    '<aside class="co__sum" aria-labelledby="sum-t"><h2 id="sum-t">Your order</h2>\n<dl class="sum"><div><dt data-sum-item>Hardcover</dt><dd data-sum-unit></dd></div><div><dt>Quantity</dt><dd data-sum-qty>1</dd></div><div><dt>Shipping</dt><dd data-sum-ship></dd></div><div class="sum__total"><dt>Total</dt><dd data-sum-total></dd></div></dl>\n' +
    '<p class="note" data-link-note hidden></p></aside>\n</div>\n' +
    '<section class="confirm" data-confirm hidden aria-labelledby="c-t" tabindex="-1">\n<div class="receipt" data-receipt>\n<p class="testbanner" role="note"><strong>Test order: no real payment was taken.</strong></p>\n<h2 id="c-t">Order confirmed</h2>\n<p class="confirm__no">Order number <strong data-c-order></strong></p>\n<dl class="sum" data-c-lines></dl>\n<p class="confirm__who" data-c-who></p>\n</div>\n' +
    '<div class="payload payload--open"><p class="payload__t">The payload a real checkout would send:</p><pre data-c-json></pre></div>\n' +
    '<div class="confirm__cta"><button type="button" class="btn btn--ink" data-print>Print receipt</button><a class="btn btn--ghost-ink" href="read.html">Read chapter one</a><button type="button" class="btn btn--ghost-ink" data-again>Start a new order</button></div>\n</section>\n</main>\n' +
    footer(B) + scripts(['checkout.js']) + '\n</body>\n</html>\n';
}

/* ---------------------------------------------------------------- press */
function press(B) {
  const copyBlock = (id, title, text) => '<article class="copy"><div class="copy__h"><h3>' + title + '</h3><button type="button" class="btn btn--sm btn--ghost-ink" data-copy="' + id + '">Copy<span class="sr"> ' + title.toLowerCase() + '</span></button></div><div class="copy__t" id="' + id + '">' +
    text.split('\n\n').map((p) => '<p>' + esc(p) + '</p>').join('') + '</div><p class="copy__n">' + L.countWords(text) + ' words</p></article>';
  const facts = B.facts.map((f) => '<tr><th scope="row">' + esc(f.k) + '</th><td>' + esc(f.v) + (f.placeholder ? ' <span class="tag">Placeholder</span>' : '') + '</td></tr>').join('\n');
  const sizes = {};
  ['cover.png', 'cover.svg', 'author-portrait.svg'].forEach((n) => { try { sizes[n] = Math.round(fs.statSync(path.join(ROOT, 'assets', n)).size / 1024) + ' KB'; } catch (e) { sizes[n] = ''; } });
  const dl = (href, name, w, h, alt, kind, size, img) => '<li class="dl"><div class="dl__img"><img src="' + img + '" width="' + w + '" height="' + h + '" alt="' + esc(alt) + '" loading="lazy" decoding="async"></div><div><h3>' + name + '</h3><p>' + kind + (size ? ', ' + size : '') + '</p><a class="btn btn--sm btn--ink" href="' + href + '" download>Download<span class="sr"> ' + name + '</span></a></div></li>';
  return head(B, { page: 'press', file: 'press.html', title: 'Press kit', desc: 'Descriptions, author bios, book facts and downloadable assets for ' + B.title + '.' }) +
    '<body class="plain">\n<a class="skip" href="#main">Skip to content</a>\n' + bar(B, { current: 'press.html' }) +
    '<main id="main" class="wrap pk">\n<h1 class="page-title">Press kit</h1>\n<p class="pk__lede">Everything you need to write about <em>' + esc(B.title) + '</em>. Copy any text freely. All names and details here are sample content.</p>\n' +
    '<section aria-labelledby="pk-d"><h2 id="pk-d">Book descriptions</h2>\n' + copyBlock('d-short', 'Short', B.press.short) + copyBlock('d-medium', 'Medium', B.press.medium) + copyBlock('d-long', 'Long', B.press.long) + '</section>\n' +
    '<section aria-labelledby="pk-a"><h2 id="pk-a">About ' + esc(B.author.name) + '</h2>\n' + copyBlock('a-50', 'Bio, 50 words', B.author.bio50) + copyBlock('a-100', 'Bio, 100 words', B.author.bio100) + '</section>\n' +
    '<section aria-labelledby="pk-f"><h2 id="pk-f">Book facts</h2>\n<table class="facts-table"><tbody>' + facts + '</tbody></table></section>\n' +
    '<section aria-labelledby="pk-x"><h2 id="pk-x">Downloads</h2>\n<ul class="dls">\n' +
    dl('assets/cover.png', 'Cover image', 80, 120, 'Thumbnail of the book cover', 'PNG, 1200 x 1800', sizes['cover.png'], 'assets/cover-thumb.png') +
    dl('assets/cover.svg', 'Cover, vector', 80, 120, 'Thumbnail of the book cover', 'SVG, scalable', sizes['cover.svg'], 'assets/cover-thumb.png') +
    dl('assets/author-portrait.svg', 'Abstract author image', 96, 120, 'Abstract arch artwork used as the author image', 'SVG, scalable', sizes['author-portrait.svg'], 'assets/author-portrait.svg') +
    dl('factsheet.html', 'One-page fact sheet', 80, 120, 'Thumbnail of the book cover', 'Print-styled HTML, save as PDF from the print dialog', '', 'assets/cover-thumb.png') +
    '</ul>\n</section>\n' +
    '<section aria-labelledby="pk-c"><h2 id="pk-c">Contact</h2>\n<p>' + esc(B.press.contactName) + ': <a href="mailto:' + esc(B.press.contactEmail) + '">' + esc(B.press.contactEmail) + '</a> <span class="tag">Placeholder address</span></p></section>\n' +
    '</main>\n' + footer(B) + scripts([]) + '\n</body>\n</html>\n';
}

/* ------------------------------------------------------------ factsheet */
function factsheet(B) {
  const facts = B.facts.map((f) => '<tr><th scope="row">' + esc(f.k) + '</th><td>' + esc(f.v) + (f.placeholder ? ' (placeholder)' : '') + '</td></tr>').join('');
  const prices = B.formats.map((f) => '<tr><th scope="row">' + esc(f.label) + '</th><td>' + money(B, f.price) + '</td></tr>').join('');
  return head(B, { page: 'factsheet', file: 'factsheet.html', title: 'Fact sheet', desc: 'One-page fact sheet for ' + B.title + '.', noindex: true }) +
    '<body class="sheet">\n<main class="sheet__page">\n<p class="sheet__tools"><button type="button" class="btn btn--sm btn--ink" data-print>Print or save as PDF</button> <a href="press.html">Back to the press kit</a></p>\n' +
    '<header class="sheet__head"><div class="sheet__cover">' + art.coverSvg(B, { width: 200, height: 300 }) + '</div><div><h1>' + esc(B.title) + '</h1><p class="sheet__by">' + esc(B.subtitle) + ' by ' + esc(B.author.name) + '</p><p>' + esc(B.press.short) + '</p></div></header>\n' +
    '<div class="sheet__cols"><section><h2>Details</h2><table>' + facts + '</table></section><section><h2>Prices</h2><table>' + prices + '</table><h2>Contact</h2><p>' + esc(B.press.contactName) + '<br>' + esc(B.press.contactEmail) + ' (placeholder)</p></section></div>\n' +
    '<section><h2>About the book</h2>' + B.press.long.split('\n\n').map((p) => '<p>' + esc(p) + '</p>').join('') + '</section>\n<section><h2>About the author</h2><p>' + esc(B.author.bio100) + '</p></section>\n' +
    '<p class="sheet__foot">Sample content from the starter-book template. ' + esc(B.publisher.note) + '</p>\n</main>\n' + scripts([]) + '\n</body>\n</html>\n';
}

/* ------------------------------------------------------------------ 404 */
function notFound(B) {
  return head(B, { page: '404', file: '404.html', title: 'Page not found', noindex: true }) +
    '<body class="plain">\n' + bar(B, {}) +
    '<main id="main" class="wrap nf">\n<h1 class="page-title">This page went out with the tide.</h1>\n<p>The address may have changed, or it never existed. Try one of these instead.</p>\n' +
    '<p class="nf__cta"><a class="btn btn--ink" href="index.html">Back to the book</a><a class="btn btn--ghost-ink" href="read.html">Read chapter one</a></p>\n</main>\n' + footer(B) + scripts([]) + '\n</body>\n</html>\n';
}

module.exports = { index, read, checkout, press, factsheet, notFound, csp, jsonLd, readChapter };
