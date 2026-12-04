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
| elmostashar.web.app | primary, always deployed |
| elmostashar.pages.dev | Cloudflare Pages, deployed by wrangler |
| elmostashar.surge.sh | surge |
| elmostashar-official.github.io/elmostashar-site | GitHub Pages, needs workflow dispatch |
| elmostashar-official.codeberg.page | Codeberg Pages, `pages` branch + `_redirects` |
| elmostashar.free.nf | InfinityFree, FTP only (static mirror; its firewall breaks wp-admin and AJAX) |
| elmostashar.netlify.app | **dead**: Netlify account credit exhausted, deploys rejected |
| elmostashar.onrender.com | manual deploy from the Render dashboard only |

WordPress staging site: https://elmostashar.atwebpages.com/ (AwardSpace free). No outbound HTTP,
so no plugin installs. Its theme `functions.php` carries the footer social row (EMS_SOCIAL_V1)
and the analytics tag (EMS_ANALYTICS_V1).

## Analytics

GoatCounter, account https://elmostashar.goatcounter.com/ (brand Gmail login, saved in the
vault as "GoatCounter - El Mostashar"). The tag is in the build template, so every page and
every future build carries it. Credentials are in the user's vault, not in this repo.

## Store

Static product pages + a client-side cart (`src/static/store.js`) + an order form that POSTs one
order per cart item to the Telegram-bot Worker:

    POST https://mostashar-bots.elmostashar-official.workers.dev/order
    Content-Type: application/json, X-Order-Key: <key in src/store.py>
    {"type":"video|image|file|text|audio","text":"...max 2000 chars","contact":"...","chat":"optional"}
    -> {"ok":true,"id":"..."}

`type` comes from the product kind via `DELIVERY` in `src/store.py`. Payment is arranged after
the order reaches the bot (Vodafone Cash / InstaPay); no card gateway yet.

## Pending work

1. Replace the 3 draft products in `src/store.py` (`PRODUCTS`) with the user's real catalogue and
   prices. Drafts currently read "السعر عند الطلب".
2. Accounts system (Supabase): phone identity verified through the Telegram bot, then Google, then
   X sign-in. Schema must carry membership tiers: `waitlist`, `free`, `paid`, `gifted` (giftable),
   paid optional, free tier ad-supported (ad serving later). The bots agent needs: project URL,
   service-role key (vault), site origin for CORS, and a test auth user id.
3. Render: manual deploy from its dashboard (auto-deploy off).
4. InfinityFree: full FTP refresh after big template changes (`python3 deploy-infinityfree.py`,
   run it in batches; it resumes from `.ftp_done.txt`).
5. Netlify: dead until credits are added; do not spend money on it.
6. Store polish: cart empty state needs a "browse the store" link; the store landing heading still
   says "متجر التطبيقات" and should become "المتجر" once the real catalogue lands.
