# Articles: static build -> Postgres (stage 1)

Goal: Postgres becomes the source of truth for articles while the static pages keep serving exactly as
they do today. Nothing user-visible changes in stage 1; it proves the data path and unblocks the scale
plan (README, "Scaling to a million articles").

## Schema

```sql
create table if not exists public.articles (
  id          bigserial primary key,
  slug        text not null,
  lang        text not null default 'ar',
  title       text not null,
  summary     text,
  body        text not null,
  body_html   text,
  category    text,
  author_id   text,
  author_name text,
  published_at date,
  updated_at  timestamptz not null default now(),
  source      text default 'build',
  unique (slug, lang)
);

create index if not exists articles_published_idx on public.articles (published_at desc);
create index if not exists articles_category_idx  on public.articles (category);
create index if not exists articles_author_idx    on public.articles (author_id);

alter table public.articles add column if not exists fts tsvector
  generated always as (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(body,''))) stored;
create index if not exists articles_fts_idx on public.articles using gin (fts);

alter table public.articles enable row level security;
create policy articles_read on public.articles for select using (true);
-- writes only through the service role, which bypasses RLS
```

`to_tsvector('simple', ...)` is deliberate: Postgres ships no Arabic configuration, so the simple
configuration indexes words as-is. Good enough for stage 1; a proper Arabic stemmer or an external index
comes later.

## Loading

`src/load_articles.py` reads the same `ARTICLES` list the build renders and upserts to `/rest/v1/articles`
with `Prefer: resolution=merge-duplicates`. It needs `SUPABASE_SERVICE_KEY` in the environment - never in
the repo, never in a message. `--dry-run` prints what it would send.

## Serving (stage 2)

A Worker route `/ar/blog/<slug>` reads the row, renders the same template server-side and caches at the
edge. The static page stays until the dynamic one is proven on a sample.

## Status

- Schema: ready to apply.
- Loader: written and dry-run verified, needs the service key to run.
- Blocker: the service-role key is not in the repo, not in memory, and not readable from the Worker
  secret. It has to come from the Supabase dashboard.


## Status 2026-12-04

- Schema applied to `public.articles` (id, slug, lang, title, summary, body, category, author_id,
  author_name, published_at, updated_at, source, unique(slug,lang), generated `fts`, GIN index,
  RLS + public select policy, `grant select` to anon/authenticated).
- 1,000 articles loaded via `src/load_articles.py` (body = paragraphs joined with blank lines).
- Read path live on Worker `mostashar-api` (https://mostashar-api.elmostashar-official.workers.dev):
  /health, /articles, /articles/<slug>, /a/<slug>. Source `src/api_worker.js`.
- Still static: every page users land on. Next step is routing `/ar/blog/<slug>` to the worker.
