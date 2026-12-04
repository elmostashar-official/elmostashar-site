/* المستشار chat PWA: manifest, service worker, install banner. Mobile-first, RTL. */
(function () {
  var BOTS = 'https://mostashar-bots.elmostashar-official.workers.dev';
  var SB_URL = 'https://przfescoptlniryebjua.supabase.co';
  var SB_KEY = 'sb_publishable_iIsq9-prMkjRPcaB1MerLQ_mwhRbkpP';
  var sb = window.supabase.createClient(SB_URL, SB_KEY);
  var $ = function (s) { return document.querySelector(s); };
  var box = $('#msgs'), form = $('#composer'), input = $('#txt'), state = { conv: null, msgs: [], user: null, busy: false, recording: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function now() { return new Date().toISOString(); }
  function store() { try { localStorage.setItem('ms_chat_' + (state.conv || 'new'), JSON.stringify(state.msgs)); } catch (e) {} }
  function restore() {
    state.conv = localStorage.getItem('ms_conv') || null;
    try { state.msgs = JSON.parse(localStorage.getItem('ms_chat_' + (state.conv || 'new')) || '[]'); } catch (e) { state.msgs = []; }
  }
  function paint() {
    box.innerHTML = state.msgs.map(function (m) {
      return '<div class="msg ' + (m.role === 'user' ? 'me' : 'bot') + '">' +
        (m.kind === 'audio' ? '<audio controls src="' + esc(m.url) + '"></audio>' : '') +
        (m.kind === 'image' ? '<img class="shot" src="' + esc(m.url) + '" alt="صورة">' : '') +
        (m.kind === 'video' ? '<video class="shot" controls src="' + esc(m.url) + '"></video>' : '') +
        (m.kind === 'file' ? '<a href="' + esc(m.url) + '" target="_blank" rel="noopener">📎 ' + esc(m.name || 'ملف') + '</a>' : '') +
        (m.text ? '<div class="bub">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' : '') +
        '<time>' + new Date(m.at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + '</time></div>';
    }).join('');
    if (state.busy) box.insertAdjacentHTML('beforeend', '<div class="msg bot"><div class="bub typing">بيكتب…</div></div>');
    box.scrollTop = box.scrollHeight;
  }
  function err(msg) { box.insertAdjacentHTML('beforeend', '<div class="msg bot"><div class="bub err">' + esc(msg) + '</div></div>'); box.scrollTop = box.scrollHeight; }

  var NOTICE_V = '__NOTICE_VERSION__';
  async function tok() { var s = await sb.auth.getSession(); return s.data.session ? s.data.session.access_token : ''; }
  async function wk(path, method, body) {
    var r = await fetch(BOTS + path, { method: method || 'GET', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await tok()) }, body: body ? JSON.stringify(body) : undefined });
    var j = null; try { j = await r.json(); } catch (e) {}
    return { ok: r.ok, status: r.status, j: j };
  }
  async function ensureConsent() {
    var r = await wk('/chat/consent');
    if (!r.ok || !r.j) return false;
    if (r.j.consent === true && (!r.j.ver || r.j.v === r.j.ver)) return true;
    $('#app').hidden = true; $('#consent').hidden = false;
    return new Promise(function (resolve) {
      $('#agree-btn').onclick = async function () {
        if (!$('#agree').checked) { $('#consent-msg').textContent = 'لازم تعلّم على الموافقة الأول.'; return; }
        $('#consent-msg').textContent = 'بيحفظ…';
        var p = await wk('/chat/consent', 'POST', { agree: true });
        if (!p.ok) { $('#consent-msg').textContent = 'مقدرتش أحفظ موافقتك. جرّب تاني.'; return; }
        $('#consent').hidden = true; $('#app').hidden = false; resolve(true);
      };
    });
  }
  async function init() {
    restore();
    if (!state.conv) { state.conv = 'c-' + Math.random().toString(36).slice(2, 10); localStorage.setItem('ms_conv', state.conv); }
    paint();
    var r = await sb.auth.getSession();
    state.user = r.data.session ? r.data.session.user : null;
    if (!state.user) { $('#gate').hidden = false; $('#app').hidden = true; return; }
    var ok = true;
    try { ok = await checkMember(); } catch (e) { ok = true; }
    if (ok === false) { $('#gate').hidden = true; return; }
    $('#gate').hidden = true;
    if (!(await ensureConsent())) { $('#app').hidden = true; $('#consent').hidden = false; $('#consent-msg').textContent = 'مش قادر أتحقق من موافقتك دلوقتي. حدّث الصفحة وجرّب تاني.'; return; }
    $('#app').hidden = false;
    loadHistory();
  }
  async function checkMember() {
    var tier = null;
    try {
      var p = await sb.from('profiles').select('tier').eq('id', state.user.id).maybeSingle();
      tier = p && p.data ? p.data.tier : null;
    } catch (e) { tier = null; }
    if (tier === 'waitlist') { $('#wait').hidden = false; $('#app').hidden = true; return false; }
    return true;
  }
  async function loadHistory() {
    try {
      var s = await sb.auth.getSession();
      var t = s.data.session ? s.data.session.access_token : '';
      var r = await fetch(BOTS + '/chat/history?conversation_id=' + encodeURIComponent(state.conv), { headers: { Authorization: 'Bearer ' + t } });
      var ct = r.headers.get('content-type') || '';
      if (ct.indexOf('application/json') >= 0) {
        var j = await r.json();
        if (j && Array.isArray(j.messages) && j.messages.length) { state.msgs = j.messages; paint(); store(); }
      }
    } catch (e) {}
  }
  async function send(text, attachments) {
    if (state.busy) return;
    var msg = { role: 'user', text: text || '', at: now(), attachments: attachments || null };
    if (attachments && attachments[0]) { msg.kind = attachments[0].kind || 'file'; msg.url = attachments[0].url; msg.name = attachments[0].name; }
    state.msgs.push(msg); paint(); store();
    state.busy = true; paint();
    try {
      var s = await sb.auth.getSession();
      var t = s.data.session ? s.data.session.access_token : '';
      var r = await fetch(BOTS + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t },
        body: JSON.stringify({ conversation_id: state.conv, text: text || '', attachments: attachments || undefined })
      });
      var ct = r.headers.get('content-type') || '';
      state.busy = false;
      if (!r.ok) {
        paint();
        var m = '';
        try { var ej = await r.json(); m = ej.message || ej.error || ''; } catch (e) {}
        err(m || 'الخدمة مش متاحة دلوقتي. جرّب تاني بعد شوية.');
        return;
      }
      if (ct.indexOf('application/json') < 0) { paint(); err('خدمة الرد لسه مش متوصّلة بالخادم. الرسالة اتحفظت عندك وهتتبعت لما تشتغل.'); return; }
      var j = await r.json();
      if (j && j.conversation_id) { state.conv = j.conversation_id; localStorage.setItem('ms_conv', state.conv); }
      state.msgs.push({ role: 'bot', text: (j && j.reply) || '', at: now() });
      paint(); store();
    } catch (e) {
      state.busy = false; paint();
      err('مش عارف أوصل للسيرفر. اتأكد من النت وجرّب تاني.');
    }
  }
  async function upload(blob, name, kind) {
    try {
      var path = (state.user ? state.user.id : 'anon') + '/' + Date.now() + '-' + name;
      var up = await sb.storage.from('chat-uploads').upload(path, blob, { contentType: blob.type || 'application/octet-stream', upsert: true });
      if (up.error) throw up.error;
      var url = sb.storage.from('chat-uploads').getPublicUrl(path).data.publicUrl;
      return { url: url, name: name, mime: blob.type, kind: kind };
    } catch (e) {
      err('الرفع مش شغال دلوقتي. جرّب تبعته كنص، أو جرّب بعد شوية.');
      return null;
    }
  }

  /* composer */
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = ''; send(t); });
  var attach = $('#attach'), fileIn = $('#file');
  var MAX = { image: 10 * 1024 * 1024, video: 50 * 1024 * 1024, file: 25 * 1024 * 1024, audio: 25 * 1024 * 1024 };
  var MAX_MSG = { image: 'الصورة أكبر من ١٠ ميجا. خد صورة أصغر.', video: 'الفيديو أكبر من ٥٠ ميجا. سجّل مقطع أقصر.', file: 'الملف أكبر من ٢٥ ميجا.', audio: 'التسجيل أكبر من ٢٥ ميجا.' };
  function tooBig(f, kind) { return f.size > (MAX[kind] || MAX.file) ? (MAX_MSG[kind] || MAX_MSG.file) : null; }
  if (attach) attach.addEventListener('click', function () { fileIn.click(); });
  if (fileIn) fileIn.addEventListener('change', async function () {
    var f = fileIn.files[0]; if (!f) return;
    var big = tooBig(f, 'file'); if (big) { err(big); fileIn.value = ''; return; }
    var a = await upload(f, f.name, 'file');
    if (a) send('', [a]);
    fileIn.value = '';
  });
  var cam = $('#cam'), photoIn = $('#photo'), vid = $('#vid'), videoIn = $('#video');
  function capture(btn, inp, kind) {
    if (!btn || !inp) return;
    btn.addEventListener('click', function () { inp.click(); });
    inp.addEventListener('change', async function () {
      var f = inp.files[0]; if (!f) return;
      var big = tooBig(f, kind); if (big) { err(big); inp.value = ''; return; }
      var a = await upload(f, (kind === 'image' ? 'photo' : 'video') + '-' + Date.now() + (f.name && f.name.indexOf('.') > 0 ? f.name.slice(f.name.lastIndexOf('.')) : (kind === 'image' ? '.jpg' : '.mp4')), kind);
      if (a) { send('', [a]); note(kind === 'image' ? 'الصورة وصلت واتحفظت. المساعد لسه مش بيشوف الصور، لكنها محفوظة في المحادثة.' : 'الفيديو وصل واتحفظ. المساعد لسه مش بيشوف الفيديو، لكنه محفوظ في المحادثة.'); }
      inp.value = '';
    });
  }
  capture(cam, photoIn, 'image');
  capture(vid, videoIn, 'video');
  function note(t) { state.msgs.push({ role: 'bot', text: t, at: now() }); paint(); store(); }
  var mic = $('#mic');
  if (mic) mic.addEventListener('click', async function () {
    if (state.recording) { state.rec = null; }
    if (!navigator.mediaDevices) { err('جهازك مش بيدعم التسجيل.'); return; }
    if (!state.recording) {
      try {
        var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        var rec = new MediaRecorder(stream), chunks = [];
        rec.ondataavailable = function (e) { chunks.push(e.data); };
        rec.onstop = async function () {
          state.recording = false; mic.classList.remove('on');
          var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          var big = tooBig(blob, 'audio'); if (big) { err(big); return; }
          var a = await upload(blob, 'voice.webm', 'audio');
          if (a) send('', [a]);
        };
        rec.start(); state.rec = rec; state.recording = true; mic.classList.add('on');
      } catch (e) { err('مش قادر أفتح المايك. اتأكد من الإذن في المتصفح.'); }
    } else { state.rec.stop(); }
  });

  /* privacy settings: the worker (/chat/privacy) is the single source of truth */
  var setBtn = $('#set-btn'), setBox = $('#settings'), opt = $('#optout'), optMsg = $('#opt-msg');
  if (setBtn) setBtn.addEventListener('click', async function () {
    setBox.hidden = false; optMsg.textContent = '';
    if (!state.user) { optMsg.textContent = 'ادخل الأول عشان تغيّر الإعداد.'; opt.disabled = true; return; }
    opt.disabled = false;
    var r = await wk('/chat/privacy');
    if (r.ok && r.j && typeof r.j.train === 'boolean') opt.checked = r.j.train; else optMsg.textContent = 'مقدرتش أقرأ الإعداد دلوقتي. جرّب تاني بعد شوية.';
  });
  if ($('#set-close')) $('#set-close').addEventListener('click', function () { setBox.hidden = true; });
  if (opt) opt.addEventListener('change', async function () {
    optMsg.textContent = 'بيحفظ…';
    var r = await wk('/chat/privacy', 'POST', { train: opt.checked });
    if (!r.ok) { opt.checked = !opt.checked; optMsg.textContent = 'مقدرتش أحفظ الإعداد. جرّب تاني بعد شوية.'; return; }
    optMsg.textContent = opt.checked ? 'بياناتك بتتستخدم في تحسين المستشار. شيل العلامة لو مش عايز.' : 'تمام. بياناتك مش هتتستخدم في التدريب.';
  });
  var delBtn = $('#del-data');
  if (delBtn) delBtn.addEventListener('click', async function () {
    if (!confirm('تمسح بياناتك المحفوظة؟ مفيش رجوع.')) return;
    optMsg.textContent = 'بيمسح…';
    var r = await wk('/chat/privacy', 'POST', { delete: true });
    optMsg.textContent = r.ok ? 'طلب المسح اتسجّل.' : 'مقدرتش أنفّذ المسح دلوقتي. جرّب تاني.';
  });

  /* auth gate */
  var gf = $('#gate-form');
  if (gf) gf.addEventListener('submit', async function (e) {
    e.preventDefault();
    var email = $('#g-email').value.trim(), pw = $('#g-pw').value;
    var r = await sb.auth.signInWithPassword({ email: email, password: pw });
    if (r.error) { $('#g-msg').textContent = 'الدخول مش ناجح. اتأكد من البريد وكلمة المرور.'; return; }
    state.user = r.data.user; $('#gate').hidden = true; location.reload();
  });
  var gu = $('#g-up');
  if (gu) gu.addEventListener('click', async function () {
    var email = $('#g-email').value.trim(), pw = $('#g-pw').value;
    if (pw.length < 8) { $('#g-msg').textContent = 'كلمة المرور ٨ حروف على الأقل.'; return; }
    var r = await sb.auth.signUp({ email: email, password: pw });
    $('#g-msg').textContent = r.error ? 'مش عارف أعمل الحساب. جرّب تاني.' : 'اتعمل الحساب. افتح بريدك وأكّد، وبعدها ادخل.';
  });

  /* install prompt */
  var deferred = null, banner = $('#install');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (banner) banner.hidden = false; });
  if (banner) banner.addEventListener('click', async function () {
    if (!deferred) { $('#install-tip').hidden = false; return; }
    deferred.prompt(); await deferred.userChoice; deferred = null; banner.hidden = true;
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  init().catch(function (e) {
    var a = document.getElementById('app');
    if (a) a.hidden = true;
    var g = document.getElementById('gate');
    if (g) { g.hidden = false; var m = document.getElementById('g-msg'); if (m) m.textContent = 'مش عارف أحمّل المحادثة. حدّث الصفحة أو ادخل تاني.'; }
  });
})();
