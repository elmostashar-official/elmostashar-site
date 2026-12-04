// mostashar-api: serves articles from Supabase Postgres (migration stage 2).
const SB = 'https://przfescoptlniryebjua.supabase.co/rest/v1';
const KEY = 'sb_publishable_iIsq9-prMkjRPcaB1MerLQ_mwhRbkpP';
const SITE = 'https://elmostashar-site.pages.dev';
const TTS = 'https://mostashar-tts.elmostashar-official.workers.dev';

const H = { apikey: KEY, Authorization: 'Bearer ' + KEY };

async function sb(path, extra) {
  const r = await fetch(SB + path, { headers: Object.assign({}, H, extra || {}) });
  const body = await r.text();
  return { status: r.status, body, range: r.headers.get('content-range') };
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Mirrors src/build.py render() so dynamic and static pages agree.
function render(body) {
  const out = []; let ul = [];
  const flush = () => { if (ul.length) { out.push('<ul>' + ul.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>'); ul = []; } };
  for (const ln of String(body || '').split('\n')) {
    if (!ln.trim()) continue;
    if (ln.startsWith('- ')) { ul.push(ln.slice(2)); continue; }
    flush();
    if (ln.startsWith('## ')) out.push('<h2>' + esc(ln.slice(3)) + '</h2>');
    else if (ln.endsWith(':') && ln.length < 22) out.push('<h3>' + esc(ln.slice(0, -1)) + '</h3>');
    else out.push('<p>' + esc(ln) + '</p>');
  }
  flush();
  return out.join('\n');
}

function page(a) {
  const key = 'post-' + a.slug;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(a.title)} | المستشار</title>
<meta name="description" content="${esc(a.summary || '')}">
<link rel="canonical" href="${SITE}/ar/blog/${esc(a.slug)}">
<style>
:root{--ink:#14181f;--muted:#5b6675;--line:#e3e7ee;--brand:#0f4c81}
*{box-sizing:border-box}body{margin:0;font-family:"Noto Naskh Arabic",Georgia,serif;color:var(--ink);background:#fff;line-height:1.9}
header{border-bottom:1px solid var(--line);padding:14px 20px;display:flex;gap:14px;align-items:center}
header a{color:var(--brand);text-decoration:none;font-weight:700}
main{max-width:760px;margin:0 auto;padding:28px 20px 60px}
h1{font-size:1.9rem;line-height:1.5;margin:.2em 0 .4em}
h2{font-size:1.35rem;margin:1.6em 0 .5em;color:var(--brand)}
h3{font-size:1.1rem;margin:1.2em 0 .4em}
.meta{color:var(--muted);font-size:.9rem;margin-bottom:1.2em}
.summary{background:#f6f8fb;border-right:4px solid var(--brand);padding:14px 16px;margin:0 0 1.6em;border-radius:6px}
p{margin:0 0 1.1em;font-size:1.06rem}
ul{margin:0 0 1.2em;padding-inline-start:1.4em}
button{font:inherit;background:#eef4fb;color:var(--brand);border:1px solid #cfe0f2;border-radius:8px;padding:8px 16px;cursor:pointer}
footer{border-top:1px solid var(--line);padding:18px 20px;color:var(--muted);font-size:.85rem;text-align:center}
.badge{display:inline-block;background:#eef4fb;color:var(--brand);border-radius:999px;padding:2px 10px;font-size:.8rem}
</style></head><body>
<header><a href="${SITE}/ar/">المستشار</a><span class="badge">من قاعدة البيانات</span></header>
<main>
<h1>${esc(a.title)}</h1>
<div class="meta">${esc(a.author_name || 'أحمد سامي')} · ${esc(a.published_at || '')} · ${esc(a.category || '')}</div>
${a.summary ? '<div class="summary">' + esc(a.summary) + '</div>' : ''}
<p><button id="art-listen" data-key="${esc(key)}">اسمّعني</button></p>
<article id="art-body">${render(a.body)}</article>
</main>
<footer>تُعرض هذه الصفحة مباشرة من قاعدة بيانات المستشار (Postgres). <a href="${SITE}/ar/blog/${esc(a.slug)}">النسخة الثابتة</a></footer>
<script>
document.getElementById('art-listen').addEventListener('click', async function(){
  const b=this, k=b.dataset.key, text=document.getElementById('art-body').innerText;
  b.disabled=true; b.textContent='بيجهّز الصوت…';
  try{
    let r=await fetch('${TTS}/tts?key='+encodeURIComponent(k));
    if(!r.ok){ r=await fetch('${TTS}/tts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:k,text:text})}); }
    if(!r.ok) throw new Error('tts '+r.status);
    const blob=await r.blob(); const url=URL.createObjectURL(blob);
    const au=new Audio(url); au.play();
    b.textContent='بيشتغل الصوت…'; au.onended=()=>{b.disabled=false;b.textContent='اسمّعني';};
  }catch(e){ b.disabled=false; b.textContent='اسمّعني'; }
});
</script>
</body></html>`;
}

export default {
  async fetch(req) {
    const u = new URL(req.url);
    const p = u.pathname;
    if (p === '/health') {
      const r = await sb('/articles?select=slug&limit=1', { Prefer: 'count=exact' });
      return json({ ok: r.status === 200 || r.status === 206, articles: Number((r.range || '').split('/')[1]) || null, source: 'postgres', ts: new Date().toISOString() });
    }
    if (p === '/articles' || p === '/articles/') {
      const limit = Math.min(parseInt(u.searchParams.get('limit') || '20', 10) || 20, 100);
      const offset = parseInt(u.searchParams.get('offset') || '0', 10) || 0;
      const cat = u.searchParams.get('cat');
      let q = '/articles?select=slug,title,summary,category,published_at,author_name&order=published_at.desc,slug.asc&limit=' + limit + '&offset=' + offset;
      if (cat) q += '&category=eq.' + encodeURIComponent(cat);
      const r = await sb(q, { Prefer: 'count=exact' });
      const total = Number((r.range || '').split('/')[1]) || null;
      const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' };
      if (total) headers['x-total-count'] = String(total);
      return new Response(r.body, { status: r.status === 206 ? 200 : r.status, headers });
    }
    const m = p.match(/^\/articles\/(.+)$/);
    if (m) {
      const r = await sb('/articles?select=slug,title,summary,category,published_at,author_name,body&slug=eq.' + encodeURIComponent(m[1]) + '&limit=1');
      return new Response(r.body, { status: r.status === 206 ? 200 : r.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' } });
    }
    const h = p.match(/^\/a\/(.+)$/);
    if (h) {
      const slug = decodeURIComponent(h[1]).replace(/\.html$/, '');
      const r = await sb('/articles?select=slug,title,summary,category,published_at,author_name,body&slug=eq.' + encodeURIComponent(slug) + '&limit=1');
      let rows = [];
      try { rows = JSON.parse(r.body); } catch (e) {}
      if (!rows.length) return new Response('not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      return new Response(page(rows[0]), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
    }
    return json({ ok: true, routes: ['/health', '/articles', '/articles/<slug>', '/a/<slug>'] });
  },
};

function json(o) {
  return new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
