#!/usr/bin/env python3
# Builds the public pages of أكاديمية د. مصطفى محمود into academy/public/.
# Content source: academy/content/questions.json (recovered from the old app).
import json, io, os

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'public')
DATA = json.load(io.open(os.path.join(ROOT, 'content', 'questions.json'), encoding='utf-8'))
APP = '/login/'
ADMIN_LOGIN = '/admin/login/'
WA = 'https://wa.me/201146681064'
MAIN = ''

LESSONS = DATA['lessonsData']
MONTHS = DATA['expectedExamQuestions']
BANKS = DATA['questionsDB']
TOTAL_Q = (len(DATA['paidExamQuestions']) + sum(len(l.get('questions') or []) for l in LESSONS)
           + sum(len(v) for v in BANKS.values()) + len(DATA['englishQuestions'])
           + len(DATA['frenchQuestions']) + len(DATA['computerQuestions']))

CSS = '''
:root{--bg:#f4f6fb;--ink:#0b1020;--mut:#5a6480;--navy:#0b1020;--gold:#c9a227;--link:#1a4f8a;--card:#fff;--line:rgba(11,16,32,.12);--shadow:0 10px 30px rgba(11,16,32,.10)}
[data-theme=dark]{--bg:#070b16;--ink:#eef2ff;--mut:#a3adc9;--card:#101a2e;--line:rgba(255,255,255,.14);--link:#8fb8f0;--shadow:0 12px 34px rgba(0,0,0,.5)}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;line-height:1.85;-webkit-font-smoothing:antialiased}
a{color:var(--link)}
.wrap{max-width:1040px;margin:auto;padding:0 1rem 3rem}
header{position:sticky;top:0;z-index:9;background:var(--card);border-bottom:1px solid var(--line)}
.bar{max-width:1040px;margin:auto;display:flex;align-items:center;gap:.7rem;padding:.55rem 1rem}
.logo{display:flex;align-items:center;gap:.5rem;font-weight:800;text-decoration:none;color:var(--ink)}
.mark{width:34px;height:34px;border-radius:10px;background:var(--navy);color:var(--gold);display:grid;place-items:center;font-weight:800}
nav{margin-inline-start:auto;display:flex;gap:.2rem;flex-wrap:wrap;align-items:center}
nav a{font-size:.92rem;text-decoration:none;color:var(--ink);padding:.3rem .6rem;border-radius:999px}
nav a:hover{background:var(--line)}
button.thm{font:inherit;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:.25rem .7rem;cursor:pointer}
.hero{padding:2.6rem 0 1rem;text-align:center}
.hero h1{font-size:clamp(1.8rem,4.6vw,2.7rem);margin:.2rem 0 .5rem;line-height:1.35}
.hero p{color:var(--mut);margin:.3rem auto;max-width:44rem}
.cta{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin:1.3rem 0 .4rem}
.btn{display:inline-block;text-decoration:none;border-radius:14px;padding:.75rem 1.25rem;font-weight:700;box-shadow:var(--shadow)}
.btn.primary{background:var(--navy);color:#fff}
.btn.ghost{background:var(--card);color:var(--ink);border:1px solid var(--line)}
.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:.7rem;margin:1.6rem 0}
@media(min-width:720px){.stats{grid-template-columns:repeat(4,1fr)}}
.stat{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:.9rem;text-align:center;box-shadow:var(--shadow)}
.stat b{display:block;font-size:1.5rem;color:var(--gold)}
.stat span{font-size:.85rem;color:var(--mut)}
h2{font-size:1.3rem;margin:2.2rem 0 .7rem}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow);padding:1rem 1.2rem}
.grid{display:grid;gap:.8rem;grid-template-columns:1fr}
@media(min-width:760px){.grid{grid-template-columns:1fr 1fr}}
.lesson{display:flex;gap:.8rem;align-items:flex-start}
.num{flex:0 0 auto;width:2rem;height:2rem;border-radius:50%;background:var(--navy);color:var(--gold);display:grid;place-items:center;font-weight:700;font-size:.9rem}
.lesson h3{margin:0;font-size:1rem;line-height:1.5}
.lesson p{margin:.1rem 0 0;color:var(--mut);font-size:.86rem}
ol.plain{margin:0;padding-inline-start:1.2rem}
footer{border-top:1px solid var(--line);margin-top:3rem;padding:1.3rem 1rem 2rem;text-align:center;color:var(--mut);font-size:.9rem}
.credit{display:inline-flex;align-items:center;gap:.4rem;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:.3rem .8rem;margin-top:.5rem;color:var(--ink)}
.credit b{color:var(--gold)}
h2.sec{scroll-margin-top:4rem}
.legal p,.legal li{font-size:.95rem}
'''


EXTRA = """
.mut{color:var(--mut)}.ok{color:#1c7c3a}.bad{color:#b3261e}
.note{margin:.6rem 0;min-height:1.4em;font-weight:600}
.narrow{max-width:420px;margin:2rem auto}
label{display:block;margin:.6rem 0 .2rem;font-weight:600;font-size:.92rem}
input,select{width:100%;font:inherit;padding:.6rem .8rem;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink)}
button.main{font:inherit;width:100%;margin-top:1rem;padding:.75rem;border:0;border-radius:14px;background:var(--navy);color:#fff;font-weight:700;cursor:pointer}
button.main:disabled{opacity:.6}
.tabs{display:flex;gap:.4rem;margin-bottom:.6rem}.tab{flex:1;font:inherit;padding:.5rem;border:1px solid var(--line);border-radius:12px;background:transparent;color:var(--ink);cursor:pointer}.tab.on{background:var(--navy);color:#fff}
.linkbtn{font:inherit;background:none;border:0;color:var(--link);cursor:pointer;padding:.4rem 0;text-decoration:underline}
.lbtn{display:block;width:100%;text-align:start;font:inherit;padding:.5rem .8rem;margin:.25rem 0;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);cursor:pointer}
.sm{font:inherit;font-size:.82rem;padding:.2rem .6rem;margin-inline-end:.3rem;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink);cursor:pointer}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{text-align:start;padding:.45rem .5rem;border-bottom:1px solid var(--line)}
.row{display:flex;gap:.5rem;flex-wrap:wrap}.row>*{flex:1 1 160px;width:auto}.row button{flex:0 0 auto}
"""

HEAD = '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:locale" content="ar_AR">
<meta name="theme-color" content="#0b1020">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>try{{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<style>{css}</style></head><body>
<header><div class="bar">
<a class="logo" href="/"><span class="mark">م</span><span>أكاديمية د. مصطفى محمود</span></a>
<nav><a href="/lessons/">الدروس</a><a href="/exams/">الاختبارات</a><a href="/legal/">القانونية</a><a href="{app}" rel="noopener">دخول الطلبة</a><button class="thm" type="button" onclick="var d=document.documentElement,t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;try{{localStorage.setItem('theme',t)}}catch(e){{}}">🌙</button></nav>
</div></header>
<main class="wrap">'''

FOOT = '''</main><footer>
<p style="margin:.2rem 0"><a href="/lessons/">الدروس</a> · <a href="/exams/">الاختبارات</a> · <a href="/legal/">حقوق الملكية والخصوصية والشروط</a> · <a href="{app}" rel="noopener">دخول الطلبة</a></p>
<p style="margin:.6rem 0 0"><a class="credit" href="/" dir="ltr">Powered by <b>المستشار</b></a></p>
<p style="margin:.5rem 0 0;font-size:.82rem">أكاديمية د. مصطفى محمود، منصة علمية وتعليمية لطلبة الحقوق.</p>
</footer><script defer src="https://mmacademy-stats.pages.dev/b.js"></script></body></html>'''

def page(path, title, desc, body):
    out = HEAD.format(title=title, desc=desc, css=CSS + EXTRA, app=APP)
    if path.split('/')[0] in ('login', 'student', 'admin') or path == '404.html':
        out = out.replace('<meta name="theme-color"', '<meta name="robots" content="noindex"><meta name="theme-color"', 1)
    out += body + FOOT.format(app=APP, main=MAIN)
    dest = os.path.join(OUT, path)
    d = os.path.dirname(dest)
    if d:
        os.makedirs(d, exist_ok=True)
    io.open(dest, 'w', encoding='utf-8').write(out)

def lesson_card(i, l):
    t = (l.get('title') or '').replace('&', '&amp;').replace('<', '&lt;')
    n = len(l.get('questions') or [])
    return ('<div class="card lesson"><div class="num">%d</div><div><h3>%s</h3>'
            '<p>%d سؤال</p></div></div>' % (i, t, n))

home = ['<section class="hero">',
        '<h1>أكاديمية د. مصطفى محمود</h1>',
        '<p>منصة علمية وتعليمية لطلبة الحقوق: دروس المعادلة الفرنسية، وبنوك أسئلة، وامتحانات الشهور، واختبارات تفاعلية بتصحيح فوري.</p>',
        '<div class="cta"><a class="btn primary" href="%s" rel="noopener">دخول الطلبة</a>'
        '<a class="btn ghost" href="/lessons/">الدروس</a>'
        '<a class="btn ghost" href="/exams/">الاختبارات</a></div>' % APP,
        '</section>',
        '<div class="stats">',
        '<div class="stat"><b>%d</b><span>درس</span></div>' % len(LESSONS),
        '<div class="stat"><b>%d</b><span>سؤال</span></div>' % TOTAL_Q,
        '<div class="stat"><b>%d</b><span>امتحان شهور</span></div>' % len(MONTHS),
        '<div class="stat"><b>3</b><span>مسارات: فرنساوي وإنجليزي وكمبيوتر</span></div>',
        '</div>',
        '<h2>الدروس</h2><div class="grid">']
for i, l in enumerate(LESSONS, 1):
    home.append(lesson_card(i, l))
home.append('</div><p style="margin:.8rem 0"><a href="/lessons/">كل الدروس</a></p>')

home.append('<h2>الاختبارات</h2><div class="card"><ol class="plain">')
for k in MONTHS:
    home.append('<li>امتحان شهر %s</li>' % k.replace('month', ''))
home.append('<li>بنك صح وغلط (%d سؤال)</li>' % len(BANKS.get('صح وغلط', [])))
home.append('<li>بنك الاختيار من متعدد (%d سؤال)</li>' % len(BANKS.get('اختياري', [])))
home.append('<li>الامتحانات التكميلية بالجامعات المصرية</li></ol>'
            '<p style="margin:.6rem 0 0"><a href="/exams/">تفاصيل الاختبارات</a></p></div>')

home.append('<h2>تواصل</h2><div class="card"><p style="margin:0">للاستفسار عن الاشتراك أو كود الدخول: '
            '<a href="%s" rel="noopener">واتساب الأكاديمية</a>.</p></div>' % WA)
page('index.html', 'أكاديمية د. مصطفى محمود | دروس المعادلة الفرنسية وامتحانات الشهور',
     'أكاديمية د. مصطفى محمود: دروس المعادلة الفرنسية لطلبة الحقوق، بنوك أسئلة، امتحانات الشهور ١ و٤ و٧ و١١، واختبارات تفاعلية.',
     '\n'.join(home))

les = ['<section class="hero"><h1>الدروس</h1><p>%d درس في المعادلة الفرنسية، وكل درس وراه أسئلته.</p></section>' % len(LESSONS), '<div class="grid">']
for i, l in enumerate(LESSONS, 1):
    les.append(lesson_card(i, l))
les.append('</div>')
page('lessons/index.html', 'الدروس | أكاديمية د. مصطفى محمود',
     'دروس المعادلة الفرنسية لطلبة الحقوق: %d درساً مع أسئلة كل درس.' % len(LESSONS), '\n'.join(les))

ex = ['<section class="hero"><h1>الاختبارات</h1><p>امتحانات الشهور الرسمية، وبنوك الأسئلة، والامتحانات التكميلية.</p></section>',
      '<h2>امتحانات الشهور</h2><div class="grid">']
for k, v in MONTHS.items():
    n = len(v) if isinstance(v, (list, dict)) else 0
    ex.append('<div class="card"><h3 style="margin:0;font-size:1rem">امتحان شهر %s</h3><p style="margin:.2rem 0 0;color:var(--mut);font-size:.86rem">%d مجموعة أسئلة</p></div>'
              % (k.replace('month', ''), n))
ex.append('</div><h2>بنوك الأسئلة</h2><div class="card"><table style="width:100%;border-collapse:collapse">')
for name, items in BANKS.items():
    ex.append('<tr><td style="padding:.5rem .2rem;border-bottom:1px solid var(--line)">%s</td><td style="padding:.5rem .2rem;border-bottom:1px solid var(--line);text-align:end">%d سؤال</td></tr>'
              % (name, len(items)))
for name, items in (('فرنساوي', DATA['frenchQuestions']), ('إنجليزي', DATA['englishQuestions']), ('كمبيوتر', DATA['computerQuestions'])):
    ex.append('<tr><td style="padding:.5rem .2rem;border-bottom:1px solid var(--line)">مسار %s</td><td style="padding:.5rem .2rem;border-bottom:1px solid var(--line);text-align:end">%d سؤال</td></tr>'
              % (name, len(items)))
ex.append('</table></div>')
ex.append('<h2>الامتحانات التكميلية</h2><div class="card"><p style="margin:0">نماذج الامتحانات التكميلية بالجامعات المصرية (%d سؤال) متاحة من داخل المنصة.</p></div>' % len(DATA['paidExamQuestions']))
ex.append('<p style="margin:1.2rem 0"><a class="btn primary" href="%s" rel="noopener">ابدأ الاختبار من المنصة</a></p>' % APP)
page('exams/index.html', 'الاختبارات | أكاديمية د. مصطفى محمود',
     'امتحانات الشهور ١ و٤ و٧ و١١، بنوك صح وغلط واختيار من متعدد، وامتحانات تكميلية لطلبة الحقوق.', '\n'.join(ex))

lg = ['<section class="hero"><h1>حقوق الملكية والخصوصية والشروط</h1><p>الصفحات القانونية للأكاديمية.</p></section>',
      '<div class="card legal">',
      '<h2 class="sec" id="copyright">حقوق الملكية</h2>',
      '<p>كل المحتوى المنشور في أكاديمية د. مصطفى محمود، من دروس وأسئلة وامتحانات وشروحات، ملك لأكاديمية د. مصطفى محمود. '
      'ممنوع نسخه أو إعادة نشره أو بيعه أو استخدامه في دورات أو منصات تانية من غير إذن مكتوب. '
      'الاستخدام المسموح هو المذاكرة الشخصية للطالب المشترك.</p>',
      '<h2 class="sec" id="privacy">سياسة الخصوصية</h2>',
      '<p>اللي بنجمعه: رقم الموبايل اللي بتسجل بيه، والاسم والجامعة والفرقة اللي بتكتبها في ملفك، ونتايجك وتقدمك في الدروس والاختبارات. '
      'البيانات دي بتتخزن في قاعدة بيانات الأكاديمية، وبتستخدم لتشغيل حسابك، وحساب نتيجتك، وعرض ترتيبك في لوحة المتصدرين.</p>',
      '<p>مش بنبيع بياناتك ومش بنشاركها مع جهات إعلانية. الوصول لبياناتك مقصور على إدارة الأكاديمية. '
      'لو عايز تحذف حسابك أو تعرف اللي متخزن عنك، كلّمنا على واتساب الأكاديمية وهننفذ الطلب.</p>',
      '<h2 class="sec" id="terms">شروط الخدمة</h2>',
      '<p>الحساب شخصي، وكود الدخول بيستخدم لطالب واحد بس وممنوع مشاركته. '
      'أي محاولة للتلاعب في النتايج أو لوحة المتصدرين أو استخدام أكواد مش بتاعتك بتعرض الحساب للتوقف.</p>',
      '<p>المحتوى تعليمي وبيتحدث، ومفيش ضمان إنه يغطي كل سؤال في امتحان معين. '
      'بنحاول نصحح أي خطأ بسرعة، ولو لقيت خطأ في سؤال كلّمنا.</p>',
      '<p style="color:var(--mut);font-size:.88rem">آخر تحديث: ٤ ديسمبر ٢٠٢٦.</p>',
      '</div>',
      '<div class="card"><p style="margin:0">للاستفسار: <a href="%s" rel="noopener">واتساب الأكاديمية</a>.</p></div>' % WA]
page('legal/index.html', 'حقوق الملكية والخصوصية والشروط | أكاديمية د. مصطفى محمود',
     'حقوق الملكية وسياسة الخصوصية وشروط الخدمة في أكاديمية د. مصطفى محمود.', '\n'.join(lg))

io.open(os.path.join(OUT, 'robots.txt'), 'w', encoding='utf-8').write('User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://mostafa-mahmoud-academy.web.app/sitemap.xml\n')
print('total questions:', TOTAL_Q, 'lessons:', len(LESSONS))


# ---- 404 page (Arabic) and sitemap ----
nf = ['<section class="hero"><h1>الصفحة غير موجودة</h1>',
      '<p>اللينك اللي فتحته مش موجود أو اتغيّر. ارجع للرئيسية أو اختار من اللي تحت.</p></section>',
      '<div class="cta"><a class="btn primary" href="/">الرئيسية</a>'
      '<a class="btn ghost" href="/lessons/">الدروس</a>'
      '<a class="btn ghost" href="/exams/">الاختبارات</a>'
      '<a class="btn ghost" href="/login/">تسجيل الطلاب</a></div>']
page('404.html', 'الصفحة غير موجودة | أكاديمية د. مصطفى محمود',
     'الصفحة المطلوبة غير موجودة.', '\n'.join(nf))

SITE = 'https://mostafa-mahmoud-academy.web.app'
urls = ['/', '/lessons/', '/exams/', '/legal/']
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u in urls:
    sm.append('  <url><loc>%s%s</loc></url>' % (SITE, u))
sm.append('</urlset>')
io.open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')

# ---- accounts, student area, admin panel (client side, Firebase REST) ----
import shutil
STATIC = os.path.join(ROOT, 'static')
for f in os.listdir(STATIC):
    shutil.copy(os.path.join(STATIC, f), os.path.join(OUT, f))
SC = lambda *n: ''.join('<script src="/%s.js" defer></script>' % x for x in n)
page('login/index.html', 'تسجيل الطلاب | أكاديمية د. مصطفى محمود', 'تسجيل حساب جديد لطلبة الأكاديمية أو الدخول بحساب موجود.',
 '<div class="card narrow"><h1 style="margin:0 0 .5rem;font-size:1.4rem">تسجيل الطلاب</h1>'
 '<div class="tabs"><button class="tab on" id="t-in" type="button">دخول</button><button class="tab" id="t-up" type="button">حساب جديد</button></div>'
 '<form id="f" autocomplete="on"><div id="name-row" style="display:none"><label for="name">الاسم</label><input id="name" autocomplete="name"></div>'
 '<label for="email">البريد الإلكتروني</label><input id="email" type="email" dir="ltr" autocomplete="email" required>'
 '<div id="pw-row"><label for="pw">كلمة المرور</label><input id="pw" type="password" dir="ltr" autocomplete="current-password" required minlength="6"></div>'
 '<button class="main" id="go" type="submit">دخول</button></form><p id="msg" class="note"></p>'
 '<button class="linkbtn" id="forgot" type="button">نسيت كلمة المرور؟</button>'
 '<p class="mut" style="font-size:.88rem;margin:.4rem 0 0">الاشتراك يتم بعد الدفع خارج الموقع، ثم يصلك كود تفعيل من الأكاديمية. للاستفسار: <a href="%s" rel="noopener">واتساب</a>.</p></div>%s' % (WA, SC('app','login')))
page('student/index.html', 'منطقة الطالب | أكاديمية د. مصطفى محمود', 'دروس الطالب المشترك.',
 '<section class="hero" style="padding-bottom:.5rem"><h1 style="font-size:1.6rem">منطقة الطالب</h1><p><span id="who"></span> · <button class="linkbtn" id="out" type="button">تسجيل الخروج</button></p></section>'
 '<p id="msg" class="note"></p>'
 '<div id="verify" class="card" style="display:none;margin-bottom:.8rem"><p style="margin:0 0 .4rem">أكّد بريدك الإلكتروني ليفتح اشتراكك تلقائياً لو الأكاديمية سجلتك كمدفوع.</p><button class="sm" id="vbtn" type="button">إرسال رابط التأكيد</button></div>'
 '<div id="redeem" class="card" style="margin-bottom:.8rem"><h3 style="margin:0 0 .3rem">عندك كود تفعيل؟</h3><form id="rf" class="row"><input id="code" dir="ltr" placeholder="XXXX-XXXX-XXXX" autocomplete="off"><button class="sm" type="submit">تفعيل</button></form></div>'
 '<div id="courses" class="grid" style="grid-template-columns:1fr"></div>' + SC('app','student'))
page('admin/index.html', 'لوحة الإدارة | أكاديمية د. مصطفى محمود', 'لوحة إدارة الأكاديمية.',
 '<section class="hero" style="padding-bottom:.5rem"><h1 style="font-size:1.6rem">لوحة الإدارة</h1><p><button class="linkbtn" id="out" type="button">تسجيل الخروج</button></p></section><p id="msg" class="note"></p>'
 '<div id="app" style="display:none">'
 '<h2>الطلبة <span id="cnt" class="mut" style="font-size:.9rem"></span></h2><div class="card tw"><table><thead><tr><th>الاسم</th><th>البريد</th><th>الدفع</th><th>الدورة</th><th></th></tr></thead><tbody id="stb"></tbody></table></div>'
 '<h2>الدورة</h2><div class="card"><select id="course"></select></div>'
 '<h2>تحديد بريد كمدفوع (بدون كود)</h2><div class="card"><form id="pf" class="row"><input id="pemail" type="email" dir="ltr" placeholder="student@email.com"><button class="sm" type="submit">تحديد كمدفوع</button></form><div class="tw"><table><tbody id="ptb"></tbody></table></div></div>'
 '<h2>أكواد التفعيل</h2><div class="card"><div class="row"><input id="note" placeholder="ملاحظة (اسم الطالب)"><button class="sm" id="gen" type="button">إنشاء كود جديد</button></div>'
 '<div class="tw"><table><thead><tr><th>الكود</th><th>الدورة</th><th>ملاحظة</th><th>الحالة</th><th></th></tr></thead><tbody id="ctb"></tbody></table></div></div>'
 '<h2>المحتوى</h2><div class="card"><form id="cf" class="row"><input id="ctitle" placeholder="اسم دورة جديدة"><button class="sm" type="submit">إضافة دورة</button></form></div>'
 '<div class="card" style="margin-top:.6rem"><form id="lf"><div class="row"><input id="ltitle" placeholder="عنوان الدرس"><input id="lurl" dir="ltr" placeholder="https://..."></div><button class="sm" style="margin-top:.6rem" type="submit">إضافة درس للدورة المختارة</button></form></div>'
 '</div>' + SC('app','admin'))


# ---- admin login: separate route, separate design, standalone shell, no links to or from the student screens ----
ADMIN_SRC = os.path.join(ROOT, 'pages', 'admin-login.html')
os.makedirs(os.path.join(OUT, 'admin', 'login'), exist_ok=True)
shutil.copy(ADMIN_SRC, os.path.join(OUT, 'admin', 'login', 'index.html'))
