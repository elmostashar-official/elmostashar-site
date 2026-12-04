# -*- coding: utf-8 -*-
"""Upsert every article from the build sources into Supabase Postgres (stage 1 of the migration).

    SUPABASE_SERVICE_KEY=... python3 src/load_articles.py --dry-run
    SUPABASE_SERVICE_KEY=... python3 src/load_articles.py

The service key is read from the environment only; never written to the repo or printed.
"""
import json, os, sys, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
SUPABASE_URL = 'https://przfescoptlniryebjua.supabase.co'
TABLE = '/rest/v1/articles?on_conflict=slug,lang'


def articles():
    from build import ARTICLES
    out = []
    for a in ARTICLES:
        b = a.get('b') or ''
        if isinstance(b, list):
            b = '\n\n'.join(str(x) for x in b)
        out.append({'slug': a['id'], 'lang': 'ar', 'title': a['t'], 'summary': a.get('d'),
                    'body': b, 'category': a.get('cat'),
                    'author_name': 'أحمد سامي', 'published_at': a.get('date'), 'source': 'build'})
    return out


def push(rows, key, dry):
    if dry:
        print('dry run: would upsert %d articles' % len(rows))
        for r in rows[:3]:
            print('  -', r['slug'], '|', r['title'][:50])
        return 0
    ok = 0
    for i in range(0, len(rows), 100):
        chunk = rows[i:i + 100]
        req = urllib.request.Request(
            SUPABASE_URL + TABLE, data=json.dumps(chunk).encode(), method='POST',
            headers={'apikey': key, 'Authorization': 'Bearer ' + key,
                     'Content-Type': 'application/json',
                     'Prefer': 'resolution=merge-duplicates,return=minimal'})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                if r.status in (200, 201, 204):
                    ok += len(chunk)
                print('chunk %d-%d -> %s' % (i, i + len(chunk) - 1, r.status))
        except urllib.error.HTTPError as e:
            print('chunk %d failed: %s %s' % (i, e.code, e.read()[:300]))
            return ok
    return ok


if __name__ == '__main__':
    dry = '--dry-run' in sys.argv
    key = os.environ.get('SUPABASE_SERVICE_KEY', '')
    if not dry and not key:
        print('SUPABASE_SERVICE_KEY is required (or pass --dry-run)')
        sys.exit(2)
    rows = articles()
    print('articles found:', len(rows))
    print('upserted:', push(rows, key, dry))
