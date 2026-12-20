/* Analytics runs on every visit, for every visitor, without waiting for a choice.
   Google Analytics (G-9N5TE0K51C), Cloudflare's beacon, GoatCounter and our own
   counter load straight away. The bar below is a notice, not a gate: it says what
   runs and how to turn it off, and it stays away once it has been seen. */
(function () {
  var KEY = 'ms_consent', MAXAGE = 31536000;
  var L = (document.documentElement.lang || 'en').slice(0, 2);
  var T = {
    ar: { label: 'الكوكيز', text: 'الموقع بيستخدم تحليلات جوجل تلقائيًا في كل زيارة عشان نعرف أنهي صفحات بتنفع. لو مش عايز، امنع الكوكيز من إعدادات المتصفح والموقع هيفضل شغال.', yes: 'تمام', more: 'التفاصيل' },
    en: { label: 'Cookies', text: 'This site uses Google Analytics on every visit so we can tell which pages help. If you would rather not, block cookies in your browser settings; the site keeps working.', yes: 'Got it', more: 'Details' }
  };
  var t = T[L] || T.en;

  function read() {
    try {
      var m = document.cookie.match(/(?:^|;\s*)ms_consent=([^;]+)/);
      if (m) return decodeURIComponent(m[1]);
      return localStorage.getItem(KEY);
    } catch (e) { return null; }
  }
  function write(v) {
    try { document.cookie = 'ms_consent=' + encodeURIComponent(v) + ';path=/;max-age=' + MAXAGE + ';SameSite=Lax;Secure'; } catch (e) {}
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  function load() {
    if (window.__msAnalytics) return;
    window.__msAnalytics = 1;
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', 'G-9N5TE0K51C');
    var g = document.createElement('script');
    g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=G-9N5TE0K51C';
    document.head.appendChild(g);
    var c = document.createElement('script');
    c.type = 'module'; c.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    c.setAttribute('data-cf-beacon', JSON.stringify({ token: 'b2244738f22a4df6837c7266316d4ee6' }));
    document.head.appendChild(c);
    window.goatcounter = { path: function (p) { return location.hostname + p; } };
    var gc = document.createElement('script');
    gc.async = true; gc.setAttribute('data-goatcounter', 'https://elmostashar.goatcounter.com/count');
    gc.src = 'https://gc.zgo.at/count.js';
    document.body.appendChild(gc);
    var s = document.createElement('script');
    s.defer = true; s.src = 'https://elmostashar-stats.pages.dev/b.js';
    document.body.appendChild(s);
  }

  function hide() { var b = document.getElementById('ms-cookie-bar'); if (b && b.parentNode) b.parentNode.removeChild(b); }

  function show() {
    if (document.getElementById('ms-cookie-bar')) return;
    var d = document.createElement('div');
    d.id = 'ms-cookie-bar'; d.className = 'ms-cookie-bar';
    d.setAttribute('role', 'region'); d.setAttribute('aria-label', t.label);
    var href = L === 'ar' ? '/ar/cookies/' : '/en/cookies/';
    d.innerHTML = '<p class="ms-ck-text">' + t.text + ' <a href="' + href + '">' + t.more + '</a></p>' +
      '<div class="ms-ck-actions"><button type="button" class="ms-ck-yes">' + t.yes + '</button></div>';
    document.body.appendChild(d);
    d.querySelector('.ms-ck-yes').addEventListener('click', function () { write('noted'); hide(); });
  }

  load();
  if (!read()) show();

  var reset = document.getElementById('ms-consent-reset');
  if (reset) reset.addEventListener('click', function () {
    try { document.cookie = 'ms_consent=;path=/;max-age=0;SameSite=Lax;Secure'; } catch (e) {}
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  });
})();
