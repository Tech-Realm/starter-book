/* Sample-chapter reader: type size, themes, progress, reading time, keys, remembered position. */
(function () {
  'use strict';
  var L = window.BookLogic;
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THEMES = ['light', 'sepia', 'dark'];
  var KEY = { theme: 'sb:theme', size: 'sb:size', pos: 'sb:pos' };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: settings just do not persist */ } }

  var prose = document.querySelector('[data-prose]');
  var bar = document.querySelector('[data-progress]');
  var left = document.querySelector('[data-mins-left]');
  var total = document.querySelector('[data-mins-total]');
  var totalMin = parseInt(total.getAttribute('data-mins-total'), 10) || 1;

  /* ---- theme ---- */
  function setTheme(t) {
    if (THEMES.indexOf(t) < 0) t = 'light';
    root.dataset.theme = t; set(KEY.theme, t);
    document.querySelectorAll('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === t)); });
  }
  setTheme(root.dataset.theme || 'light');
  document.querySelectorAll('[data-theme-set]').forEach(function (b) { b.addEventListener('click', function () { setTheme(b.getAttribute('data-theme-set')); }); });

  /* ---- size (keeps your place by scaling the saved progress) ---- */
  function setSize(n) {
    n = Math.max(0, Math.min(4, n));
    var p = progress();
    root.dataset.size = String(n); set(KEY.size, String(n));
    scrollToProgress(p);
    update();
  }
  document.querySelectorAll('[data-size-step]').forEach(function (b) {
    b.addEventListener('click', function () { setSize((parseInt(root.dataset.size, 10) || 2) + parseInt(b.getAttribute('data-size-step'), 10)); });
  });

  /* ---- progress ---- */
  function span() { return Math.max(1, prose.offsetHeight - window.innerHeight * 0.6); }
  function top() { return prose.getBoundingClientRect().top + window.scrollY; }
  function progress() { return Math.min(1, Math.max(0, (window.scrollY - top() + 80) / span())); }
  function scrollToProgress(p) { window.scrollTo(0, Math.max(0, top() - 80 + p * span())); }
  var ticking = false, saveT = 0;
  function update() {
    ticking = false;
    var p = progress();
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (p > 0.02) { left.hidden = false; left.textContent = ', ' + (L.minutesLeft(totalMin, p) || 'under 1') + ' min left'; } else { left.hidden = true; }
    clearTimeout(saveT);
    saveT = setTimeout(function () { set(KEY.pos, p.toFixed(4)); }, 250);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);

  /* ---- remembered position ---- */
  var toast = document.querySelector('[data-toast]');
  var saved = parseFloat(get(KEY.pos));
  if (saved > 0.03 && saved < 0.97) {
    window.addEventListener('load', function () {
      scrollToProgress(saved);
      toast.hidden = false;
      setTimeout(function () { toast.hidden = true; }, 7000);
    });
  }
  document.querySelector('[data-restart]').addEventListener('click', function () { toast.hidden = true; window.scrollTo(0, 0); set(KEY.pos, '0'); });

  /* ---- keyboard ---- */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    var k = e.key;
    var page = window.innerHeight * 0.85;
    var behavior = reduce ? 'auto' : 'smooth';
    if (k === 'j' || k === 'ArrowRight') { window.scrollBy({ top: page, behavior: behavior }); e.preventDefault(); }
    else if (k === 'k' || k === 'ArrowLeft') { window.scrollBy({ top: -page, behavior: behavior }); e.preventDefault(); }
    else if (k === '+' || k === '=') setSize((parseInt(root.dataset.size, 10) || 2) + 1);
    else if (k === '-' || k === '_') setSize((parseInt(root.dataset.size, 10) || 2) - 1);
    else if (k === 't' || k === 'T') setTheme(THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length]);
  });
  update();
})();
