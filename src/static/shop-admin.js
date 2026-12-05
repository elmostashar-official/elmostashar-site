/* El Mostashar store admin: Firebase Auth email/password + email allowlist.
   Products in /store/products (private) with a public copy in /store/catalog;
   orders in /store/orders, status changed here. */
(function () {
  var C = window.SF || {}, DB = C.db, KEY = window.SF_API_KEY,
    ALLOW = (window.SF_ADMIN_EMAILS || []).map(function (e) { return e.toLowerCase(); }),
    IT = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  var token = null, who = '', products = {}, orders = {};
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function say(id, msg, ok) { var n = $(id); if (n) { n.textContent = msg; n.className = 'sf-status ' + (ok ? 'ok' : 'bad'); } }
  function api(path, method, body) {
    var url = DB + path + '.json?auth=' + encodeURIComponent(token);
    return fetch(url, { method: method || 'GET', headers: body === undefined ? {} : { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
      .then(function (t) { return t ? JSON.parse(t) : null; });
  }
  /* ---- session persistence (Firebase Auth local persistence) ---- */
  var STORE = 'ems-admin-auth';
  function saveAuth(d) {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        idToken: d.idToken, refreshToken: d.refreshToken, email: d.email,
        exp: Date.now() + ((parseInt(d.expiresIn, 10) || 3600) - 60) * 1000
      }));
    } catch (e) {}
  }
  function clearAuth() { try { localStorage.removeItem(STORE); } catch (e) {} }
  function enter(email, idToken) {
    token = idToken; who = email;
    $('ad-login').hidden = true; $('ad-app').hidden = false; $('ad-who').textContent = who;
    load();
  }
  function lookupEmail(idToken) {
    return fetch(IT + 'lookup?key=' + KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: idToken })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var u = d.users && d.users[0];
      if (!u || ALLOW.indexOf(String(u.email || '').toLowerCase()) < 0) throw new Error('not admin');
      return u.email;
    });
  }
  function restoreSession() {
    var raw = null;
    try { raw = localStorage.getItem(STORE); } catch (e) {}
    if (!raw) return;
    var a = null;
    try { a = JSON.parse(raw); } catch (e) { clearAuth(); return; }
    if (!a || !a.email || ALLOW.indexOf(String(a.email).toLowerCase()) < 0) { clearAuth(); return; }
    if (a.idToken && a.exp && a.exp > Date.now()) {
      lookupEmail(a.idToken).then(function (em) { enter(em, a.idToken); }).catch(function () { clearAuth(); });
      return;
    }
    if (!a.refreshToken) { clearAuth(); return; }
    fetch('https://securetoken.googleapis.com/v1/token?key=' + KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refreshToken)
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.id_token) throw new Error('refresh');
      var tok = d.id_token, rt = d.refresh_token || a.refreshToken;
      return lookupEmail(tok).then(function (em) {
        saveAuth({ idToken: tok, refreshToken: rt, email: em, expiresIn: '3600' });
        enter(em, tok);
      });
    }).catch(function () { clearAuth(); });
  }

  function fmt(ts) { try { return new Date(ts).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }); } catch (e) { return ''; } }
  function money(n) { return (n == null ? '' : n + ' EGP'); }

  /* ---- auth ---- */
  $('ad-login').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var email = ($('ad-email').value || '').trim(), pass = $('ad-pass').value || '';
    say('ad-msg', '...', true);
    fetch(IT + 'signInWithPassword?key=' + KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: pass, returnSecureToken: true })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.error) throw new Error(d.error.message || 'auth');
      if (ALLOW.indexOf((d.email || '').toLowerCase()) < 0) { clearAuth(); say('ad-msg', 'هذا الحساب ليس حساب إدارة.', false); return; }
      saveAuth(d); enter(d.email, d.idToken);
    }).catch(function () { say('ad-msg', 'تعذر الدخول. تأكد من الإيميل وكلمة السر.', false); });
  });
  $('ad-out').addEventListener('click', function () { clearAuth(); token = null; location.reload(); });
  var fg = $('ad-forgot');
  if (fg) fg.addEventListener('click', function () {
    var email = ($('ad-email').value || '').trim();
    if (!email) { say('ad-msg', 'اكتب الإيميل الأول.', false); return; }
    say('ad-msg', '...', true);
    fetch(IT + 'sendOobCode?key=' + KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email: email })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.error) throw new Error(d.error.message || 'reset');
      say('ad-msg', 'بعتنالك لينك إعادة تعيين كلمة السر على الإيميل.', true);
    }).catch(function () { say('ad-msg', 'تعذر إرسال اللينك. اتأكد من الإيميل.', false); });
  });

  restoreSession();

  /* ---- load ---- */
  function load() {
    Promise.all([api('/store/products'), api('/store/orders')]).then(function (r) {
      products = r[0] || {}; orders = r[1] || {};
      renderProducts(); renderOrders();
    }).catch(function () { say('ad-pmsg', 'تعذر تحميل البيانات (صلاحيات الحساب؟).', false); });
  }

  /* ---- products ---- */
  function renderProducts() {
    var tb = $('ad-ptb'); tb.textContent = '';
    var ids = Object.keys(products).sort(function (a, b) { return (products[a].title || '').localeCompare(products[b].title || '', 'ar'); });
    if (!ids.length) { var tr = el('tr'); var td = el('td', null, 'مفيش منتجات لسه.'); td.colSpan = 4; tr.appendChild(td); tb.appendChild(tr); }
    ids.forEach(function (id) {
      var p = products[id], tr = el('tr');
      var t = el('td', null, p.title || id);
      if (p.kind === 'app') t.appendChild(el('span', 'sf-badge', 'تطبيق'));
      if (p.sample) t.appendChild(el('span', 'sf-badge', 'نموذج'));
      tr.appendChild(t);
      tr.appendChild(el('td', null, p.price == null ? '—' : p.price + ' EGP'));
      var st = el('td'); var pill = el('span', 'sf-pill ' + (p.published ? 'paid' : 'new'), p.published ? 'منشور' : 'مخفي'); st.appendChild(pill); tr.appendChild(st);
      var td = el('td');
      var ed = el('button', 'btn ghost', 'تعديل'); ed.type = 'button';
      ed.onclick = function () { editProduct(id); };
      var tg = el('button', 'btn ghost', p.published ? 'إخفاء' : 'نشر'); tg.type = 'button';
      tg.onclick = function () { saveProduct(id, Object.assign({}, p, { published: !p.published })); };
      td.appendChild(ed); td.appendChild(tg);
      tr.appendChild(td);
      tb.appendChild(tr);
    });
  }
  function editProduct(id) {
    var p = products[id] || {};
    $('ad-id').value = id; $('ad-title').value = p.title || ''; $('ad-author').value = p.author || '';
    $('ad-desc').value = p.desc || ''; $('ad-price').value = p.price == null ? 0 : p.price;
    $('ad-cover').value = p.cover || ''; $('ad-pub').checked = !!p.published;
    if ($('ad-kind')) $('ad-kind').value = p.kind === 'app' ? 'app' : 'book';
    say('ad-pmsg', 'بتعدل: ' + (p.title || id), true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function saveProduct(id, rec) {
    rec = rec || {};
    var p = Object.assign({ kind: 'book' }, products[id] || {}, rec, { updatedAt: Date.now() });
    p.kind = p.kind === 'app' ? 'app' : 'book';
    if (!p.createdAt) p.createdAt = Date.now();
    var pub = {
      title: p.title || '', author: p.author || '', desc: p.desc || '',
      price: p.price == null || p.price === '' ? null : Number(p.price),
      cover: p.cover || '', sample: p.sample === true, order: p.order || 0, kind: p.kind
    };
    var jobs = [api('/store/products/' + encodeURIComponent(id), 'PUT', p)];
    jobs.push(p.published ? api('/store/catalog/' + encodeURIComponent(id), 'PUT', pub)
      : api('/store/catalog/' + encodeURIComponent(id), 'DELETE'));
    return Promise.all(jobs).then(function () {
      say('ad-pmsg', p.published ? 'اتحفظ واتنشر.' : 'اتحفظ (مخفي).', true);
      $('ad-id').value = ''; $('ad-title').value = ''; $('ad-desc').value = ''; $('ad-price').value = 0; $('ad-cover').value = ''; $('ad-pub').checked = false;
      load();
    }).catch(function () { say('ad-pmsg', 'تعذر الحفظ.', false); });
  }
  $('ad-prod').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var id = $('ad-id').value || ('book-' + Date.now().toString(36));
    var title = ($('ad-title').value || '').trim();
    if (!title) return say('ad-pmsg', 'العنوان مطلوب.', false);
    saveProduct(id, {
      title: title, author: ($('ad-author').value || '').trim(), desc: ($('ad-desc').value || '').trim(),
      price: Number($('ad-price').value || 0), cover: ($('ad-cover').value || '').trim(), published: $('ad-pub').checked,
      kind: ($('ad-kind') && $('ad-kind').value) === 'app' ? 'app' : 'book'
    });
  });
  $('ad-reset').addEventListener('click', function () {
    $('ad-id').value = ''; $('ad-title').value = ''; $('ad-desc').value = ''; $('ad-price').value = 0; $('ad-cover').value = ''; $('ad-pub').checked = false;
    if ($('ad-kind')) $('ad-kind').value = 'book';
    say('ad-pmsg', 'منتج جديد.', true);
  });

  /* ---- orders ---- */
  function renderOrders() {
    var tb = $('ad-otb'); tb.textContent = '';
    var nos = Object.keys(orders).sort(function (a, b) { return (orders[b].createdAt || 0) - (orders[a].createdAt || 0); });
    var stat = { new: 0, paid: 0, cancelled: 0 };
    nos.forEach(function (n) { var s = (orders[n] || {}).status || 'new'; stat[s] = (stat[s] || 0) + 1; });
    $('ad-ostats').textContent = nos.length + ' طلب · جديد ' + (stat.new || 0) + ' · مدفوع ' + (stat.paid || 0) + ' · ملغي ' + (stat.cancelled || 0);
    if (!nos.length) { var tr0 = el('tr'); var td0 = el('td', null, 'مفيش طلبات لسه.'); td0.colSpan = 7; tr0.appendChild(td0); tb.appendChild(tr0); return; }
    nos.forEach(function (no) {
      var o = orders[no] || {}, b = o.buyer || {}, tr = el('tr');
      tr.appendChild(el('td', null, no));
      tr.appendChild(el('td', null, fmt(o.createdAt)));
      var c = el('td');
      c.appendChild(el('div', null, b.name || ''));
      c.appendChild(el('div', null, b.phone || ''));
      if (b.email) c.appendChild(el('div', null, b.email));
      c.appendChild(el('div', null, (b.gov || '') + ' — ' + (b.address || '')));
      if (b.notes) c.appendChild(el('div', null, 'ملاحظات: ' + b.notes));
      tr.appendChild(c);
      tr.appendChild(el('td', null, (o.items || []).map(function (i) { return i.title || i.id; }).join('، ')));
      tr.appendChild(el('td', null, o.onRequest ? 'عند الطلب' : money(o.total)));
      var s = el('td'); s.appendChild(el('span', 'sf-pill ' + (o.status || 'new'), ({ new: 'جديد', paid: 'مدفوع', cancelled: 'ملغي' })[o.status || 'new'] || o.status)); tr.appendChild(s);
      var td = el('td');
      if (o.status !== 'paid') { var pb = el('button', 'btn ghost', 'مدفوع'); pb.type = 'button'; pb.onclick = function () { setStatus(no, 'paid'); }; td.appendChild(pb); }
      if (o.status !== 'cancelled') { var cb = el('button', 'btn ghost', 'إلغاء'); cb.type = 'button'; cb.onclick = function () { setStatus(no, 'cancelled'); }; td.appendChild(cb); }
      tr.appendChild(td);
      tb.appendChild(tr);
    });
  }
  function setStatus(no, status) {
    api('/store/orders/' + encodeURIComponent(no) + '/status', 'PUT', status)
      .then(function () { if (!orders[no]) orders[no] = {}; orders[no].status = status; renderOrders(); })
      .catch(function () { alert('تعذر التحديث.'); });
  }
})();
