// Pretty URL /atharha/a/<slug>: serve the static shell; atharha-public.js reads the slug from the path.
export async function onRequest({ request, env }) {
  const u = new URL(request.url);
  u.pathname = '/atharha/a/';
  u.search = '';
  return env.ASSETS.fetch(new Request(u.toString(), { method: 'GET', headers: request.headers }));
}
