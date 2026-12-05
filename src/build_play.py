"""El Mostashar Play: one store project with subpaths.

/books  the books store (same pages as the site's books store)
/apps   the apps store listing
/store  the regular products store front

All three read the same Firebase Realtime Database catalog
(/store/catalog, public projection of published products). Products with
kind == 'app' show in /apps, everything else in /books, and /store shows all.

Run from the repo root:  python3 src/build_play.py
Output: play/ (deployed to the play-elmostashar Firebase Hosting project).
"""
import os
import shutil

import storefront as SF
from storefront import E, _cfg, _css, t

OUT = 'play'
L = 'ar'


def fn(name, lang='ar'):
    return {'books.html': '/books', 'cart.html': '/books/cart'}.get(name, '/books')


HEAD_CSS = '''
:root{--bg:#fff;--fg:#14181b;--mut:#5d6b70;--line:#e3e7e9;--brand:#0f3d3e;--gold:#d9b46a}
html[data-theme=dark]{--bg:#0f1416;--fg:#eef2f3;--mut:#9fb0b4;--line:#243033;--brand:#0f3d3e}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font-family:system-ui,"Segoe UI",Tahoma,Arial,sans-serif;line-height:1.7}
a{color:inherit}
.pp{display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:14px 20px;border-bottom:1px solid var(--line);background:var(--brand);color:#fff}
.pp .brand{font-weight:700;text-decoration:none;font-size:1.15rem}
.pp .brand span{color:var(--gold)}
.pp nav{display:flex;gap:14px;flex-wrap:wrap}
.pp nav a{text-decoration:none;opacity:.9;font-size:.95rem;padding:4px 2px;border-bottom:2px solid transparent}
.pp nav a:hover,.pp nav a[aria-current]{opacity:1;border-bottom-color:var(--gold)}
.wrap{max-width:1080px;margin:0 auto;padding:26px 20px 60px}
.hub{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:18px}
.hub a{display:block;text-decoration:none;border:1px solid var(--line);border-radius:14px;padding:20px;background:color-mix(in srgb,var(--brand) 4%,var(--bg))}
.hub h2{margin:0 0 6px;font-size:1.15rem}
.hub p{margin:0;color:var(--mut);font-size:.94rem}
.storegrid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));margin:18px 0}
.pcard{display:block;text-decoration:none;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--bg)}
.pcard h3{margin:10px 12px 4px;font-size:1rem;line-height:1.4}
.pcard .sf-cover{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
.pcard .sf-cover-ph{aspect-ratio:3/4;display:flex;align-items:center;justify-content:center;padding:10px;text-align:center;font-weight:600;background:rgba(15,61,62,.08);color:var(--brand)}
.pcard .prow{display:flex;justify-content:space-between;gap:8px;padding:6px 12px 14px;color:var(--mut);font-size:.9rem}
.sf-cartlink{text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-size:.9rem;white-space:nowrap}
.sf-badge{display:inline-block;margin-inline-start:8px;font-size:.72rem;padding:2px 8px;border-radius:999px;background:rgba(217,180,106,.18);color:#8a6a22}
footer.pp2{border-top:1px solid var(--line);padding:18px 20px;color:var(--mut);font-size:.85rem;text-align:center}
'''


def shell(title, body, active='', desc='متجر المستشار'):
    nav = ''.join(
        f'<a href="{href}"{" aria-current=page" if key == active else ""}>{label}</a>'
        for key, href, label in [
            ('books', '/books', 'الكتب'),
            ('apps', '/apps', 'التطبيقات'),
            ('store', '/store', 'المتجر'),
            ('admin', '/books/admin', 'لوحة المتجر'),
        ]
    )
    return f'''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | المستشار Play</title><meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#0f3d3e">
<script>try{{var th=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=th}}catch(e){{}}</script>
<style>{HEAD_CSS}</style><script src="/t.js" defer></script></head><body>
<header class="pp"><a class="brand" href="/">المستشار <span>Play</span></a><nav>{nav}</nav></header>
<main class="wrap">{body}</main>
<footer class="pp2">المستشار Play — الكتب والتطبيقات في مكان واحد.</footer>
</body></html>'''


def write(path, html):
    p = os.path.join(OUT, path.lstrip('/'))
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(html)


def hub_body():
    return '''<h1>المستشار Play</h1>
<p class="note" style="color:var(--mut)">كل متاجر المستشار تحت سقف واحد: الكتب، التطبيقات، والمنتجات.</p>
<div class="hub">
  <a href="/books"><h2>متجر الكتب</h2><p>ملازم وكتب ومراجع PDF — تصفح، اطلب، وتابع حالة طلبك.</p></a>
  <a href="/apps"><h2>متجر التطبيقات</h2><p>تطبيقات وإضافات المستشار.</p></a>
  <a href="/store"><h2>المتجر</h2><p>كل المنتجات المعروضة للبيع في مكان واحد.</p></a>
</div>'''


def listing_body(kind, title, intro):
    """A product grid driven by shop.js against /store/catalog."""
    cfg = _cfg(L, fn).replace('"preview": true', '"preview": true, "kind": "%s"' % kind)
    return f'''<section class="sf">
<h1>{E(title)}</h1>
<p class="note" style="color:var(--mut)">{E(intro)}</p>
<p class="sf-samples" id="sf-preview">{E(t(L, 'preview'))}</p>
<div id="sf-list" class="storegrid" aria-busy="true"><p class="note">{E(t(L, 'loading'))}</p></div>
</section>
{_css()}
{cfg}
<script src="/shop.js?v=2" defer></script>'''


def apps_body():
    return '''<section class="sf">
<h1>متجر التطبيقات</h1>
<p class="note" style="color:var(--mut)">تطبيقات وإضافات المستشار — القائمة دي بتتقرأ من نفس قاعدة بيانات المتجر.</p>
<div id="ap-list" class="storegrid" aria-busy="true"><p class="note">بيتم تحميل التطبيقات…</p></div>
</section>
<style>.apcard{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:14px;padding:16px;background:color-mix(in srgb,var(--brand) 3%,var(--bg))}
.apcard h3{margin:0;font-size:1.05rem}.apcard p{margin:0;color:var(--mut);font-size:.92rem}
.apbadge{align-self:flex-start;display:inline-block;font-size:.72rem;padding:2px 8px;border-radius:999px;background:rgba(217,180,106,.18);color:#8a6a22}</style>
<script>
(function(){
  var DB='https://elmostashar-default-rtdb.firebaseio.com';
  var box=document.getElementById('ap-list');
  fetch(DB+'/store/catalog.json').then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); }).then(function(d){
    var items=[]; for(var k in (d||{})){ var p=d[k]||{}; if(p.kind==='app'){ p.id=k; items.push(p); } }
    items.sort(function(a,b){ return (a.order||99)-(b.order||99) || String(a.title||'').localeCompare(String(b.title||''),'ar'); });
    box.textContent=''; box.setAttribute('aria-busy','false');
    if(!items.length){ var e=document.createElement('p'); e.className='note'; e.textContent='مفيش تطبيقات منشورة دلوقتي.'; box.appendChild(e); return; }
    items.forEach(function(p){
      var c=document.createElement('div'); c.className='apcard';
      var h=document.createElement('h3'); h.textContent=p.title||p.id; c.appendChild(h);
      if(p.sample){ var b=document.createElement('span'); b.className='apbadge'; b.textContent='نموذج تجريبي'; c.appendChild(b); }
      if(p.desc){ var d2=document.createElement('p'); d2.textContent=p.desc; c.appendChild(d2); }
      var pr=document.createElement('p'); pr.textContent=(p.price==null||p.price==='')?'قريبًا':(p.price+' EGP'); c.appendChild(pr);
      box.appendChild(c);
    });
  }).catch(function(){ box.textContent=''; var e=document.createElement('p'); e.className='note'; e.textContent='تعذر تحميل التطبيقات. جرب تحديث الصفحة.'; box.appendChild(e); });
})();
</script>'''


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT, exist_ok=True)
    for f in ('shop.js', 'shop-admin.js'):
        shutil.copy('src/static/' + f, os.path.join(OUT, f))
    # visitor tracker: /t.js and the /stats dashboard are part of the site
    shutil.copy('src/static/play/t.js', os.path.join(OUT, 't.js'))
    os.makedirs(os.path.join(OUT, 'stats'), exist_ok=True)
    shutil.copy('src/static/play/stats/index.html', os.path.join(OUT, 'stats/index.html'))
    covers_src = 'src/static/covers'
    if os.path.isdir(covers_src):
        shutil.copytree(covers_src, os.path.join(OUT, 'covers'), dirs_exist_ok=True)

    write('index.html', shell('المستشار Play', hub_body(), 'home'))
    write('books/index.html', shell('متجر الكتب', SF.books_list_body(L, fn, ''), 'books'))
    write('books/item/index.html', shell('الكتاب', SF.item_body(L, fn, ''), 'books'))
    write('books/cart/index.html', shell('السلة', SF.cart_body(L, fn, ''), 'books'))
    write('books/admin/index.html', shell('لوحة المتجر', SF.admin_body(L, fn, ''), 'admin'))
    write('apps/index.html', shell('متجر التطبيقات', apps_body(), 'apps'))
    write('store/index.html', shell('المتجر', listing_body('all', 'المتجر', 'كل المنتجات المعروضة في المستشار — كتب وتطبيقات ومنتجات.'), 'store'))
    print('built play/ with', sum(len(f) for _, _, f in os.walk(OUT)), 'files')


if __name__ == '__main__':
    main()
