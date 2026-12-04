#!/bin/bash
# Build and deploy El Mostashar to every free host.
set -e
cd "$(dirname "$0")"
python3 src/build.py

# Firebase
./node_modules/.bin/firebase deploy --only hosting --project elmostashar --non-interactive

# Netlify (site id, token from deploy-secrets)
NT=$(python3 -c "import json;print(json.load(open('deploy-secrets/netlify_token.txt'))['content'].strip())")
./node_modules/.bin/netlify deploy --prod --dir=public --site c1e00b67-0c8a-4911-8ddd-543e665f0548 --auth "$NT" --message "Deploy $(date +%F-%H%M)"

# Cloudflare Pages
CLOUDFLARE_API_TOKEN=$(cat deploy-secrets/cloudflare_token.txt | tr -d '\n') \
  npx --yes wrangler@3 pages deploy public --project-name elmostashar --branch main --commit-dirty=true

# Surge
rsync -a --delete public/ surge_public/
SL=$(python3 -c "import json;d=json.load(open('deploy-secrets/surge_token.json'));print(d['email'])")
ST=$(python3 -c "import json;d=json.load(open('deploy-secrets/surge_token.json'));print(d['token'])")
SURGE_LOGIN=$SL SURGE_TOKEN=$ST npx --yes surge ./surge_public elmostashar.surge.sh

# GitHub (Pages workflow must be dispatched)
GH=$(cat deploy-secrets/github_token.txt | tr -d '\n')
rm -rf /tmp/gh
git clone -q "https://x-access-token:$GH@github.com/elmostashar-official/elmostashar-site.git" /tmp/gh
rsync -a --delete public/ /tmp/gh/public/
rsync -a src/ /tmp/gh/src/
cd /tmp/gh
git add -A
git -c user.name='El Mostashar' -c user.email='elmostashar.official@gmail.com' commit -qm "Deploy $(date +%F-%H%M)" || true
git push origin HEAD
curl -s -o /dev/null -X POST -H "Authorization: token $GH" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/elmostashar-official/elmostashar-site/actions/workflows/pages.yml/dispatches" -d '{"ref":"main"}'

# Codeberg Pages (regenerate _redirects for clean URLs)
rm -rf /tmp/cb
GIT_SSH_COMMAND="ssh -i $HOME/.ssh/codeberg_ed25519 -o StrictHostKeyChecking=no" git clone -q ssh://git@codeberg.org/elmostashar-official/pages.git /tmp/cb
cd /tmp/cb && git checkout -q pages
rsync -a --delete --exclude .git --exclude _redirects "$OLDPWD/public/" ./
python3 - <<'PY'
import os
rules=[]
for root,dirs,files in os.walk('.'):
    if '.git' in root: continue
    for f in files:
        if not f.endswith('.html') or f=='index.html': continue
        p=os.path.join(root,f).replace('./','/')
        rules.append(f"{p[:-5]}  {p}  200")
rules.sort()
head=["# El Mostashar - clean URLs (extensionless) for Codeberg Pages","/terms  /ar/terms  301","/privacy  /ar/privacy  301"]
open('_redirects','w').write("\n".join(head+rules)+"\n")
PY
git add -A
git -c user.name='El Mostashar' -c user.email='elmostashar.official@gmail.com' commit -qm "Deploy $(date +%F-%H%M)" || true
GIT_SSH_COMMAND="ssh -i $HOME/.ssh/codeberg_ed25519 -o StrictHostKeyChecking=no" git push origin pages

echo "Done. Render needs a manual deploy from its dashboard (auto-deploy is off)."

# InfinityFree (FTP - no git or rsync there)
cd "$(dirname "$0")"
python3 deploy-infinityfree.py

echo "Done. Render needs a manual deploy from its dashboard (auto-deploy is off)."
