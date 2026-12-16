# المستشار (El Mostashar) - site source

Static, multilingual (14 languages) knowledge site built by `src/build.py` into `public/`.
Arabic RTL first, liquid-glass design, light/dark, clean URLs (`/xx/...`).

## Build and deploy

    python3 src/build.py          # regenerates public/ (deletes and rebuilds it)
    ./deploy-all.sh               # firebase, netlify, cloudflare pages, surge, github, codeberg, infinityfree

Individual deploys (used when a host is skipped):

    ./node_modules/.bin/firebase deploy --only hosting --project elmostashar --non-interactive
    CLOUDFLARE_API_TOKEN=$(cat deploy-secrets/cloudflare_token.txt) npx wrangler@3 pages deploy public --project-name elmostashar --branch main
    SURGE_LOGIN=... SURGE_TOKEN=... npx surge ./surge_public elmostashar.surge.sh
    # github: rsync public/ + src/ into the repo, push, then dispatch .github/workflows/pages.yml
    # codeberg: push to the `pages` branch with a generated _redirects (see deploy-all.sh)
    python3 deploy-infinityfree.py    # FTP; hash manifest keeps repeat runs incremental

`deploy-secrets/` holds the tokens and is NOT pushed. Ask the user's Instinct for them.

## Layout

- `src/build.py` - page templates, routing, all page generation
- `src/store.py` - store catalogue (`PRODUCTS`), store/product/cart renderers, `WORKER_ENDPOINT` + `WORKER_KEY`
- `src/static/` - style.css, app.js (theme + search), store.js (cart + order POST), og.png
- `src/articles*.py`, `content.py`, `strings.py`, `legal.py`, `lang.py`, `feeds.py` - content and translations
- `src/store.py` is imported as `ST` in build.py

## Live hosts

| host | state |
| --- | --- |
| elmostashar.pages.dev | **canonical site**, Cloudflare Pages, deployed by the git build and by wrangler |
| elmostashar.web.app | **the app only, not this site**: the Android/web app owns the root here (owner decision, 16 Dec 2026) |
| elmostashar.surge.sh | surge |
| elmostashar-official.github.io/elmostashar-site | GitHub Pages, needs workflow dispatch |
| elmostashar-official.codeberg.page | Codeberg Pages, `pages` branch + `_redirects` |
| elmostashar.free.nf | InfinityFree, FTP only (static mirror; its firewall breaks wp-admin and AJAX) |
| elmostashar.netlify.app | **dead**: Netlify account credit exhausted, deploys rejected |
| elmostashar.onrender.com | manual deploy from the Render dashboard only |

### Why the Firebase deploy is switched off (do not re-enable by accident)

A Firebase Hosting deploy is a whole-site release: the content served by a channel is packaged
into a version and the release points at it, so a deploy replaces everything that was there.
On 16 December 2026 the owner decided that elmostashar.web.app belongs to the app (its
`index.html` sits at the root). Deploying this site there deletes the app's root file, and
the app's own deploy deletes this site's pages (that is why /ar/ on web.app returns 404).
So the Firebase step in `.github/workflows/refresh.yml` is commented out on purpose, and
`firebase.json` is kept only for the app's deployment. pages.dev is the site; web.app is
the app. Re-enabling it needs a decision that both are published as one release.


WordPress staging site: https://elmostashar.atwebpages.com/ (AwardSpace free). No outbound HTTP,
so no plugin installs. Its theme `functions.php` carries the footer social row (EMS_SOCIAL_V1)
and the analytics tag (EMS_ANALYTICS_V1).

## Analytics

GoatCounter, account https://elmostashar.goatcounter.com/ (brand Gmail login, saved in the
vault as "GoatCounter - El Mostashar"). The tag is in the build template, so every page and
every future build carries it. Credentials are in the user's vault, not in this repo.

**Visitor tracker (added 2026-12-07).** The per-visit beacon lives in the build itself, so every
deploy carries it: `<script defer src="https://elmostashar-stats.pages.dev/b.js"></script>` at the end
of `src/build.py` (main template), `src/hosted_atharha.py` (`shell()`), `src/chat.py`, and the two
static pages `src/static/join/index.html` and `src/static/library-books-ar.html`. Before this it had
been bolted onto the deployed `ads.js` only, and each Cloudflare Git build (which runs
`python3 src/build.py` and publishes `public/`) wiped it: deploys of 6 Dec 00:12, 6 Dec 06:06 and
7 Dec 06:26 all came back without it. Never inject it into a deployment only.

**Academy:** the same beacon (`https://mmacademy-stats.pages.dev/b.js`) is in `academy/build.py` (FOOT),
so an academy rebuild keeps it. Verified on a preview deployment (branch `beacon-test`), production
untouched.

**Ads on أثرها:** the 12 atharha pages load `/ads.js` and carry one slot
(`<div class="adslot" data-surface="store" data-slot="inline">`) after the page content; the slot renders
nothing until the ads API returns an ad, so an empty slot leaves no gap.
Dashboard: https://elmostashar-stats.pages.dev/d-4c517587be4fdc1fd78acaac3508f3f0/ (academy:
https://mmacademy-stats.pages.dev/d-79915d33e46f373cf933adafab197bb1/). Data goes to a Google Sheet
through Apps Script; the dashboards read `/api/stats?p=<key>`.

## Store

Static product pages + a client-side cart (`src/static/store.js`) + an order form that POSTs one
order per cart item to the Telegram-bot Worker:

    POST https://mostashar-bots.elmostashar-official.workers.dev/order
    Content-Type: application/json, X-Order-Key: <key in src/store.py>
    {"type":"video|image|file|text|audio","text":"...max 2000 chars","contact":"...","chat":"optional"}
    -> {"ok":true,"id":"..."}

`type` comes from the product kind via `DELIVERY` in `src/store.py`. Payment is arranged after
the order reaches the bot (Vodafone Cash / InstaPay); no card gateway yet.

### Store URL scheme (planned, waiting on the owner's confirmation)

The owner wants Google-Play-shaped URLs, from two Play links he sent:

    /store/apps/details?id=<app-id>
    /store/apps/dev?id=<developer-id>

**Per-surface mapping to match Google literally (owner, 2026-12-04) - awaiting his final go:**

    app:        /store/apps/details?id=<id>          (no name in the path)
    developer:  /store/apps/dev?id=<id>              (no name in the path)
    book:       /store/books/details/<title>?id=<id> (title in the path)

    audio/podcast and any other surface: same rule as books - name in the path, id in the query.
    Articles: /ar/blog/<slug>?id=<id> (already live and verified).

Old shapes keep redirecting: /ar/store/<slug>, /ar/store/p-<id>, /ar/post-<slug>, /ar/blog/<slug>.html.

**LIVE (2026-12-04), the shapes in force:**

    book detail   /ar/store/books/details/<title-slug>?id=<id>      (no publisher in the path)
    app detail    /ar/store/apps/details?id=<id>                    (no developer in the path)
    developer     /ar/store/apps/dev?id=<developer-id>
    publisher     /ar/store/books/publisher?id=<publisher-id>
    article       /ar/blog/<slug>?id=<id>

## Public store API

Base URL: `https://mostashar-store-api.elmostashar-official.workers.dev` (our own Cloudflare domain,
source `src/store_api_worker.js`). Read-only JSON, no auth needed, CORS open, cache headers
`public, max-age=300, s-maxage=600`.

    GET /                       routes + version + count
    GET /v1/catalogue           the whole catalogue
    GET /v1/books?q=&limit=&offset=
    GET /v1/apps?platform=windows|linux|android&kind=app|ext&q=&limit=&offset=
    GET /v1/search?q=           Arabic or English, normalized (hamza/alef/ta-marbuta/diacritics)
    GET /v1/items/<id>          full detail incl. download_url, price, pages, cover, url

Source of truth: `src/products.json` -> build -> `/store/catalogue.json` on the site; the worker fetches
that file (60s in-memory, 300s edge cache). One copy of the data, read by the web stores, the Telegram
bots and any future app. What still needs auth: nothing for reads; ordering, seller dashboards and
anything that writes will need the account system (Supabase) once it is wired.

## Store search

Client-side over `/store/search.json` (generated at build: every product plus every seller page).
`src/static/search.js`: normalized substring match (Arabic diacritics, alef/hamza/ya/ta-marbuta folded,
English lowercased), instant results, ArrowUp/ArrowDown/Enter/Escape, click-away, full-width panel on
phones. Measured on the live books store: 0.00-0.10 ms per keystroke over the 12-item index.

**Status: on hold, superseded (2026-12-04).** First shape confirmed by the owner was a readable Latin
slug in the query: `/store/apps/details?id=mostashar-notes`, `/store/apps/dev?id=ahmed-samy`. He then
sent a Google Play Books link, where the readable name sits in the path and a short id sits in the
query - `/store/books/details/<title>?id=<id>` - and that fuller shape has been proposed back to him
for books, apps and developer pages. **Do not commit routes until he answers.**

Mirror for all three stores:

    apps:   /store/apps/details/<name>?id=<id>        /store/apps/dev/<name>?id=<id>
    books:  /store/books/details/<name>?id=<id>       /store/books/publisher/<name>?id=<id>
    audio:  /store/audio/details/<name>?id=<id>       /store/audio/author/<name>?id=<id>

(the pending proposal; the earlier slug-only query form is superseded)

**FINAL (owner, 2026-12-04): one URL shape everywhere - name in the path, id in the query - for the
three stores, articles and publishing, not just the stores.** Implementation plan, in this order:

1. Canonical URLs gain `?id=<id>`: `/ar/blog/<slug>?id=<slug>` (articles), `/store/<store>/details/<name>?id=<id>`,
   `/store/<store>/<dev|publisher|author>/<name>?id=<id>`. Query strings do not change what static
   hosting serves, so the name-in-path part needs no router: it is a real directory per item.
2. A redirect map committed in the repo (`public/_redirects`, Cloudflare Pages format) covering every
   legacy form: `/ar/post-<slug>`, `/ar/blog/<slug>.html`, `/ar/p-<id>`, `/ar/store/p-<id>`,
   `/ar/storepage`, `/ar/apps`, `/ar/extensions`, and the pre-store paths. Old URLs 301 to the new
   canonical with its id, so anything archived or shared keeps working.
3. Verify live: a sample of new URLs and every row of the redirect map, then report.

Every old path keeps working: static redirects (Pages `_redirects`, 301/308) from `/ar/store/<slug>`,
`/ar/store/p-<slug>` and the pre-store paths to the new URLs, so nothing already published or linked
breaks. The query-string routes are rendered client-side from `store/products.json` (one file, so the
page and the bot never disagree).

## Pending work

Queue, in the owner's order (4 December 2026):

1. **Videos tab, phase 1** - live. Our own videos from the channel, embedded in place, plus the podcast
   episodes. Phase 2 is a design report only, no build.
2. **The أحمد سامي site and its pages** - his hosted site, his developer account and developer page on the
   apps store, and his publisher page on the books store.
3. **The three stores** - المتجر (products), متجر الكتب (books), متجر التطبيقات والإضافات (apps and
   add-ons), with per-store seller accounts, seller dashboards, categories, ratings and reviews,
   shareable products, free listings, and the multi-seller marketplace.
4. **المستشار فورما** - our own Google Forms as a standalone product. (Position relative to the stores is
   being confirmed with the owner; built after them until he says otherwise.)
5. Everything else after that: laws library expansion, academy site, blog open publishing, hosting,
   ads, plans.

Not droppable: the **database migration** has to land before about 2,000 articles - see the scaling
section. Laws library, listen button and legal pages are already live.

Carried over / housekeeping:

- Accounts system (Supabase): phone identity verified through the Telegram bot, then Google, then
  X sign-in. Schema carries membership tiers: `waitlist`, `free`, `paid`, `gifted`, paid optional,
  free tier ad-supported (ad serving later).
- Render: manual deploy from its dashboard (auto-deploy off).
- Netlify: dead, no credits. Do not spend money on it. InfinityFree and surge.sh are out of the mirror
  rotation; the live mirrors are Cloudflare Pages (`elmostashar.pages.dev`, canonical) and
  `elmostashar-official.github.io`.
- Store polish: cart empty state needs a "browse the store" link; the store landing heading still says
  "متجر التطبيقات" and should become "المتجر" once the real catalogue lands.
- Three-store state (2026-12-04): main store `/ar/store/` live; books store `/ar/store/books` live with
  its own catalogue filter (`kind: book`, publisher account type); apps `/ar/store/apps` and add-ons
  `/ar/store/extensions` are live but empty until products of those kinds exist (they now filter by
  kind instead of showing the whole catalogue, and show an empty-state line). Books store has one
  draft book product as the shape reference. Store landing heading fix still open.

## Three stores and platform terms

The platform runs three separate stores. The legal pages are **per account type plus the buyer**, so
there are eight in total - مطور (developer), ناشر (publisher), تاجر (merchant) and المستخدم/المشتري
(buyer/visitor) - each with its own Arabic Terms of Service (بنود الخدمة) and Privacy Policy
(سياسة الخصوصية):

The three stores:

1. **المتجر** - the main products store (videos, images, files, text, audio; delivery via the Telegram
   bot). Seller account type: **حساب تاجر** (merchant). UX reference: **Amazon**.
2. **متجر الكتب** - the books store. Seller account type: **حساب ناشر** (publisher). UX reference:
   **Amazon Kindle / Google Play Books**.
3. **متجر التطبيقات والإضافات** - the apps and add-ons store. Seller account type: **حساب مطور**
   (developer). UX reference: **Google Play / Amazon Appstore**.

Store product features, common to all three stores:

- Categories, and ratings and reviews.
- Products are shareable (shareable product link).
- Every product listing carries: image, type, description, name, price.
- A seller may list a product as **FREE** (price 0), especially apps and books, with free download.

Each account type gets its own registration flow and its own dashboard, appropriate to its store.
The seller dashboard's product form must cover these fields, including the free/price-0 option.
Seller accounts are **siloed per store**: a developer account reaches only the apps and add-ons store,
a publisher account only the books store, a merchant account only the main products store. There is no
cross-store access.

Platform commission on sales is 1-2%; the drafted terms state **2%** and the owner can adjust it.
The legal pages are drafted early since they block nothing.

**Payout model - two phases, both described in the terms:**

- *Phase 1 (now, before we have a payment gateway):* the seller is paid directly by the buyer
  (Vodafone Cash / InstaPay, as the store works today). The platform never holds seller funds and is a
  venue, not a payment intermediary. The 2% commission is settled between El Mostashar and the seller
  afterwards, periodically. This is the owner's rule: he has no involvement in anyone's money.
- *Phase 2 (once our own payment gateway is live):* payments flow through the gateway, the commission
  is deducted at source, and El Mostashar settles with each merchant on that merchant's chosen cadence
  (weekly or monthly).

The merchant has three ways the commission can be settled, and the terms cover all three:

1. *Online payment through us (gateway phase):* the commission is deducted immediately from the amount.
2. *Cash on delivery (الدفع عند الاستلام):* the buyer pays cash on receipt; the commission is collected
   from the merchant afterwards (we contact them, or collect periodically).
3. *From the merchant's on-site balance (رصيد):* the commission is deducted from the balance, e.g.
   netted against his accrued earnings from online orders, for merchants who prefer not to pay
   separately.

Merchant earnings accrue **daily at midnight** (12:00 AM) and the seller sees the balance build up in
their account; the actual payout settlement stays weekly or monthly per the merchant's choice. The
accrual is part of the seller dashboard scope, not only the terms.

The terms describe both phases and the transition between them.

## Open publishing on the blog

The blog becomes open publishing: anyone can create an account and publish their own articles on the
El Mostashar blog, not only the owner. He wants the whole Wikipedia model, and it may also work as a
news site when people publish news.

Scope:

- **Wikipedia-style structure and design** for the blog: article pages, category and topic navigation,
  author pages, and a look that reads as an encyclopedia rather than a personal blog.
- **Edit history / versioning** on every article - who changed what, when, with the ability to view and
  revert to an earlier version.
- **Author pages:** clicking an author's name opens their page listing all their articles, like a
  personal blog.
- **Author attribution** on every article: "written by <author name>", plus the publish date and time and
  a last-edited date and time, all in the article template.
- **SEO aimed at ranking first on Google.** Honestly: first place cannot be promised, only built toward -
  structured data, sitemaps, fast pages, clean internal linking, canonical URLs, Arabic-first metadata.
  Report ranking as a target, never as a guarantee.
- **Report / flag button** on every article.
- **Takedown workflow:** a flagged or violating post is reviewed and, if it breaks the platform's strict
  rules, removed immediately.
- **Strike system:** repeat violations lead to a temporary publishing suspension, then a permanent ban.
- **Author agreement** (in the legal set): the author is solely responsible for what they publish and the
  platform is not liable for it.

**Moderation policy - CONFIRMED by the owner:** publish first, enforce after.

## Queued from the owner (4 December 2026)

1. A hosted site named **أحمد سامي**.
2. A **developer account** on the apps store under **أحمد سامي**, with his developer page.
3. A **publisher page** under **أحمد سامي** on the books store.
4. **Template system for hosted sites**, WordPress-style: we supply the templates, the customer picks from
   our catalogue, and customers cannot upload their own. Only our vetted templates render, so no
   third-party template code ever runs on the platform. **Two classes, confirmed by the owner:** free
   templates unlock on the free plan, and the free catalogue stays available to everyone including paying
   subscribers. Paid templates are a **one-off purchase** the customer then owns and can download.
5. A hosted site for **اتوم**, plus an apps-store account and a developer account under its own name, the
   same as the أحمد سامي ones.
6. **Telegram store bots mirror the web stores exactly** (owner, 2026-12-04): one bot for the main
   store, one for the apps store, one for the books store - same catalogue, same rules, same product
   ids. The store must exist identically on Telegram and on the web. `src/products.json` stays the one
   source: the bots read it, they never hold a second copy of the data.
9. **Naming - CONFIRMED (owner, 2026-12-04): both identities exist on both stores.** Books store has
   two publisher pages (المستشار and أحمد سامي), apps store has two developer pages (المستشار and
   أحمد سامي), all separate pages with separate Latin slugs. Built: `seller-mostashar-publisher`,
   `seller-mostashar-developer` alongside the existing `seller-ahmed-sami-*` pages. Never merge the
   two identities into one page or one slug.
10. **Publisher account المستشار on the books store** (owner, 2026-12-04): it publishes the ملازم and
   the 8-page summary, both **free for everyone**, and every download is served from our own site -
   never from a third-party host. Same catalogue source as the web store and the Telegram bot.
9. **The apps store covers Windows, Linux and Android**, and add-ons and extensions are their own kind
   (`app`, `ext`) rather than sub-types of anything else.
8. **The AI product is a hosted site like any other** (owner, 2026-12-04): its own page, its own admin
   panel, its own URL in the same shape as every other hosted site. It is not a separate product surface
   bolted onto the main site; it joins the hosted-site workstream with the same account type, dashboard
   and URL scheme as the rest.

## Podcast platform

A podcast platform parallel to the videos platform: browse shows and episodes, play, follow. Our own
podcast is the first show; it opens to others later the same way the videos platform is planned.
Queued after videos tab phase 1.

## Scaling to a million articles (and ten million)

**Decision (owner, 4 December 2026): stay on the free tier, target 50,000 articles (up to 100,000
allowed), and move up only when we actually cross it. Postgres is required, so it is built from day one
rather than bolted on later.**

The long-range target is a million articles, with ten million mentioned. The current architecture cannot
get there: the build emits one static file per article per language, so 1,000 articles are already 9,000
article files inside a 15,038-file, 240MB deployment. A million articles would be roughly nine million
files, and a Pages deployment tops out far below that.

So the article corpus has to stop being static. Plan:

- **Static stays** for the shell and the marketing pages: home, about, contact, store landing, AI page,
  laws, legal, account. Those are few, they change rarely, and static is free and fast.
- **Articles move to a database** - Supabase Postgres (already our accounts backend) or D1 - with
  `slug`, `lang`, `title`, `body`, `author`, `published_at`, `updated_at` and a full-text index.
- **Rendering happens on request** in a Worker that returns server-rendered HTML, behind Cloudflare's
  edge cache. Hot articles are cached and cost nothing to serve; cold ones render in milliseconds.
- **Search** starts on Postgres full-text (tsvector + GIN), which is fine to a few hundred thousand
  rows, then moves to a dedicated index when it stops being fine.
- **Sitemaps shard** dynamically (50,000 URLs per file) instead of being written at build time.
- **Listing and pagination** become dynamic too; they are the first thing that breaks with a million
  rows.

Migration stages, with the current 1,000 articles working throughout:

1. **DONE (2026-12-04).** Schema in Supabase Postgres and all 1,000 articles loaded from the build
   sources (`src/load_articles.py`, upsert on `slug,lang`). Table `public.articles` with a generated
   `fts` tsvector, GIN index, RLS on, public select policy. Verified over the REST API with the
   publishable key: 1,000 rows, Arabic bodies intact.
2. **DONE for the read path (2026-12-04).** Worker `mostashar-api` at
   https://mostashar-api.elmostashar-official.workers.dev serves the corpus from Postgres:
   `/health` (row count), `/articles?limit&offset&cat` (JSON list), `/articles/<slug>` (JSON),
   `/a/<slug>` (full Arabic HTML page rendered from the database, same `render()` rules as the build,
   with the listen button wired to the TTS worker). Static pages are untouched and still the ones
   users land on. Source: `src/api_worker.js`. Next: point `/ar/blog/<slug>` at this worker and
   compare against the static page for a sample of articles.
3. Stop emitting article pages from the build; keep a small set of pre-rendered pages as cache warmers.
4. Move listing, search and sitemaps to dynamic.
5. Only then raise the corpus size.

### What breaks first on the way to 50,000

In the order it actually happens:

1. **The static build, at about 2,000 articles.** Nine language shells per article means 2,000 articles is
   ~18,000 files before anything else is counted, and a Pages deployment tops out there. This is the first
   wall and it is far below 50,000 - which is exactly why the migration starts now and not at 40,000.
2. **The git repository and build time.** `public/` is committed, so every article adds weight to the repo
   and time to every build.
3. **The database size**, at roughly 100,000 articles: 4KB of text each plus the full-text index lands
   around 500MB, which is the free Supabase ceiling. At 50,000 we sit near 250-300MB and are fine.
4. **Workers requests**, if traffic grows: the free plan is 100,000 requests/day. Search crawlers on a
   large corpus can consume that on their own.
5. **Search latency** last: Postgres full-text is comfortable at 50,000 rows and gets slow in the hundreds
   of thousands.

### The idle-pause risk (free tier)

Supabase pauses a free project after a week without activity (https://supabase.com/pricing). A paused
database is a dead article site, so this is a real availability risk, not a footnote. Handling:

- A scheduled Worker cron does a trivial read once a day. Cron triggers are free and the query is tiny, so
  the project never goes a week idle.
- If the database is unreachable anyway, article routes serve a cached copy or a clean fallback page with
  the static shell, never a raw error - the site stays browsable.
- The admin side shows database status, so a pause or a quota stop is visible instead of silent.

### What the ceiling and the cost look like

Verified 4 December 2026:

- **Cloudflare Workers free**: 100,000 requests/day and 10ms CPU per request
  (https://developers.cloudflare.com/workers/platform/limits/). 100k/day is about 3M/month - search
  engine crawlers alone can pass that on a large article site, so paid Workers ($5/month) is the
  realistic floor once articles go dynamic.
- **Supabase free**: 500MB database, 5GB egress, unlimited API requests, projects paused after a week of
  inactivity, 2 active projects (https://supabase.com/pricing).

Rough arithmetic, to be re-checked before committing to anything:

| Corpus | Text at ~4KB/article | Fits free Supabase (500MB)? | Realistic shape |
|---|---|---|---|
| 1,000 (today) | ~4MB | yes | static build, as now |
| 50,000 | ~200MB | yes, with room for indexes | dynamic, Workers free/paid boundary |
| 1,000,000 | ~4GB | no - 8x over | bodies in object storage, index in Postgres, paid Workers |
| 10,000,000 | ~40GB | no | sharded search index, bodies in object storage, real monthly bill |

At a million articles the free tier is over: the database alone is several GB, and the traffic needs a
paid Workers plan. Ten million is an infrastructure project with a monthly bill in the tens to low
hundreds of dollars, not a free-tier site. The honest statement to give the owner: 1,000 and 50,000 are
free-tier comfortable; a million is a paid, architected system; ten million is a different company
problem.

## Download architecture

Settled with the owner on 4 December 2026:

- **Hot files** - anything downloaded regularly - are served from our own domain on Cloudflare, so the
  user's browser downloads straight from us: no server hop, no third-party page, no cost per download.
- **Drive is the source of truth** for stored files; **Terabox is a cold mirror only**, never primary and
  never on the critical path. If a mirror cannot be fetched server-side, it stays a backup copy and
  serving falls back to Drive.
- **No user-facing path ever opens a third-party link.** Every download URL is ours. A route on our side
  fetches the file and streams it, so no Terabox link, ad page or interstitial ever reaches a user.
- Static files that ship with the build (the law PDFs, for example) are already in this position: they
  are served from `/laws/<file>` on our own domain.

## Storage proposal: a Telegram channel as the file backend

The owner's proposal for the archive and large files: keep files in a Telegram channel through a bot
that sends and receives them, to save storage cost. Recorded as HIS proposal, not adopted.

Assessment (checked 4 December 2026):

- **Size limits.** The cloud Bot API lets a bot download files of up to 20 MB (getFile) and upload files
  of up to 50 MB (sendDocument). Unlimited downloads and 2000 MB uploads need a self-hosted local Bot API
  server, which means running a server - not free-tier friendly.
  Sources: https://core.telegram.org/bots/api/methods/getfile.md,
  https://core.telegram.org/bots/api/methods/senddocument.md, https://core.telegram.org/bots/faq/
- **Durability.** A channel is not storage: no SLA, no backup, no restore, and Telegram can remove content
  or a channel without notice. Losing the channel loses the archive.
- **Terms risk.** Using the platform as a file backend is outside its intended use and the terms need a
  lawyer's read, not ours. A channel takedown would take every file with it.
- **User-uploaded content.** A bad fit. We would be holding other people's files in a channel under our
  account, with no access control, no audit trail, and full liability for whatever is uploaded.
- **Decision (owner, 4 December 2026):** **Google Drive is the primary storage.** Telegram is at most a
  mirror of our own public files, never primary and never for other people's uploads. **Terabox is
  approved as an extra mirror only** - not primary, not on the critical path, manual or scripted uploads
  are fine, and nothing may depend on it. **R2 is off the table** (no card rule).

### Free-tier ceiling

A Google account gets **15 GB shared across Gmail, Drive and Photos** - verified 4 December 2026 at
https://support.google.com/drive/answer/9312312. Every stored file comes out of that same 15 GB,
together with whatever the mailbox already uses.

At the ceiling Google stops accepting uploads; it does not bill us. So the storage layer must check
remaining quota before accepting a file, refuse cleanly with a clear message instead of failing
mid-upload, and show usage to the admin. When we approach it, the options are cleanup, a second Google
account as a separate store, or an approved mirror - not an upgrade.

## Unscoped idea: an archive

The owner wants "something like Internet Archive". No scope yet - it could be an archive of our own
books, laws, podcast and videos, or a public archive others contribute to. Do not build; he is being
asked what it should archive.

## Subscription plans

The platform has subscription plans covering hosting, ads and features. Tier names given by the owner,
in the order he listed them:

- برونزي (bronze)
- فضي (silver)
- ذهبي (gold)
- بلاتينيوم (platinum)
- ياقوتي (ruby)
- ماسي (diamond)
- Premium
- Pro
- Plus
- Free

The list may still grow ("and so on"). Order, and what each tier includes (storage, ad
share, features, price), are NOT specified yet. Do not invent limits or prices; ask when the plan work
starts.

Hypothesis only (not confirmed): the higher the plan, the bigger the site owner's ad revenue share.

## Advertising

Hosting is not free for us, so ads are the platform's revenue: ad slots on the blog, the store, and
every hosted site (and sub-blogs). This is a platform capability, not a per-page patch.

Open decisions for the owner, do not settle silently:

- Ad network: CONFIRMED by the owner - **both systems side by side**. AdSense stays and we add our own
  ad system alongside it.
- The split is **per surface type**, never one global number (owner, 2026-12-04). Video, audio /
  podcast and hosted customer websites are different surfaces and may carry different percentages.
  All of it lives in `src/ads_config.json`; no percentage is hardcoded anywhere in code.
  - **Our own surfaces** (stores, blog, videos, podcast): the whole share is ours. Owner said
    **90 or 95 percent**, and 90 is the number proposed back to him. Still unconfirmed, recorded as
    `status: "proposed"` in the config.
  - **Customer hosted sites**: the site owner gets a share. That number is **still open**, the owner
    is being asked; the config keeps `platform` and `owner` as `null` with `status: "open"`.
  - Earlier readings of 3% / 97% are discarded. Do not publish numbers until he confirms them.

Pipeline (live 2026-12-04):

- Tables in Supabase Postgres: `public.ads` (surface, slot, advertiser, title, body, image, target,
  weight, active; RLS read for active rows) and `public.ad_events` (ad_id, surface, slot,
  impression/click, page, ts; insert-only for anon). Split percentages live only in `src/ads_config.json`.
- Worker `mostashar-api` serves `GET /ads?surface=&slot=` (weighted pick), `POST /ads/event`
  (impression/click, called with sendBeacon), and `GET /ads/stats` behind an admin token held as a
  worker secret (service key is a worker secret too, never in the repo).
- Slots are live on blog articles, the blog index, store pages, videos and podcast episodes:
  `<div class="adslot" data-surface="blog|store|videos|podcast" data-slot="inline|leaderboard">` plus
  `src/static/ads.js`. House ads are seeded so every surface shows something real today.
- AdSense stays alongside, as the owner confirmed.

Keep AdSense-style policy compliance in mind, especially alongside open publishing - user-generated
content on pages with ads needs moderation that satisfies the network's rules.

## Legal coverage across the platform

The legal pages are not only for the stores. Every product and service we run needs its own Arabic
Terms of Service, Privacy Policy and User Agreement:

1. Hosted websites (the hosting platform).
2. The AI service.
3. The Telegram bots.
4. المستشار فورم (the forms product).
5. The messaging app (the WhatsApp alternative).
6. The videos platform.

Plus anything else added later, including the author agreement for open publishing (author solely
responsible for what they publish, platform not liable). All draftable early, they block nothing.

## Store as a multi-seller marketplace

The community projects sell what they make (e.g. مدار's perfumes), so the store grows into a
marketplace: each seller gets a page on the El Mostashar store plus its own admin dashboard - manage
products, view sales and orders - scoped to that seller. Seller pages and the per-seller dashboard
are queued after المستشار فورم.

## Hosted site: أثرها (live 2026-12-04)

Community project, hosted on our own infrastructure - no third-party platform.

- Site: `/atharha/` -> index, products, about (الحكاية), contact. Its own header, footer and palette
  (warm handmade look), not the main site's nav. Source `src/hosted_atharha.py`.
- Seller page on the main products store: `/ar/seller-atharha-merchant`, account type حساب تاجر, with
  two clearly marked placeholder products (`atharha-sample-1/2`, kind `craft` = منتج يدوي).
- Every slot we do not have is a visible placeholder ("محتوى مبدئي - محتاج النص الحقيقي"), never
  invented copy. Content still needed from the owner: logo, the real product list (name, description,
  price, photo each), the story text, the categories of craft work, and real contact channels
  (WhatsApp / Instagram / Facebook). His admin-panel request for this project is a later item, not
  built yet.

## Hosting platform (strategic direction)

El Mostashar will host websites for others. The academy rebuild is the first hosted site and the
template for the rest:

- **Budget:** keep each hosted site under 50MB (100MB absolute ceiling).
- **Architecture:** keep builds host-agnostic so moving a site onto our own infrastructure is a
  deploy step, not a rewrite.
- **Credit badge:** hosted sites and sub-blogs show a "Powered by المستشار" credit in the footer,
  linking back to the platform, the way WordPress sites do. CONFIRMED by the owner.
- **Upload security:** hosted sites restrict JavaScript so nobody can upload malicious JS that harms the
  platform. Policy for hosted-site uploads: strict CSP, scan and limit custom JS, isolation per site.
- **Owner admin panel:** every hosted site gets one, scoped to that site - the owner logs in and
  publishes/edits content and manages the site without us. Reusable capability, not a one-off.

Upcoming hosted sites (names confirmed by the owner; content briefs below, no build yet).
The group around the owner's community work:

- **نوتيار** - an entity specialized in sustainable development fields (مجالات التنمية المستدامة).
- **اتوم** - an entity specialized in technology and software solutions; the tech arm serving نوتيار
  and اثرها.
- **اثرها** - community project for economic empowerment of women: women with disabilities, breadwinner
  women, and mothers of people with disabilities, taught handicrafts. Works in 6th of October / Giza.
- **مدار** - like اثرها but based in Cairo. Teaches perfume-making to blind women and mothers of people
  with disabilities; the women make and sell the perfumes.
- **كنوز الـ27** - a national initiative spreading archaeological and cultural awareness among young
  people and youth.

## أثرها admin (live)

- Admin: https://elmostashar.pages.dev/atharha/admin/ (static client + Supabase auth/Postgres/RLS).
- Schema in Supabase: sellers, seller_products, site_articles, roles, permissions, role_permissions,
  platform_members (owner), site_members (host/admin/editor/writer), invites, settings, site_usage view,
  authors (public profiles), storage bucket `seller-images`.
- Roles are data. Add a role by inserting into roles + role_permissions; no rebuild.
- Approval guard (parent's addition): new content saved as status=pending; trigger seller_product_cap
  caps a new account at 5 products in its first 7 days. Remove by dropping the trigger.
- Per-site quota: sellers.quota_mb (default 50, max 100), checked in the admin before upload and by
  trigger enforce_site_quota. Images compressed client-side (max edge 1600, ~280 KB).
- Storage adapter lives in src/static/atharha-admin.js (Store.put): `supabase` (default) or `http`
  (any endpoint + key in settings.storage). Swap without touching the admin UI.
- Public routes: /atharha/p/?s=<slug>, /atharha/a/?s=<slug>, /atharha/u/<author-slug>.
  Pretty /atharha/{p,a,u}/<slug> are served by Pages Functions in `functions/atharha/*/[[path]].js` (they serve the static shell; the JS reads the slug from the path). The ?s= form still works as a fallback.
- Live product lists: /atharha/products.html and /ar/seller-atharha-merchant render DB products.
- Open: articles list on the /atharha/ index.

## Chat PWA (live)

- Screen: https://elmostashar.pages.dev/ar/chat (sign-in required; src/chat.py, src/static/chat.js).
- PWA: /manifest.webmanifest (المستشار, standalone), /sw.js (offline shell /offline.html),
  icons in /icons/ (192/512/maskable from base.svg). beforeinstallprompt fires; install prompt in Arabic.
- API contract (parent): POST https://mostashar-bots.elmostashar-official.workers.dev/chat
  (Bearer Supabase token, {conversation_id?, text, attachments?}) -> {conversation_id, reply};
  GET /chat/history. The UI renders the server's reply only; it never fakes one.
- State: /chat returns 403 {"error":"waitlist"} for our test account - bots-worker side gates access.
  A real conversation screenshot needs an accepted account.
- Storage: Supabase bucket `chat-uploads`, per-user write policy (folder = auth.uid()), public read.

## Academy (first hosted site, live public pages)

- URL: https://mostafamahmoud-academy.pages.dev/ - Cloudflare Pages project `mostafamahmoud-academy`,
  built by `academy/build.py` from `academy/content/questions.json` into `academy/public/`.
- Source app being replaced: https://mostafamahmoudacademy.web.app/ (Firebase Hosting + Realtime
  Database, one page app). Inventory and data model in `docs/academy-inventory.md`.
- Live now: home (lessons, stats, exam list, WhatsApp contact), /lessons/ (16 lessons with question
  counts), /exams/ (months 1/4/7/11, banks, supplementary), /legal/ (copyright, privacy, terms draft).
  Student sign-in and the quiz engine still run on the old app; the new pages link to it.
- Content: 481 questions recovered, kept in one JSON so the quiz engine, the pages and any future bot
  read the same file.
- Deploy: `CLOUDFLARE_API_TOKEN=$(cat deploy-secrets/cloudflare_token.txt) npx wrangler@3 pages deploy academy/public --project-name mostafamahmoud-academy --branch main`
- Open: move the quiz engine onto the new site, blog and ideas sections, owner admin panel, per-student
  codes on the new stack, and lock down the old Firebase database (world-readable today: student
  phones, valid codes, paid phones).

## Paths on the main host (2026-12-04)

- The owner wants one base name with paths, not subdomains: `/desktop`, `/academy`, `/store`, and the
  rest under `elmostashar.dpdns.org`. The `desktop.` and `academy.` subdomains were detached from their
  Pages projects.
- `src/build.py` now runs `academy/build.py` and copies `academy/public` to `/academy` and the
  `desktop/` page to `/desktop` on every build, so one deploy carries all of it.
- Root-relative redirects added at the end of `public/_redirects`:
  `/store -> /ar/store`, `/desktop/download/{windows,linux,console} -> the bots-worker /dl files`.
- The desktop page and the academy pages use root-relative links, so they work on pages.dev and on the
  real domain without edits. Only the older-version download links still point at the worker.
- Open: the two old projects (`mostashar-desktop`, `mostafamahmoud-academy`) need redirect-only builds
  pointing at `/desktop` and `/academy`. Not deployed yet on purpose: until the main host resolves they
  would send visitors to a dead host.

## Desktop app page (live, own Pages project)

- URL: https://mostashar-desktop.pages.dev/ - standalone project `mostashar-desktop` on Cloudflare
  Pages, source in `desktop/` (one self-contained `index.html` plus icons and `og.png`).
- Why it exists: `elmostashar.is-a.dev` only accepts sites that are real software projects and the
  submission certifies the site is live. The parent points the subdomain at this project and submits.
- Content: what the app does, 0.3 changelog, requirements, Windows and Linux steps (SmartScreen note
  in Arabic), console build, SHA-256 of all three 0.3 files, version list, plus an English block.
  Copy comes from `src/products.json`; download links are the bots-worker `/dl/` files.
- Deploy: `CLOUDFLARE_API_TOKEN=$(cat deploy-secrets/cloudflare_token.txt) npx wrangler@3 pages deploy desktop --project-name mostashar-desktop --branch main`
- Version 0.4 (2026-12-04): the page and both store listings carry 0.4 links, sizes and SHA-256.
  `desktop/screenshot-login.png` is the real sign-in window shot from the 0.4 Linux build under Xvfb;
  0.4 fixes the reversed Arabic that 0.3 showed. The page states plainly that the Windows builds are
  compiled but have not been run by us.
- Fix in the same pass: `src/build.py` was prefixing the site base onto absolute `file`/`cover`
  values, so `/store/catalogue.json` (and the public store API reading it) served doubled
  `download_url`s like `https://elmostashar.web.apphttps://...`. Absolute URLs now pass through.

## Desktop app listings (live)

- Windows: https://elmostashar.pages.dev/ar/store/apps/details?id=mostashar-desktop
  (currently 0.3, file /dl/MostasharDesktop-0.3.exe on the bots worker; previous version kept as a
  secondary ghost button via old_file/old_label in src/products.json).
- Linux: details?id=mostashar-desktop-linux (/dl/MostasharDesktop-0.3-linux).
- Rules (parent): no publisher/developer in the URL path, no Microsoft-signing claims, SmartScreen
  stated plainly in Arabic (warnbox), no Android listing.
- Open: real-window screenshots (window + step log) need the running app.

## الشروط وسياسة الخصوصية (استخدام المحتوى)

- Page: https://elmostashar.pages.dev/ar/terms-privacy/ . Source text `src/notice-ar.md` (owner-provided, published as
  written); built in `src/build.py`. Linked from the footer, the chat sign-in and the فورم sign-in. The trailing
  "/start line" section of the source is a note for the bots agent and is not rendered. `/ar/privacy` is the older
  generic privacy page and stays; the slug differs to avoid a file/directory clash.
- **Deletion requests:** the notice promises deletion of files tied to the account. Chat uploads live in Supabase
  bucket `chat-uploads` under a per-user folder `<auth.uid()>/...`. To delete a user's files: list and remove every
  object with prefix `<uid>/` (Storage API `remove`, or SQL `delete from storage.objects where bucket_id='chat-uploads'
  and (storage.foldername(name))[1] = '<uid>'`), and do it before deleting the auth user. Also delete the user's
  `forms` (cascades to `form_responses`). Retention in the notice is up to 6 months, so a periodic purge of objects
  older than that is needed; not automated yet.

- **Training opt-out (owner, 2026-12-04):** default is data used for training, no signup checkbox. Opt-out lives in
  Supabase `public.privacy_prefs (user_id pk, training_opt_out bool default false, updated_at)`, RLS own-row only.
  Site toggle: chat settings (⚙️). The bots worker must read `training_opt_out` (service key) before logging a user's
  data to the corpus, exclude opted-out users, and purge their existing rows on opt-out. Bot command `/privacy`
  is the bots agent's part.
- **Consent gate (owner, 2026-12-04):** the chat shows a consent card before the first message until the user accepts
  the current notice version. Stored in `public.privacy_consents (user_id, version, accepted_at, source default 'site',
  pk (user_id, version))`, RLS own-row. Current version lives in `src/notice_version.txt` (also served at
  `/notice-version.json` and printed at the bottom of the notice page). Bump it when the notice changes materially;
  everyone is asked again. The bots agent should write to the same table with `source='telegram'` (service key) and
  compare against `/notice-version.json`.
- Notice version is now `2026-12-04.3` (adds the Consent section and the exact opt-out label «استخدام بياناتي في تحسين المستشار», checked by default; unchecking sets training_opt_out=true). All `/xx/privacy.html` pages drop the old "no accounts / no personal data" claim and show the accounts, training and retention sections (Arabic and English text; other languages show the English text). Terms pages get an "accounts and interactive services" line pointing to /ar/terms-privacy/.
- **Single source of truth (parent decision):** opt-out and consent go through the bots worker (`GET/POST /chat/privacy` -> `{train}`, `{delete:true}`; `GET/POST /chat/consent` -> `{consent,v,ver,...}`), same bearer token as /chat. The Supabase tables `privacy_prefs` and `privacy_consents` are created but unused by the site; do not write to them. Service worker cache is `ms-v2` and `/chat.js` is network-first so gate changes reach returning users.

## Academy accounts, enrolment and admin (Firebase RTDB project `elmostashar`)

- Pages (static, vanilla JS over Firebase REST, no SDK): `/login/`, `/student/`, `/admin/` on https://mostafamahmoud-academy.pages.dev/ (also under `/academy/`). Source: `academy/static/*.js`, pages in `academy/build.py`.
- Deploy: `academy/public` (plus a copy under `academy/`) uploaded with wrangler to project `mostafamahmoud-academy` (no git source).
- DB: https://elmostashar-default-rtdb.firebaseio.com, email/password auth, no anonymous. Rules: `academy/db/rules.json` (published by pasting into the console Rules editor; RTDB rules have no `numChildren`).
- Model: `catalogue` (public: titles only), `content/<course>/<lesson>/videoUrl` (enrolled or admin), `exams/<id>` (enrolled in its course), `students/<uid>`, `enrolled/<uid>/<course>`, `codes/<code>` (admin only), `redemptions/<code>` (first uid wins), `paidEmails/<email with . as ,>/<course>`, `admins/<uid>`.
- Enrolment: owner takes payment outside, then in `/admin/` marks the student paid by generating a code (single use, binds to first account) or by marking the email paid (works once that user has verified their email). Admin can revoke a code or an enrolment.
- Admin = verified email `elmostashar.official@gmail.com` (must sign up on `/login/` and click the verification link) or a uid in `admins/`. Add the client later via `admins/<uid>` or a second email clause in the rules.
- Seed: one dummy course `course-demo`, one dummy lesson, one dummy student, one dummy code `DEMO-AAAA-1111` (used). No data copied from the old project.
