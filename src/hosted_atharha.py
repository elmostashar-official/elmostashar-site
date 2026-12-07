# -*- coding: utf-8 -*-
"""أثرها: a hosted site on our own infrastructure (own header/footer, not the main site's nav).

Every content slot we do not have yet is a clearly marked placeholder, never invented copy.
"""
import html
E = html.escape

NAME = 'أثرها'
TAG = 'منتجات يدوية من ناس بيصنعوها بإيديهم'
NAV = [('index.html', 'الرئيسية'), ('products.html', 'المنتجات'), ('about.html', 'الحكاية'), ('contact.html', 'تواصل')]
PH = 'محتوى مبدئي - محتاج النص الحقيقي'


ADMIN_CSS = """
.adm-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;margin-bottom:18px}
.adm-card h2{margin:.1em 0 .6em}
.adm-auth{max-width:460px;margin:40px auto}
.adm-card label{display:block;margin:10px 0;font-size:.92rem;color:var(--muted)}
.adm-card input,.adm-card textarea,.adm-card select{display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff;color:var(--ink)}
.adm-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.adm-row.between{justify-content:space-between}
.adm-row label{flex:1;min-width:140px}
.adm-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
.adm-head h1{margin:.1em 0}
.adm-who{font-size:.9rem;color:var(--muted)}
.adm-quota{margin:10px 0 4px;font-size:.88rem;color:var(--muted)}
.adm-quota .bar{height:8px;background:#efe4d6;border-radius:99px;overflow:hidden;margin-top:6px}
.adm-quota .bar i{display:block;height:100%;background:var(--brand)}
.adm-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
.adm-tab{background:#fff;border:1px solid var(--line);border-radius:999px;padding:8px 16px;font:inherit;cursor:pointer;color:var(--ink)}
.adm-tab.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.adm-msg{background:#f4ece1;border:1px solid #d9c6ad;border-radius:10px;padding:10px 14px;color:#5a4632}
.adm-t{width:100%;border-collapse:collapse;font-size:.92rem}
.adm-t th,.adm-t td{text-align:start;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.thumb{width:56px;height:56px;border-radius:10px;object-fit:cover;background:#efe4d6;display:inline-block}
.thumb.ph{background:repeating-linear-gradient(45deg,#f4ece1,#f4ece1 6px,#efe4d6 6px,#efe4d6 12px)}
.st{border-radius:999px;padding:2px 10px;font-size:.78rem;background:#f4ece1;color:#7a6a58}
.st.published{background:#e5f2e6;color:#2f6b36}
.st.pending{background:#fdf1dc;color:#8a5b17}
.st.rejected{background:#fbe6e6;color:#8a2b2b}
.btn.sm{padding:6px 14px;font-size:.85rem}
.btn.ghost{background:#fff;color:var(--brand);border:1px solid var(--line)}
.pwrap{display:grid;grid-template-columns:1.1fr 1fr;gap:26px;align-items:start}
.pwrap img{width:100%;border-radius:16px;border:1px solid var(--line)}
.price{font-size:1.4rem;font-weight:800;color:var(--brand);margin:.2em 0}
.art{max-width:720px;margin:0 auto}
.art .body p{margin:0 0 1em}
.byline{margin:.2em 0 1.2em}
.author{display:inline-block;background:#efe4d6;color:var(--brand);border-radius:999px;padding:6px 16px;text-decoration:none;font-weight:700}
.vid{position:relative;padding-top:56%;margin:18px 0;border-radius:14px;overflow:hidden}
.vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
a.card{text-decoration:none;color:inherit;display:block}
@media(max-width:720px){.pwrap{grid-template-columns:1fr}}
"""


def shell(title, body, root=''):
    nav = ''.join(f'<a href="{root}{h}">{t}</a>' for h, t in NAV)
    return f'''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | {E(NAME)}</title>
<meta name="description" content="{E(TAG)}">
<meta name="theme-color" content="#6b4b2a">
<style>
:root{{--ink:#2a211a;--muted:#6d6157;--line:#e7dfd4;--brand:#6b4b2a;--bg:#fbf8f4}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font-family:"Noto Naskh Arabic",Georgia,serif;line-height:1.9}}
header.site{{background:#fff;border-bottom:1px solid var(--line)}}
.wrap{{max-width:960px;margin:0 auto;padding:0 20px}}
.bar{{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;flex-wrap:wrap}}
.logo{{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--brand);text-decoration:none;font-size:1.2rem}}
.mark{{width:38px;height:38px;border-radius:50%;background:#efe4d6;color:var(--brand);display:grid;place-items:center;font-size:.9rem;border:1px dashed #c9b8a2}}
nav a{{color:var(--ink);text-decoration:none;margin-inline-start:16px;font-size:.95rem}}
nav a:hover{{color:var(--brand)}}
main{{padding:34px 0 60px}}
h1{{font-size:1.9rem;margin:.2em 0 .5em}}
.hero{{background:#fff;border:1px solid var(--line);border-radius:16px;padding:26px;margin-bottom:26px}}
.lead{{color:var(--muted)}}
.ph{{background:repeating-linear-gradient(45deg,#f4ece1,#f4ece1 10px,#efe4d6 10px,#efe4d6 20px);border:1px dashed #c9b8a2;border-radius:12px;padding:26px;color:#7a6a58;text-align:center;margin:18px 0}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}}
.card{{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px}}
.card h3{{margin:.2em 0}}
.btn{{display:inline-block;background:var(--brand);color:#fff;text-decoration:none;padding:11px 22px;border-radius:999px;font-weight:700}}
footer.site{{border-top:1px solid var(--line);background:#fff;padding:22px 0;color:var(--muted);font-size:.9rem}}
.badge{{display:inline-block;background:#f4ece1;color:#7a6a58;border-radius:999px;padding:2px 10px;font-size:.78rem;margin-inline-start:8px}}
.adslot:empty{{display:none}}
.adslot{{margin:0 0 26px}}
.adcard{{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:#fff}}
.adlabel{{font-size:.72rem;color:var(--muted);border:1px solid currentColor;border-radius:4px;padding:0 6px;margin-inline-end:8px}}
.adlink{{display:block;text-decoration:none;color:inherit;margin-top:8px}}
.adlink b{{display:block;margin-bottom:2px}}
.adlink span{{color:var(--muted);font-size:.9rem;display:block}}
{ADMIN_CSS}
</style></head><body>
<header class="site"><div class="wrap bar">
  <a class="logo" href="{root}index.html"><span class="mark">أثرها</span>{E(NAME)}</a>
  <nav>{nav}</nav>
</div></header>
<main><div class="wrap">{body}<div class="adslot" data-surface="store" data-slot="inline" data-page="atharha"></div></div></main>
<footer class="site"><div class="wrap">
  <p>{E(NAME)} - موقع مستضاف على بنية المستشار. <a href="/ar/store/">المتجر</a></p>
</div></footer>
<script src="/ads.js" defer></script>
<script defer src="https://elmostashar-stats.pages.dev/b.js"></script>
</body></html>'''


def pages():
    """(path, html) pairs. Paths are relative to public/."""
    out = []
    home = f'''
<div class="hero">
  <span class="badge">{E(PH)}</span>
  <h1>{E(NAME)}</h1>
  <p class="lead">{E(TAG)}</p>
  <div class="ph">مساحة اللوجو - محتاجين اللوجو الحقيقي (SVG أو PNG بخلفية شفافة)</div>
  <p><a class="btn" href="products.html">شوف المنتجات</a></p>
</div>
<section>
  <h2>الحكاية</h2>
  <div class="ph">نص الحكاية - محتاجين: مين هما أثرها، إمتى بدأوا، وإيه اللي بيميز شغلهم</div>
</section>
<section>
  <h2>لمحة من المنتجات</h2>
  <div class="grid">
    <div class="card"><div class="ph">صورة منتج</div><h3>منتج ١ <span class="badge">مبدئي</span></h3><p class="lead">وصف قصير - محتاج النص</p></div>
    <div class="card"><div class="ph">صورة منتج</div><h3>منتج ٢ <span class="badge">مبدئي</span></h3><p class="lead">وصف قصير - محتاج النص</p></div>
    <div class="card"><div class="ph">صورة منتج</div><h3>منتج ٣ <span class="badge">مبدئي</span></h3><p class="lead">وصف قصير - محتاج النص</p></div>
  </div>
</section>
<section id="live-articles"></section>'''
    products = f'''
<h1>المنتجات <span class="badge">{E(PH)}</span></h1>
<p class="lead">المنتجات المنشورة من لوحة التحكم بتظهر هنا تلقائيًا. الكروت اللي تحت مبدئية لحد ما تضيف منتجاتك.</p>
<div id="live-products"></div>
<div class="grid">
  <div class="card"><div class="ph">صورة</div><h3>منتج يدوي ١</h3><p class="lead">الوصف - محتاج النص</p><p><b>السعر:</b> محتاج</p></div>
  <div class="card"><div class="ph">صورة</div><h3>منتج يدوي ٢</h3><p class="lead">الوصف - محتاج النص</p><p><b>السعر:</b> محتاج</p></div>
  <div class="card"><div class="ph">صورة</div><h3>منتج يدوي ٣</h3><p class="lead">الوصف - محتاج النص</p><p><b>السعر:</b> محتاج</p></div>
  <div class="card"><div class="ph">صورة</div><h3>منتج يدوي ٤</h3><p class="lead">الوصف - محتاج النص</p><p><b>السعر:</b> محتاج</p></div>
</div>
<p><a class="btn" href="/ar/seller-atharha-merchant">صفحة البيع على المتجر</a></p>'''
    about = f'''
<h1>الحكاية <span class="badge">{E(PH)}</span></h1>
<div class="ph">نص الحكاية الكامل - محتاجينه من صاحب المشروع</div>
<h2>إيه اللي بنعمله</h2>
<div class="ph">قائمة أنواع الشغل (شمع، خرز، خشب، نسيج...) - محتاجينها</div>'''
    contact = f'''
<h1>تواصل</h1>
<p class="lead">بيانات التواصل الحقيقية لسه مش موجودة. لحد ما توصلنا، أي استفسار يروح لصفحة التواصل في المستشار.</p>
<div class="ph">رقم واتساب / انستجرام / فيسبوك - محتاجينهم</div>
<p><a class="btn" href="/ar/contact">تواصل مع المستشار</a></p>'''
    _hp = shell('الرئيسية', home).replace('</main>', '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script><script src="/atharha-public.js"></script></main>')
    out.append(('atharha/index.html', _hp))
    _pp = shell('المنتجات', products)
    _pp = _pp.replace('</main>', '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script><script src="/atharha-public.js"></script></main>')
    out.append(('atharha/products.html', _pp))
    out.append(('atharha/about.html', shell('الحكاية', about)))
    out.append(('atharha/contact.html', shell('تواصل', contact)))
    out.append(('atharha/admin/index.html', admin_page()))
    out.append(('atharha/p.html', _shell_pub('منتج', 'p')))
    out.append(('atharha/a.html', _shell_pub('مقال', 'a')))
    out.append(('atharha/u.html', _shell_pub('الكاتب', 'u')))
    out.append(('atharha/p/index.html', _shell_pub('منتج', 'p')))
    out.append(('atharha/a/index.html', _shell_pub('مقال', 'a')))
    out.append(('atharha/u/index.html', _shell_pub('الكاتب', 'u')))
    return out


def admin_page():
    body = """
<div id="admin"><p class="lead">بتحميل لوحة التحكم…</p></div>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="/atharha-admin.js"></script>"""
    return shell('لوحة التحكم', body)


def _shell_pub(title, kind):
    body = """
<div id="pub"><p class="lead">بتحميل…</p></div>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="/atharha-public.js"></script>"""
    return shell(title, body)


def redirects():
    """Rewrites so a product, article or author gets its own clean link."""
    return ['/atharha/admin  /atharha/admin/index.html  200']
