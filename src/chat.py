# -*- coding: utf-8 -*-
"""المستشار chat: the mobile app experience (PWA). Chat screen with the site's own Supabase account.

Talks to the bots worker: POST /chat and GET /chat/history (bearer Supabase access token).
If that API is not answering, the screen says so in plain Arabic; it never fakes a reply.
"""


def page():
    return '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>المستشار | محادثة</title>
<meta name="theme-color" content="#0f3d3e">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="المستشار">
<meta name="description" content="محادثة المستشار: اسأل، ابعت ملف، أو سجّل صوتك.">
<style>
:root{--brand:#0f3d3e;--gold:#e8c26a;--bg:#f6f4ee;--ink:#1d2323;--muted:#6c7573;--line:#e2ddd0}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif;
 display:flex;flex-direction:column;height:100dvh;overscroll-behavior:none}
header{background:var(--brand);color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px;padding-top:calc(10px + env(safe-area-inset-top))}
header .logo{width:34px;height:34px;border-radius:10px;background:#123f40;display:grid;place-items:center;color:var(--gold);font-weight:800}
header h1{font-size:1rem;margin:0;font-weight:700}
header .sp{flex:1}
header a,header button{color:#fff;background:rgba(255,255,255,.14);border:0;border-radius:999px;padding:7px 12px;font:inherit;font-size:.82rem;text-decoration:none;cursor:pointer}
#msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.msg{max-width:84%;display:flex;flex-direction:column;gap:4px}
.msg.me{align-self:flex-start}
.msg.bot{align-self:flex-end}
.bub{background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px 14px;line-height:1.8;font-size:.95rem}
.msg.me .bub{background:var(--brand);color:#fff;border-color:var(--brand)}
.bub.err{background:#fbe9e9;border-color:#e6b9b9;color:#8a2b2b}
.bub.typing{color:var(--muted);font-size:.9rem}
.msg time{font-size:.7rem;color:var(--muted);align-self:flex-end}
.msg audio{max-width:220px}
.shot{max-width:220px;border-radius:12px;display:block}
#composer{display:flex;gap:8px;align-items:flex-end;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line)}
#txt{flex:1;resize:none;border:1px solid var(--line);border-radius:18px;padding:11px 14px;font:inherit;max-height:120px;min-height:44px;background:var(--bg)}
.ico{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:1.1rem;cursor:pointer;display:grid;place-items:center}
.ico.on{background:#fbe9e9;border-color:#e6b9b9}
#send{background:var(--brand);color:#fff;border-color:var(--brand)}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin:16px}
.card h2{margin:.1em 0 .6em;font-size:1.05rem}
.card label{display:block;font-size:.85rem;color:var(--muted);margin:10px 0}
.card input{display:block;width:100%;margin-top:6px;padding:11px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff}
.card .row{display:flex;gap:8px;margin-top:6px}
.btn{background:var(--brand);color:#fff;border:0;border-radius:999px;padding:11px 18px;font:inherit;cursor:pointer}
.btn.ghost{background:#fff;color:var(--brand);border:1px solid var(--line)}
.note{font-size:.85rem;color:var(--muted)}
#install{position:fixed;inset-inline:12px;bottom:calc(76px + env(safe-area-inset-bottom));background:var(--brand);color:#fff;border:0;border-radius:14px;padding:12px 16px;font:inherit;text-align:start;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.18)}
#install b{display:block;font-size:.95rem}
#install span{font-size:.8rem;opacity:.85}
#install-tip{margin:8px 12px 0;font-size:.8rem;color:var(--muted)}
[hidden]{display:none!important}
</style></head><body>
<header>
  <div class="logo">م</div><h1>المستشار</h1><div class="sp"></div>
  <a href="/ar/">الموقع</a>
  <button id="set-btn" type="button" aria-label="الإعدادات">⚙️</button>
  <button id="install-top" type="button" onclick="document.getElementById('install').hidden=false;document.getElementById('install-tip').hidden=false">ثبّت التطبيق</button>
</header>

<div id="wait" hidden>
  <div class="card"><h2>أنت في قائمة الانتظار</h2>
  <p class="note">المحادثة لسه بتفتح لمجموعة صغيرة. حسابك اتسجل، وهنبعتلك أول ما دورك يجي. تقدر تتصفح الموقع من هنا في الوقت الحالي.</p>
  <p><a class="btn" href="/ar/">الموقع</a></p></div>
</div>

<div id="consent" hidden>
  <div class="card"><h2>قبل ما تبدأ</h2>
  <p class="note">لازم توافق على الشروط وسياسة الخصوصية قبل أول رسالة. الأصل إن رسائلك وملفاتك بتتستخدم في تحسين المساعد بعد فلترة الحاجات الحساسة زي كلمات السر وأرقام الكروت والحسابات البنكية، وتقدر توقف ده من الإعدادات في أي وقت.</p>
  <p><a href="/ar/terms-privacy/" target="_blank" rel="noopener">اقرأ الشروط وسياسة الخصوصية</a></p>
  <label style="display:flex;gap:10px;align-items:flex-start;color:var(--ink)"><input id="agree" type="checkbox" style="width:auto;margin:4px 0 0"><span>قرأت الشروط وسياسة الخصوصية وموافق عليها</span></label>
  <p class="note" id="consent-msg"></p>
  <div class="row"><button class="btn" type="button" id="agree-btn">أوافق وأبدأ</button></div></div>
</div>

<div id="gate" hidden>
  <div class="card"><h2>ادخل عشان تبدأ المحادثة</h2>
  <form id="gate-form">
    <label>البريد الإلكتروني<input id="g-email" type="email" autocomplete="email" required></label>
    <label>كلمة المرور<input id="g-pw" type="password" minlength="8" autocomplete="current-password" required></label>
    <div class="row"><button class="btn" type="submit">دخول</button><button class="btn ghost" type="button" id="g-up">حساب جديد</button></div>
  </form>
  <p class="note" id="g-msg"></p>
  <p class="note">نفس حساب المستشار اللي على الموقع.</p>
  <p class="note">بالدخول أو التسجيل بتوافق على <a href="/ar/terms-privacy/">الشروط وسياسة الخصوصية</a>.</p></div>
</div>

<div id="app" style="display:flex;flex-direction:column;flex:1;min-height:0">
  <div id="msgs" aria-live="polite"></div>
  <form id="composer">
    <button class="ico" type="button" id="attach" title="إرفاق ملف" aria-label="إرفاق ملف">📎</button>
    <input id="file" type="file" hidden>
    <button class="ico" type="button" id="cam" title="صورة من الكاميرا" aria-label="صورة من الكاميرا">📷</button>
    <input id="photo" type="file" accept="image/*" capture="environment" hidden>
    <button class="ico" type="button" id="vid" title="فيديو من الكاميرا" aria-label="فيديو من الكاميرا">🎥</button>
    <input id="video" type="file" accept="video/*" capture="environment" hidden>
    <textarea id="txt" rows="1" placeholder="اكتب رسالتك…" aria-label="رسالة"></textarea>
    <button class="ico" type="button" id="mic" title="تسجيل صوت" aria-label="تسجيل صوت">🎙️</button>
    <button class="ico" type="submit" id="send" title="إرسال" aria-label="إرسال">➤</button>
  </form>
</div>

<button id="install" hidden type="button"><b>ثبّت المستشار على الشاشة الرئيسية</b><span>يفتح زي التطبيق، من غير شريط المتصفح</span></button>
<div id="settings" hidden style="position:fixed;inset:0;background:rgba(0,0,0,.4);display:grid;place-items:center;z-index:20">
  <div class="card" style="max-width:420px;margin:16px"><h2>إعدادات الخصوصية</h2>
  <label style="display:flex;gap:10px;align-items:flex-start;color:var(--ink)"><input id="optout" type="checkbox" checked style="width:auto;margin:6px 0 0"><span>استخدام بياناتي في تحسين المستشار<br><span class="note">مفعّل افتراضيًا. لو شلت العلامة، بياناتك بتتشال من مجموعة التدريب ومتتضافش ليها.</span></span></label>
  <p class="note" id="opt-msg"></p>
  <p><button class="btn ghost small" type="button" id="del-data">امسح بياناتي</button></p>
  <p class="note"><a href="/ar/terms-privacy/">الشروط وسياسة الخصوصية</a></p>
  <div class="row"><button class="btn" type="button" id="set-close">تمام</button></div></div>
</div>
<p id="install-tip" hidden>لو الزر مش ظاهر: من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».</p>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="/chat.js"></script>
<script defer src="https://elmostashar-stats.pages.dev/b.js"></script>
</body></html>'''


def offline():
    return '''<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>المستشار | بدون اتصال</title>
<body style="font-family:system-ui,Tahoma,sans-serif;background:#f6f4ee;color:#1d2323;text-align:center;padding:3rem 1.5rem">
<h1 style="color:#0f3d3e">مفيش اتصال</h1><p>افتح النت وجرّب تاني، وهتلاقي محادثتك زي ما هي.</p>
<p><a href="/ar/chat" style="color:#0f3d3e">إعادة المحاولة</a></p></body></html>'''


def manifest():
    return '''{
  "name": "المستشار",
  "short_name": "المستشار",
  "description": "محادثة المستشار: اسأل، ابعت ملف، أو سجّل صوتك.",
  "lang": "ar",
  "dir": "rtl",
  "start_url": "/ar/chat",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#f6f4ee",
  "theme_color": "#0f3d3e",
  "icons": [
    {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}'''


def sw():
    return '''/* المستشار service worker: an app shell that opens without a connection. */
const CACHE = 'ms-v3';
const SHELL = ['/ar/chat', '/ar/chat.html', '/offline.html', '/chat.js', '/icons/icon-192.png', '/icons/icon-512.png', '/manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' || url.pathname === '/chat.js' || url.pathname.startsWith('/atharha-')) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('/offline.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => m)));
});
'''
