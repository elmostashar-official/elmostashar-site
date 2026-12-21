# Analytics is not in the page head: src/static/consent.js loads it on every visit, no consent gate.
ANALYTICS_HTML = ''
import re
"""Builds the static site into public/. Run: python3 src/build.py"""
import json,os,html,shutil,urllib.parse as up
import sys; sys.path.insert(0,os.path.dirname(__file__))
from strings import *
from icons import *
from content import *
import store as ST
import laws as LW
import legal_roles as LR
import sellers as SL

STORE_ON = False  # the store is retired; flip to True to bring every store page back
import detail as DT
import hosted_atharha as ATH
import chat as CH
import account as AC
import ai as AI
from lang import LANGS
from legal import LEGAL, COOKIES
COOKIE_LBL={'ar':'ملفات تعريف الارتباط','en':'Cookies'}
from articles1 import A1
from articles2 import A2
from articles3 import A3
from articles4 import A4
from articles5 import A5
from articles6 import A6
from articles7 import A7
from articles8 import A8
from articles9 import A9
from articles10 import A10
from articles11 import A11
from articles12 import A12
from articles13 import A13
from articles14 import A14
from articles15 import A15
from articles16 import A16
from articles17 import A17
ARTICLES=A1+A2+A3+A4+A5+A6+A7+A8+A9+A10+A11+A12+A13+A14+A15+A16+A17
# auto-load any later parts (articles18.py, articles19.py, ...) so new content
# only needs a new file, not a build.py edit
import importlib as _il
_n=18
while True:
    try: ARTICLES+=getattr(_il.import_module(f'articles{_n}'),f'A{_n}')
    except ModuleNotFoundError: break
    _n+=1
# interleave for variety: newest-added first is decided by sequence number
for _n,_a in enumerate(ARTICLES):
    _a['seq']=_n; _a['aid']=_n+1
    # most articles are normalised to the archive date; a new one can keep its own
    _a['date']=_a.pop('date_override','2026-12-03')
CATS={'law':('القانون','شروحات وملخصات من مواد كلية الحقوق'),'study':('المذاكرة والتعلم','طرق مذاكرة وخطط مراجعة'),'nvda':('NVDA','قارئ الشاشة على ويندوز'),'jieshuo':('جي شو','قارئ الشاشة على أندرويد'),'android':('أندرويد','إعدادات ونصايح للموبايل'),'windows':('ويندوز','اختصارات وصيانة ونصايح'),'books':('الكتب','ملخصات ومراجعات'),'devices':('الأجهزة','مميزات وعيوب واختيار'),}
ART_LABEL={'ar':'مقالات','en':'Articles (in Arabic)'}
LATEST_LABEL={'ar':'آخر المحتوى','en':'Latest content'}
# Live feeds (YouTube channel + podcast RSS), fetched at build time with an on-disk cache fallback.
from feeds import youtube_videos, podcast_episodes
import telegram
YTV=youtube_videos()
PODS=podcast_episodes()
TGP=telegram.posts()
# Labels for the live-content furniture. Any language not listed falls back to English.
UPD_LBL={'ar':'آخر تحديث','en':'Last updated','fr':'Dernière mise à jour','it':'Ultimo aggiornamento','de':'Zuletzt aktualisiert','es':'Última actualización','fa':'آخرین به‌روزرسانی','sw':'Ilisasishwa mwisho','hi':'अंतिम अद्यतन','zh':'最后更新','ko':'최근 업데이트','uk':'Оновлено','ru':'Обновлено','ja':'最終更新'}
VTAG={'ar':'شورت','en':'Short','fa':'شورت','hi':'शॉर्ट','zh':'短视频','ko':'숏폼','uk':'Шортс','ru':'Шортс','ja':'ショート'}
VLINK={'ar':'شاهده على يوتيوب','en':'Watch on YouTube','fr':'Voir sur YouTube','it':'Guarda su YouTube','de':'Auf YouTube ansehen','es':'Ver en YouTube','fa':'در یوتیوب ببینید','sw':'Tazama kwenye YouTube','hi':'YouTube पर देखें','zh':'在 YouTube 观看','ko':'YouTube에서 보기','uk':'Дивитися на YouTube','ru':'Смотреть на YouTube','ja':'YouTube で見る'}
TG_FILES={'ar':'أحدث الملفات على تليجرام','en':'Latest files on Telegram','fr':'Derniers fichiers sur Telegram','it':'Ultimi file su Telegram','de':'Neueste Dateien auf Telegram','es':'Últimos archivos en Telegram','fa':'آخرین فایل‌ها در تلگرام','sw':'Faili za hivi karibuni kwenye Telegram','hi':'Telegram पर नई फ़ाइलें','zh':'Telegram 上的最新文件','ko':'Telegram 최신 파일','uk':'Нові файли в Telegram','ru':'Новые файлы в Telegram','ja':'Telegram の最新ファイル'}
TG_NEW={'ar':'ملف جديد على تليجرام','en':'New file on Telegram'}
# Newest item the live pulls actually carry, for the footer's "last updated" line.
_dates=[v.get('published','') for v in YTV]+[p.get('date','') for p in TGP]
UPD=max([d for d in _dates if d] or [''])[:10] or __import__('datetime').date.today().isoformat()
# Fingerprint of the live content. The refresh workflow deploys only when this
# changes, so a quiet two-hourly run costs nothing.
try:
    json.dump({'yt': (YTV[0]['id'] if YTV else ''), 'tg': (TGP[0].get('id') if TGP else 0),
               'videos': len(YTV), 'posts': len(TGP)},
              open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'content_version.json'), 'w', encoding='utf-8'),
              ensure_ascii=False)
except Exception as _exc:
    print('FEED-FALLBACK content_version:', _exc)
POSTS=[FB(p) for p in POSTS]
eps=[FB(e) for e in eps]
for _s in SECTIONS.values():
    _s['name']=FB(_s['name']); _s['intro']=FB(_s['intro'])
SOC=[(k,FB(n),u) for k,n,u in SOC]
CSOC=[(k,FB(n),u) for k,n,u in SOC[:-1]+MORE+SOC[-1:]]
RTL=lambda L: LANGS[L][1]=='rtl'
ARW=lambda L: '←' if RTL(L) else '→'
# Public contact address (owner decision 2026-12-08). Never print the private Gmail address.
EMAIL='elmostashar.official@proton.me'
EMAIL_LBL={'ar':'راسلنا على البريد الإلكتروني','en':'Email us','fr':'Écrivez-nous','it':'Scrivici','de':'Schreib uns','es':'Escríbenos','fa':'به ما ایمیل بزنید','sw':'Tutumie barua pepe','hi':'हमें ईमेल करें','zh':'给我们发邮件','ko':'이메일 보내기','uk':'Напишіть нам','ru':'Напишите нам','ja':'メールでお問い合わせ'}
BASE='https://elmostashar.pages.dev'
# Public origin used inside the exported JSON (products catalogue, article index).
PUB=os.environ.get('SITE_PUBLIC_ORIGIN','https://elmostashar.pages.dev')
OUT='public'
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
E=html.escape; [shutil.copy(p,OUT) for p in __import__('glob').glob('src/static/google*.html')]
shutil.copy('src/static/style.css',OUT); shutil.copy('src/static/app.js',OUT); shutil.copy('src/static/store.js',OUT); shutil.copy('src/static/account.js',OUT); shutil.copy('src/static/ai.js',OUT);shutil.copy('src/static/listen.js',OUT);shutil.copy('src/static/laws.js',OUT);shutil.copy('src/static/ads.js',OUT);
import os as _os
_os.makedirs(OUT+'/ar/library/books',exist_ok=True)
shutil.copy('src/static/library-books-ar.html',OUT+'/ar/library/books/index.html');
_os.makedirs(OUT+'/dl',exist_ok=True)
for _f in __import__('glob').glob('src/downloads/*.pdf'):
    shutil.copy(_f,OUT+'/dl')
_os.makedirs(OUT+'/covers',exist_ok=True)
for _f in __import__('glob').glob('src/covers/*.jpg'):
    shutil.copy(_f,OUT+'/covers')
for _f in ('detail.js','search.js','atharha-admin.js','atharha-public.js','boot.js','consent.js','consent.css','_headers'):
    shutil.copy('src/static/'+_f,OUT)
for _L in LANGS:
    try: _os.remove(OUT+f'/{_L}/store/books.html')
    except OSError: pass
shutil.copy('src/static/og.png',OUT)
import glob as _g, os as _os
_os.makedirs(OUT+'/laws',exist_ok=True)
for _f in _g.glob('src/laws/*.pdf'): shutil.copy(_f, OUT+'/laws/'+_os.path.basename(_f))
import hashlib
VER=hashlib.md5(b''.join(open('src/static/'+_n,'rb').read() for _n in ('style.css','app.js','consent.css','consent.js','boot.js','quiz.js'))).hexdigest()[:8]
PREFIX=os.environ.get('SITE_PREFIX','')
CREDIT={"ar":"تم التطوير بواسطة المستشار","en":"Developed by El Mostashar","fr":"Développé par El Mostashar","it":"Sviluppato da El Mostashar","de":"Entwickelt von El Mostashar","es":"Desarrollado por El Mostashar","fa":"توسعه‌یافته توسط المستشار","sw":"Imetengenezwa na El Mostashar","hi":"El Mostashar द्वारा विकसित","zh":"由 El Mostashar 开发","ko":"El Mostashar 개발","uk":"Розроблено El Mostashar","ru":"Разработано El Mostashar","ja":"開発:El Mostashar"}

def route(name):
    stem=name[:-5]
    if stem=='index': return ''
    if stem.startswith('year-'): return '/year/'+stem[5:]
    if stem.startswith('video-'): return '/video/'+stem[6:]
    if stem.startswith('ep') and stem[2:].isdigit(): return '/podcast/'+stem
    if stem.startswith('post-'): return '/blog/'+stem[5:]
    if stem.startswith('author-'): return '/author/'+stem[7:]
    if stem=='books': return '/library/books'
    if stem in ('apps','extensions','cart'): return '/store/'+stem
    if stem=='ai': return '/ai'
    if stem.startswith('p-'): return '/store/'+stem[2:]
    return '/'+stem
NOTICE_PRIV_AR=[('الحسابات والمحادثة','القراءة على الموقع من غير تسجيل. لو عملت حساب واستخدمت المحادثة أو المستشار فورم أو غيرهم، بنحفظ بريدك وبيانات حسابك والرسائل والملفات اللي بتبعتها.'),
('استخدام البيانات في التدريب','بياناتك مش بتتستخدم في تحسين المستشار إلا لو فعّلت الخيار «استخدام بياناتي في تحسين المستشار» بنفسك. الخيار مقفول افتراضيًا ومقفول حاليًا للجميع، واللي اتجمع قبل كده مش مستخدم في التدريب.'),
('الحفظ والمسح','بنحفظ البيانات لحد ٦ شهور وبعدها بتتمسح، وتقدر تطلب مسح بياناتك قبل كده من بوت التواصل أو من صفحة التواصل.'),
('النص الكامل','التفاصيل الكاملة والموافقة المطلوبة قبل أول رسالة في صفحة الشروط وسياسة الخصوصية: /ar/terms-privacy/')]
NOTICE_PRIV_EN=[('Accounts and chat','Reading the site needs no account. If you create an account and use the chat, the forms product or similar features, we store your email and account data and the messages and files you send. Full policy (Arabic): /ar/terms-privacy/'),
('Training use','Your data is not used to improve El Mostashar unless you switch on the option "استخدام بياناتي في تحسين المستشار" yourself. It is off by default and off for everyone right now, and nothing collected so far has been used for training.'),
('Retention','Data is kept for up to 6 months, and you can ask for deletion at any time.')]
NOTICE_TERMS_AR=[('الحسابات والخدمات التفاعلية','استخدام المحادثة والخدمات اللي بتحتاج حساب بيتطلب موافقتك على الشروط وسياسة الخصوصية في /ar/terms-privacy/ قبل أول رسالة.')]
NOTICE_TERMS_EN=[('Accounts and interactive services','Using the chat and other features that need an account requires you to accept the terms and privacy policy at /ar/terms-privacy/ (Arabic) before your first message.')]
def fn(name,L): return f'{PREFIX}/{L}{route(name)}'
def url_of(name,L):
    """Public URL for a page. The language home is a directory, so it keeps its slash:
    /ar answers 308 to /ar/, and a canonical that redirects gets dropped by search engines."""
    u=fn(name,L)
    return u+'/' if name=='index.html' and not u.endswith('/') else u
def write_at(L, path, content):
    """Write a page at an explicit path under /<L>/, e.g. /store/books/details/<slug>/."""
    p=OUT+f'/{L}'+path+('index.html' if path.endswith('/') else '')
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w',encoding='utf-8').write(content)
    return p

def write(L,name,content):
    p=OUT+f'/{L}'+(route(name) or '/index')+'.html'
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w',encoding='utf-8').write(content)
def page_html(L,name,title,body,desc=None,kind='website',ld=None,canon=None,alt_langs=None):
    t=T[L]; d=desc or BRAND[L]
    ck=fn('cookies.html',L) if L in ('ar','en') else '/en/cookies/'
    cklbl=COOKIE_LBL.get(L,'Cookies')
    nav=''.join(f'<a href="{fn(h,L)}">{x}</a>' for h,x in [('index.html',t['home']),('blog.html',t['blog']),('about.html',t['about']),('contact.html',t['contact']),('year-3.html',t['years']),('sections.html',t['sectionslabel']),('library.html',t['lib']),('videos.html',t['videos']),('laws.html','القوانين' if L=='ar' else 'Laws'),('ai.html','AI')])+('<a href="/quiz/labor-union-law">الاختبارات</a>' if L=='ar' else '')+('<a href="/seats/">أرقام الجلوس</a>' if L=='ar' else '')
    sw='<details class="langs"><summary aria-label="Language">🌐 '+LANGS[L][0]+'</summary><div>'+''.join(f'<a href="{fn(name,c)}" hreflang="{c}" lang="{c}">{v[0]}</a>' for c,v in LANGS.items())+'</div></details><button type="button" class="theme" id="theme" aria-label="Light / Dark">◐</button>'
    soc=''.join(f'<a href="{u}" rel="noopener" target="_blank" aria-label="{n[L]}" title="{n[L]}">{svg(k)}</a>' for k,n,u in SOC)
    dr=LANGS[L][1]
    alts=''.join(f'<link rel="alternate" hreflang="{c}" href="{BASE}{url_of(name,c)}">' for c in (alt_langs or LANGS))
    h=f'''<!doctype html>
<html lang="{L}" dir="{dr}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)} | {t['name']}</title><meta name="description" content="{E(d)}">
<meta property="og:title" content="{E(title)} | {t['name']}"><meta property="og:description" content="{E(d)}"><meta property="og:locale" content="{LANGS[L][2]}"><meta property="og:type" content="{kind}"><meta property="og:url" content="{BASE}{url_of(name,L)}"><meta property="og:site_name" content="{t['name']}"><meta property="og:image" content="{BASE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)} | {t['name']}"><meta name="twitter:description" content="{E(d)}"><meta name="twitter:image" content="{BASE}/og.png"><link rel="canonical" href="{BASE}{canon or url_of(name,L)}"><link rel="alternate" hreflang="x-default" href="{BASE}{url_of(name,'ar')}"><meta name="theme-color" content="#0f3d3e"><script type="application/ld+json">{json.dumps(ld or {"@context":"https://schema.org","@type":"WebSite","name":t['name'],"url":BASE+"/ar/","inLanguage":L},ensure_ascii=False)}</script>
{alts}
<script src="{PREFIX}/boot.js?v={VER}"></script><link rel="icon" href="{PREFIX}/icon.svg"><link rel="stylesheet" href="{PREFIX}/style.css?v={VER}"><link rel="stylesheet" href="{PREFIX}/consent.css?v={VER}"></head><body data-copied="{E(t['copied'])}" data-lang="{L}">
<header class="top"><div class="bar"><a class="logo" href="{fn('index.html',L)}"><span class="mark">{'م' if L in ('ar','fa') else 'M'}</span><span>{t['name']}</span></a>
<form class="sbox" action="{fn('search.html',L)}" method="get"><input type="search" name="q" placeholder="{t['ph']}" aria-label="{t['search']}"><button>{t['search']}</button></form><div class="ctrl">{sw}</div></div><nav class="main">{nav}</nav></header>
<main>{('<div class="sboxwrap" id="store-search"><input type="search" placeholder="ابحث في المتجر" aria-label="بحث في المتجر" autocomplete="off"><div class="sresults" role="listbox" hidden></div></div>' if name.startswith(('storepage','books','apps','extensions','seller-')) else '')}{body}</main>
<footer><div class="soc">{soc}</div><p class="rights">{t['rights']}</p><p class="updated">{E(UPD_LBL.get(L,'Last updated'))}: <time datetime="{UPD}">{UPD}</time></p><p>{E(BRAND[L])}</p><p class="flinks"><a href="{fn('terms.html',L)}">{LEGAL[L][0]}</a> · <a href="{fn('privacy.html',L)}">{LEGAL[L][1]}</a> · <a href="{ck}">{cklbl}</a> · <a href="{fn('legal.html',L)}">{LR.IDX['ar'][0] if L=='ar' else LR.IDX['en'][0]}</a> · <a href="/ar/terms-privacy/">الشروط وسياسة الخصوصية (استخدام المحتوى)</a> · <a href="https://mostashar-bots.elmostashar-official.workers.dev/credits" rel="noopener">المصادر والشكر</a></p><p class="credit">{E(CREDIT.get(L,CREDIT["en"]))}</p></footer>
<script src="{PREFIX}/app.js?v={VER}"></script><script src="{PREFIX}/listen.js?v={VER}"></script><script src="{PREFIX}/laws.js?v={VER}"></script><script src="{PREFIX}/store.js?v={VER}"></script><script src="{PREFIX}/ads.js?v={VER}" defer></script><script src="{PREFIX}/detail.js?v={VER}" defer></script><script src="{PREFIX}/search.js?v={VER}" defer></script><script src="{PREFIX}/consent.js?v={VER}"></script></body></html>'''
    return h


def page(L,name,title,body,desc=None,kind='website',ld=None,canon=None,alt_langs=None):
    write(L,name,page_html(L,name,title,body,desc,kind,ld,canon,alt_langs))


def page_at(L,path,title,body,desc=None,kind='website',ld=None,canon=None):
    """Write a page at an explicit path; language alternates are rewritten to that path."""
    h=page_html(L,'index.html',title,body,desc,kind,ld,canon)
    for c in LANGS:
        h=h.replace(BASE+url_of('index.html',c), BASE+f'{PREFIX}/{c}{path}')
    return write_at(L,path,h)
def share(L,name,title):
    t=T[L]; u=BASE+fn(name,L); tt=up.quote(title+' - '+t['name']); l=up.quote(u)
    return f'<div class="share"><span>{t["share"]}</span><a target="_blank" rel="noopener" href="https://wa.me/?text={tt}%20{l}">{t["wa"]}</a><a target="_blank" rel="noopener" href="https://t.me/share/url?url={l}&text={tt}">{t["tg"]}</a><button type="button" data-copy="{E(u)}">{t["copy"]}</button><button type="button" class="like" data-like="{E(fn(name,"ar"))}" data-liketxt="{t["like"]}">♡ <b>{t["like"]}</b></button></div>'
def card(L,href,title,sub,thumb=None):
    im=f'<img loading="lazy" src="{thumb}" alt="">' if thumb else '<div class="aud">♪</div>'
    return f'<a class="card" href="{fn(href,L)}">{im}<h3>{E(title)}</h3><p>{E(sub)}</p></a>'
def th(v): return f'https://i.ytimg.com/vi/{v}/hqdefault.jpg'
def vembed(v,t): return f'<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/{v}" title="{E(t)}" loading="lazy" allowfullscreen></iframe></div>'

def render(lines):
    out=[];ul=[]
    def flush():
        if ul: out.append('<ul>'+''.join(f'<li>{E(x)}</li>' for x in ul)+'</ul>'); ul.clear()
    for ln in lines:
        if ln.startswith('- '): ul.append(ln[2:]); continue
        flush()
        if ln.startswith('## '): out.append(f'<h2>{E(ln[3:])}</h2>')
        elif ln.endswith(':') and len(ln)<22: out.append(f'<h3>{E(ln[:-1])}</h3>')
        else: out.append(f'<p>{E(ln)}</p>')
    flush(); return ''.join(out)
def acard(L,a,tag=True):
    hue=(list(CATS).index(a['cat'])*47+150)%360
    tg=f'<span class="tag">{CATS[a["cat"]][0]}</span>' if tag else ''
    return f'<a class="card acard" href="{fn(a["id"]+".html",L)}"><div class="cover" style="--h:{hue}">{CATS[a["cat"]][0]}</div>{tg}<h3>{E(a["t"])}</h3><p>{E(a["d"])}</p><time datetime="{a["date"]}">{a["date"]}</time></a>'
_rl=[]
for _a in ARTICLES:
    _slug=_a['id'][5:] if _a['id'].startswith('post-') else _a['id']
    _new=f'/ar/blog/{_slug}?id={_a["aid"]}'
    _rl.append(f'/ar/post-{_slug} {_new} 301')
# The store is gone: old store URLs point at the home page instead of 404ing.
for _L0 in LANGS:
    _rl.append(f'/{_L0}/store/* /{_L0}/ 301')
    _rl.append(f'/{_L0}/storepage /{_L0}/ 301')
    _rl.append(f'/{_L0}/apps /{_L0}/ 301')
    _rl.append(f'/{_L0}/extensions /{_L0}/ 301')
    _rl.append(f'/{_L0}/cart /{_L0}/ 301')
    _rl.append(f'/{_L0}/seller-* /{_L0}/ 301')
    _rl.append(f'/{_L0}/p-* /{_L0}/ 301')
_rl.append('/store /ar/ 301')
_rl.append('/ar/store/account /ar/account 301')
for _L0 in LANGS:
    _rl.append(f'/{_L0}/account/ /{_L0}/account 301')
    _rl.append(f'/{_L0}/library/ /{_L0}/library 301')
# _redirects written at the end of the build, after every route has registered its redirects

def _tg_card(L,p):
    text=(p.get('text') or '').strip()
    lines=[x.strip() for x in text.splitlines() if x.strip()]
    title=lines[0] if lines else TG_NEW.get(L,'New file on Telegram')
    desc=' '.join(lines[1:])[:150] if len(lines)>1 else ''
    return (f'<a class="card tgcard" href="{p.get("url","")}" target="_blank" rel="noopener">'
            f'<h3>{E(title[:140])}</h3>'+(f'<p>{E(desc)}</p>' if desc else '')
            +f'<p class="tgmeta"><time datetime="{p.get("date","")}">{p.get("date","")}</time> · Telegram</p></a>')

def _tg_files(L):
    if not TGP:
        return ''
    return (f'<section id="tgfiles"><h2>{E(TG_FILES.get(L,"Latest files on Telegram"))}</h2>'
            f'<div class="grid tgfiles">'+''.join(_tg_card(L,p) for p in TGP)+'</div></section>')

S={c:[] for c in LANGS}
for L in LANGS:
    t=T[L]; i18=0 if L=='ar' else 1
    vt=lambda x: x[1] if L=='ar' else x[2]
    et=lambda e: e[L]
    home=fn('index.html',L)
    for x in V:
        v=x[0]; ti=vt(x); name=f'video-{v}.html'
        body=f'''<article class="art"><nav class="crumb"><a href="{home}">{t['home']}</a> / <a href="{fn('year-3.html',L)}">{t['yrs'][3]}</a> / {t['video']}</nav><h1>{E(ti)}</h1>
<p class="meta">{t['series']} · {t['by']} <a href="{fn(AUTHOR_ID+'.html',L)}">{t['author']}</a></p>
{vembed(v,ti)}{share(L,name,ti)}<p>{t['ytnote'].replace(t['ytlink'],'<a href="https://www.youtube.com/@amostashar" target="_blank" rel="noopener">'+t['ytlink']+'</a>')}</p></article>'''
        page(L,name,ti,body,f'{ti} - {t["series"]}'); S[L].append(dict(t=ti,u=fn(name,L),k=t['video'],y=t['yrs'][3]))
    for e in eps:
        ti=et(e); name=e['slug']+'.html'
        body=f'''<article class="art"><nav class="crumb"><a href="{home}">{t['home']}</a> / <a href="{fn('year-3.html',L)}">{t['yrs'][3]}</a> / {t['podcast']}</nav><h1>{E(ti)}</h1>
<p class="meta">{t['audio']} · {t['dur']} {E(e['dur'])} · {t['by']} <a href="{fn(AUTHOR_ID+'.html',L)}">{t['author']}</a></p>
<audio controls preload="none" src="{E(e['url'])}"></audio>
<p><a class="btn" href="{E(e['url'])}" download>{t['dl']}</a></p>{share(L,name,ti)}</article>'''
        body+='<div class="adslot" data-surface="podcast" data-slot="inline" data-page="'+name+'"></div>'
        page(L,name,ti,body,f'{ti} - {t["name"]}'); S[L].append(dict(t=ti,u=fn(name,L),k=t['podcast'],y=t['yrs'][3]))
    # videos page: every video embedded in place, every episode playable in place
    def _vcard(v):
        d=v.get('desc') or ''
        link=('https://www.youtube.com/shorts/' if v.get('short') else 'https://www.youtube.com/watch?v=')+v['id']
        badge=f'<span class="tag">{E(VTAG.get(L,"Short"))}</span> ' if v.get('short') else ''
        return (f'<div class="vcard"><div class="vid play" data-id="{v["id"]}" role="button" tabindex="0" aria-label="{E(v["title"])}">'
                f'<img src="https://i.ytimg.com/vi/{v["id"]}/hqdefault.jpg" alt="{E(v["title"])}" loading="lazy"><span class="pbtn" aria-hidden="true">&#9654;</span></div>'
                f'<h3>{E(v["title"])}</h3>'+(f'<p class="vdesc">{E(d)}</p>' if d else '')
                +f'<p class="vmeta">{badge}<time datetime="{v["published"]}">{v["published"]}</time> · '
                f'<a href="{link}" target="_blank" rel="noopener">{E(VLINK.get(L,"Watch on YouTube"))}</a></p></div>')
    vcards=''.join(_vcard(v) for v in YTV)
    pcards=''.join(f'<li><h3>{E(p["title"])}</h3><audio controls preload="none" src="{E(p["url"])}"></audio><p class="meta">{t["dur"]} {E(p["dur"])} · <a href="{E(p["url"])}" download>{t["dl"]}</a></p></li>' for p in PODS)
    vbody=(f'<h1>{t["videos"]}</h1><p class="lede">{t["vidintro"]}</p>'
           f'<section id="yt"><h2>{t["vsec"]}</h2>'+(f'<div class="vgrid">{vcards}</div>' if YTV else f'<p class="empty">{t["vsoon"]}</p>')+'</section>'
           f'<section id="pod"><h2>{t["podsec"]}</h2>'+(f'<ul class="eplist">{pcards}</ul>' if PODS else f'<p class="empty">{t["psoon"]}</p>')+'</section>')
    vbody+='<div class="adslot" data-surface="videos" data-slot="inline" data-page="videos"></div>'
    page(L,'videos.html',t['videos'],vbody,t['vidintro']); S[L].append(dict(t=t['videos'],u=fn('videos.html',L),k=t['videos'],y=''))
    for y,yn in t['yrs'].items():
        def sec(key,cards,empty):
            lab={'videos':t['videos'],'notes':t['notes'],'pods':t['pods']}[key]
            return f'<section id="{key}"><h2>{lab}</h2>'+(f'<div class="grid">{cards}</div>' if cards else f'<p class="empty">{empty}</p>')+'</section>'
        v=''.join(card(L,f'video-{x[0]}.html',vt(x),t['video'],th(x[0])) for x in V) if y==3 else ''
        p=''.join(card(L,e['slug']+'.html',et(e),t['podcast']+' · '+e['dur']) for e in eps) if y==3 else ''
        tabs=''.join(f'<a href="{fn(f"year-{k}.html",L)}"{" class=on" if k==y else ""}>{vn}</a>' for k,vn in t['yrs'].items())
        body=f'<h1>{yn}</h1><div class="tabs">{tabs}</div>'+sec('videos',v,t['vsoon'])+sec('notes','',t['nsoon'])+sec('pods',p,t['psoon'])
        if y==3: body+=f'<p class="note">{t["first"]}<a href="https://www.youtube.com/@amostashar" target="_blank" rel="noopener">{t["fulllist"]}</a></p>'
        page(L,f'year-{y}.html',yn,body); S[L].append(dict(t=yn,u=fn(f'year-{y}.html',L),k=t['section'],y=''))
    # library page: the Telegram files only (the store listing that used to sit
    # under it is gone with the store)
    _ln,_ld = t['stores']['library']
    page(L,'library.html',_ln,f'<h1>{_ln}</h1><p>{_ld}</p>'+_tg_files(L))
    S[L].append(dict(t=_ln,u=fn('library.html',L),k=t['section'],y=''))
    # The store is retired. Nothing below runs: no store front, no books or apps
    # store, no product pages, no seller pages, no cart, no catalogue or search
    # index. src/store.py, src/sellers.py and src/products.json stay in the repo
    # (and in git history), so flipping STORE_ON back to True restores all of it.
    if STORE_ON:
        for s,(n,d) in t['stores'].items():
            if s=='books':
                continue
            want={'apps':('app',),'extensions':('ext',)}.get(s,())
            prods=[x for x in ST.PRODUCTS if (x.get('kind') or '') in want] if want else ST.PRODUCTS
            _idx = ST.apps_body(L,fn,prods) if s=='apps' else ST.store_index_body(L,fn,prods)
            sbody=('<h1>'+n+'</h1><p>'+d+'</p>'+(_tg_files(L) if s=='library' else '')+_idx+f'<p class="note"><a href="{fn("cart.html",L)}">{ST.t(L,"cart")}</a></p>')
            page(L,f'{s}.html',n,sbody); S[L].append(dict(t=n,u=fn(f'{s}.html',L),k=t['section'],y=''))
        for _p in ST.PRODUCTS:
            page(L,f'p-{_p["id"]}.html',ST.pick(_p['title'],L),ST.product_body(L,_p,fn),desc=ST.pick(_p['desc'],L),kind='product')
            S[L].append(dict(t=ST.pick(_p['title'],L),u=fn(f'p-{_p["id"]}.html',L),k=t['section'],y=''))
        _books=[x for x in ST.PRODUCTS if ST.store_of(x)=='books']
        _bbody=(f'<h1>{ST.t(L,"books")}</h1><p>{ST.t(L,"booksintro")}</p>'
                +ST.store_index_body(L,fn,_books)
                +f'<p class="note"><a href="{fn("cart.html",L)}">{ST.t(L,"cart")}</a></p>'
                +'<div class="adslot" data-surface="store" data-slot="inline" data-page="books"></div>')
        page(L,'books.html',ST.t(L,'books'),_bbody,canon=f'/{L}/store/books/')
        os.makedirs(OUT+f'/{L}/store/books',exist_ok=True)
        os.replace(OUT+f'/{L}/store/books.html',OUT+f'/{L}/store/books/index.html')
        S[L].append(dict(t=ST.t(L,'books'),u=fn('books.html',L),k=t['section'],y=''))
        page(L,'cart.html',ST.t(L,'cart'),ST.cart_body(L,fn))
    page(L,'account.html',AC.tx(L,'title'),AC.account_body(L).replace('src="/account.js"',f'src="{PREFIX}/account.js"'))
    page(L,'ai.html',AI.tx(L,'title'),AI.ai_body(L).replace('src="/ai.js"',f'src="{PREFIX}/ai.js"'))
    S[L].append(dict(t=AI.tx(L,'title'),u=fn('ai.html',L),k=t['section'],y=''))
    if STORE_ON:
        _sbody=f'<h1>{ST.t(L,"store")}</h1>'+ST.store_index_body(L,fn)+f'<p class="note"><a href="{fn("cart.html",L)}">{ST.t(L,"cart")}</a></p>'
        _sbody+='<div class="adslot" data-surface="store" data-slot="inline" data-page="store"></div>'
        page(L,'storepage.html',ST.t(L,'store'),_sbody,canon=f'/{L}/store/')
        os.makedirs(OUT+f'/{L}/store',exist_ok=True)
        os.replace(OUT+f'/{L}/storepage.html',OUT+f'/{L}/store/index.html')
        _prods={'version':1,'updated':'2026-12-04','lang':L,'currency':'EGP','site':PUB,
                'note':'Single source of truth for the catalogue. price_egp null means price on request; draft true means a placeholder product. deliverable is the file type the bot sends.',
                'products':[{'id':_p['id'],'kind':_p['kind'],'deliverable':ST.DELIVERY.get(_p['kind'],'file'),'draft':bool(_p.get('draft')),
                             'title':ST.pick(_p['title'],L),'description':ST.pick(_p['desc'],L),'features':ST.pick(_p['features'],L) or [],
                             'price_egp':_p.get('price'),'currency':'EGP','url':PUB+'/'+L+route(f'p-{_p["id"]}.html')} for _p in ST.PRODUCTS]}
        open(OUT+f'/{L}/store/products.json','w',encoding='utf-8').write(json.dumps(_prods,ensure_ascii=False,indent=2))
        # ---- Google-shaped routes: book details per title, apps details/dev and publisher by query id ----
        _books=[x for x in ST.PRODUCTS if ST.store_of(x)=='books']
        _apps=[x for x in ST.PRODUCTS if x.get('kind')=='app']
        _bslug=lambda x: (x['id'][5:] if x['id'].startswith('book-') else x['id'])
        _bpath=lambda x: f'/store/books/details/{_bslug(x)}'
        _bcanon=lambda x: f'{PREFIX}/{L}{_bpath(x)}?id={x["id"]}'
        for _x in _books:
            _others=[y for y in _books if y['id']!=_x['id']]
            _pub=[y for y in _others if (y.get('seller') or 'ahmed-sami')==(_x.get('seller') or 'ahmed-sami')]
            _sim=[y for y in _others if y not in _pub][:4]
            _b=DT.book_detail_body(L,_x,fn,siblings=_sim,more_from=_pub[:4],
                                   href_of=lambda y: f'{PREFIX}/{L}{_bpath(y)}')
            page_at(L,_bpath(_x)+'/',ST.pick(_x['title'],L),_b,desc=ST.pick(_x.get('desc'),L),kind='product',canon=_bcanon(_x))
            S[L].append(dict(t=ST.pick(_x['title'],L),u=_bcanon(_x),k=t['section'],y=''))
        _amap={x['id']: DT.app_detail_body(L,x,fn,siblings=[y for y in _apps if y['id']!=x['id']][:4],
                href_of=lambda y: f'{PREFIX}/{L}/store/apps/details?id={y["id"]}',
                dev_href=f'{PREFIX}/{L}/store/apps/dev?id={x.get("seller") or "mostashar"}') for x in _apps}
        page_at(L,'/store/apps/details/',ST.t(L,'apps'),
                '<div id="detail-host"></div><script type="application/json" id="ms-details">'+json.dumps(_amap,ensure_ascii=False)+
                '</script><script type="application/json" id="ms-listtitle">'+json.dumps(ST.t(L,'apps'),ensure_ascii=False)+'</script>',
                canon=f'{PREFIX}/{L}/store/apps/details')
        _dmap={}
        _pmap={}
        for _sel in SL.SELLERS:
            _mine_apps=[x for x in _apps if (x.get('seller') or 'ahmed-sami')==_sel['id']]
            _mine_books=[x for x in _books if (x.get('seller') or 'ahmed-sami')==_sel['id']]
            _nm=_sel['name']['ar'] if L=='ar' else _sel['name']['en']
            _bio=_sel['bio']['ar'] if L=='ar' else _sel['bio']['en']
            if 'developer' in _sel['roles']:
                _dmap[_sel['id']]=(f'<h1>{E(_nm)}</h1><p class="meta"><span class="tag">{E(SL.ROLE["developer"]["ar"] if L=="ar" else SL.ROLE["developer"]["en"])}</span></p>'
                                   f'<p>{E(_bio)}</p>'+(ST.store_index_body(L,fn,_mine_apps) if _mine_apps else f'<p class="note">{SL.tx(L,"none")}</p>'))
            if 'publisher' in _sel['roles']:
                _pmap[_sel['id']]=(f'<h1>{E(_nm)}</h1><p class="meta"><span class="tag">{E(SL.ROLE["publisher"]["ar"] if L=="ar" else SL.ROLE["publisher"]["en"])}</span></p>'
                                   f'<p>{E(_bio)}</p>'+(ST.store_index_body(L,fn,_mine_books) if _mine_books else f'<p class="note">{SL.tx(L,"none")}</p>'))
        page_at(L,'/store/apps/dev/',ST.t(L,'apps'),
                '<div id="detail-host"></div><script type="application/json" id="ms-details">'+json.dumps(_dmap,ensure_ascii=False)+'</script>',
                canon=f'{PREFIX}/{L}/store/apps/dev')
        page_at(L,'/store/books/publisher/',ST.t(L,'books'),
                '<div id="detail-host"></div><script type="application/json" id="ms-details">'+json.dumps(_pmap,ensure_ascii=False)+'</script>',
                canon=f'{PREFIX}/{L}/store/books/publisher')
        # store search index (one file, all three stores + seller pages)
        _si=[]
        for _x in ST.PRODUCTS:
            if ST.store_of(_x)=='books': _u=f'{PREFIX}/{L}{_bpath(_x)}?id={_x["id"]}'
            elif _x.get('kind')=='app': _u=f'{PREFIX}/{L}/store/apps/details?id={_x["id"]}'
            else: _u=fn(f'p-{_x["id"]}.html',L)
            _si.append(dict(t_ar=ST.pick(_x['title'],'ar'),t_en=ST.pick(_x['title'],'en'),kind=ST.kind_label(_x,L),url=_u,store=ST.store_of(_x)))
        for _sel in SL.SELLERS:
            for _role in _sel['roles']:
                if _role=='developer': _u=f'{PREFIX}/{L}/store/apps/dev?id={_sel["id"]}'
                elif _role=='publisher': _u=f'{PREFIX}/{L}/store/books/publisher?id={_sel["id"]}'
                else: continue
                _si.append(dict(t_ar=_sel['name']['ar']+' - '+SL.ROLE[_role]['ar'],t_en=_sel['name']['en']+' - '+SL.ROLE[_role]['en'],
                                kind=SL.ROLE[_role]['ar'],url=_u,store='seller'))
        _os.makedirs(OUT+'/store',exist_ok=True)
        open(OUT+'/store/search.json','w',encoding='utf-8').write(json.dumps(_si,ensure_ascii=False))
        # public catalogue: one normalized JSON the store API, the bots and any client read
        _cat={'version':1,'updated':'2026-12-04','currency':'EGP','site':PUB,'lang':L,'count':len(ST.PRODUCTS),'items':[]}
        for _x in ST.PRODUCTS:
            _st=ST.store_of(_x)
            _url=(f'{PREFIX}/{L}{_bpath(_x)}?id={_x["id"]}' if _st=='books' else
                  (f'{PREFIX}/{L}/store/apps/details?id={_x["id"]}' if _x.get('kind')=='app' else fn(f'p-{_x["id"]}.html',L)))
            _cat['items'].append(dict(
                id=_x['id'], kind=_x.get('kind'), store=_st, platform=_x.get('platform'),
                title=_x.get('title'), description=_x.get('desc'), features=_x.get('features'),
                price=_x.get('price'), currency='EGP', free=bool(_x.get('free') or _x.get('price')==0),
                draft=bool(_x.get('draft')), seller=_x.get('seller') or 'ahmed-sami',
                pages=_x.get('pages'), cover=((_x['cover'] if str(_x['cover']).startswith('http') else BASE+_x['cover']) if _x.get('cover') else None),
                download_url=(_x['file'] if str(_x['file']).startswith('http') else BASE+_x['file']) if _x.get('file') else None,
                url=BASE+_url))
        open(OUT+'/store/catalogue.json','w',encoding='utf-8').write(json.dumps(_cat,ensure_ascii=False,indent=2))
        # redirects from the old store shapes to the Google shapes
        for _x in _books:
            _rl.append(f'/{L}/store/{_bslug(_x)} /{L}{_bpath(_x)}?id={_x["id"]} 301')
            _rl.append(f'/{L}/store/p-{_x["id"]} /{L}{_bpath(_x)}?id={_x["id"]} 301')
        for _sel in SL.SELLERS:
            if 'developer' in _sel['roles']: _rl.append(f'/{L}/seller-{_sel["id"]}-developer /{L}/store/apps/dev?id={_sel["id"]} 301')
            if 'publisher' in _sel['roles']: _rl.append(f'/{L}/seller-{_sel["id"]}-publisher /{L}/store/books/publisher?id={_sel["id"]} 301')

    body=f'<h1>{t["author"]}</h1><p>{t["authorbio"]}</p><h2>{t["content"]}</h2><div class="grid">'+''.join(card(L,f'video-{x[0]}.html',vt(x),t['video'],th(x[0])) for x in V)+'</div>'
    page(L,AUTHOR_ID+'.html',t['author'],body); S[L].append(dict(t=t['author'],u=fn(AUTHOR_ID+'.html',L),k=t['authorlabel'],y=''))
    # blog
    for p in POSTS:
        c=p[L]; name=p['id']+'.html'
        paras=''.join(f'<p>{E(x)}</p>' for x in c['body'])
        links='<ul>'+''.join(f'<li><a href="{fn("video-"+x[0]+".html",L)}">{E(vt(x))}</a></li>' for x in V)+'</ul>' if p['id']=='post-series' else ''
        body=f'''<article class="art"><nav class="crumb"><a href="{home}">{t['home']}</a> / <a href="{fn('blog.html',L)}">{t['blog']}</a></nav><h1>{E(c['t'])}</h1><p class="meta">{p['date']} · {t['by']} <a href="{fn(AUTHOR_ID+'.html',L)}">{t['author']}</a></p>
{paras}{vembed(p['vid'],c['t'])}{links}{share(L,name,c['t'])}</article>'''
        page(L,name,c['t'],body,c['d']); S[L].append(dict(t=c['t'],u=fn(name,L),k=t['posts_label'],y=''))
    # articles (Arabic text, shown inside every language shell; canonical is the Arabic page)
    for a in ARTICLES:
        name=a['id']+'.html'; rel=[x for x in ARTICLES if x['cat']==a['cat'] and x is not a][:3]
        ld={"@context":"https://schema.org","@type":"Article","headline":a['t'],"description":a['d'],"datePublished":a['date'],"inLanguage":"ar","author":{"@type":"Person","name":"أحمد سامي"},"publisher":{"@type":"Organization","name":"المستشار"},"image":BASE+"/og.png","mainEntityOfPage":BASE+fn(name,'ar')+'?id='+str(a['aid'])}
        vid=vembed(a['vid'],a['t']) if a.get('vid') else ''
        tgl=('<p class="note">تابع القناة على تيليجرام: <a href="'+a['tg']+'" rel="noopener" target="_blank">t.me/amostashar</a></p>') if a.get('tg') else ''
        relh=('<section class="related"><h2>'+('اقرأ كمان' if True else '')+'</h2><div class="grid">'+''.join(acard(L,x) for x in rel)+'</div></section>') if rel else ''
        body=f'''<article class="art" lang="ar" dir="rtl"><nav class="crumb"><a href="{home}">{t['home']}</a> / <a href="{fn('blog.html',L)}">{t['blog']}</a> / <a href="{fn('blog.html',L)}#{a['cat']}">{CATS[a['cat']][0]}</a></nav><h1>{E(a['t'])}</h1><p class="meta"><time datetime="{a['date']}">{a['date']}</time> · {CATS[a['cat']][0]} · {t['by']} <a href="{fn(AUTHOR_ID+'.html',L)}">{t['author']}</a></p><p class="listenrow"><button type="button" class="btn ghost" id="art-listen" data-key="{a['id']}">{t['listen']}</button></p>
{render(a['b'])}{tgl}<div class="adslot" data-surface="blog" data-slot="inline" data-page="{a['id']}"></div>{vid}{share(L,name,a['t'])}{relh}</article>'''
        page(L,name,a['t'],body,a['d'],'article',ld,fn(name,'ar')+f"?id={a['aid']}"); S[L].append(dict(t=a['t'],u=fn(name,L),k=CATS[a['cat']][0],y=''))
    chips=f'<a href="#all">الكل</a>'+''.join(f'<a href="#{k}">{v[0]}</a>' for k,v in CATS.items())
    lat=sorted(ARTICLES,key=lambda x:-x['seq'])
    f0=lat[0]; side=''.join(f'<a href="{fn(x["id"]+".html",L)}"><b>{E(x["t"])}</b><span>{CATS[x["cat"]][0]} · {x["date"]}</span></a>' for x in lat[1:6])
    feat=f'<section class="featured" id="all" lang="ar" dir="rtl"><a class="big" href="{fn(f0["id"]+".html",L)}"><span class="tag">{CATS[f0["cat"]][0]}</span><h2>{E(f0["t"])}</h2><p>{E(f0["d"])}</p><time>{f0["date"]}</time></a><div class="side">{side}</div></section>'
    secs=''.join(f'<section id="{k}" lang="ar" dir="rtl"><h2>{v[0]}</h2><p class="cdesc">{v[1]}</p><div class="grid">'+''.join(acard(L,x,False) for x in lat if x['cat']==k)+'</div></section>' for k,v in CATS.items())
    bl=''.join(card(L,p['id']+'.html',p[L]['t'],p[L]['d'],th(p['vid'])) for p in POSTS)
    page(L,'blog.html',t['blogt'],f'<h1>{t["blogt"]}</h1><div class="adslot" data-surface="blog" data-slot="leaderboard" data-page="blog"></div><nav class="catnav" lang="ar" dir="rtl">{chips}</nav>{feat}{secs}<section id="site"><h2>{t["name"]}</h2><div class="grid">{bl}</div></section>'); S[L].append(dict(t=t['blogt'],u=fn('blog.html',L),k=t['section'],y=''))
    # law library: index + an in-page PDF reader per law
    lw=LW.LAWS; rd=PREFIX or ''
    cards=''.join(
        f'<article class="lawcard"><h3><a href="{fn("laws-"+x["id"]+".html",L)}">{E(x["t"][L] if L in x["t"] else x["t"]["en"])}</a></h3>'
        f'<p class="meta">{E(x["cat"][L] if L in x["cat"] else x["cat"]["en"])} · {E(x["meta"][L] if L in x["meta"] else x["meta"]["en"])}</p>'
        f'<p>{E(x["d"][L] if L in x["d"] else x["d"]["en"])}</p>'
        f'<p class="lawact"><a class="btn" href="{fn("laws-"+x["id"]+".html",L)}">{LW.tx(L,"read")}</a> '
        f'<a class="btn ghost" href="{rd}/laws/{x["file"]}" download>{LW.tx(L,"dl")}</a></p></article>'
        for x in lw)
    page(L,'laws.html',LW.tx(L,'title'),f'<h1>{LW.tx(L,"title")}</h1><p class="lead">{LW.tx(L,"lead")}</p><div class="lawgrid">{cards}</div><p class="meta">{LW.tx(L,"note")}</p>')
    S[L].append(dict(t=LW.tx(L,'title'),u=fn('laws.html',L),k=t['section'],y=''))
    for x in lw:
        pdf=f'{rd}/laws/{x["file"]}'
        srcl=f'<a href="{x["src"][1]}" rel="noopener" target="_blank">{LW.tx(L,"src")}: {E(x["src"][0])}</a>'
        reader=f'''<div class="lawread" data-pdf="{pdf}"><div class="lawbar"><button type="button" id="law-prev">{LW.tx(L,"prev")}</button><span id="law-pg">1 / -</span><button type="button" id="law-next">{LW.tx(L,"nxt")}</button><a class="btn ghost" href="{pdf}" download>{LW.tx(L,"dl")}</a></div><canvas id="law-cv"></canvas><p class="meta" id="law-msg">{LW.tx(L,"loading")}</p></div>'''
        body=(f'<article class="art" lang="ar" dir="rtl"><nav class="crumb"><a href="{home}">{t["home"]}</a> / <a href="{fn("laws.html",L)}">{LW.tx(L,"title")}</a></nav>'
              f'<h1>{E(x["t"][L] if L in x["t"] else x["t"]["en"])}</h1><p class="meta">{E(x["cat"][L] if L in x["cat"] else x["cat"]["en"])} · {E(x["meta"][L] if L in x["meta"] else x["meta"]["en"])}</p>'
              f'<p>{E(x["d"][L] if L in x["d"] else x["d"]["en"])}</p>{reader}<p class="meta">{srcl}</p></article>')
        page(L,'laws-'+x['id']+'.html',x['t']['ar'],body,x['d']['ar'])
        S[L].append(dict(t=x['t']['ar'],u=fn('laws-'+x['id']+'.html',L),k=t['section'],y=''))
    # legal pages per account type: 4 roles x (terms, privacy)
    it, il = LR.IDX['ar'] if L=='ar' else LR.IDX['en']
    rows=''
    for rk in ('merchant','publisher','developer','buyer'):
        rn=LR.ROLES[rk]['ar'] if L=='ar' else LR.ROLES[rk]['en']
        rows+=(f'<article class="lawcard"><h3>{E(rn)}</h3><p class="lawact">'
               f'<a class="btn" href="{fn("legal-"+rk+"-terms.html",L)}">{"بنود الخدمة" if L=="ar" else "Terms of Service"}</a> '
               f'<a class="btn ghost" href="{fn("legal-"+rk+"-privacy.html",L)}">{"سياسة الخصوصية" if L=="ar" else "Privacy Policy"}</a></p></article>')
    page(L,'legal.html',it,f'<h1>{E(it)}</h1><p class="lead">{E(il)}</p><div class="lawgrid">{rows}</div><p class="meta">{LR.UPD["ar"] if L=="ar" else LR.UPD["en"]}</p>')
    S[L].append(dict(t=it,u=fn('legal.html',L),k=t['section'],y=''))
    for rk in ('merchant','publisher','developer','buyer'):
        for which in ('terms','privacy'):
            tt=LR.title(L,rk,which); blocks=LR.T(L,rk,which)
            secs=''.join(f'<h2>{E(h)}</h2><p>{E(b)}</p>' for h,b in blocks)
            body=(f'<article class="art" lang="{"ar" if L=="ar" else "en"}" dir="{"rtl" if L=="ar" else "ltr"}">'
                  f'<nav class="crumb"><a href="{home}">{t["home"]}</a> / <a href="{fn("legal.html",L)}">{E(it)}</a></nav>'
                  f'<h1>{E(tt)}</h1><p class="meta">{LR.UPD["ar"] if L=="ar" else LR.UPD["en"]}</p>{secs}</article>')
            page(L,'legal-'+rk+'-'+which+'.html',tt,body,tt)
            S[L].append(dict(t=tt,u=fn('legal-'+rk+'-'+which+'.html',L),k=t['section'],y=''))
    if STORE_ON:
        # seller pages: one per (seller, role) - developer, publisher, merchant
        for sel in SL.SELLERS:
            for role in sel['roles']:
                store_key = SL.ROLE[role]['store']
                mine = [p for p in ST.PRODUCTS if ST.store_of(p) == store_key
                        and (p.get('seller') or 'ahmed-sami') == sel['id']]
                rn = SL.ROLE[role]['ar'] if L=='ar' else SL.ROLE[role]['en']
                sn = sel['name']['ar'] if L=='ar' else sel['name']['en']
                bio = sel['bio']['ar'] if L=='ar' else sel['bio']['en']
                listing = ST.store_index_body(L, fn, mine) if mine else f'<p class="note">{SL.tx(L,"none")}</p>'
                _dl = [p for p in mine if p.get('file')]
                if _dl:
                    _rows = ''.join(
                        f'<li><a href="{E(p["file"])}" download>{E(ST.pick(p["title"], L))}</a>'
                        + (f' <span class="note">({p["pages"]} ' + ST.t(L,'pages') + ')</span>' if p.get('pages') else '')
                        + '</li>' for p in _dl)
                    listing = ('<h3>' + ST.t(L,'download') + '</h3><ul class="dllist">' + _rows + '</ul>') + listing
                body = (f'<article class="art" lang="{"ar" if L=="ar" else "en"}" dir="{"rtl" if L=="ar" else "ltr"}">'
                        f'<nav class="crumb"><a href="{home}">{t["home"]}</a> / <a href="{fn(SL.ROLE[role]["store"]+".html",L)}">{E(SL.STORE[store_key]["ar"] if L=="ar" else SL.STORE[store_key]["en"])}</a></nav>'
                        f'<h1>{E(sn)}</h1><p class="meta"><span class="tag">{E(rn)}</span> · {SL.tx(L,"since")} {sel["since"]}</p>'
                        f'<h2>{SL.tx(L,"bio")}</h2><p>{E(bio)}</p><h2>{SL.tx(L,"items")}</h2>{listing}</article>')
                page(L,'seller-'+sel['id']+'-'+role+'.html',sn+' - '+rn,body,bio)
                S[L].append(dict(t=sn+' - '+rn,u=fn('seller-'+sel['id']+'-'+role+'.html',L),k=t['section'],y=''))
    # assistive sections
    for key,sec in SECTIONS.items():
        rows=''
        for n,(lab,date,dl,nl) in enumerate(sec['versions']):
            tag=f' <span class="tag">{t["latest_tag"]}</span>' if n==0 else ''
            btn=f'<a class="btn" href="{dl}" rel="noopener" target="_blank">{t["dlofficial"]}</a> ' if dl else ''
            rows+=f'<li><b dir="ltr">{lab}</b> · {date}{tag}<br>{btn}<a href="{nl}" rel="noopener" target="_blank">{t["notes_link"] if dl or key=="nvda" else t["dlofficial"]}</a></li>'
        mine=[x for x in lat if x['cat']==key]
        blocks=''.join(f'<h2 id="b{i}">{x[0] if L=="ar" else x[1]}</h2><p class="empty">{t["secsoon"]}</p>' for i,x in enumerate(sec['blocks']) if not (mine and x[1] in ('Articles','Pros and cons')))
        if mine: blocks+=f'<h2 id="articles">{t["blog"]}</h2><div class="grid" lang="ar" dir="rtl">'+''.join(acard(L,x,False) for x in mine)+'</div>'
        vers=f'<h2 id="versions">{t["verlabel"]}</h2><ul class="vlist">{rows}</ul><p class="note">{t["vsrc"]}</p>' if sec['versions'] else ''
        offh=f'<h2>{t["official_label"]}</h2><ul>'+''.join(f'<li><a href="{u}" rel="noopener" target="_blank">{x}</a></li>' for x,u in sec['official'])+'</ul>' if sec['official'] else ''
        off=''.join(f'<li><a href="{u}" rel="noopener" target="_blank">{x}</a></li>' for x,u in sec['official'])
        body=f'''<article class="art"><h1>{E(sec['name'][L])}</h1><p class="lead">{E(sec['intro'][L])}</p>
{vers}{blocks}{offh}{share(L,key+'.html',sec['name'][L])}</article>'''
        page(L,key+'.html',sec['name'][L],body,sec['intro'][L]); S[L].append(dict(t=sec['name'][L],u=fn(key+'.html',L),k=t['tech'],y=''))
    hub=''.join(card(L,k+'.html',v['name'][L],v['intro'][L]) for k,v in SECTIONS.items())
    if L=='ar':
        hub+=('<div class="card"><h3>الاختبارات</h3><p>أسئلة اختيار من متعدد بتصحيح فوري وشرح بعد كل سؤال.</p>'
              '<p><a href="/quiz/labor-union-law">اختبار قانون العمل والقانون النقابي</a><br>'
              '<a href="/quiz/criminal-law">اختبار القانون الجنائي</a></p></div>')
    page(L,'sections.html',t['sectionslabel'],f'<h1>{t["sectionslabel"]}</h1><div class="grid">{hub}</div>'); S[L].append(dict(t=t['sectionslabel'],u=fn('sections.html',L),k=t['section'],y=''))
    # legal pages
    for key,ti,idx in (('terms',LEGAL[L][0],3),('privacy',LEGAL[L][1],4)):
        _rows=list(LEGAL[L][idx])
        if key=='privacy' and L not in ('ar','en'):
            # ar/en carry the full policy themselves; the other languages still hold the
            # old generic text, so the up-to-date notice goes in front of it.
            _rows=[r for i,r in enumerate(_rows) if i!=0]
            _rows=NOTICE_PRIV_EN+_rows
        elif key=='terms':
            _rows=_rows+(NOTICE_TERMS_AR if L=='ar' else NOTICE_TERMS_EN)
        items=''.join(f'<h2>{E(h)}</h2><p>{E(p)}</p>' for h,p in _rows)
        page(L,key+'.html',ti,f'<article class="art"><h1>{E(ti)}</h1><p class="meta">{E(LEGAL[L][2])}</p>{items}</article>',_rows[0][1]); S[L].append(dict(t=ti,u=fn(key+'.html',L),k=t['section'],y=''))
    # cookie policy: Arabic and English only, linked from every footer
    if L in COOKIES:
        _ck = COOKIES[L]
        _items=''.join(f'<h2>{E(h)}</h2>{p}' for h,p in _ck['rows'])
        _body=(f'<article class="art"><h1>{E(_ck["title"])}</h1><p class="meta">{E(_ck["updated"])}</p>{_items}'
               f'<h2>{E(_ck["withdraw_h"])}</h2><p>{E(_ck["withdraw_p"])}</p>'
               f'<p><button type="button" class="btn" id="ms-consent-reset">{E(_ck["withdraw_btn"])}</button></p>'
               f'<p class="note">{E(_ck["contact"])}</p></article>')
        page(L,'cookies.html',_ck['title'],_body,_ck['desc'],alt_langs=('ar','en'))
        S[L].append(dict(t=_ck['title'],u=fn('cookies.html',L),k=t['section'],y=''))
    # about
    ab=FB({'ar':['المستشار منصة معرفة عامة ومبسطة: كل ما يتعلق بالمعرفة هتلاقيه هنا. بنشرح المواد باب بباب بلغة سهلة، ومعاها ملازم وكورسات وكتب صوتية.','نبدأ بمواد كلية الحقوق كأول محتوى، وأول مادة هي القضاء الإداري للفرقة التالتة بالفيديو والبودكاست. وبعدها مجالات تانية.','الهدف إن المذاكرة تبقى أبسط وأوضح، وإن كل حاجة تلاقيها في مكان واحد ومجانًا.','إعداد: أحمد سامي.'],
        'en':['Al-Mostashar is a general, simple knowledge platform: everything about knowledge is here. We explain subjects chapter by chapter in plain language, with study notes, courses and audiobooks.','We start with Faculty of Law subjects as the first content. The first subject is Administrative Judiciary for the third year, as video and podcast. More fields follow.','The goal is to make studying simpler and clearer, with everything in one place and free.','By Ahmed Sami.']})[L]
    page(L,'about.html',t['aboutt'],f'<article class="art"><h1>{t["aboutt"]}</h1><p class="lead">{t["name"]} - {t["slogan"]}</p><p>{E(BRAND[L])}</p>'+''.join(f'<p>{E(x)}</p>' for x in ab)+'</article>'); S[L].append(dict(t=t['aboutt'],u=fn('about.html',L),k=t['section'],y=''))
    cl=''.join(f'<a class="ccard" href="{u}" target="_blank" rel="noopener">{svg(k)}<span>{n[L]}</span></a>' for k,n,u in CSOC)
    emailbox=f'<div class="emailbox"><div class="elabel">{E(EMAIL_LBL.get(L,"Email us"))}</div><a class="emailaddr" href="mailto:{EMAIL}">{EMAIL}</a></div>'
    page(L,'contact.html',t['contactt'],f'<article class="art"><h1>{t["contactt"]}</h1><p>{t["cwords"]}</p>{emailbox}<div class="cgrid">{cl}</div></article>'); S[L].append(dict(t=t['contactt'],u=fn('contact.html',L),k=t['section'],y=''))
    # home
    feed=[('v',x) for x in V]+[('e',x) for x in eps]+[('p',x) for x in POSTS]+[('a',x) for x in ARTICLES]
    def fcard(k,x):
        if k=='v': return card(L,f'video-{x[0]}.html',vt(x),t['video'],th(x[0]))
        if k=='e': return card(L,x['slug']+'.html',et(x),t['podcast'])
        if k=='p': return card(L,x['id']+'.html',x[L]['t'],x[L]['d'],th(x['vid']))
        return acard(L,x)
    last5=''.join(fcard(k,x) for k,x in feed[::-1][:5])
    hv=''.join(card(L,f'video-{x[0]}.html',vt(x),t['video'],th(x[0])) for x in V[:4])
    hp=''.join(card(L,e['slug']+'.html',et(e),t['podcast']) for e in eps[:4])
    fy=''.join(f'<a class="ycard" href="{fn(f"year-{k}.html",L)}">{v}</a>' for k,v in t['yrs'].items())
    hb=''.join(card(L,p['id']+'.html',p[L]['t'],p[L]['d'],th(p['vid'])) for p in POSTS)
    tc=''.join(f'<a class="ycard" href="{fn(k+".html",L)}">{v["name"][L]}</a>' for k,v in SECTIONS.items())
    body=f'''<section class="hero"><h1>{t['name']}</h1><p class="slogan">{t['slogan']}</p><p>{t['tagline']}</p><p class="sub">{t['tag2']}</p>
<form class="sbox big" action="{fn('search.html',L)}" method="get"><input type="search" name="q" placeholder="{t['ph2']}" aria-label="{t['search']}"><button>{t['search']}</button></form></section>
<section><h2>{t['pick']}</h2><div class="years">{fy}</div></section>
<section><h2>{LATEST_LABEL.get(L,LATEST_LABEL['en'])}</h2><div class="grid">{last5}</div></section>
<section><h2>{t['latest']}</h2><div class="grid">{hv}</div><p><a href="{fn('year-3.html',L)}#videos">{t['allv']}</a></p></section>
<section><h2>{t['podsec']}</h2><div class="grid">{hp}</div><p><a href="{fn('year-3.html',L)}#pods">{t['allp']}</a></p></section>
<section><h2>{t['blog']}</h2><div class="grid">{hb}</div><p><a href="{fn('blog.html',L)}">{t['blog']} {ARW(L)}</a></p></section>
<section><h2>{t['sectionslabel']}</h2><div class="years">{tc}</div><p><a href="{fn('sections.html',L)}">{t['sectionslabel']} {ARW(L)}</a></p></section>
'''
    page(L,'index.html',t['home'],body)
    page(L,'search.html',t['search'],f'<h1>{t["search"]}</h1><div id="results" data-src="{PREFIX}/search-{L}.json" data-res="{t["results"]}" data-empty="{t["typeq"]}"></div>')
    json.dump(S[L],open(OUT+f'/search-{L}.json','w',encoding='utf-8'),ensure_ascii=False)
def _plain(blocks):
    out=[]
    for ln in blocks:
        s=ln[2:] if ln.startswith('- ') else (ln[3:] if ln.startswith('## ') else ln)
        out.append(s)
    return '\n'.join(out)
_ai={'version':1,'updated':'2026-12-04','lang':'ar','site':PUB,'count':len(ARTICLES),
     'articles':[{'id':a['id'],'cat':a['cat'],'cat_name':CATS[a['cat']][0],'title':a['t'],'description':a['d'],
                  'url':PUB+'/ar'+route(a['id']+'.html'),'date':a['date'],'body':_plain(a['b'])} for a in ARTICLES]}
_aj=json.dumps(_ai,ensure_ascii=False)
open(OUT+'/ar/articles.index.json','w',encoding='utf-8').write(_aj)
open(OUT+'/articles.index.json','w',encoding='utf-8').write(_aj)
open(OUT+'/icon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f3d3e"/><text x="32" y="45" font-size="38" text-anchor="middle" fill="#e8c26a" font-family="serif">م</text></svg>')
open(OUT+'/404.html','w',encoding='utf-8').write('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>الصفحة مش موجودة | Page not found</title><body style="font-family:sans-serif;text-align:center;padding:4rem"><h1>الصفحة مش موجودة</h1><p>Page not found</p><a href="/ar">الرئيسية</a> · <a href="/en">Home</a>')
open(OUT+'/robots.txt','w').write('User-agent: *\nAllow: /\nSitemap: '+BASE+'/sitemap.xml\n')
urls=[s['u'] for L in S for s in S[L]]+['/quiz/labor-union-law','/quiz/criminal-law']+['/'+c for c in LANGS]
urls=[(u+'/') if (len(u)==3 and u.startswith('/')) else u for u in urls]
# sitemap index with child files under 10,000 URLs each: faster and less likely to time out.
import datetime as _dt
_uniq=list(dict.fromkeys(urls))
_CH=10000
_chunks=[_uniq[i:i+_CH] for i in range(0,len(_uniq),_CH)]
_today=_dt.date.today().isoformat()
for _i,_c in enumerate(_chunks,1):
    open(OUT+f'/sitemap-{_i}.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{BASE}{u}</loc><lastmod>2026-12-03</lastmod></url>' for u in _c)+'</urlset>')
open(OUT+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<sitemap><loc>{BASE}/sitemap-{_i}.xml</loc><lastmod>{_today}</lastmod></sitemap>' for _i in range(1,len(_chunks)+1))+'</sitemapindex>')

# no root index.html: / is a 301 to /ar/ in _redirects (see above)


# /ar/store/books must be the books store: drop any stray page file that shadows the directory index.
for _L in LANGS:
    for _p in (f'{OUT}/{_L}/store/books.html',):
        try: os.remove(_p)
        except OSError: pass


# redirect map last, so it contains every route registered above
_rl += ATH.redirects()
# the bare root is not a page of its own: send it straight to the Arabic home
open(OUT+'/_redirects','w',encoding='utf-8').write('/  /ar/  301\n'+'\n'.join(dict.fromkeys(_rl))+'\n')


# the atharha seller page on the store shows the same live products as the hosted site
try:
    _sp = OUT + '/ar/seller-atharha-merchant.html'
    _h = open(_sp, encoding='utf-8').read()
    _h = _h.replace('</article>', '<div id="live-products"></div></article>', 1)
    _h = _h.replace('</body>', '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script><script src="/atharha-public.js"></script></body>', 1)
    open(_sp, 'w', encoding='utf-8').write(_h)
except OSError:
    pass

# chat PWA: the app experience (chat screen, manifest, service worker, offline shell)
import shutil as _sh
for _rel, _html in (('ar/chat.html', CH.page()), ('offline.html', CH.offline())):
    _p = OUT + '/' + _rel
    os.makedirs(os.path.dirname(_p), exist_ok=True)
    open(_p, 'w', encoding='utf-8').write(_html)
open(OUT + '/manifest.webmanifest', 'w', encoding='utf-8').write(CH.manifest())
open(OUT + '/sw.js', 'w', encoding='utf-8').write(CH.sw())
_NV = open('src/notice_version.txt').read().strip()
open(OUT + '/chat.js', 'w', encoding='utf-8').write(open('src/static/chat.js', encoding='utf-8').read().replace('__NOTICE_VERSION__', _NV))
os.makedirs(OUT + '/quiz/labor-union-law', exist_ok=True)
open(OUT + '/quiz/labor-union-law/index.html', 'w', encoding='utf-8').write(open('src/static/quiz.html', encoding='utf-8').read().replace('/quiz.js', '/quiz.js?v='+VER))
shutil.copy('src/static/quiz.js', OUT + '/quiz.js')
# Criminal-law quiz: the page reads its whole bank from one JSON file, so growing the
# bank means editing src/quiz/criminal-law.json and nothing else.
os.makedirs(OUT + '/quiz/criminal-law', exist_ok=True)
_CJ = hashlib.md5(open('src/static/quiz-criminal.js', 'rb').read()).hexdigest()[:8]
open(OUT + '/quiz/criminal-law/index.html', 'w', encoding='utf-8').write(open('src/static/quiz-criminal.html', encoding='utf-8').read().replace('/quiz-criminal.js', '/quiz-criminal.js?v='+_CJ))
shutil.copy('src/static/quiz-criminal.js', OUT + '/quiz-criminal.js')
shutil.copy('src/quiz/criminal-law.json', OUT + '/quiz/criminal-law.json')
open(OUT + '/notice-version.json', 'w').write('{"version":"' + _NV + '","url":"/ar/terms-privacy/"}')
os.makedirs(OUT + '/icons', exist_ok=True)
for _f in __import__('glob').glob('src/static/icons/*.png'):
    _sh.copy(_f, OUT + '/icons')
for _lp in (OUT + '/ar/index.html', OUT + '/ar/chat.html'):
    try:
        _h = open(_lp, encoding='utf-8').read()
        if 'manifest.webmanifest' not in _h:
            _h = _h.replace('</head>', '<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#0f3d3e"></head>', 1)
            open(_lp, 'w', encoding='utf-8').write(_h)
    except OSError:
        pass


# شروط وسياسة الخصوصية (استخدام المحتوى): published verbatim from src/notice-ar.md at /ar/terms-privacy/
def _notice_html():
    import html as _H
    src=open('src/notice-ar.md',encoding='utf-8').read()
    # the trailing "/start line" section is an instruction for the bots, not part of the public text
    src=src.split('## سطر /start')[0].rstrip().replace('__V__',open('src/notice_version.txt').read().strip())
    out=[];ul=False
    def inl(s): return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',_H.escape(s))
    for ln in src.split('\n'):
        if ln.startswith('- '):
            if not ul: out.append('<ul>');ul=True
            out.append('<li>'+inl(ln[2:])+'</li>');continue
        if ul: out.append('</ul>');ul=False
        if ln.startswith('# '): out.append('<h1>'+inl(ln[2:])+'</h1>')
        elif ln.startswith('## '): out.append('<h2>'+inl(ln[3:])+'</h2>')
        elif ln.strip(): out.append('<p>'+inl(ln)+'</p>')
    if ul: out.append('</ul>')
    return '<article class="legal" dir="rtl" lang="ar">'+'\n'.join(out)+'</article>'
page_at('ar','/terms-privacy/','الشروط وسياسة الخصوصية',_notice_html(),desc='الشروط وسياسة الخصوصية: استخدام المحتوى في تطوير المستشار')

# المستشار فورم: standalone forms product (builder, public fill, responses)
import forma as FO
for _rel, _html in (('ar/forma/index.html', FO.index()), ('ar/forma/build/index.html', FO.build()),
                    ('ar/forma/f/index.html', FO.fill()), ('ar/forma/r/index.html', FO.responses())):
    _p = OUT + '/' + _rel
    os.makedirs(os.path.dirname(_p), exist_ok=True)
    open(_p, 'w', encoding='utf-8').write(_html)
_sh.copy('src/static/forma.js', OUT)

# hosted site: أثرها, served from our own infrastructure at /atharha/
for _rel, _html in ATH.pages():
    _p = OUT + '/' + _rel
    os.makedirs(os.path.dirname(_p), exist_ok=True)
    open(_p, 'w', encoding='utf-8').write(_html)


# ---- hosted pages served from paths on the main host ----
import shutil as _sh2, subprocess as _sp, sys as _sys
_REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp.run([_sys.executable, os.path.join(_REPO, 'academy', 'build.py')], check=True)
if os.path.isdir(OUT + '/academy'):
    _sh2.rmtree(OUT + '/academy')
_sh2.copytree(os.path.join(_REPO, 'academy', 'public'), OUT + '/academy')
if os.path.isdir(OUT + '/desktop'):
    _sh2.rmtree(OUT + '/desktop')
os.makedirs(OUT + '/desktop', exist_ok=True)
for _f in ('index.html', 'icon.svg', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'og.png', 'screenshot-login.png'):
    _src = os.path.join(_REPO, 'desktop', _f)
    if os.path.exists(_src):
        _sh2.copy(_src, OUT + '/desktop/' + _f)

_W = 'https://mostashar-bots.elmostashar-official.workers.dev/dl/'
_path_rl = [

    '/desktop/download /desktop/ 302',
    '/desktop/download/windows ' + _W + 'MostasharDesktop-0.4.exe 302',
    '/desktop/download/linux ' + _W + 'MostasharDesktop-0.4-linux 302',
    '/desktop/download/console ' + _W + 'MostasharDesktop-0.4-console.exe 302',
    # Android App Links: the app hands these shapes to the site when it is not
    # installed, so they must answer with the lessons page instead of a 404.
    # the app has its own host; anything that used to be shared lands there
    '/lesson/* https://elmostashar.web.app/lesson/:splat 301',
    '/course/* https://elmostashar.web.app/course/:splat 301',
    '/app https://elmostashar.web.app/ 301',
    '/app/* https://elmostashar.web.app/ 301',
]
with open(OUT + '/_redirects', 'a', encoding='utf-8') as _f:
    _f.write('\n'.join(_path_rl) + '\n')

# Android App Links verification file, served at /.well-known/assetlinks.json
_os.makedirs(OUT + '/.well-known', exist_ok=True)
_sh2.copy('src/static/well-known/assetlinks.json', OUT + '/.well-known/assetlinks.json')

# The app lives on its own host (elmostashar.web.app); nothing of it is published here.
# Old /app and content links are redirected there in _redirects below.
print('paths: /.well-known/assetlinks.json written')
print('paths: /desktop and /academy built')

# Atharha team join page
_os.makedirs(OUT + '/atharha/join', exist_ok=True)
_shutil_copy = __import__('shutil').copy
_shutil_copy('src/static/join/index.html', OUT + '/atharha/join/index.html')

# unlisted preview page (noindex, robots disallowed)
_os.makedirs(OUT + '/preview/quraa', exist_ok=True)
__import__('shutil').copy('src/static/preview-quraa.html', OUT + '/preview/quraa/index.html')
_rb = OUT + '/robots.txt'
_txt = open(_rb, encoding='utf-8').read() if os.path.exists(_rb) else 'User-agent: *\n'
if '/preview/' not in _txt:
    _txt = _txt.rstrip('\n') + '\nDisallow: /preview/\n'
    open(_rb, 'w', encoding='utf-8').write(_txt)

# seats lookup page (third year): static page + prebuilt JSON index
import shutil as _shs
_shs.copytree('src/static/seats', OUT + '/seats', dirs_exist_ok=True)
print('path: /seats built')

# Root-level policy URLs (/privacy, /privacy.html, /terms, /terms.html).
# Google's OAuth branding page and the app store listings ask for stable root URLs,
# so the Arabic policy is also served from the root; the per-language pages stay put.
for _stem in ('privacy','terms','cookies'):
    _src = OUT + f'/ar/{_stem}.html'
    if os.path.exists(_src):
        _html = open(_src, encoding='utf-8').read()
        open(OUT + f'/{_stem}.html', 'w', encoding='utf-8').write(_html)
        _os.makedirs(OUT + f'/{_stem}', exist_ok=True)
        open(OUT + f'/{_stem}/index.html', 'w', encoding='utf-8').write(_html)
        print(f'root policy: /{_stem} and /{_stem}.html')
