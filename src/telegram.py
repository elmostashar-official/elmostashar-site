"""The Telegram channel's public posts (t.me/amostashar).

The channel has no public web preview: t.me/s/amostashar redirects to the app
page, so there is no list of posts to read. What is public is one page per post:
t.me/amostashar/<id> carries the post text in og:description, and the same page
with ?embed=1 carries the exact date. New posts are therefore found by probing
ids forward from the last one seen, which needs no bot token and no API access.

Every pull falls back to the last good copy on disk, so a Telegram outage never
empties the page. Nothing is written until a post has been parsed completely.
"""
import html as _html
import json
import os
import re
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CHANNEL = 'amostashar'
BASE = 'https://t.me/' + CHANNEL
UA = {'User-Agent': 'Mozilla/5.0 (compatible; ElMostasharBuild/1.0)'}
STATE = os.path.join(HERE, 'telegram_state.json')
CACHE = os.path.join(HERE, 'telegram_cache.json')
PROBE_AHEAD = 6     # how many ids past the last one seen to look at
LIMIT = 12          # how many posts the site shows


def _get(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=timeout).read().decode('utf-8', 'replace')


def _load(path, default):
    try:
        with open(path, encoding='utf-8') as fh:
            return json.load(fh)
    except Exception:
        return default


def _save(path, value):
    try:
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump(value, fh, ensure_ascii=False, indent=1)
    except Exception as exc:
        print('telegram: could not write', os.path.basename(path), exc)


def _post(pid):
    """One post, or None when that id does not exist."""
    page = _get('%s/%d' % (BASE, pid))
    if 'tgme_page_post' not in page:
        return None
    text = ''
    m = re.search(r'property="og:description" content="([^"]*)"', page)
    if m:
        text = _html.unescape(m.group(1)).strip()
    date = ''
    try:
        emb = _get('%s/%d?embed=1' % (BASE, pid))
        d = re.search(r'datetime="([^"]+)"', emb)
        if d:
            date = d.group(1)[:10]
    except Exception as exc:
        print('telegram: no date for post', pid, exc)
    return {'id': pid, 'date': date, 'text': text, 'url': '%s/%d' % (BASE, pid)}


def posts(limit=LIMIT):
    """Newest posts, newest first, with the last good copy as the fallback."""
    cache = _load(CACHE, [])
    if not isinstance(cache, list):
        cache = []
    state = _load(STATE, {})
    last = state.get('last_id') if isinstance(state, dict) else None
    if not last and cache:
        last = max(p.get('id', 0) for p in cache)
    last = last or 0
    try:
        found = []
        misses = 0
        pid = last + 1
        while misses < 2 and pid <= last + PROBE_AHEAD:
            try:
                post = _post(pid)
            except Exception as exc:
                print('FEED-FALLBACK telegram: could not read post', pid, exc)
                break
            if post is None:
                misses += 1
            else:
                misses = 0
                found.append(post)
                last = pid
            pid += 1
            time.sleep(0.4)
        if found:
            merged = {p.get('id'): p for p in cache}
            merged.update({p['id']: p for p in found})
            cache = sorted(merged.values(), key=lambda p: p.get('id') or 0, reverse=True)[:60]
            _save(CACHE, cache)
        if last:
            _save(STATE, {'last_id': last})
    except Exception as exc:
        print('FEED-FALLBACK telegram:', exc)
    if not cache:
        print('FEED-FALLBACK telegram: nothing cached, the files section stays out')
    return cache[:limit]
