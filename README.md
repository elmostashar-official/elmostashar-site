# المستشار (Al-Mostashar)

Static bilingual (Arabic / English) site. Output goes to `public/`, hosted on Firebase Hosting.

## Layout
- `src/content.py`: videos, podcast episodes (from `src/rss.xml`), blog posts. Add or edit items here.
- `src/strings.py`: all page texts in Arabic and English, brand line, slogan.
- `src/icons.py`: social links and icons (header, footer, contact page).
- `src/build.py`: page templates and the build. One function per page type.
- `src/static/style.css`, `src/static/app.js`: styling, search, share, likes.
- `firebase.json`: hosting config (public dir).

## Build and deploy
    python3 src/build.py
    firebase deploy --only hosting --project elmostashar

URLs: `/ar/...` Arabic, `/en/...` English (`/ar/blog`, `/en/library`, `/ar/video/<id>`, `/ar/podcast/epN`). Short links like `/blog` and `/library` redirect to the Arabic page (see `firebase.json`). `SITE_PREFIX` env var sets a base path when hosting under a sub-path (for example GitHub Pages project sites).

## Later phase
Global counters, age ratings and hosted downloads for the stores need a backend (Firestore or Supabase) and file storage.

## Languages
14 languages: ar, en, fr, it, de, es, fa, sw, hi, zh, ko, uk, ru, ja. Each has the same URL tree (`/fr/blog`, `/ja/nvda`...). UI texts live in `src/lang/<code>.py` (same key order as `src/lang/__init__.py` KEYS); missing keys fall back to English. Video, episode and blog titles are translated for ar/en only so far.

## Sections
Add or edit sections (NVDA, Jieshuo, books, android, windows, devices) in `SECTIONS` inside `src/content.py`.

## Theme
Light/dark toggle in the header, saved per device in localStorage.
