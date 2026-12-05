/* visitor analytics beacon (own stats project, async, no cookies) */(function(){var s=document.createElement('script');s.async=true;s.src='https://elmostashar-stats.pages.dev/b.js';document.head.appendChild(s)})();
/* Ad slots: fetch one ad for the surface from mostashar-api and track impression + click. */
(function () {
  var API = 'https://mostashar-api.elmostashar-official.workers.dev';
  var slots = [].slice.call(document.querySelectorAll('.adslot[data-surface]'));
  if (!slots.length) return;
  slots.forEach(function (el) {
    var surface = el.getAttribute('data-surface');
    var slot = el.getAttribute('data-slot') || 'inline';
    fetch(API + '/ads?surface=' + encodeURIComponent(surface) + '&slot=' + encodeURIComponent(slot))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ad) return;
        var a = j.ad;
        var wrap = document.createElement('div');
        wrap.className = 'adcard';
        var label = document.createElement('span');
        label.className = 'adlabel';
        label.textContent = 'إعلان';
        var link = document.createElement('a');
        link.className = 'adlink';
        link.href = a.target_url;
        link.target = '_blank';
        link.rel = 'noopener sponsored';
        var b = document.createElement('b'); b.textContent = a.title;
        var s = document.createElement('span'); s.textContent = a.body || '';
        link.appendChild(b); link.appendChild(s);
        wrap.appendChild(label); wrap.appendChild(link);
        el.appendChild(wrap);
        var page = location.pathname;
        function track(kind) {
          try {
            var body = JSON.stringify({ ad_id: a.id, kind: kind, surface: surface, slot: slot, page: page });
            if (navigator.sendBeacon) navigator.sendBeacon(API + '/ads/event', new Blob([body], { type: 'application/json' }));
            else fetch(API + '/ads/event', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true });
          } catch (e) {}
        }
        track('impression');
        link.addEventListener('click', function () { track('click'); });
      })
      .catch(function () {});
  });
})();
