/* Google-shaped detail routes: /store/apps/details?id=, /store/apps/dev?id=, /store/books/publisher?id=
   The HTML for every item is pre-rendered at build time and shipped in window.MS_DETAILS. */
(function () {
  function jsonBlock(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }
  var map = jsonBlock('ms-details') || {};
  var LISTTITLE = jsonBlock('ms-listtitle') || '';
  var q = new URLSearchParams(location.search);
  var id = q.get('id');
  var host = document.getElementById('detail-host');
  if (!host) return;
  function render(key) {
    var html = map[key];
    if (!html) return false;
    host.innerHTML = html;
    var link = document.querySelector('link[rel=canonical]');
    if (link) {
      var u = new URL(location.href);
      u.search = '?id=' + encodeURIComponent(key);
      link.href = u.toString();
    }
    document.title = (host.querySelector('h1') ? host.querySelector('h1').textContent : document.title) + ' | المستشار';
    return true;
  }
  if (id && render(id)) return;
  var keys = Object.keys(map);
  if (keys.length === 1 && !id) { render(keys[0]); return; }
  host.innerHTML = '<h1>' + (LISTTITLE || '') + '</h1><div class="grow">' + keys.map(function (k) {
    return '<a class="card gcard" href="?id=' + encodeURIComponent(k) + '"><h3>' + (map[k].match(/<h1>([^<]*)<\/h1>/) || [, k])[1] + '</h3></a>';
  }).join('') + '</div>';
})();
