#!/bin/bash
# Publishes _worker.js: kc-app.pages.dev (main) or the test site staging.kc-app.pages.dev (staging).
#   bash server/cloudflare/site/publish.sh staging
# The test site shows the last commit of this branch, so push first and run this again after every push. (Reading the branch by
# its name showed old files for a long while: GitHub keeps those copies around.)
# Needs the saved api.cloudflare.com secret of the session's environment; the word below is only a placeholder for it.
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in main|staging) ;; *) echo "say main or staging"; exit 1;; esac
tmp=$(mktemp -d); trap 'rm -r "$tmp"' EXIT; cp _worker.js "$tmp/"
if [ "$1" = staging ]; then
  at=$(git rev-parse HEAD)
  git branch -r --contains "$at" | grep -q . || { echo "push this commit first"; exit 1; }
  sed -i "s#^const WORK = .*#const WORK = \"https://raw.githubusercontent.com/karansandhu700-chairman/KC/$at\";#" "$tmp/_worker.js"
fi
curl -sS --fail-with-body -X POST "https://api.cloudflare.com/client/v4/accounts/e753ad62fe5d3cc739f72a71e5e71e6d/pages/projects/kc-app/deployments" \
  -H "Authorization: Bearer proxy-injected" -F "manifest={}" -F "branch=$1" \
  -F "_worker.js=@$tmp/_worker.js;filename=_worker.js;type=application/javascript+module" |
  python3 -c 'import json,sys; r=json.load(sys.stdin)["result"]; print(r["environment"], r["url"], r.get("aliases") or "")'
