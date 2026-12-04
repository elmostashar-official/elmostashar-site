// mostashar-store-api: one public JSON catalogue for the web stores, the Telegram bots and future apps.
// Source of truth: the build output /store/catalogue.json (generated from src/products.json).
const CATALOGUE_URL = 'https://elmostashar.pages.dev/store/catalogue.json';
const CACHE = 'public, max-age=300, s-maxage=600';

const HDR = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': CACHE,
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const norm = (s) => String(s || '').toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();

let memo = { at: 0, data: null };

async function catalogue() {
  const now = Date.now();
  if (memo.data && now - memo.at < 60_000) return memo.data;
  const r = await fetch(CATALOGUE_URL, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!r.ok) throw new Error('catalogue fetch ' + r.status);
  const data = await r.json();
  memo = { at: now, data };
  return data;
}

function match(item, q) {
  if (!q) return true;
  const hay = norm(item.title?.ar) + ' ' + norm(item.title?.en) + ' ' + norm(item.kind) + ' ' + norm(item.id);
  return hay.includes(norm(q));
}

function slim(i) {
  return {
    id: i.id, kind: i.kind, store: i.store, platform: i.platform,
    title: i.title, price: i.price, currency: i.currency, free: i.free,
    cover: i.cover, url: i.url, draft: i.draft,
  };
}

function page(list, u) {
  const limit = Math.min(parseInt(u.searchParams.get('limit') || '50', 10) || 50, 200);
  const offset = parseInt(u.searchParams.get('offset') || '0', 10) || 0;
  return { total: list.length, limit, offset, items: list.slice(offset, offset + limit) };
}

export default {
  async fetch(req) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HDR });
    if (req.method !== 'GET') return json({ error: 'read only: GET' }, 405);
    const p = u.pathname.replace(/\/+$/, '') || '/';
    let cat;
    try { cat = await catalogue(); } catch (e) {
      return json({ error: 'catalogue unavailable', detail: String(e.message || e) }, 503);
    }
    const items = cat.items || [];
    const q = u.searchParams.get('q') || '';

    if (p === '/' || p === '/v1') {
      return json({
        name: 'El Mostashar store API', version: 1, updated: cat.updated, count: items.length,
        routes: ['/v1/catalogue', '/v1/books?q=&limit=&offset=', '/v1/apps?platform=windows|linux|android&kind=app|ext&q=',
                 '/v1/search?q=', '/v1/items/<id>'],
        auth: 'none: all routes are public read-only',
      });
    }
    if (p === '/v1/catalogue') return json(cat);
    if (p === '/v1/books') {
      const list = items.filter((i) => i.store === 'books' && match(i, q));
      return json(page(list, u));
    }
    if (p === '/v1/apps') {
      const platform = (u.searchParams.get('platform') || '').toLowerCase();
      const kind = (u.searchParams.get('kind') || '').toLowerCase();
      const list = items.filter((i) => i.store === 'apps'
        && (!platform || (i.platform || '').toLowerCase() === platform)
        && (!kind || (i.kind || '').toLowerCase() === kind)
        && match(i, q));
      return json(page(list, u));
    }
    if (p === '/v1/search') {
      if (!q) return json({ error: 'q is required' }, 400);
      const list = items.filter((i) => match(i, q));
      return json({ q, total: list.length, items: list.map(slim) });
    }
    const m = p.match(/^\/v1\/items\/(.+)$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      const item = items.find((i) => i.id === id);
      if (!item) return json({ error: 'not found', id }, 404);
      return json(item);
    }
    return json({ error: 'unknown route', path: p }, 404);
  },
};

function json(o, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: HDR });
}
