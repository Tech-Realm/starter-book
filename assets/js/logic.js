/* Pure logic shared by the pages and the tests. No DOM access in here. */
(function (root) {
  'use strict';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /** Countdown to the launch moment. state is 'before' or 'out'. */
  function countdownState(now, launchISO) {
    var launch = new Date(launchISO).getTime();
    var t = (now instanceof Date ? now.getTime() : Number(now));
    if (isNaN(launch) || isNaN(t)) return { state: 'unknown', days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    var ms = launch - t;
    if (ms <= 0) return { state: 'out', days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    var s = Math.floor(ms / 1000);
    return {
      state: 'before',
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
      total: s
    };
  }

  /** Money is handled in integer cents so totals never drift. */
  function toCents(price) { return Math.round(Number(price) * 100); }

  function formatMoney(cents, currency, locale) {
    try {
      return new Intl.NumberFormat(locale || 'en-US', { style: 'currency', currency: currency || 'USD' }).format(cents / 100);
    } catch (e) {
      return (cents / 100).toFixed(2);
    }
  }

  function clampQty(q) {
    var n = parseInt(q, 10);
    if (isNaN(n) || n < 1) return 1;
    return n > 20 ? 20 : n;
  }

  /** Price, shipping and total for one format and a quantity. Shipping is charged once per order. */
  function orderTotals(format, qty) {
    var q = clampQty(qty);
    var subtotal = toCents(format.price) * q;
    var shipping = format.shipping ? toCents(format.shipping) : 0;
    return { qty: q, unit: toCents(format.price), subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
  }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function isEmail(v) { return EMAIL.test(String(v || '').trim()); }

  /** Checkout form validation. Returns { ok, errors: { field: message } }. */
  function validateOrder(fields, format) {
    var e = {};
    var f = fields || {};
    if (!String(f.name || '').trim()) e.name = 'Enter your full name.';
    if (!isEmail(f.email)) e.email = 'Enter an email address like name@example.com.';
    if (format && format.shipping > 0) {
      if (!String(f.address || '').trim()) e.address = 'Enter a delivery address.';
      if (!String(f.city || '').trim()) e.city = 'Enter your city.';
      if (!String(f.postal || '').trim()) e.postal = 'Enter your postal code.';
      if (!String(f.country || '').trim()) e.country = 'Enter your country.';
    }
    return { ok: Object.keys(e).length === 0, errors: e };
  }

  /** Newsletter validation. */
  function validateSignup(fields) {
    var e = {};
    if (!isEmail((fields || {}).email)) e.email = 'Enter an email address like name@example.com.';
    return { ok: Object.keys(e).length === 0, errors: e };
  }

  function countWords(text) {
    var t = String(text || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').trim();
    return t ? t.split(/\s+/).length : 0;
  }

  /** Reading time in whole minutes (at least 1). 230 words per minute is a calm fiction pace. */
  function readingMinutes(textOrWords, wpm) {
    var words = typeof textOrWords === 'number' ? textOrWords : countWords(textOrWords);
    return Math.max(1, Math.round(words / (wpm || 230)));
  }

  function minutesLeft(totalMinutes, progress) {
    var p = Math.min(1, Math.max(0, progress || 0));
    return Math.ceil(totalMinutes * (1 - p));
  }

  /** Order number from a clock reading and a random number, e.g. SL-7K3Q2M. Both injected for testing. */
  function orderNumber(prefix, now, rnd) {
    var a = (Math.floor(now / 1000) % 1679616).toString(36).toUpperCase();
    var b = Math.floor((rnd === undefined ? Math.random() : rnd) * 1296).toString(36).toUpperCase();
    return (prefix || 'SL') + '-' + ('000' + a).slice(-4) + ('0' + b).slice(-2);
  }

  /** The exact object the mock checkout "would send". */
  function buildOrderPayload(book, formatId, qty, fields, now, rnd) {
    var format = book.formats.filter(function (f) { return f.id === formatId; })[0];
    if (!format) throw new Error('Unknown format: ' + formatId);
    var t = orderTotals(format, qty);
    return {
      order: orderNumber('SL', now, rnd),
      book: book.title,
      format: format.id,
      quantity: t.qty,
      currency: book.currency,
      amounts: { unit: t.unit, subtotal: t.subtotal, shipping: t.shipping, total: t.total },
      customer: {
        name: String(fields.name || '').trim(),
        email: String(fields.email || '').trim()
      },
      delivery: format.shipping > 0 ? {
        address: String(fields.address || '').trim(),
        city: String(fields.city || '').trim(),
        postal: String(fields.postal || '').trim(),
        country: String(fields.country || '').trim()
      } : null,
      note: String(fields.note || '').trim(),
      placedAt: new Date(now).toISOString()
    };
  }

  /** Where a buy button for a format should go: a real link when set, else the mock checkout. */
  function buyHref(book, formatId) {
    var link = (book.paymentLinks || {})[formatId];
    return link ? link : 'checkout.html?format=' + encodeURIComponent(formatId);
  }

  var api = {
    countdownState: countdownState, toCents: toCents, formatMoney: formatMoney, clampQty: clampQty,
    orderTotals: orderTotals, isEmail: isEmail, validateOrder: validateOrder, validateSignup: validateSignup,
    countWords: countWords, readingMinutes: readingMinutes, minutesLeft: minutesLeft, orderNumber: orderNumber,
    buildOrderPayload: buildOrderPayload, buyHref: buyHref, pad2: pad2
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BookLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
