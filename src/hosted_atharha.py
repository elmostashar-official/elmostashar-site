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
</style></head><body>
<header class="site"><div class="wrap bar">
  <a class="logo" href="{root}index.html"><span class="mark">أثرها</span>{E(NAME)}</a>
  <nav>{nav}</nav>
</div></header>
<main><div class="wrap">{body}</div></main>
<footer class="site"><div class="wrap">
  <p>{E(NAME)} - موقع مستضاف على بنية المستشار. <a href="/ar/store/">المتجر</a></p>
</div></footer>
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
</section>'''
    products = f'''
<h1>المنتجات <span class="badge">{E(PH)}</span></h1>
<p class="lead">كل الكروت دي مبدئية. لما تبعتلنا القائمة الحقيقية (اسم، وصف، سعر، صورة) بنستبدلها ونربطها بصفحة البيع على المتجر.</p>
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
    out.append(('atharha/index.html', shell('الرئيسية', home)))
    out.append(('atharha/products.html', shell('المنتجات', products)))
    out.append(('atharha/about.html', shell('الحكاية', about)))
    out.append(('atharha/contact.html', shell('تواصل', contact)))
    return out
