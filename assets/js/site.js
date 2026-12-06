/* Shared by every page: launch-state labels, print buttons, copy buttons. */
(function () {
  'use strict';
  var BOOK = window.BOOK, L = window.BookLogic;

  /** Show the "before launch" or "out now" version of every [data-when] element. */
  function applyLaunch(state) {
    var out = state === 'out';
    document.querySelectorAll('[data-when]').forEach(function (el) {
      el.hidden = (el.getAttribute('data-when') === 'out') !== out;
    });
  }
  function launchState() { return L.countdownState(Date.now(), BOOK.launch.date).state; }
  applyLaunch(launchState());
  window.BookSite = { applyLaunch: applyLaunch };

  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'sr';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); } finally { document.body.removeChild(ta); }
    });
  }
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var label = btn.firstChild.textContent;
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.getAttribute('data-copy'));
      var text = Array.prototype.map.call(src.querySelectorAll('p'), function (p) { return p.textContent; }).join('\n\n');
      copyText(text).then(function () { btn.firstChild.textContent = 'Copied'; }, function () { btn.firstChild.textContent = 'Press Ctrl+C'; });
      setTimeout(function () { btn.firstChild.textContent = label; }, 1800);
    });
  });
})();
