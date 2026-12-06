/* أثرها public pages: product, article, author. Client-rendered from Postgres so a new product
   or article gets its own link the moment it is saved. */
(function () {
  var URL_ = 'https://przfescoptlniryebjua.supabase.co';
  var KEY = 'sb_publishable_iIsq9-prMkjRPcaB1MerLQ_mwhRbkpP';
  var sb = window.supabase.createClient(URL_, KEY);
  var out = document.getElementById('pub');
  var seg = location.pathname.split('/').filter(Boolean);
  var kind = seg[1] || '';
  var qs = new URLSearchParams(location.search);
  var slug = decodeURIComponent(seg[2] || qs.get('s') || qs.get('slug') || '');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function money(v, c) { return v == null || v === '' ? 'السعر عند الطلب' : Number(v).toLocaleString('ar-EG') + ' ' + (c || 'EGP'); }
  function yt(u) {
    if (!u) return '';
    var m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
    if (!m) return '';
    return '<div class="vid"><iframe src="https://www.youtube.com/embed/' + m[1] + '" title="فيديو" allowfullscreen loading="lazy"></iframe></div>';
  }
  function head(t, sub) { out.innerHTML = '<h1>' + esc(t) + '</h1>' + (sub ? '<p class="lead">' + sub + '</p>' : ''); }
  function miss() { out.innerHTML = '<h1>مش موجود</h1><p class="lead">الرابط ده مش شغال أو المحتوى اتشال. <a href="/atharha/products.html">كل المنتجات</a></p>'; }

  async function product() {
    var r = await sb.from('seller_products').select('*,sellers(display_name,slug,socials,bio)').eq('slug', slug).eq('status', 'published').maybeSingle();
    var p = r.data; if (!p) return miss();
    var wa = (p.sellers && p.sellers.socials && p.sellers.socials.whatsapp) || '';
    var order = wa ? wa.split('?')[0] + '?text=' + encodeURIComponent('عايز أطلب: ' + p.title) : '';
    out.innerHTML = '<div class="pwrap">' +
      '<div class="pimg">' + (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.title) + '">' : '<div class="ph">صورة المنتج</div>') + '</div>' +
      '<div><h1>' + esc(p.title) + '</h1><p class="price">' + money(p.price, p.currency) + '</p>' +
      '<p class="lead">' + esc(p.description || '') + '</p>' +
      '<p class="note">' + (p.qty > 0 ? 'متاح: ' + p.qty : 'خلص من المخزون') + '</p>' +
      (order ? '<p><a class="btn" href="' + esc(order) + '" rel="noopener">اطلب على واتساب</a></p>' : '') +
      '<p class="note">من متجر <a href="/atharha/">' + esc(p.sellers ? p.sellers.display_name : 'أثرها') + '</a></p></div></div>';
    document.title = p.title + ' | أثرها';
  }
  async function article() {
    var r = await sb.from('site_articles').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
    var a = r.data; if (!a) return miss();
    var pr = a.author_id ? await sb.from('authors').select('display_name,slug').eq('user_id', a.author_id).maybeSingle() : { data: null };
    var who = (pr.data && pr.data.display_name) || a.author_name || 'فريق أثرها';
    var link = pr.data && pr.data.slug ? '/atharha/u/' + pr.data.slug : '';
    out.innerHTML = '<article class="art"><h1>' + esc(a.title) + '</h1>' +
      '<p class="byline">' + (link ? '<a class="author" href="' + esc(link) + '">' + esc(who) + '</a>' : esc(who)) + '</p>' +
      yt(a.video_url) + '<div class="body">' + esc(a.body || '').replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>').replace(/^/, '<p>') + '</p></div></article>';
    document.title = a.title + ' | أثرها';
  }
  async function author() {
    var r = await sb.from('authors').select('*').eq('slug', slug).maybeSingle();
    var p = r.data; if (!p) return miss();
    var a = await sb.from('site_articles').select('title,slug,created_at').eq('author_id', p.user_id).eq('status', 'published').order('created_at', { ascending: false });
    out.innerHTML = '<div class="hero"><h1>' + esc(p.display_name) + '</h1><p class="lead">' + esc(p.bio || 'كاتب في أثرها.') + '</p></div>' +
      '<h2>مقالاته</h2>' + ((a.data || []).length ? '<div class="grid">' + a.data.map(function (x) {
        return '<a class="card" href="/atharha/a/' + esc(x.slug) + '"><h3>' + esc(x.title) + '</h3></a>';
      }).join('') + '</div>' : '<p class="lead">مفيش مقالات منشورة لسه.</p>');
    document.title = p.display_name + ' | أثرها';
  }
  async function liveList() {
    var box = document.getElementById('live-products');
    if (!box) return;
    var r = await sb.from('seller_products').select('slug,title,price,currency,qty,image_url').eq('status', 'published').order('created_at', { ascending: false }).limit(24);
    if (!r.data || !r.data.length) return;
    box.innerHTML = '<div class="grid">' + r.data.map(function (p) {
      return '<a class="card" href="/atharha/p/' + encodeURIComponent(p.slug) + '">' +
        (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="" style="width:100%;border-radius:12px">' : '<div class="ph">صورة منتج</div>') +
        '<h3>' + esc(p.title) + '</h3><p class="lead">' + money(p.price, p.currency) + '</p></a>';
    }).join('') + '</div>';
  }
  async function liveArticles() {
    var box = document.getElementById('live-articles');
    if (!box) return;
    var r = await sb.from('site_articles').select('slug,title,created_at').eq('status', 'published').order('created_at', { ascending: false }).limit(12);
    if (!r.data || !r.data.length) return;
    box.innerHTML = '<h2>المقالات</h2><div class="grid">' + r.data.map(function (a) {
      return '<a class="card" href="/atharha/a/' + encodeURIComponent(a.slug) + '"><h3>' + esc(a.title) + '</h3></a>';
    }).join('') + '</div>';
  }
  if (document.getElementById('live-articles')) { liveArticles(); return; }
  if (document.getElementById('live-products')) { liveList(); return; }
  (kind === 'p' ? product : kind === 'a' ? article : kind === 'u' ? author : function () { miss(); })();
})();
