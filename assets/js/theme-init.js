/* Runs before first paint on the reader so the saved theme and text size never flash. */
(function () {
  var d = document.documentElement;
  try {
    var t = localStorage.getItem('sb:theme');
    if (t === 'light' || t === 'sepia' || t === 'dark') d.dataset.theme = t;
    d.dataset.size = localStorage.getItem('sb:size') || '2';
  } catch (e) { d.dataset.size = '2'; }
})();
