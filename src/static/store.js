/* El Mostashar store cart. Small, no dependencies. */
(function () {
  var KEY = 'ems-cart';
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('ems-cart-change'));
  }
  function add(item) {
    var items = read();
    for (var i = 0; i < items.length; i++) if (items[i].id === item.id) return;
    items.push(item);
    save(items);
  }
  function remove(id) {
    save(read().filter(function (x) { return x.id !== id; }));
  }
  window.EMS_CART = { read: read, add: add, remove: remove, save: save };

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.add');
    if (!b) return;
    ev.preventDefault();
    add({
      id: b.getAttribute('data-id'),
      title: b.getAttribute('data-title'),
      kind: b.getAttribute('data-kind'),
      price: b.getAttribute('data-price')
    });
    var old = b.textContent;
    b.textContent = '✓';
    b.disabled = true;
    setTimeout(function () { b.textContent = old; b.disabled = false; }, 1200);
  });

  function render() {
    var list = document.getElementById('cart-list');
    if (!list) return;
    var items = read();
    var empty = document.getElementById('cart-empty');
    var form = document.getElementById('order-form');
    if (empty) empty.style.display = items.length ? 'none' : '';
    if (form) form.style.display = items.length ? '' : 'none';
    list.innerHTML = '';
    items.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'cartrow';
      var h = document.createElement('b');
      h.textContent = it.title || it.id;
      var k = document.createElement('span');
      k.className = 'ckind';
      k.textContent = it.kind || '';
      var p = document.createElement('span');
      p.className = 'cprice';
      p.textContent = it.price || '';
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'cremove';
      x.textContent = '✕';
      x.setAttribute('aria-label', 'remove');
      x.onclick = function () { remove(it.id); };
      row.appendChild(h); row.appendChild(k); row.appendChild(p); row.appendChild(x);
      list.appendChild(row);
    });
    var total = document.getElementById('cart-total');
    if (total) {
      var priced = items.filter(function (i) { return i.price && /\d/.test(i.price); });
      total.textContent = items.length && priced.length === items.length
        ? priced.reduce(function (s, i) { return s + (parseFloat(i.price.replace(/[^\d.]/g, '')) || 0); }, 0) + ' EGP'
        : total.getAttribute('data-onrequest') || total.textContent;
    }
  }

  document.addEventListener('ems-cart-change', render);
  document.addEventListener('DOMContentLoaded', render);

  var DELIVERY = { pdf: 'file', audio: 'audio', course: 'video', app: 'file', ext: 'file' };

  function orderText(payload) {
    var lines = [];
    payload.items.forEach(function (it) {
      lines.push('• ' + (it.title || it.id) + (it.kind ? ' (' + it.kind + ')' : '') + (it.price ? ' - ' + it.price : ''));
    });
    var t = 'طلب جديد من المتجر\n' + lines.join('\n');
    if (payload.name) t += '\nالاسم: ' + payload.name;
    if (payload.contact) t += '\nالتواصل: ' + payload.contact;
    if (payload.notes) t += '\nملاحظات: ' + payload.notes;
    if (payload.page) t += '\n' + payload.page;
    return t.slice(0, 2000);
  }

  document.addEventListener('submit', function (ev) {
    var form = ev.target.closest && ev.target.closest('#order-form');
    if (!form) return;
    ev.preventDefault();
    var endpoint = form.getAttribute('data-endpoint');
    var key = form.getAttribute('data-key');
    var status = document.getElementById('cart-status');
    var items = read();
    if (!items.length) return;
    if (!endpoint || !key) {
      if (status) status.textContent = 'Order sending opens with the bot.';
      return;
    }
    var payload = {
      name: (form.querySelector('#of-name').value || '').trim(),
      contact: (form.querySelector('#of-contact').value || '').trim(),
      notes: (form.querySelector('#of-notes').value || '').trim(),
      items: items,
      page: location.href
    };
    var text = orderText(payload);
    var btn = form.querySelector('button[type=submit]');
    if (btn) btn.disabled = true;
    if (status) status.textContent = '...';
    var sends = items.map(function (it) {
      var body = {
        type: DELIVERY[it.kind] || 'file',
        text: text,
        contact: payload.contact
      };
      return fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Order-Key': key },
        body: JSON.stringify(body)
      }).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
    });
    Promise.all(sends).then(function () {
      save([]);
      if (status) status.textContent = '✓';
      form.reset();
    }).catch(function () {
      if (status) status.textContent = 'تعذر إرسال الطلب. جرب تاني أو اطلب من البوت.';
      if (btn) btn.disabled = false;
    });
  });
})();
