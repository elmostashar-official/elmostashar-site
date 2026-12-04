/* Instant store search: books, apps, seller pages. Arabic + English, keyboard and phone friendly. */
(function () {
  var box = document.getElementById('store-search');
  if (!box) return;
  var data = window.MS_SEARCH || [];
  var input = box.querySelector('input');
  var panel = box.querySelector('.sresults');

  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  }
  function prepare() {
    data.forEach(function (it) { it._n = norm(it.t_ar) + ' ' + norm(it.t_en) + ' ' + norm(it.kind) + ' ' + norm(it.id); });
  }
  if (data.length) prepare();

  var sel = -1, lastMs = 0, lastCount = 0;
  function run() {
    var t0 = performance.now();
    var q = norm(input.value);
    var hits = !q ? [] : data.filter(function (it) { return it._n.indexOf(q) > -1; }).slice(0, 8);
    lastMs = performance.now() - t0; lastCount = hits.length;
    sel = -1;
    if (!q) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    panel.innerHTML = hits.length
      ? hits.map(function (h, i) {
          return '<a class="srow" role="option" data-i="' + i + '" href="' + h.url + '">' +
            '<b>' + h.t_ar + '</b><span>' + (h.kind || '') + '</span></a>';
        }).join('')
      : '<div class="srow empty">مفيش نتايج مطابقة</div>';
    panel.dataset.ms = lastMs.toFixed(2);
  }
  function move(d) {
    var rows = panel.querySelectorAll('a.srow');
    if (!rows.length) return;
    sel = (sel + d + rows.length) % rows.length;
    rows.forEach(function (r, i) { r.classList.toggle('sel', i === sel); });
    rows[sel].scrollIntoView({ block: 'nearest' });
  }
  function bind() {
  input.addEventListener('input', run);
  input.addEventListener('focus', run);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') {
      var rows = panel.querySelectorAll('a.srow');
      if (sel > -1 && rows[sel]) { location.href = rows[sel].href; }
    } else if (e.key === 'Escape') { panel.hidden = true; input.blur(); }
  });
  document.addEventListener('click', function (e) {
    if (!box.contains(e.target)) panel.hidden = true;
  });
  }
  if (data.length) { bind(); return; }
  fetch('/store/search.json', { cache: 'force-cache' })
    .then(function (r) { return r.json(); })
    .then(function (j) { data = window.MS_SEARCH = j || []; prepare(); bind(); })
    .catch(function () {});
})();
