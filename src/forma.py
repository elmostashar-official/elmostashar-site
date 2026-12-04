# -*- coding: utf-8 -*-
"""المستشار فورم: our own Google Forms, a standalone product on the platform.

Anyone with a المستشار account creates a form (fields, required/optional), gets a
shareable link, and collects responses. Data lives in Supabase (forms + form_responses
tables, RLS: public fill for accepting forms, owner-only manage). Mobile-first Arabic.

Pages:
  /ar/forma/          landing + my forms dashboard (auth)
  /ar/forma/build/    form builder (auth; ?s=<slug> edits an existing form)
  /ar/forma/f/        public fill page (?s=<slug>), no account needed
  /ar/forma/r/        responses viewer + CSV export (auth, owner)
"""

HEAD = '''<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0f3d3e">
'''

CSS = '''
:root{--brand:#0f3d3e;--gold:#e8c26a;--bg:#f6f4ee;--ink:#1d2323;--muted:#6c7573;--line:#e2ddd0}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif;min-height:100dvh}
header{background:var(--brand);color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px;padding-top:calc(10px + env(safe-area-inset-top))}
header .logo{width:34px;height:34px;border-radius:10px;background:#123f40;display:grid;place-items:center;color:var(--gold);font-weight:800}
header h1{font-size:1rem;margin:0;font-weight:700}
header h1 small{font-weight:400;opacity:.8}
header .sp{flex:1}
header a,header button{color:#fff;background:rgba(255,255,255,.14);border:0;border-radius:999px;padding:7px 12px;font:inherit;font-size:.82rem;text-decoration:none;cursor:pointer}
main{max-width:760px;margin:0 auto;padding:14px 12px 40px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin:0 0 14px}
.card h2{margin:.1em 0 .6em;font-size:1.05rem}
label{display:block;font-size:.85rem;color:var(--muted);margin:10px 0}
input[type=text],input[type=email],input[type=password],input[type=number],input[type=tel],input[type=date],textarea,select{display:block;width:100%;margin-top:6px;padding:11px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff;color:var(--ink)}
textarea{min-height:80px;resize:vertical}
.btn{background:var(--brand);color:#fff;border:0;border-radius:999px;padding:11px 18px;font:inherit;cursor:pointer;text-decoration:none;display:inline-block}
.btn.ghost{background:#fff;color:var(--brand);border:1px solid var(--line)}
.btn.small{padding:7px 12px;font-size:.82rem}
.btn.danger{background:#fff;color:#8a2b2b;border:1px solid #e6b9b9}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.note{font-size:.85rem;color:var(--muted);line-height:1.8}
.err{color:#8a2b2b;font-size:.85rem}
.ok{color:#1e6b3a;font-size:.85rem}
.hero{text-align:center;padding:26px 10px 6px}
.hero h2{font-size:1.5rem;margin:.2em 0}
.hero p{color:var(--muted);line-height:1.9;max-width:520px;margin:0 auto}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}
.step{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px;text-align:center}
.step b{display:block;margin-bottom:6px}
.step .n{width:30px;height:30px;border-radius:50%;background:var(--brand);color:var(--gold);display:grid;place-items:center;margin:0 auto 8px;font-weight:800}
.fitem{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:10px}
.fitem h3{margin:0 0 4px;font-size:1rem}
.fitem .meta{font-size:.8rem;color:var(--muted)}
.fitem .link{direction:ltr;text-align:left;font-size:.78rem;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:6px 8px;margin-top:8px;word-break:break-all}
.field-edit{border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:10px;background:#fbfaf6}
.field-edit .top{display:flex;gap:8px;align-items:center}
.field-edit .top input{flex:1;margin-top:0}
.field-edit .tools{display:flex;gap:4px}
.field-edit .tools button{border:1px solid var(--line);background:#fff;border-radius:8px;padding:6px 9px;cursor:pointer;font:inherit}
.q{margin-bottom:14px}
.q .lab{font-weight:600;margin-bottom:6px;line-height:1.7}
.q .req{color:#8a2b2b}
.choice{display:flex;gap:8px;align-items:center;margin:6px 0;font-size:.95rem}
.choice input{width:auto;margin:0}
table.resp{width:100%;border-collapse:collapse;font-size:.85rem;background:#fff}
table.resp th,table.resp td{border:1px solid var(--line);padding:8px 10px;text-align:right;vertical-align:top}
table.resp th{background:var(--bg)}
.respwrap{overflow-x:auto;border-radius:12px}
.pill{display:inline-block;border-radius:999px;padding:2px 10px;font-size:.75rem}
.pill.on{background:#e4f2e8;color:#1e6b3a}
.pill.off{background:#fbe9e9;color:#8a2b2b}
[hidden]{display:none!important}
'''


def _page(title, desc, page_name, body):
    return '''<!doctype html>
<html lang="ar" dir="rtl"><head>''' + HEAD + '''
<title>''' + title + '''</title>
<meta name="description" content="''' + desc + '''">
<style>''' + CSS + '''</style></head>
<body data-page="''' + page_name + '''">
<header>
  <div class="logo">م</div><h1>المستشار <small>فورم</small></h1><div class="sp"></div>
  <a href="/ar/forma/">فورم</a>
  <a href="/ar/">الموقع</a>
</header>
<main>
''' + body + '''
</main>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>window.FORMA_PAGE="''' + page_name + '''";</script>
<script src="/forma.js"></script>
</body></html>'''


GATE = '''
<div id="gate" hidden>
  <div class="card"><h2>ادخل بحساب المستشار</h2>
  <form id="gate-form">
    <label>البريد الإلكتروني<input id="g-email" type="email" autocomplete="email" required></label>
    <label>كلمة المرور<input id="g-pw" type="password" minlength="8" autocomplete="current-password" required></label>
    <div class="row"><button class="btn" type="submit">دخول</button><button class="btn ghost" type="button" id="g-up">حساب جديد</button></div>
  </form>
  <p class="note" id="g-msg"></p>
  <p class="note">نفس حساب المستشار اللي على الموقع والمحادثة. بالدخول أو التسجيل بتوافق على <a href="/ar/terms-privacy/">الشروط وسياسة الخصوصية</a>.</p></div>
</div>
<div id="wait" hidden>
  <div class="card"><h2>أنت في قائمة الانتظار</h2>
  <p class="note">إنشاء النماذج لسه بتفتح لمجموعة صغيرة. حسابك اتسجل، وهنبعتلك أول ما دورك يجي.</p>
  <p><a class="btn" href="/ar/forma/">رجوع</a></p></div>
</div>
'''


def index():
    body = '''
<div class="hero">
  <h2>المستشار فورم</h2>
  <p>اعمل نموذجك في دقيقة: تسجيل طلاب، استبيان، طلبات، أي حاجة. خد لينك تشاركه، والردود توصلك هنا وتنزّلها Excel.</p>
</div>
<div class="steps">
  <div class="step"><div class="n">١</div><b>اعمل النموذج</b><span class="note">عنوان وأسئلة بأنواعها</span></div>
  <div class="step"><div class="n">٢</div><b>شارك اللينك</b><span class="note">أي حد يملاه من موبايله</span></div>
  <div class="step"><div class="n">٣</div><b>تابع الردود</b><span class="note">شوفها ونزّلها CSV</span></div>
</div>
<div id="anon" hidden>
  <div class="card" style="text-align:center"><h2>ابدأ دلوقتي</h2>
  <p class="note">محتاج حساب المستشار عشان تعمل نماذج وتشوف ردودها. الدخول مجاني.</p>
  <p><button class="btn" id="anon-in" type="button">دخول / حساب جديد</button></p></div>
</div>
<div id="mine" hidden>
  <div class="row" style="justify-content:space-between;margin:4px 0 12px">
    <h2 style="margin:0;font-size:1.15rem">نماذجي</h2>
    <a class="btn" href="/ar/forma/build/">+ نموذج جديد</a>
  </div>
  <div id="flist"></div>
  <p class="note" id="fempty" hidden>لسه مفيش نماذج. اعمل أول نموذج من الزر فوق.</p>
</div>
''' + GATE
    return _page('المستشار فورم | اعمل نموذجك وشاركه', 'المستشار فورم: اعمل نماذج واستبيانات بلينك قابل للمشاركة، واجمع الردود ونزّلها.', 'index', body)


def build():
    body = GATE + '''
<div id="app" hidden>
  <div class="card">
    <h2 id="b-title">نموذج جديد</h2>
    <label>عنوان النموذج<input id="f-title" type="text" maxlength="140" placeholder="مثال: تسجيل طلاب المعادلات"></label>
    <label>وصف قصير (اختياري)<textarea id="f-desc" maxlength="600" placeholder="سطر يشرح الغرض من النموذج"></textarea></label>
  </div>
  <div class="card">
    <h2>الأسئلة</h2>
    <div id="fields"></div>
    <div class="row"><button class="btn ghost" type="button" id="add-f">+ سؤال جديد</button></div>
  </div>
  <div class="card">
    <div class="row">
      <button class="btn" type="button" id="save">حفظ النموذج</button>
      <span class="note" id="save-msg"></span>
    </div>
    <div id="done" hidden>
      <p class="ok">اتحفظ. ده اللينك اللي تشاركه:</p>
      <div class="fitem"><div class="link" id="share-link"></div>
      <div class="row"><button class="btn small" type="button" id="copy">نسخ اللينك</button>
      <a class="btn small ghost" id="open-f" href="#" target="_blank" rel="noopener">افتح النموذج</a>
      <a class="btn small ghost" id="open-r" href="#">الردود</a></div></div>
    </div>
  </div>
</div>
'''
    return _page('المستشار فورم | نموذج جديد', 'اعمل نموذج جديد على المستشار فورم.', 'build', body)


def fill():
    body = '''
<div id="load" class="card"><p class="note">بيحمّل…</p></div>
<div id="bad" hidden><div class="card"><h2>النموذج ده مش متاح</h2>
<p class="note">اللينك غلط، أو النموذج اتقفل. لو اللينك وصلك من حد، اسأله يتأكد منه.</p>
<p><a class="btn ghost" href="/ar/forma/">المستشار فورم</a></p></div></div>
<div id="wrap" hidden>
  <div class="card">
    <h2 id="ft"></h2>
    <p class="note" id="fd"></p>
  </div>
  <form id="theform"><div id="qs"></div>
  <div class="row"><button class="btn" type="submit">إرسال</button><span class="err" id="ferr"></span></div>
  </form>
</div>
<div id="thanks" hidden><div class="card" style="text-align:center">
  <h2>تمام، ردك وصل</h2>
  <p class="note">شكرًا ليك. صاحب النموذج هيشوف ردك فورًا.</p>
  <p id="again-p"><button class="btn ghost" type="button" id="again">ابعت رد تاني</button></p>
</div></div>
'''
    return _page('المستشار فورم | املأ النموذج', 'املأ النموذج وابعت ردك.', 'fill', body)


def responses():
    body = GATE + '''
<div id="app" hidden>
  <div class="card">
    <div class="row" style="justify-content:space-between">
      <div><h2 id="rt" style="margin:0"></h2><span class="note" id="rcount"></span></div>
      <span class="pill on" id="acc-pill"></span>
    </div>
    <div class="fitem"><div class="link" id="r-link"></div>
    <div class="row">
      <button class="btn small" type="button" id="r-copy">نسخ اللينك</button>
      <a class="btn small ghost" id="r-open" href="#" target="_blank" rel="noopener">افتح النموذج</a>
      <button class="btn small ghost" type="button" id="csv">تنزيل CSV</button>
      <button class="btn small danger" type="button" id="acc-toggle"></button>
    </div></div>
  </div>
  <div class="respwrap card" style="padding:0"><div id="rlist" style="padding:14px"></div></div>
</div>
'''
    return _page('المستشار فورم | الردود', 'ردود النموذج.', 'responses', body)
