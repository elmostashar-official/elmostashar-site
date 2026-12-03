"""Live feeds for the videos page: the YouTube channel feed and the podcast RSS.

Both are fetched at build time (the site is static, so the browser cannot fetch
them directly - neither feed sends CORS headers). Every fetch falls back to the
last good copy on disk so a feed outage never breaks a deploy.
"""
import json
import os
import xml.etree.ElementTree as ET
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
YT_URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCd4skujrzsLDjp8PbAE0wLA'
POD_URL = 'https://anchor.fm/s/11aeb5738/podcast/rss'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; ElMostasharBuild/1.0)'}
NS = {'a': 'http://www.w3.org/2005/Atom',
      'yt': 'http://www.youtube.com/xml/schemas/2015',
      'itunes': 'http://www.itunes.com/dtds/podcast-1.0.dtd'}


def _fetch(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=timeout).read()


def _cache_path(name):
    return os.path.join(HERE, name)


def _save(name, items):
    try:
        with open(_cache_path(name), 'w', encoding='utf-8') as fh:
            json.dump(items, fh, ensure_ascii=False, indent=1)
    except Exception as exc:
        print('feeds: could not write cache', name, exc)


def _load(name):
    try:
        with open(_cache_path(name), encoding='utf-8') as fh:
            return json.load(fh)
    except Exception:
        return []


def youtube_videos(limit=40):
    """Newest videos on the channel, straight from YouTube's feed."""
    try:
        root = ET.fromstring(_fetch(YT_URL))
        out = []
        for entry in root.findall('a:entry', NS):
            vid = entry.findtext('yt:videoId', namespaces=NS)
            if not vid:
                continue
            out.append({
                'id': vid,
                'title': (entry.findtext('a:title', namespaces=NS) or '').strip(),
                'published': (entry.findtext('a:published', namespaces=NS) or '')[:10],
            })
        if out:
            _save('videos_cache.json', out)
            return out[:limit]
    except Exception as exc:
        print('feeds: YouTube feed unavailable, using cache:', exc)
    return _load('videos_cache.json')[:limit]


def podcast_episodes():
    """Episodes from the podcast RSS, newest first."""
    raw = None
    try:
        raw = _fetch(POD_URL)
    except Exception as exc:
        print('feeds: podcast feed unavailable, using local copy:', exc)
    if raw is None:
        try:
            raw = open(os.path.join(HERE, 'rss.xml'), 'rb').read()
        except Exception:
            return _load('podcasts_cache.json')
    try:
        root = ET.fromstring(raw)
        out = []
        for item in root.findall('.//item'):
            enc = item.find('enclosure')
            url = enc.get('url') if enc is not None else None
            if not url:
                continue
            out.append({
                'title': (item.findtext('title') or '').strip(),
                'url': url,
                'dur': (item.findtext('itunes:duration', namespaces=NS) or '').strip(),
                'published': (item.findtext('pubDate') or '').strip(),
            })
        out.reverse()
        if out:
            _save('podcasts_cache.json', out)
            return out
    except Exception as exc:
        print('feeds: could not parse podcast feed:', exc)
    return _load('podcasts_cache.json')
