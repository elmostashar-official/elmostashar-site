/* Consent gate, scoped to the regions that require it (EEA, UK, Switzerland).
   Outside those regions no banner is shown and measurement loads normally.
   Inside them, nothing from another domain loads until the visitor chooses.
   Region comes from Cloudflare's own first-party endpoint /cdn-cgi/trace, so no
   third-party request is needed to decide. */
(function () {
  var KEY = 'ms_consent', MAXAGE = 31536000;
  var L = (document.documentElement.lang || 'en').slice(0, 2);
  var CONSENT_REGIONS = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];
  var T = {
    ar: { label: 'الكوكيز', text: 'في بلدك القانون بيطلب موافقة قبل أدوات القياس. بنستخدم كوكيز خاصة بينا بس لحفظ اللغة والوضع، وأدوات القياس مش بتتحمّل غير لما توافق.', yes: 'موافق', no: 'رفض', more: 'التفاصيل' },
    en: { label: 'Cookies', text: 'The law in your country requires consent before measurement tools. We use our own cookies only, to remember your language and theme; measurement tools load only if you accept.', yes: 'Accept', no: 'Reject', more: 'Details' }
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
      '<div class="ms-ck-actions"><button type="button" class="ms-ck-yes">' + t.yes + '</button>' +
      '<button type="button" class="ms-ck-no">' + t.no + '</button></div>';
    document.body.appendChild(d);
    d.querySelector('.ms-ck-yes').addEventListener('click', function () { write('granted'); load(); hide(); });
    d.querySelector('.ms-ck-no').addEventListener('click', function () { write('denied'); hide(); });
  }

  function inConsentRegion(cc) {
    if (cc) return CONSENT_REGIONS.indexOf(cc) !== -1;
    // No country available: fall back to the device time zone, and treat European
    // zones as consent regions so nobody in them gets measured without a choice.
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return /^Europe\//.test(tz);
    } catch (e) { return false; }
  }

  function decide(cc) {
    var v = read();
    if (inConsentRegion(cc)) {
      if (v === 'granted') load();
      else if (v !== 'denied') show();
      return;
    }
    load(); // outside the consent regions: no prompt, measurement runs
  }

  fetch('/cdn-cgi/trace', { credentials: 'omit' })
    .then(function (r) { return r.text(); })
    .then(function (txt) {
      var m = /(?:^|\n)loc=([A-Z]{2})/.exec(txt || '');
      decide(m ? m[1] : null);
    })
    .catch(function () { decide(null); });

  var reset = document.getElementById('ms-consent-reset');
  if (reset) reset.addEventListener('click', function () {
    try { document.cookie = 'ms_consent=;path=/;max-age=0;SameSite=Lax;Secure'; } catch (e) {}
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  });
})();
