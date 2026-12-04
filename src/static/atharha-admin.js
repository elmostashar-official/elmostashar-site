/* أثرها admin: one system behind the hosted site and the seller page.
   Static client on Cloudflare Pages + Supabase (auth, Postgres, RLS). No server to run. */
(function () {
  var URL_ = 'https://przfescoptlniryebjua.supabase.co';
  var KEY = 'sb_publishable_iIsq9-prMkjRPcaB1MerLQ_mwhRbkpP';
  var sb = window.supabase.createClient(URL_, KEY);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var S = {
    session: null, profile: null, sites: [], site: null, role: null, perms: {},
    isOwner: false, products: [], articles: [], members: [], invites: [], usage: null,
    storage: { adapter: 'supabase', bucket: 'seller-images', quota_mb_free: 50, quota_mb_max: 100 },
    tab: 'home', msg: '', editing: null
  };
  var T = {
    ar: {
      login: 'دخول', signup: 'حساب جديد', email: 'البريد الإلكتروني', pw: 'كلمة المرور (٨ حروف على الأقل)',
      out: 'خروج', needmail: 'اتعمل الحساب. افتح بريدك وأكّد الحساب، وبعدها ادخل.',
      home: 'نظرة عامة', products: 'المنتجات', articles: 'المقالات', settings: 'إعدادات المتجر',
      members: 'الأعضاء', review: 'المراجعة', sites: 'كل المواقع', storage: 'المساحة',
      newproduct: 'منتج جديد', newarticle: 'مقال جديد', edit: 'تعديل', del: 'حذف', save: 'حفظ',
      cancel: 'إلغاء', publish: 'نشر', reject: 'رفض', copy: 'نسخ الرابط', copied: 'اتنسخ',
      title: 'الاسم', desc: 'الوصف', price: 'السعر', qty: 'الكمية المتاحة', img: 'الصورة',
      status: 'الحالة', link: 'الرابط', actions: 'إجراءات', published: 'منشور', pending: 'قيد المراجعة',
      draft: 'مسودة', rejected: 'مرفوض', used: 'المستخدم', of: 'من', noimg: 'من غير صورة',
      body: 'نص المقال', video: 'رابط فيديو يوتيوب (اختياري)', author: 'الكاتب',
      name: 'اسم المتجر', bio: 'نبذة', socials: 'روابط التواصل', invite: 'دعوة عضو',
      role: 'الدور', member: 'العضو', add: 'إضافة', remove: 'إزالة', emailph: 'بريد الشخص',
      quota: 'الكوتة', plan: 'الخطة', owner: 'المالك', needperm: 'مش عندك صلاحية لهذا',
      full: 'المساحة اتملّت. امحي صور قديمة أو اطلب زيادة الكوتة.',
      big: 'الصورة كبيرة. بنضغطها تلقائيًا قبل الرفع.', uploading: 'جاري الرفع...',
      saved: 'اتحفظ', err: 'حصل خطأ، حاول تاني', noseller: 'لسه مفيش متجر باسمك.',
      createsite: 'افتح متجرك', sitename: 'اسم المتجر', join: 'انضم', joined: 'اتضفت للمتجر',
      capnote: 'الحسابات الجديدة: أول ٥ منتجات بتتراجع قبل النشر، والحد الأقصى ٥ منتجات في أول أسبوع.',
      compress: 'الصورة بتتصغّر لحد ٢٨٠ كيلوبايت قبل الرفع.', you: 'أنت', owneronly: 'للمالك فقط',
      newpass: '', welcome: 'أهلًا'
    },
    en: {}
  };
  var L = T.ar;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function money(v, c) { return v == null || v === '' ? '—' : Number(v).toLocaleString('ar-EG') + ' ' + (c || 'EGP'); }
  function mb(b) { return (b / 1048576).toFixed(1) + ' MB'; }
  function slugify(s) {
    var t = String(s || '').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    return t || 'item-' + Math.random().toString(36).slice(2, 7);
  }
  function flash(m) { S.msg = m; renderMsg(); }

  /* ---------- auth ---------- */
  async function init() {
    var r = await sb.auth.getSession();
    S.session = r.data.session;
    sb.auth.onAuthStateChange(function (_e, s) { S.session = s; if (!s) { S.site = null; } render(); });
    render();
  }
  async function doAuth(kind) {
    var email = $('#au-email').value.trim(), pw = $('#au-pw').value;
    if (!email || pw.length < 8) { flash(L.err); return; }
    var out;
    if (kind === 'in') out = await sb.auth.signInWithPassword({ email: email, password: pw });
    else out = await sb.auth.signUp({ email: email, password: pw });
    if (out.error) { flash(out.error.message); return; }
    if (kind === 'up' && !out.data.session) { flash(L.needmail); return; }
    S.session = out.data.session; render();
  }
  async function signOut() { await sb.auth.signOut(); S.site = null; render(); }

  /* ---------- load ---------- */
  async function load() {
    var uid = S.session.user.id, email = S.session.user.email;
    try { await sb.rpc('accept_invites'); } catch (e) {}
    var pr = await sb.from('authors').select('*').eq('user_id', uid).maybeSingle();
    S.profile = pr.data || { display_name: email.split('@')[0] };
    var own = await sb.from('sellers').select('*').eq('user_id', uid);
    var mem = await sb.from('site_members').select('site_id,role_code,sellers(*)').eq('user_id', uid);
    var map = {};
    (own.data || []).forEach(function (s) { map[s.id] = { site: s, roles: ['host'] }; });
    (mem.data || []).forEach(function (m) {
      if (!m.sellers) return;
      map[m.site_id] = map[m.site_id] || { site: m.sellers, roles: [] };
      if (map[m.site_id].roles.indexOf(m.role_code) < 0) map[m.site_id].roles.push(m.role_code);
    });
    S.sites = Object.keys(map).map(function (k) { return map[k]; });
    var pm = await sb.from('platform_members').select('role_code').eq('user_id', uid).maybeSingle();
    S.isOwner = !!(pm.data && pm.data.role_code === 'owner');
    var st = await sb.from('settings').select('value').eq('key', 'storage').maybeSingle();
    if (st.data && st.data.value) S.storage = st.data.value;
    if (!S.site && S.sites.length) S.site = S.sites[0].site;
    if (S.site) await loadSite();
    render();
  }
  async function loadSite() {
    var id = S.site.id;
    var myRoles = (S.sites.filter(function (x) { return x.site.id === id; })[0] || { roles: [] }).roles;
    S.role = S.isOwner ? 'owner' : (myRoles[0] || null);
    var rp = await sb.from('role_permissions').select('permission,role_code').in('role_code', S.isOwner ? ['owner'] : myRoles);
    S.perms = {}; (rp.data || []).forEach(function (r) { S.perms[r.permission] = true; });
    var p = await sb.from('seller_products').select('*').eq('seller_id', id).order('created_at', { ascending: false });
    S.products = p.data || [];
    var a = await sb.from('site_articles').select('*').eq('seller_id', id).order('created_at', { ascending: false });
    S.articles = a.data || [];
    var u = await sb.from('site_usage').select('*').eq('site_id', id).maybeSingle();
    S.usage = u.data || { used_bytes: 0, quota_mb: S.site.quota_mb || 50 };
    S.members = []; S.invites = [];
    if (can('site.members')) {
      var m = await sb.from('site_members').select('user_id,role_code').eq('site_id', id);
      var ids = (m.data || []).map(function (x) { return x.user_id; });
      var profs = ids.length ? await sb.from('authors').select('user_id,display_name,slug').in('user_id', ids) : { data: [] };
      var pm2 = {}; (profs.data || []).forEach(function (x) { pm2[x.user_id] = x; });
      S.members = (m.data || []).map(function (x) { return { user_id: x.user_id, role_code: x.role_code, profile: pm2[x.user_id] || {} }; });
      var iv = await sb.from('invites').select('*').eq('site_id', id).is('accepted_at', null);
      S.invites = iv.data || [];
    }
  }
  function can(p) { return S.isOwner || !!S.perms[p]; }

  /* ---------- storage adapter ---------- */
  var Store = {
    cfg: function () { return S.storage || {}; },
    async put(blob, name) {
      var c = Store.cfg();
      if ((c.adapter || 'supabase') === 'supabase') {
        var path = S.session.user.id + '/' + name;
        var up = await sb.storage.from(c.bucket || 'seller-images').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: true });
        if (up.error) throw up.error;
        return { url: sb.storage.from(c.bucket || 'seller-images').getPublicUrl(path).data.publicUrl, bytes: blob.size };
      }
      if (c.adapter === 'http') {
        var fd = new FormData(); fd.append('file', blob, name);
        var r = await fetch(c.endpoint, { method: 'POST', headers: { 'x-upload-key': c.key || '' }, body: fd });
        if (!r.ok) throw new Error('upload ' + r.status);
        var j = await r.json(); return { url: j.url, bytes: blob.size };
      }
      throw new Error('storage adapter not configured');
    }
  };
  async function compress(file) {
    var c = (Store.cfg().compress) || {}, maxEdge = c.max_edge || 1600, q = c.quality || 0.82, target = (c.target_kb || 280) * 1024;
    var bmp = await createImageBitmap(file);
    var scale = Math.min(1, maxEdge / Math.max(bmp.width, bmp.height));
    var w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(bmp, 0, 0, w, h);
    var blob = await new Promise(function (res) { cv.toBlob(res, 'image/jpeg', q); });
    while (blob.size > target && q > 0.45) { q -= 0.08; blob = await new Promise(function (res) { cv.toBlob(res, 'image/jpeg', q); }); }
    return blob;
  }
  function quotaLeft() { var u = S.usage || { used_bytes: 0, quota_mb: S.site.quota_mb || 50 }; return u.quota_mb * 1048576 - u.used_bytes; }

  /* ---------- render ---------- */
  function renderMsg() { var el = $('#adm-msg'); if (el) { el.textContent = S.msg; el.hidden = !S.msg; } }
  function render() {
    var root = $('#admin');
    if (!root) return;
    if (!S.session) { root.innerHTML = authView(); return; }
    if (!S.profile) { root.innerHTML = '<p class="lead">…</p>'; load(); return; }
    if (!S.site) { root.innerHTML = noSiteView(); return; }
    root.innerHTML = shellView();
    renderMsg();
    if (S.tab === 'products' || S.tab === 'home') renderProducts();
    if (S.tab === 'articles') renderArticles();
    if (S.tab === 'members') renderMembers();
    if (S.tab === 'sites') renderSites();
  }
  function authView() {
    return '<div class="adm-card adm-auth"><h1>لوحة أثرها</h1>' +
      '<p class="lead">ادخل بحسابك، أو افتح حساب جديد وابدأ متجرك.</p>' +
      '<label>البريد الإلكتروني<input id="au-email" type="email" autocomplete="email"></label>' +
      '<label>كلمة المرور<input id="au-pw" type="password" minlength="8" autocomplete="current-password"></label>' +
      '<div class="adm-row"><button class="btn" data-act="in">' + L.login + '</button>' +
      '<button class="btn ghost" data-act="up">' + L.signup + '</button></div>' +
      '<p class="note">أول حساب بيفتح متجر بيبقى مضيف المتجر، وبعدها بيقدر يدعو ناس بأدوار.</p></div>';
  }
  function noSiteView() {
    return '<div class="adm-card"><h1>' + L.welcome + ' ' + esc(S.profile.display_name || '') + '</h1>' +
      '<p class="lead">' + L.noseller + '</p>' +
      '<label>' + L.sitename + '<input id="new-site" placeholder="مثال: أثرها"></label>' +
      '<button class="btn" data-act="create-site">' + L.createsite + '</button>' +
      '<p class="note">' + L.capnote + '</p></div>';
  }
  function shellView() {
    var tabs = [['home', L.home], ['products', L.products], ['articles', L.articles], ['settings', L.settings]];
    if (can('site.members')) tabs.push(['members', L.members]);
    if (can('product.publish.any') || can('article.publish.any')) tabs.push(['review', L.review]);
    if (S.isOwner) tabs.push(['sites', L.sites]);
    var nav = tabs.map(function (t) { return '<button class="adm-tab' + (S.tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    var u = S.usage || { used_bytes: 0, quota_mb: 50 }, pct = Math.min(100, Math.round(u.used_bytes / (u.quota_mb * 1048576) * 100));
    return '<div class="adm-head"><div><h1>' + esc(S.site.display_name) + '</h1>' +
      '<p class="lead">' + esc(S.role || '') + ' · <a href="/atharha/" target="_blank">الموقع</a> · <a href="/ar/seller-atharha-merchant" target="_blank">صفحة البائع</a></p></div>' +
      '<div class="adm-who">' + esc(S.profile.display_name || '') + ' <button class="btn ghost sm" data-act="out">' + L.out + '</button></div></div>' +
      '<div class="adm-quota"><span>' + L.storage + ': ' + mb(u.used_bytes) + ' ' + L.of + ' ' + u.quota_mb + ' MB</span>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
      '<p id="adm-msg" class="adm-msg" hidden></p>' +
      '<div class="adm-tabs">' + nav + '</div><div id="adm-body"></div>';
  }
  function renderProducts() {
    var b = $('#adm-body'); if (!b) return;
    var rows = S.products.map(function (p) {
      return '<tr><td>' + (p.image_url ? '<img class="thumb" src="' + esc(p.image_url) + '" alt="">' : '<span class="thumb ph"></span>') + '</td>' +
        '<td><b>' + esc(p.title) + '</b><div class="note">' + esc((p.description || '').slice(0, 70)) + '</div></td>' +
        '<td>' + money(p.price, p.currency) + '</td><td>' + (p.qty || 0) + '</td>' +
        '<td><span class="st ' + p.status + '">' + (L[p.status] || p.status) + '</span></td>' +
        '<td><a href="/atharha/p/?s=' + esc(p.slug) + '&id=' + p.id + '" target="_blank" class="note">/atharha/p/?s=' + esc(p.slug) + '</a> ' +
        '<button class="btn ghost sm" data-copy="/atharha/p/?s=' + esc(p.slug) + '&id=' + p.id + '">' + L.copy + '</button></td>' +
        '<td><button class="btn ghost sm" data-edit="' + p.id + '">' + L.edit + '</button> ' +
        (can('product.delete.any') ? '<button class="btn ghost sm" data-del="' + p.id + '">' + L.del + '</button>' : '') + '</td></tr>';
    }).join('');
    b.innerHTML = '<div class="adm-card"><div class="adm-row between"><h2>' + L.products + '</h2>' +
      (can('product.create') ? '<button class="btn" data-act="new-product">' + L.newproduct + '</button>' : '') + '</div>' +
      (S.products.length ? '<table class="adm-t"><thead><tr><th></th><th>' + L.title + '</th><th>' + L.price + '</th><th>' + L.qty + '</th><th>' + L.status + '</th><th>' + L.link + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="lead">مفيش منتجات لسه.</p>') +
      '<p class="note">' + L.capnote + '</p></div><div id="adm-form"></div>';
  }
  function renderArticles() {
    var b = $('#adm-body'); if (!b) return;
    var rows = S.articles.map(function (a) {
      return '<tr><td><b>' + esc(a.title) + '</b></td><td>' + esc(a.author_name || '') + '</td>' +
        '<td><span class="st ' + a.status + '">' + (L[a.status] || a.status) + '</span></td>' +
        '<td><a class="note" href="/atharha/a/?s=' + esc(a.slug) + '&id=' + a.id + '" target="_blank">/atharha/a/?s=' + esc(a.slug) + '</a></td>' +
        '<td><button class="btn ghost sm" data-eart="' + a.id + '">' + L.edit + '</button></td></tr>';
    }).join('');
    b.innerHTML = '<div class="adm-card"><div class="adm-row between"><h2>' + L.articles + '</h2>' +
      (can('article.create') ? '<button class="btn" data-act="new-article">' + L.newarticle + '</button>' : '') + '</div>' +
      (S.articles.length ? '<table class="adm-t"><thead><tr><th>' + L.title + '</th><th>' + L.author + '</th><th>' + L.status + '</th><th>' + L.link + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="lead">مفيش مقالات لسه.</p>') +
      '</div><div id="adm-form"></div>';
  }
  function renderMembers() {
    var b = $('#adm-body'); if (!b) return;
    var rows = S.members.map(function (m) {
      return '<tr><td>' + esc((m.profile && m.profile.display_name) || m.user_id.slice(0, 8)) + '</td>' +
        '<td><select data-role="' + m.user_id + '">' + roleOpts(m.role_code) + '</select></td>' +
        '<td><button class="btn ghost sm" data-rm="' + m.user_id + '">' + L.remove + '</button></td></tr>';
    }).join('');
    var inv = S.invites.map(function (i) {
      return '<tr><td>' + esc(i.email) + '</td><td>' + esc(i.role_code) + '</td><td class="note">/atharha/admin/?invite=' + esc(i.token) + '</td>' +
        '<td><button class="btn ghost sm" data-copy="/atharha/admin/?invite=' + esc(i.token) + '">' + L.copy + '</button></td></tr>';
    }).join('');
    b.innerHTML = '<div class="adm-card"><h2>' + L.members + '</h2><table class="adm-t"><tbody>' + rows + '</tbody></table>' +
      '<h3>' + L.invite + '</h3><div class="adm-row"><input id="inv-email" placeholder="' + L.emailph + '"><select id="inv-role">' + roleOpts('writer') + '</select>' +
      '<button class="btn" data-act="invite">' + L.add + '</button></div>' +
      (S.invites.length ? '<table class="adm-t"><tbody>' + inv + '</tbody></table>' : '') + '</div>';
  }
  function renderSites() {
    var b = $('#adm-body'); if (!b) return;
    b.innerHTML = '<div class="adm-card"><h2>' + L.sites + ' (' + S.sites.length + ')</h2>' +
      '<p class="lead">مالك المنصة بيشوف كل المتاجر، ويقدر يعدّل كوتة المساحة لكل متجر.</p>' +
      '<table class="adm-t"><thead><tr><th>' + L.name + '</th><th>' + L.owner + '</th><th>' + L.quota + '</th><th></th></tr></thead><tbody>' +
      S.sites.map(function (x) {
        var s = x.site;
        return '<tr><td>' + esc(s.display_name) + '</td><td class="note">' + esc(s.slug) + '</td>' +
          '<td><input type="number" min="10" max="100" value="' + (s.quota_mb || 50) + '" data-quota="' + s.id + '" style="width:90px"> MB</td>' +
          '<td><button class="btn ghost sm" data-savequota="' + s.id + '">' + L.save + '</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function roleOpts(sel) {
    return ['host', 'admin', 'editor', 'writer'].map(function (r) {
      return '<option value="' + r + '"' + (r === sel ? ' selected' : '') + '>' + r + '</option>';
    }).join('');
  }

  /* ---------- product form ---------- */
  function productForm(p) {
    p = p || {};
    var f = $('#adm-form'); if (!f) return;
    f.innerHTML = '<div class="adm-card"><h2>' + (p.id ? L.edit : L.newproduct) + '</h2>' +
      '<label>' + L.title + '<input id="pf-title" value="' + esc(p.title || '') + '"></label>' +
      '<label>' + L.desc + '<textarea id="pf-desc" rows="3">' + esc(p.description || '') + '</textarea></label>' +
      '<div class="adm-row"><label>' + L.price + '<input id="pf-price" type="number" min="0" step="1" value="' + (p.price || '') + '"></label>' +
      '<label>' + L.qty + '<input id="pf-qty" type="number" min="0" step="1" value="' + (p.qty == null ? 1 : p.qty) + '"></label></div>' +
      '<label>' + L.img + '<input id="pf-img" type="file" accept="image/*"></label>' +
      '<p class="note">' + L.compress + ' · متبقي ' + mb(quotaLeft()) + '</p>' +
      '<div class="adm-row"><button class="btn" data-act="save-product" data-id="' + (p.id || '') + '">' + L.save + '</button>' +
      '<button class="btn ghost" data-act="cancel">' + L.cancel + '</button></div></div>';
  }
  async function saveProduct(id) {
    var title = $('#pf-title').value.trim(); if (!title) { flash(L.err); return; }
    var body = {
      title: title, description: $('#pf-desc').value.trim(),
      price: Number($('#pf-price').value || 0), qty: Number($('#pf-qty').value || 0),
      seller_id: S.site.id, author_id: S.session.user.id
    };
    var file = $('#pf-img').files[0];
    if (file) {
      var blob = await compress(file);
      if (blob.size > quotaLeft()) { flash(L.full); return; }
      flash(L.uploading);
      var up = await Store.put(blob, Date.now() + '.jpg');
      body.image_url = up.url; body.image_bytes = up.bytes;
    }
    if (!id) {
      body.slug = slugify(title);
      body.status = (can('product.publish.any') && S.role !== 'writer') ? 'published' : 'pending';
      var r = await sb.from('seller_products').insert(body).select().maybeSingle();
      if (r.error) { flash(r.error.message.indexOf('site_quota_exceeded') >= 0 ? L.full : (r.error.message.indexOf('new_account_cap') >= 0 ? L.capnote : r.error.message)); return; }
    } else {
      var r2 = await sb.from('seller_products').update(body).eq('id', id);
      if (r2.error) { flash(r2.error.message); return; }
    }
    flash(L.saved); $('#adm-form').innerHTML = '';
    await loadSite(); render();
  }
  async function saveArticle(id) {
    var title = $('#af-title').value.trim(); if (!title) { flash(L.err); return; }
    var body = {
      title: title, body: $('#af-body').value, video_url: $('#af-video').value.trim() || null,
      seller_id: S.site.id, author_id: S.session.user.id,
      author_name: (S.profile && S.profile.display_name) || S.session.user.email
    };
    if (!id) {
      body.slug = slugify(title);
      body.status = can('article.publish.any') && S.role !== 'writer' ? 'published' : 'pending';
      var r = await sb.from('site_articles').insert(body);
      if (r.error) { flash(r.error.message); return; }
    } else {
      var r2 = await sb.from('site_articles').update(body).eq('id', id);
      if (r2.error) { flash(r2.error.message); return; }
    }
    flash(L.saved); $('#adm-form').innerHTML = '';
    await loadSite(); render();
  }
  function articleForm(a) {
    a = a || {};
    $('#adm-form').innerHTML = '<div class="adm-card"><h2>' + (a.id ? L.edit : L.newarticle) + '</h2>' +
      '<label>' + L.title + '<input id="af-title" value="' + esc(a.title || '') + '"></label>' +
      '<label>' + L.body + '<textarea id="af-body" rows="8">' + esc(a.body || '') + '</textarea></label>' +
      '<label>' + L.video + '<input id="af-video" value="' + esc(a.video_url || '') + '" placeholder="https://www.youtube.com/watch?v=..."></label>' +
      '<p class="note">الفيديو بيظهر مضمّن من يوتيوب. مفيش رفع فيديو على السيرفر.</p>' +
      '<div class="adm-row"><button class="btn" data-act="save-article" data-id="' + (a.id || '') + '">' + L.save + '</button>' +
      '<button class="btn ghost" data-act="cancel">' + L.cancel + '</button></div></div>';
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async function (ev) {
    var t = ev.target.closest('[data-act],[data-tab],[data-edit],[data-del],[data-eart],[data-copy],[data-rm],[data-savequota]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    if (t.hasAttribute('data-tab')) { S.tab = t.getAttribute('data-tab'); render(); return; }
    if (t.hasAttribute('data-copy')) { navigator.clipboard.writeText(location.origin + t.getAttribute('data-copy')); flash(L.copied); return; }
    if (t.hasAttribute('data-edit')) { var pid = Number(t.getAttribute('data-edit')); productForm(S.products.filter(function (x) { return x.id === pid; })[0]); return; }
    if (t.hasAttribute('data-del')) { var did = Number(t.getAttribute('data-del')); if (confirm('تأكيد الحذف؟')) { await sb.from('seller_products').delete().eq('id', did); await loadSite(); render(); } return; }
    if (t.hasAttribute('data-eart')) { var aid = Number(t.getAttribute('data-eart')); articleForm(S.articles.filter(function (x) { return x.id === aid; })[0]); return; }
    if (t.hasAttribute('data-rm')) { await sb.from('site_members').delete().eq('site_id', S.site.id).eq('user_id', t.getAttribute('data-rm')); await loadSite(); render(); return; }
    if (t.hasAttribute('data-savequota')) { var sid = t.getAttribute('data-savequota'); var v = Number($('[data-quota="' + sid + '"]').value); await sb.from('sellers').update({ quota_mb: v }).eq('id', sid); flash(L.saved); return; }
    if (a === 'in' || a === 'up') return doAuth(a);
    if (a === 'out') return signOut();
    if (a === 'new-product') return productForm(null);
    if (a === 'new-article') return articleForm(null);
    if (a === 'save-product') return saveProduct(t.getAttribute('data-id') || null);
    if (a === 'save-article') return saveArticle(t.getAttribute('data-id') || null);
    if (a === 'cancel') { $('#adm-form').innerHTML = ''; return; }
    if (a === 'create-site') {
      var nm = $('#new-site').value.trim(); if (!nm) { flash(L.err); return; }
      var r = await sb.from('sellers').insert({ user_id: S.session.user.id, slug: slugify(nm), display_name: nm, status: 'published', plan: 'free', quota_mb: 50 }).select().maybeSingle();
      if (r.error) { flash(r.error.message); return; }
      await sb.from('site_members').insert({ site_id: r.data.id, user_id: S.session.user.id, role_code: 'host' });
      S.site = r.data; S.sites.push({ site: r.data, roles: ['host'] }); await loadSite(); render(); return;
    }
    if (a === 'invite') {
      var em = $('#inv-email').value.trim(); if (!em) return;
      var r3 = await sb.from('invites').insert({ site_id: S.site.id, email: em, role_code: $('#inv-role').value, created_by: S.session.user.id });
      flash(r3.error ? r3.error.message : L.saved); await loadSite(); render(); return;
    }
    if (a === 'publish' || a === 'reject') {
      var kind = t.getAttribute('data-kind'), id2 = Number(t.getAttribute('data-id'));
      var st = a === 'publish' ? 'published' : 'rejected';
      var tbl = kind === 'p' ? 'seller_products' : 'site_articles';
      await sb.from(tbl).update({ status: st }).eq('id', id2);
      await loadSite(); render(); return;
    }
  });
  document.addEventListener('change', async function (ev) {
    var s = ev.target.closest('[data-role]');
    if (s) { await sb.from('site_members').update({ role_code: s.value }).eq('site_id', S.site.id).eq('user_id', s.getAttribute('data-role')); flash(L.saved); }
  });

  /* review tab lives inside render via tab switch */
  var _render = render;
  render = function () {
    _render();
    if (S.session && S.site && S.tab === 'review') {
      var b = $('#adm-body'); if (!b) return;
      var pend = S.products.filter(function (x) { return x.status === 'pending'; })
        .map(function (p) { return '<tr><td>' + esc(p.title) + '</td><td>' + money(p.price, p.currency) + '</td><td>منتج</td>' + rowAct('p', p.id) + '</tr>'; })
        .concat(S.articles.filter(function (x) { return x.status === 'pending'; })
          .map(function (a) { return '<tr><td>' + esc(a.title) + '</td><td>—</td><td>مقال</td>' + rowAct('a', a.id) + '</tr>'; }));
      b.innerHTML = '<div class="adm-card"><h2>' + L.review + '</h2>' +
        (pend.length ? '<table class="adm-t"><tbody>' + pend.join('') + '</tbody></table>' : '<p class="lead">مفيش حاجة مستنية مراجعة.</p>') + '</div>';
      function rowAct(k, id) {
        return '<td><button class="btn sm" data-act="publish" data-kind="' + k + '" data-id="' + id + '">' + L.publish + '</button> ' +
          '<button class="btn ghost sm" data-act="reject" data-kind="' + k + '" data-id="' + id + '">' + L.reject + '</button></td>';
      }
    }
    if (S.session && S.site && S.tab === 'settings') {
      var b2 = $('#adm-body'); if (!b2) return;
      var s = S.site, so = s.socials || {};
      b2.innerHTML = '<div class="adm-card"><h2>' + L.settings + '</h2>' +
        '<label>' + L.name + '<input id="st-name" value="' + esc(s.display_name || '') + '"></label>' +
        '<label>' + L.bio + '<input id="st-bio" value="' + esc(s.bio || '') + '"></label>' +
        '<label>وصف المتجر<textarea id="st-desc" rows="3">' + esc(s.description || '') + '</textarea></label>' +
        '<h3>' + L.socials + '</h3>' +
        ['instagram', 'facebook', 'whatsapp', 'x', 'tiktok', 'website'].map(function (k) {
          return '<label>' + k + '<input data-soc="' + k + '" value="' + esc(so[k] || '') + '"></label>';
        }).join('') +
        '<button class="btn" data-act="save-settings">' + L.save + '</button>' +
        '<p class="note">رابط متجرك: /atharha/ · صفحة البائع: /ar/seller-atharha-merchant</p></div>';
    }
  };
  document.addEventListener('click', async function (ev) {
    var t = ev.target.closest('[data-act="save-settings"]');
    if (!t) return;
    var so = {};
    $$('[data-soc]').forEach(function (i) { if (i.value.trim()) so[i.getAttribute('data-soc')] = i.value.trim(); });
    var r = await sb.from('sellers').update({
      display_name: $('#st-name').value.trim(), bio: $('#st-bio').value.trim(),
      description: $('#st-desc').value.trim(), socials: so
    }).eq('id', S.site.id);
    flash(r.error ? r.error.message : L.saved);
    S.site.display_name = $('#st-name').value.trim();
    await loadSite(); render();
  });

  init();
})();
