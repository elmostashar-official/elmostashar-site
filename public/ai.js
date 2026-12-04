/* AI assistant landing page: ask, answer, download, listen. Talks to the bots Worker. */
(function () {
  var root = document.getElementById('ai');
  if (!root) return;
  var W = root.getAttribute('data-worker') || '';
  var form = document.getElementById('ai-form');
  var input = document.getElementById('ai-q');
  var out = document.getElementById('ai-out');
  var elTitle = document.getElementById('ai-title');
  var elAns = document.getElementById('ai-answer');
  var btnDl = document.getElementById('ai-dl');
  var btnListen = document.getElementById('ai-listen');
  var btnAgain = document.getElementById('ai-again');
  var audio = document.getElementById('ai-audio');
  var thinking = root.getAttribute('data-thinking') || '...';
  var errMsg = root.getAttribute('data-err') || 'Error';
  var quotaMsg = root.getAttribute('data-quota') || '';
  var rid = null, busy = false;

  function sid() {
    var k = 'em_sid', v = null;
    try { v = localStorage.getItem(k); } catch (e) {}
    if (!v) {
      v = 'w' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    return v;
  }

  function reset() {
    rid = null;
    out.hidden = true;
    elTitle.textContent = '';
    elAns.textContent = '';
    btnDl.hidden = true;
    btnListen.hidden = true;
    audio.hidden = true;
    audio.pause();
    audio.removeAttribute('src');
  }

  function ask(q) {
    if (busy || !q) return;
    busy = true;
    out.hidden = false;
    elTitle.textContent = '';
    elAns.textContent = thinking;
    btnDl.hidden = true;
    btnListen.hidden = true;
    audio.hidden = true;
    fetch(W + '/web/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: q, sid: sid() })
    }).then(function (r) {
      if (r.status === 429) throw new Error('quota');
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (d) {
      rid = d.rid || null;
      elTitle.textContent = d.title || '';
      elAns.textContent = d.answer || '';
      if (d.file) btnDl.hidden = false;
      if (d.listen) btnListen.hidden = false;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      elAns.textContent = (e && e.message === 'quota' && quotaMsg) ? quotaMsg : errMsg;
    }).then(function () { busy = false; });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ask((input.value || '').trim());
  });

  document.querySelectorAll('.chip[data-q]').forEach(function (c) {
    c.addEventListener('click', function () {
      var q = c.getAttribute('data-q');
      input.value = q;
      ask(q);
    });
  });

  btnDl.addEventListener('click', function () {
    if (!rid) return;
    window.location.href = W + '/web/file?rid=' + encodeURIComponent(rid);
  });

  btnListen.addEventListener('click', function () {
    if (!rid) return;
    btnListen.disabled = true;
    fetch(W + '/web/listen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rid: rid })
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.blob();
    }).then(function (b) {
      audio.src = URL.createObjectURL(b);
      audio.hidden = false;
      audio.play();
    }).catch(function () {
      elAns.textContent = elAns.textContent;
    }).then(function () { btnListen.disabled = false; });
  });

  btnAgain.addEventListener('click', function () {
    reset();
    input.focus();
  });
})();
