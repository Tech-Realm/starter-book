'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../assets/js/logic.js');
const BOOK = require('../content.js');

const LAUNCH = '2027-04-14T09:00:00Z';

test('countdown before launch splits into days, hours, minutes, seconds', () => {
  const now = new Date('2027-04-12T06:58:55Z'); // 2d 2h 1m 5s before
  const c = L.countdownState(now, LAUNCH);
  assert.equal(c.state, 'before');
  assert.deepEqual([c.days, c.hours, c.minutes, c.seconds], [2, 2, 1, 5]);
});

test('countdown switches to out at the exact launch moment and after', () => {
  assert.equal(L.countdownState(new Date(LAUNCH), LAUNCH).state, 'out');
  assert.equal(L.countdownState(new Date('2030-01-01T00:00:00Z'), LAUNCH).state, 'out');
  assert.equal(L.countdownState(new Date('2027-04-14T08:59:59Z'), LAUNCH).state, 'before');
});

test('countdown handles a bad date without throwing', () => {
  assert.equal(L.countdownState(new Date(), 'not a date').state, 'unknown');
});

test('totals use integer cents and charge shipping once', () => {
  const hc = BOOK.formats.find((f) => f.id === 'hardcover');
  const t = L.orderTotals(hc, 3);
  assert.equal(t.subtotal, 7200);
  assert.equal(t.shipping, 450);
  assert.equal(t.total, 7650);
  const eb = BOOK.formats.find((f) => f.id === 'ebook');
  assert.equal(L.orderTotals(eb, 3).total, 2997);
});

test('quantity is clamped to 1..20', () => {
  assert.equal(L.clampQty('0'), 1);
  assert.equal(L.clampQty('abc'), 1);
  assert.equal(L.clampQty('99'), 20);
  assert.equal(L.clampQty('4'), 4);
});

test('money formatting', () => {
  assert.equal(L.formatMoney(2400, 'USD', 'en-US'), '$24.00');
});

test('order validation: physical needs an address, ebook does not', () => {
  const hc = BOOK.formats.find((f) => f.id === 'hardcover');
  const eb = BOOK.formats.find((f) => f.id === 'ebook');
  const bad = L.validateOrder({ name: '', email: 'nope' }, hc);
  assert.equal(bad.ok, false);
  assert.deepEqual(Object.keys(bad.errors).sort(), ['address', 'city', 'country', 'email', 'name', 'postal']);
  const ebOk = L.validateOrder({ name: 'A Reader', email: 'a@example.com' }, eb);
  assert.equal(ebOk.ok, true);
  const hcOk = L.validateOrder({ name: 'A', email: 'a@example.com', address: '1 Quay', city: 'X', postal: '1', country: 'Y' }, hc);
  assert.equal(hcOk.ok, true);
});

test('newsletter validation', () => {
  assert.equal(L.validateSignup({ email: 'a@b.co' }).ok, true);
  assert.equal(L.validateSignup({ email: 'a@b' }).ok, false);
  assert.equal(L.validateSignup({}).ok, false);
});

test('reading time: words are counted without markup, minimum one minute', () => {
  assert.equal(L.countWords('<p>One <em>two</em> three</p>'), 3);
  assert.equal(L.readingMinutes(230), 1);
  assert.equal(L.readingMinutes(1150), 5);
  assert.equal(L.readingMinutes(10), 1);
  assert.equal(L.minutesLeft(5, 0), 5);
  assert.equal(L.minutesLeft(5, 0.5), 3);
  assert.equal(L.minutesLeft(5, 1), 0);
});

test('chapter one is about 900 to 1,200 words', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(__dirname + '/../' + BOOK.sample.src, 'utf8');
  const n = L.countWords(html);
  assert.ok(n >= 900 && n <= 1200, 'words: ' + n);
});

test('order payload is complete and deterministic with injected clock', () => {
  const now = Date.UTC(2027, 0, 5, 12, 0, 0);
  const p = L.buildOrderPayload(BOOK, 'paperback', 2, { name: ' Ada ', email: 'ada@example.com', address: '1 Quay', city: 'Skerrin', postal: 'AB1', country: 'UK' }, now, 0.5);
  assert.equal(p.format, 'paperback');
  assert.equal(p.amounts.total, 3400 + 350);
  assert.equal(p.customer.name, 'Ada');
  assert.equal(p.placedAt, '2027-01-05T12:00:00.000Z');
  assert.match(p.order, /^SL-[0-9A-Z]{6}$/);
  assert.throws(() => L.buildOrderPayload(BOOK, 'nope', 1, {}, now, 0));
});

test('buy buttons go to the mock checkout unless a real link is set', () => {
  assert.equal(L.buyHref({ paymentLinks: { ebook: '' } }, 'ebook'), 'checkout.html?format=ebook');
  assert.equal(L.buyHref({ paymentLinks: { ebook: 'https://shop.example/x' } }, 'ebook'), 'https://shop.example/x');
});

test('bios are about 50 and 100 words', () => {
  const a = L.countWords(BOOK.author.bio50), b = L.countWords(BOOK.author.bio100);
  assert.ok(a >= 40 && a <= 60, 'bio50: ' + a);
  assert.ok(b >= 90 && b <= 115, 'bio100: ' + b);
});

test('reviews ship empty unless marked real', () => {
  if (!BOOK.reviews.real) assert.equal(BOOK.reviews.items.length, 0);
});
