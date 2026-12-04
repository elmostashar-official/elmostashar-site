/* Article listen button: on-demand audio from the mostashar-tts worker, cached server-side by article id. */
(function () {
  var b = document.getElementById('art-listen');
  if (!b) return;
  var W = 'https://mostashar-tts.elmostashar-official.workers.dev';
  var au = document.createElement('audio');
  au.controls = true; au.preload = 'none'; au.hidden = true; au.className = 'artaudio';
  b.parentNode.insertBefore(au, b.nextSibling);
  var busy = false;
  b.addEventListener('click', function () {
    if (busy) return;
    var art = document.querySelector('article.art') || document.querySelector('main');
    var text = (art ? art.innerText : '').replace(/\s+/g, ' ').trim().slice(0, 4000);
    if (text.length < 40) return;
    busy = true;
    var label = b.textContent;
    b.disabled = true;
    b.textContent = '...';
    fetch(W + '/tts', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: b.getAttribute('data-key') || location.pathname, text: text })
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.blob();
    }).then(function (blob) {
      au.src = URL.createObjectURL(blob);
      au.hidden = false;
      au.play();
    }).catch(function () {
      b.textContent = 'تعذر التشغيل';
      setTimeout(function () { b.textContent = label; }, 2500);
    }).then(function () {
      busy = false; b.disabled = false;
      if (b.textContent === '...') b.textContent = label;
    });
  });
})();
