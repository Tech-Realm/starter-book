/* Mock checkout: no payment, nothing is sent. Shows the order it would send, and a printable receipt. */
(function () {
  'use strict';
  var BOOK = window.BOOK, L = window.BookLogic;
  var grid = document.querySelector('[data-co]');
  var form = document.querySelector('[data-form]');
  var confirmEl = document.querySelector('[data-confirm]');
  var delivery = document.querySelector('[data-delivery]');
  var qtyInput = document.getElementById('f-qty');
  var msg = document.querySelector('[data-formmsg]');
  var linkNote = document.querySelector('[data-link-note]');
  var submit = document.querySelector('[data-submit]');
  var FIELDS = ['name', 'email', 'address', 'city', 'postal', 'country'];

  function formatId() { return form.querySelector('input[name=format]:checked').value; }
  function format() { return BOOK.formats.filter(function (f) { return f.id === formatId(); })[0]; }
  function money(c) { return L.formatMoney(c, BOOK.currency, BOOK.locale); }
  function link() { return (BOOK.paymentLinks || {})[formatId()] || ''; }

  function refresh() {
    var f = format();
    qtyInput.value = L.clampQty(qtyInput.value);
    var t = L.orderTotals(f, qtyInput.value);
    document.querySelector('[data-sum-item]').textContent = f.label + ' at';
    document.querySelector('[data-sum-unit]').textContent = money(t.unit);
    document.querySelector('[data-sum-qty]').textContent = String(t.qty);
    document.querySelector('[data-sum-ship]').textContent = t.shipping ? money(t.shipping) : 'Free (digital)';
    document.querySelector('[data-sum-total]').textContent = money(t.total);
    delivery.hidden = !(f.shipping > 0);
    if (link()) {
      submit.textContent = 'Continue to the shop';
      linkNote.hidden = false; linkNote.textContent = 'This format uses a real shop link, so you will leave this page to pay.';
    } else {
      submit.textContent = 'Place test order';
      linkNote.hidden = true;
    }
  }

  function values() {
    var v = { note: document.getElementById('f-note').value };
    FIELDS.forEach(function (n) { v[n] = form.elements[n].value; });
    return v;
  }
  function showErrors(errors) {
    FIELDS.forEach(function (n) {
      var el = form.elements[n], err = document.getElementById('e-' + n);
      if (errors[n]) { el.setAttribute('aria-invalid', 'true'); err.textContent = errors[n]; }
      else { el.removeAttribute('aria-invalid'); err.textContent = ''; }
    });
  }

  form.addEventListener('change', refresh);
  form.addEventListener('input', function (e) {
    if (e.target === qtyInput) refresh();
    if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); document.getElementById('e-' + e.target.name).textContent = ''; }
  });
  form.querySelectorAll('[data-qty]').forEach(function (b) {
    b.addEventListener('click', function () { qtyInput.value = L.clampQty(parseInt(qtyInput.value, 10) + parseInt(b.getAttribute('data-qty'), 10)); refresh(); });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (link()) { window.location.assign(link()); return; }
    var f = format();
    var vals = values();
    var res = L.validateOrder(vals, f);
    showErrors(res.errors);
    if (!res.ok) {
      var first = FIELDS.filter(function (n) { return res.errors[n]; })[0];
      msg.className = 'msg msg--bad'; msg.textContent = 'Please fix the highlighted fields.';
      form.elements[first].focus();
      return;
    }
    msg.textContent = '';
    var payload = L.buildOrderPayload(BOOK, f.id, qtyInput.value, vals, Date.now());

    /*
     * SEAM: real payment. This demo stops here and shows the payload.
     * To take real orders, either set a link in content.js (paymentLinks) so buttons skip this page, or send
     * `payload` to your own server / payment provider here, for example:
     *   fetch('https://your-server.example/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
     * and add that origin to connect-src in the CSP (npm run build writes it from content.js newsletter.endpoint only,
     * so extend scripts/lib/pages.js csp() for a second origin).
     */
    showConfirmation(payload, f);
  });

  function row(dt, dd, cls) { var d = document.createElement('div'); if (cls) d.className = cls; var a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = dt; b.textContent = dd; d.appendChild(a); d.appendChild(b); return d; }
  function showConfirmation(p, f) {
    document.querySelector('[data-c-order]').textContent = p.order;
    var lines = document.querySelector('[data-c-lines]');
    lines.textContent = '';
    lines.appendChild(row(BOOK.title + ', ' + f.label, money(p.amounts.unit)));
    lines.appendChild(row('Quantity', String(p.quantity)));
    lines.appendChild(row('Subtotal', money(p.amounts.subtotal)));
    lines.appendChild(row('Shipping', p.amounts.shipping ? money(p.amounts.shipping) : 'Free (digital)'));
    lines.appendChild(row('Total', money(p.amounts.total), 'sum__total'));
    document.querySelector('[data-c-who]').textContent = p.customer.name + ', a confirmation would go to ' + p.customer.email +
      (p.delivery ? ' and the book to ' + p.delivery.address + ', ' + p.delivery.city + ' ' + p.delivery.postal + ', ' + p.delivery.country + '.' : '.');
    document.querySelector('[data-c-json]').textContent = JSON.stringify(p, null, 2);
    grid.hidden = true; confirmEl.hidden = false;
    document.querySelector('.page-title').textContent = 'Thank you';
    confirmEl.focus();
    window.scrollTo(0, 0);
  }
  document.querySelector('[data-again]').addEventListener('click', function () {
    form.reset(); showErrors({}); confirmEl.hidden = true; grid.hidden = false;
    document.querySelector('.page-title').textContent = 'Pre-order ' + BOOK.title;
    refresh(); window.scrollTo(0, 0);
  });

  /* ?format=ebook&qty=2 preselects */
  var qs = new URLSearchParams(window.location.search);
  var want = qs.get('format');
  var radio = want && form.querySelector('input[name=format][value="' + want.replace(/[^a-z]/g, '') + '"]');
  if (radio) radio.checked = true;
  if (qs.get('qty')) qtyInput.value = L.clampQty(qs.get('qty'));
  refresh();
})();
