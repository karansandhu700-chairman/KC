#!/bin/bash
# Makes the copy of KC that visitors get (scripts/publish/build.mjs: only what they need, squeezed, locked to KC's address) and puts it
# on Cloudflare: kc-app.pages.dev (main) or the test site staging.kc-app.pages.dev (staging). Nothing is read from GitHub any more, so the
# code can be private. A push alone changes nothing for visitors: run this after it.
#   bash server/cloudflare/site/publish.sh staging
# Needs the saved api.cloudflare.com secret of the session's environment (the word below only holds its place), or a real
# CLOUDFLARE_API_TOKEN; and esbuild + acorn (KC_TOOLS=folder that has node_modules).
set -euo pipefail
root=$(cd "$(dirname "$0")/../../.." && pwd); cd "$root"
case "${1:-}" in main) to=live;; staging) to=staging;; *) echo "say main or staging"; exit 1;; esac
[ -z "$(git status --porcelain)" ] || { echo "save (commit) your changes first"; exit 1; }
if [ "$1" = main ]; then git fetch -q origin main; [ "$(git rev-parse HEAD^{tree})" = "$(git rev-parse FETCH_HEAD^{tree})" ] || { echo "this is not what is on main"; exit 1; }; fi
tmp=$(mktemp -d); trap 'rm -r "$tmp"' EXIT
node scripts/publish/build.mjs "$tmp/site" "$to"
cd "$tmp"; export CLOUDFLARE_ACCOUNT_ID=e753ad62fe5d3cc739f72a71e5e71e6d CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-proxy-injected}" WRANGLER_SEND_METRICS=false CI=1
npx --yes wrangler pages deploy site --project-name kc-app --branch "$1" --commit-hash "$(git -C "$root" rev-parse HEAD)" --commit-message "KC" --commit-dirty=true
