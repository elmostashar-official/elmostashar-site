/* In-page PDF reader for the law library: PDF.js from CDN, canvas per page, prev/next. */
(function () {
  var box = document.querySelector('.lawread');
  if (!box) return;
  var url = box.getAttribute('data-pdf');
  var cv = document.getElementById('law-cv');
  var msg = document.getElementById('law-msg');
  var pg = document.getElementById('law-pg');
  var pv = document.getElementById('law-prev');
  var nx = document.getElementById('law-next');
  var doc = null, num = 1, task = null;
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  function fail() { if (msg) msg.textContent = msg.getAttribute('data-fail') || 'PDF unavailable'; }
  function start() {
    var t = document.createElement('script'); t.src = CDN + 'pdf.min.js';
    t.onload = openDoc; t.onerror = fail; document.head.appendChild(t);
  }
  function openDoc() {
    if (!window.pdfjsLib) return fail();
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.worker.min.js';
    window.pdfjsLib.getDocument(url).promise.then(function (d) {
      doc = d; if (msg) msg.textContent = '';
      pv.disabled = false; nx.disabled = false; render();
    }).catch(fail);
  }
  function render() {
    if (!doc) return;
    if (task) { try { task.cancel(); } catch (e) {} }
    doc.getPage(num).then(function (p) {
      var vp = p.getViewport({ scale: 1 });
      var wrapW = (cv.parentNode && cv.parentNode.clientWidth) || 700;
      var sc = Math.min(2.2, Math.max(0.6, (wrapW - 24) / vp.width));
      var v = p.getViewport({ scale: sc });
      cv.width = v.width; cv.height = v.height;
      task = p.render({ canvasContext: cv.getContext('2d'), viewport: v });
      if (pg) pg.textContent = num + ' / ' + doc.numPages;
    }).catch(fail);
  }
  pv.disabled = true; nx.disabled = true;
  pv.addEventListener('click', function () { if (num > 1) { num--; render(); } });
  nx.addEventListener('click', function () { if (doc && num < doc.numPages) { num++; render(); } });
  window.addEventListener('resize', function () { if (doc) render(); });
  start();
})();
