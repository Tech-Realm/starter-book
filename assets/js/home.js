/* Home page: launch countdown, cover parallax, newsletter demo. */
(function () {
  'use strict';
  var BOOK = window.BOOK, L = window.BookLogic;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- countdown ---- */
  var box = document.querySelector('[data-launch]');
  var units = {};
  document.querySelectorAll('[data-unit]').forEach(function (el) { units[el.getAttribute('data-unit')] = el; });
  var timer = null;
  function tick() {
    var c = L.countdownState(Date.now(), BOOK.launch.date);
    window.BookSite.applyLaunch(c.state);
    if (c.state === 'before') {
      units.days.textContent = String(c.days);
      units.hours.textContent = L.pad2(c.hours);
      units.minutes.textContent = L.pad2(c.minutes);
      units.seconds.textContent = L.pad2(c.seconds);
    } else if (timer) { clearInterval(timer); timer = null; }
  }
  if (box) { tick(); if (L.countdownState(Date.now(), BOOK.launch.date).state === 'before') timer = setInterval(tick, 1000); }

  /* ---- cover tilt and parallax (skipped for reduced motion) ---- */
  var stage = document.querySelector('[data-stage]');
  var hero = document.querySelector('.hero');
  if (stage && hero && !reduce) {
    var raf = 0, ry = 24, rx = 4, py = 0;
    var apply = function () {
      raf = 0;
      stage.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      stage.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      stage.style.setProperty('--py', py.toFixed(1) + 'px');
    };
    var queue = function () { if (!raf) raf = requestAnimationFrame(apply); };
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      ry = 24 + nx * 14; rx = 4 - ny * 10; queue();
    });
    hero.addEventListener('pointerleave', function () { ry = 24; rx = 4; queue(); });
    window.addEventListener('scroll', function () { py = Math.min(window.scrollY, 900) * 0.12; queue(); }, { passive: true });
  }

  /* ---- newsletter (demo: no backend) ---- */
  var form = document.querySelector('[data-signup]');
  if (form) {
    var input = form.querySelector('input[name=email]');
    var msg = form.querySelector('.msg');
    var panel = form.querySelector('[data-payload]');
    var pre = form.querySelector('[data-payload-text]');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = L.validateSignup({ email: input.value });
      panel.hidden = true;
      if (!v.ok) {
        input.setAttribute('aria-invalid', 'true');
        msg.className = 'msg msg--bad'; msg.textContent = v.errors.email; input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      var payload = { email: input.value.trim(), list: BOOK.title + ' launch news', source: 'website', subscribedAt: new Date().toISOString() };
      var endpoint = BOOK.newsletter.endpoint;
      if (endpoint) {
        /* SEAM: real sign-up. Set newsletter.endpoint in content.js to your form service URL (it must accept JSON). */
        msg.className = 'msg'; msg.textContent = 'Sending...';
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
          .then(function (r) { if (!r.ok) throw new Error('bad status'); msg.className = 'msg msg--ok'; msg.textContent = 'You are on the list. Thank you.'; form.reset(); })
          .catch(function () { msg.className = 'msg msg--bad'; msg.textContent = 'That did not go through. Please try again in a minute.'; });
        return;
      }
      msg.className = 'msg msg--ok'; msg.textContent = 'Looks good. This is a demo, so nothing was sent.';
      pre.textContent = JSON.stringify(payload, null, 2);
      panel.hidden = false;
    });
    input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); msg.textContent = ''; msg.className = 'msg'; } });
  }
})();
