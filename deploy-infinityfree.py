#!/usr/bin/env python3
"""Upload public/ to InfinityFree over FTP (elmostashar.free.nf).

InfinityFree has no git deploy and no rsync, so this walks public/ and
uploads every file. Parallel connections keep it to a few minutes.
"""
import ftplib
import hashlib
import os
import sys
import time
import threading
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
HOST = 'ftpupload.net'
USER = 'if0_43598761'
ROOT = os.path.join(HERE, 'public')
PW_FILE = os.path.join(HERE, 'deploy-secrets', 'infinityfree_ftp_pw.txt')
WORKERS = 8
DONE_FILE = os.path.join(HERE, '.ftp_done.txt')
BUDGET = float(os.environ.get('FTP_BUDGET', '0'))  # seconds; 0 = no limit

pw = os.environ.get('INFINITYFREE_FTP_PW') or open(PW_FILE).read().strip()
tlocal = threading.local()
made = set()
stats = {'ok': 0, 'fail': 0}
lock = threading.Lock()
done = set()
if os.path.exists(DONE_FILE) and '--reset' not in sys.argv:
    done = {l.strip() for l in open(DONE_FILE) if l.strip()}
elif '--reset' in sys.argv:
    open(DONE_FILE, 'w').close()
log = open(DONE_FILE, 'a')
start = time.time()


def conn():
    c = getattr(tlocal, 'c', None)
    if c is None:
        c = ftplib.FTP(HOST, timeout=40)
        c.login(USER, pw)
        c.set_pasv(True)
        tlocal.c = c
    return c


def upload(task):
    dirpath, name, parts = task
    key = '/'.join(parts + [name])
    try:
        key = key + '|' + hashlib.md5(open(os.path.join(dirpath, name), 'rb').read()).hexdigest()[:10]
    except Exception:
        pass
    if key in done or (BUDGET and time.time() - start > BUDGET):
        return
    try:
        c = conn()
        cur = '/htdocs'
        for p in parts:
            cur = cur + '/' + p
            if cur not in made:
                try:
                    c.cwd(cur)
                except ftplib.error_perm:
                    try:
                        c.mkd(cur)
                        c.cwd(cur)
                    except Exception:
                        pass
                made.add(cur)
        dest = cur + '/' + name
        with open(os.path.join(dirpath, name), 'rb') as fh:
            c.storbinary('STOR ' + dest, fh)
        with lock:
            log.write(key + '\n')
            log.flush()
            done.add(key)
            stats['ok'] += 1
    except Exception as exc:
        with lock:
            stats['fail'] += 1
            if stats['fail'] < 10:
                print('FAIL', name, repr(exc)[:90])
        tlocal.c = None


tasks = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    rel = os.path.relpath(dirpath, ROOT)
    parts = [] if rel == '.' else rel.split(os.sep)
    for f in filenames:
        tasks.append((dirpath, f, parts))

with ThreadPoolExecutor(max_workers=WORKERS) as ex:
    list(ex.map(upload, tasks))

log.close()
total = len(tasks)
print('infinityfree: uploaded %d, failed %d, %d/%d already done' %
      (stats['ok'], stats['fail'], len(done), total))
sys.exit(1 if stats['fail'] else 0)
