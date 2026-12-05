/* El Mostashar storefront v1.
   Products come from Firebase RTDB (/store/catalog), orders go to
   /store/orders (create only for buyers), the cart lives in localStorage. */
(function () {
  var C = window.SF || {}, S = C.s || {}, DB = C.db, GOVS = window.SF_GOVS || [];
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function get(path) {
    return fetch(DB + path).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function priceLabel(p) {
    if (p === 0 || p === '0') return S.free;
    if (p == null || p === '') return S.onrequest;
    return p + ' EGP';
  }
  function isNum(p) {
    if (typeof p === 'number') return isFinite(p);
    if (p == null || p === '') return false;
    return /^\s*\d+(\.\d+)?\s*(EGP|ج\.م|جنيه)?\s*$/i.test(String(p));
  }

  /* ---- cart ---- */
  var KEY = 'ems-cart';
  function read() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} count(); }
  function count() { var n = read().length, c = $('sf-count'); if (c) c.textContent = n; return n; }
  function add(it) {
    var a = read();
    for (var i = 0; i < a.length; i++) if (a[i].id === it.id) return false;
    a.push(it); save(a); return true;
  }
  function remove(id) { save(read().filter(function (x) { return x.id !== id; })); }

  /* ---- payment block ---- */
  function payBlock() {
    var v = (C.pay || {}).vodafone || {}, i = (C.pay || {}).instapay || {};
    var d = el('div', 'sf-pay');
    d.appendChild(el('h3', null, S.payhead));
    if (v.placeholder || i.placeholder) { d.appendChild(el('p', 'sf-warn', S.paysoon)); return d; }
    var dl = el('dl');
    dl.appendChild(el('dt', null, C.lang === 'ar' ? v.label_ar : v.label_en));
    dl.appendChild(el('dd', null, v.value));
    dl.appendChild(el('dt', null, C.lang === 'ar' ? i.label_ar : i.label_en));
    dl.appendChild(el('dd', null, i.value));
    d.appendChild(dl);
    return d;
  }

  /* ---- list page ---- */
  function card(p) {
    var a = el('a', 'card pcard');
    a.href = C.item + '?id=' + encodeURIComponent(p.id);
    if (p.cover) { var img = el('img', 'sf-cover'); img.src = p.cover; img.alt = ''; img.loading = 'lazy'; a.appendChild(img); }
    else a.appendChild(el('div', 'sf-cover-ph', p.title || p.id));
    var h = el('h3', null, p.title || p.id);
    if (p.sample) h.appendChild(el('span', 'sf-badge', S.badgesample));
    a.appendChild(h);
    if (p.author) a.appendChild(el('p', 'sf-meta', S.author + ': ' + p.author));
    if (p.desc) a.appendChild(el('p', null, p.desc));
    var row = el('div', 'prow');
    row.appendChild(el('span', 'pprice', priceLabel(p.price)));
    row.appendChild(el('span', 'pmore', (S.details || '') + ' ←'));
    a.appendChild(row);
    return a;
  }
  function renderList() {
    var box = $('sf-list'); if (!box) return;
    get('/store/catalog.json').then(function (data) {
      var items = [], kind = C.kind || 'book';
      for (var k in (data || {})) {
        var p = data[k] || {};
        if (kind === 'book' && p.kind === 'app') continue;
        if (kind === 'app' && p.kind !== 'app') continue;
        p.id = k; items.push(p);
      }
      items.sort(function (a, b) { return (a.order || 99) - (b.order || 99) || String(a.title || '').localeCompare(String(b.title || ''), 'ar'); });
      box.textContent = '';
      box.setAttribute('aria-busy', 'false');
      if (!items.length) { box.appendChild(el('p', 'note', S.empty)); return; }
      items.forEach(function (p) { box.appendChild(card(p)); });
      var s = $('sf-samples');
      if (s && items.filter(function (p) { return p.sample === true; }).length) { s.textContent = S.samplesnote; s.hidden = false; }
    }).catch(function () { box.textContent = ''; box.appendChild(el('p', 'note', S.error)); });
  }

  /* ---- item page ---- */
  function addButton(p, cls) {
    var b = el('button', cls || 'btn', S.add);
    b.type = 'button';
    b.onclick = function () {
      add({ id: p.id, title: p.title || p.id, price: isNum(p.price) ? Number(p.price) : null, cover: p.cover || '' });
      b.textContent = S.added; b.disabled = true;
      setTimeout(function () { b.textContent = S.add; b.disabled = false; }, 1500);
    };
    return b;
  }
  function renderItem() {
    var box = $('sf-item'); if (!box) return;
    var id = '';
    try { id = new URLSearchParams(location.search).get('id') || ''; } catch (e) {}
    var back = el('p', 'note');
    var ba = el('a', null, S.back); ba.href = C.item.replace(/item\/$/, '');
    back.appendChild(ba);
    if (!id) { box.textContent = ''; box.appendChild(el('p', 'note', S.notfound)); box.appendChild(back); return; }
    get('/store/catalog/' + encodeURIComponent(id) + '.json').then(function (p) {
      box.textContent = '';
      if (!p || typeof p !== 'object') { box.appendChild(el('p', 'note', S.notfound)); box.appendChild(back); return; }
      p.id = id;
      var g = el('div', 'sf-item');
      var left = el('div');
      if (p.cover) { var img = el('img', 'sf-cover'); img.src = p.cover; img.alt = ''; left.appendChild(img); }
      else left.appendChild(el('div', 'sf-cover-ph', p.title || id));
      var right = el('div');
      var h = el('h1', null, p.title || id);
      if (p.sample) h.appendChild(el('span', 'sf-badge', S.badgesample));
      right.appendChild(h);
      if (p.author) right.appendChild(el('p', 'sf-meta', S.author + ': ' + p.author));
      right.appendChild(el('p', 'sf-price', priceLabel(p.price)));
      if (p.desc) right.appendChild(el('p', null, p.desc));
      var acts = el('div', 'sf-actions');
      acts.appendChild(addButton(p));
      var buy = el('a', 'btn ghost', S.buy); buy.href = C.cart; acts.appendChild(buy);
      right.appendChild(acts);
      var pay = el('p', 'note', S.paynote); right.appendChild(pay);
      g.appendChild(left); g.appendChild(right);
      box.appendChild(g);
      box.appendChild(back);
    }).catch(function () { box.textContent = ''; box.appendChild(el('p', 'note', S.error)); box.appendChild(back); });
  }

  /* ---- cart + checkout ---- */
  function money(items) {
    var total = 0, unknown = false;
    items.forEach(function (x) { if (isNum(x.price)) total += Number(x.price); else unknown = true; });
    return { total: total, unknown: unknown };
  }
  function renderCart() {
    var box = $('sf-cart'); if (!box) return;
    var items = read(), empty = $('sf-cart-empty'), form = $('sf-checkout');
    if (empty) empty.hidden = items.length > 0;
    if (form) form.style.display = items.length ? '' : 'none';
    box.textContent = '';
    items.forEach(function (it) {
      var row = el('div', 'sf-cartrow');
      row.appendChild(el('b', null, it.title || it.id));
      row.appendChild(el('span', 'cprice', priceLabel(it.price)));
      var x = el('button', 'sf-del', '✕'); x.type = 'button'; x.setAttribute('aria-label', S.remove);
      x.onclick = function () { remove(it.id); renderCart(); };
      row.appendChild(x);
      box.appendChild(row);
    });
    var t = $('sf-total');
    if (t) {
      var m = money(items);
      t.textContent = !items.length ? '—' : (m.unknown ? S.onrequest : m.total + ' EGP');
    }
    var gov = $('sf-gov');
    if (gov && !gov.options.length) GOVS.forEach(function (g) { var o = el('option', null, g); o.value = g; gov.appendChild(o); });
  }
  function orderNo() {
    var d = new Date(), A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)];
    function p(n) { return ('0' + n).slice(-2); }
    return 'EMS-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + s;
  }
  function showDone(no, items, m) {
    var done = $('sf-done'); if (!done) return;
    done.textContent = '';
    done.appendChild(el('h2', null, S.done_title));
    var lab = el('p', null, S.done_no + ': ');
    lab.appendChild(el('span', 'sf-no', no));
    done.appendChild(lab);
    var list = el('ul');
    items.forEach(function (it) { list.appendChild(el('li', null, (it.title || it.id) + ' — ' + priceLabel(it.price))); });
    done.appendChild(list);
    done.appendChild(el('p', 'sf-total', S.total + ': ' + (m.unknown ? S.onrequest : m.total + ' EGP')));
    done.appendChild(payBlock());
    done.appendChild(el('p', null, S.done_next));
    var tg = el('a', 'btn', 'تيليجرام'); tg.href = 'https://t.me/ElMostasharContact_bot'; tg.target = '_blank'; tg.rel = 'noopener';
    var again = el('a', 'btn ghost', S.another); again.href = C.item.replace(/item\/$/, '');
    var acts = el('div', 'sf-actions'); acts.appendChild(tg); acts.appendChild(again);
    done.appendChild(acts);
    done.hidden = false;
    var form = $('sf-checkout'); if (form) form.style.display = 'none';
    var cart = $('sf-cart'); if (cart) cart.textContent = '';
  }
  function bindCheckout() {
    var form = $('sf-checkout'); if (!form || !DB) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var st = $('sf-status'), btn = $('sf-submit');
      function say(msg, bad) { if (st) { st.textContent = msg; st.className = 'sf-status ' + (bad ? 'bad' : 'ok'); } }
      var items = read();
      if (!items.length) return;
      var name = ($('sf-name').value || '').trim(), phone = ($('sf-phone').value || '').replace(/[^\d]/g, ''),
        email = ($('sf-email').value || '').trim(), gov = $('sf-gov').value,
        addr = ($('sf-address').value || '').trim(), notes = ($('sf-notes').value || '').trim();
      if (!name || !phone || !gov || !addr) return say(S.required, true);
      if (!/^01[0125]\d{8}$/.test(phone)) return say(S.badphone, true);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say(S.badmail, true);
      var m = money(items);
      var body = {
        createdAt: Date.now(), status: 'new', currency: 'EGP', lang: C.lang || 'ar', source: 'site',
        buyer: { name: name, phone: phone, email: email, gov: gov, address: addr, notes: notes },
        items: items.map(function (x) { return { id: x.id, title: x.title || x.id, price: isNum(x.price) ? Number(x.price) : null }; }),
        total: m.total, onRequest: m.unknown
      };
      btn.disabled = true; say(S.sending, false);
      function attempt(n) {
        var no = orderNo();
        body.no = no;
        return fetch(DB + '/store/orders/' + encodeURIComponent(no) + '.json', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        }).then(function (r) {
          if (r.ok) return no;
          if (n > 1) return attempt(n - 1);
          throw new Error('http ' + r.status);
        });
      }
      attempt(3).then(function (no) {
        save([]);
        say('', false);
        showDone(no, items, m);
        form.reset();
        btn.disabled = false;
      }).catch(function (e) {
        var blocked = /http (401|403)/.test(String(e && e.message));
        say(blocked && S.previewblock ? S.previewblock : S.orderfailed, true);
        btn.disabled = false;
      });
    });
  }

  function init() {
    count();
    renderList();
    renderItem();
    renderCart();
    bindCheckout();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
