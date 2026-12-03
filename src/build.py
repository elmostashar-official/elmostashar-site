"""Builds the static site into public/. Run: python3 src/build.py"""
import json,os,html,shutil,urllib.parse as up
import sys; sys.path.insert(0,os.path.dirname(__file__))
from strings import *
from icons import *
from content import *
from lang import LANGS
POSTS=[FB(p) for p in POSTS]
eps=[FB(e) for e in eps]
for _s in SECTIONS.values():
    _s['name']=FB(_s['name']); _s['intro']=FB(_s['intro'])
SOC=[(k,FB(n),u) for k,n,u in SOC]
RTL=lambda L: LANGS[L][1]=='rtl'
ARW=lambda L: '←' if RTL(L) else '→'
BASE='https://elmostashar.web.app'
OUT='public'
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
E=html.escape
shutil.copy('src/static/style.css',OUT); shutil.copy('src/static/app.js',OUT)
import hashlib
VER=hashlib.md5(open('src/static/style.css','rb').read()+open('src/static/app.js','rb').read()).hexdigest()[:8]
PREFIX=os.environ.get('SITE_PREFIX','')
def route(name):
    stem=name[:-5]
    if stem=='index': return ''
    if stem.startswith('year-'): return '/year/'+stem[5:]
    if stem.startswith('video-'): return '/video/'+stem[6:]
    if stem.startswith('ep') and stem[2:].isdigit(): return '/podcast/'+stem
    if stem.startswith('post-'): return '/blog/'+stem[5:]
    if stem.startswith('author-'): return '/author/'+stem[7:]
    if stem in ('apps','extensions'): return '/store/'+stem
    return '/'+stem
def fn(name,L): return f'{PREFIX}/{L}{route(name)}'
def write(L,name,content):
    p=OUT+f'/{L}'+(route(name) or '/index')+'.html'
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w',encoding='utf-8').write(content)
def page(L,name,title,body,desc=None):
    t=T[L]; d=desc or BRAND[L]
    nav=''.join(f'<a href="{fn(h,L)}">{x}</a>' for h,x in [('index.html',t['home']),('blog.html',t['blog']),('about.html',t['about']),('contact.html',t['contact']),('year-3.html',t['years']),('sections.html',t['sectionslabel']),('apps.html',t['apps']),('extensions.html',t['ext']),('library.html',t['lib'])])
    sw='<details class="langs"><summary aria-label="Language">🌐 '+LANGS[L][0]+'</summary><div>'+''.join(f'<a href="{fn(name,c)}" hreflang="{c}" lang="{c}">{v[0]}</a>' for c,v in LANGS.items())+'</div></details><button type="button" class="theme" id="theme" aria-label="Light / Dark">◐</button>'
    soc=''.join(f'<a href="{u}" rel="noopener" target="_blank" aria-label="{n[L]}" title="{n[L]}">{svg(k)}</a>' for k,n,u in SOC)
    dr=LANGS[L][1]
    alts=''.join(f'<link rel="alternate" hreflang="{c}" href="{BASE}{fn(name,c)}">' for c in LANGS)
    h=f'''<!doctype html>
<html lang="{L}" dir="{dr}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | {t['name']}</title><meta name="description" content="{E(d)}">
<meta property="og:title" content="{E(title)} | {t['name']}"><meta property="og:description" content="{E(d)}"><meta property="og:locale" content="{LANGS[L][2]}"><meta property="og:type" content="website">
{alts}
<script>try{{var th=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=th}}catch(e){{}}</script><link rel="icon" href="{PREFIX}/icon.svg"><link rel="stylesheet" href="{PREFIX}/style.css?v={VER}"></head><body>
<header class="top"><div class="bar"><a class="logo" href="{fn('index.html',L)}"><span class="mark">{'م' if L in ('ar','fa') else 'M'}</span><span>{t['name']}</span></a>
<form class="sbox" action="{fn('search.html',L)}" method="get"><input type="search" name="q" placeholder="{t['ph']}" aria-label="{t['search']}"><button>{t['search']}</button></form><div class="ctrl">{sw}</div></div><nav class="main">{nav}</nav></header>
<main>{body}</main>
<footer><div class="soc">{soc}</div><p class="rights">{t['rights']}</p><p>{E(BRAND[L])}</p></footer>
<script>window.MS={{copied:"{t['copied']}",lang:"{L}"}}</script><script src="{PREFIX}/app.js?v={VER}"></script></body></html>'''
    write(L,name,h)
def share(L,name,title):
    t=T[L]; u=BASE+fn(name,L); tt=up.quote(title+' - '+t['name']); l=up.quote(u)
    return f'<div class="share"><span>{t["share"]}</span><a target="_blank" rel="noopener" href="https://wa.me/?text={tt}%20{l}">{t["wa"]}</a><a target="_blank" rel="noopener" href="https://t.me/share/url?url={l}&text={tt}">{t["tg"]}</a><button type="button" data-copy="{E(u)}">{t["copy"]}</button><button type="button" class="like" data-like="{E(fn(name,"ar"))}" data-liketxt="{t["like"]}">♡ <b>{t["like"]}</b></button></div>'
def card(L,href,title,sub,thumb=None):
    im=f'<img loading="lazy" src="{thumb}" alt="">' if thumb else '<div class="aud">♪</div>'
    return f'<a class="card" href="{fn(href,L)}">{im}<h3>{E(title)}</h3><p>{E(sub)}</p></a>'
def th(v): return f'https://i.ytimg.com/vi/{v}/hqdefault.jpg'
def vembed(v,t): return f'<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/{v}" title="{E(t)}" loading="lazy" allowfullscreen></iframe></div>'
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
        page(L,name,ti,body,f'{ti} - {t["name"]}'); S[L].append(dict(t=ti,u=fn(name,L),k=t['podcast'],y=t['yrs'][3]))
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
    for s,(n,d) in t['stores'].items():
        page(L,f'{s}.html',n,f'<h1>{n}</h1><p>{d}</p><p class="empty">{t["storeempty"]}</p>'); S[L].append(dict(t=n,u=fn(f'{s}.html',L),k=t['section'],y=''))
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
    bl=''.join(card(L,p['id']+'.html',p[L]['t'],p[L]['d'],th(p['vid'])) for p in POSTS)
    page(L,'blog.html',t['blogt'],f'<h1>{t["blogt"]}</h1><div class="grid">{bl}</div>'); S[L].append(dict(t=t['blogt'],u=fn('blog.html',L),k=t['section'],y=''))
    # assistive sections
    for key,sec in SECTIONS.items():
        rows=''
        for n,(lab,date,dl,nl) in enumerate(sec['versions']):
            tag=f' <span class="tag">{t["latest_tag"]}</span>' if n==0 else ''
            btn=f'<a class="btn" href="{dl}" rel="noopener" target="_blank">{t["dlofficial"]}</a> ' if dl else ''
            rows+=f'<li><b dir="ltr">{lab}</b> · {date}{tag}<br>{btn}<a href="{nl}" rel="noopener" target="_blank">{t["notes_link"] if dl or key=="nvda" else t["dlofficial"]}</a></li>'
        blocks=''.join(f'<h2 id="b{i}">{x[0] if L=="ar" else x[1]}</h2><p class="empty">{t["secsoon"]}</p>' for i,x in enumerate(sec['blocks']))
        vers=f'<h2 id="versions">{t["verlabel"]}</h2><ul class="vlist">{rows}</ul><p class="note">{t["vsrc"]}</p>' if sec['versions'] else ''
        offh=f'<h2>{t["official_label"]}</h2><ul>'+''.join(f'<li><a href="{u}" rel="noopener" target="_blank">{x}</a></li>' for x,u in sec['official'])+'</ul>' if sec['official'] else ''
        off=''.join(f'<li><a href="{u}" rel="noopener" target="_blank">{x}</a></li>' for x,u in sec['official'])
        body=f'''<article class="art"><h1>{E(sec['name'][L])}</h1><p class="lead">{E(sec['intro'][L])}</p>
{vers}{blocks}{offh}{share(L,key+'.html',sec['name'][L])}</article>'''
        page(L,key+'.html',sec['name'][L],body,sec['intro'][L]); S[L].append(dict(t=sec['name'][L],u=fn(key+'.html',L),k=t['tech'],y=''))
    hub=''.join(card(L,k+'.html',v['name'][L],v['intro'][L]) for k,v in SECTIONS.items())
    page(L,'sections.html',t['sectionslabel'],f'<h1>{t["sectionslabel"]}</h1><div class="grid">{hub}</div>'); S[L].append(dict(t=t['sectionslabel'],u=fn('sections.html',L),k=t['section'],y=''))
    # about
    ab=FB({'ar':['المستشار منصة معرفة عامة ومبسطة: كل ما يتعلق بالمعرفة هتلاقيه هنا. بنشرح المواد باب بباب بلغة سهلة، ومعاها ملازم وكورسات وكتب صوتية.','نبدأ بمواد كلية الحقوق كأول محتوى، وأول مادة هي القضاء الإداري للفرقة التالتة بالفيديو والبودكاست. وبعدها مجالات تانية.','الهدف إن المذاكرة تبقى أبسط وأوضح، وإن كل حاجة تلاقيها في مكان واحد ومجانًا.','إعداد: أحمد سامي.'],
        'en':['Al-Mostashar is a general, simple knowledge platform: everything about knowledge is here. We explain subjects chapter by chapter in plain language, with study notes, courses and audiobooks.','We start with Faculty of Law subjects as the first content. The first subject is Administrative Judiciary for the third year, as video and podcast. More fields follow.','The goal is to make studying simpler and clearer, with everything in one place and free.','By Ahmed Sami.']})[L]
    page(L,'about.html',t['aboutt'],f'<article class="art"><h1>{t["aboutt"]}</h1><p class="lead">{t["name"]} - {t["slogan"]}</p><p>{E(BRAND[L])}</p>'+''.join(f'<p>{E(x)}</p>' for x in ab)+'</article>'); S[L].append(dict(t=t['aboutt'],u=fn('about.html',L),k=t['section'],y=''))
    cl=''.join(f'<a class="ccard" href="{u}" target="_blank" rel="noopener">{svg(k)}<span>{n[L]}</span></a>' for k,n,u in SOC)
    page(L,'contact.html',t['contactt'],f'<article class="art"><h1>{t["contactt"]}</h1><p>{t["cwords"]}</p><div class="cgrid">{cl}</div></article>'); S[L].append(dict(t=t['contactt'],u=fn('contact.html',L),k=t['section'],y=''))
    # home
    hv=''.join(card(L,f'video-{x[0]}.html',vt(x),t['video'],th(x[0])) for x in V[:4])
    hp=''.join(card(L,e['slug']+'.html',et(e),t['podcast']) for e in eps[:4])
    fy=''.join(f'<a class="ycard" href="{fn(f"year-{k}.html",L)}">{v}</a>' for k,v in t['yrs'].items())
    hb=''.join(card(L,p['id']+'.html',p[L]['t'],p[L]['d'],th(p['vid'])) for p in POSTS)
    st=''.join(f'<a href="{fn(s+".html",L)}"><b>{n}</b><span>{t["home_stores"]}</span></a>' for s,(n,d) in t['stores'].items())
    tc=''.join(f'<a class="ycard" href="{fn(k+".html",L)}">{v["name"][L]}</a>' for k,v in SECTIONS.items())
    body=f'''<section class="hero"><h1>{t['name']}</h1><p class="slogan">{t['slogan']}</p><p>{t['tagline']}</p><p class="sub">{t['tag2']}</p>
<form class="sbox big" action="{fn('search.html',L)}" method="get"><input type="search" name="q" placeholder="{t['ph2']}" aria-label="{t['search']}"><button>{t['search']}</button></form></section>
<section><h2>{t['pick']}</h2><div class="years">{fy}</div></section>
<section><h2>{t['latest']}</h2><div class="grid">{hv}</div><p><a href="{fn('year-3.html',L)}#videos">{t['allv']}</a></p></section>
<section><h2>{t['podsec']}</h2><div class="grid">{hp}</div><p><a href="{fn('year-3.html',L)}#pods">{t['allp']}</a></p></section>
<section><h2>{t['blog']}</h2><div class="grid">{hb}</div><p><a href="{fn('blog.html',L)}">{t['blog']} {ARW(L)}</a></p></section>
<section><h2>{t['sectionslabel']}</h2><div class="years">{tc}</div><p><a href="{fn('sections.html',L)}">{t['sectionslabel']} {ARW(L)}</a></p></section>
<section class="stores">{st}</section>'''
    page(L,'index.html',t['home'],body)
    page(L,'search.html',t['search'],f'<h1>{t["search"]}</h1><div id="results" data-src="{PREFIX}/search-{L}.json" data-res="{t["results"]}" data-empty="{t["typeq"]}"></div>')
    json.dump(S[L],open(OUT+f'/search-{L}.json','w',encoding='utf-8'),ensure_ascii=False)
open(OUT+'/icon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f3d3e"/><text x="32" y="45" font-size="38" text-anchor="middle" fill="#e8c26a" font-family="serif">م</text></svg>')
open(OUT+'/404.html','w',encoding='utf-8').write('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>الصفحة مش موجودة | Page not found</title><body style="font-family:sans-serif;text-align:center;padding:4rem"><h1>الصفحة مش موجودة</h1><p>Page not found</p><a href="/ar">الرئيسية</a> · <a href="/en">Home</a>')
open(OUT+'/robots.txt','w').write('User-agent: *\nAllow: /\nSitemap: '+BASE+'/sitemap.xml\n')
urls=[s['u'] for L in S for s in S[L]]+['/ar','/en']
open(OUT+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{BASE}{u}</loc></url>' for u in dict.fromkeys(urls))+'</urlset>')

