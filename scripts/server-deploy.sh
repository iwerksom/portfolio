#!/bin/bash
# Runs ON THE SERVER, sent over SSH by .github/workflows/deploy.yml.
#
#   activate <commit>   put the uploaded build and that commit's code live
#   rollback            put the version from before the last activate back
#
# A whole new .next replaces the old one, so the old cached pages
# (.next/server/route-cache) can never point at files that no longer exist.

set -eo pipefail

APP=${APP:-/home/iwerksom/schoustrup-thomsen.dk/portfolio}
VENV=${VENV:-/home/iwerksom/nodevenv/schoustrup-thomsen.dk/portfolio/22/bin/activate}
WORK=${WORK:-$HOME/portfolio-deploy}

source "$VENV"
cd "$APP"

installed_next() { node -p "require('next/package.json').version"; }
locked_next() { node -p "require('./package-lock.json').packages['node_modules/next'].version"; }

# Next must be exactly the version the build was made with, or every page returns 500.
# A plain `npm install` on this host can pick a newer one, so ask for it by number.
match_next() {
  local want
  want=$(locked_next)
  if [ "$(installed_next)" != "$want" ]; then
    echo "-> Installing next@$want"
    npm install "next@$want" --ignore-scripts --no-audit --no-fund
    git checkout -- package.json package-lock.json
  fi
  [ "$(installed_next)" = "$want" ] || { echo "x Next is $(installed_next), expected $want"; return 1; }
  echo "-> Next $want"
}

restart() { mkdir -p tmp && touch tmp/restart.txt; }

case "$1" in
  activate)
    commit=$2
    [ -n "$commit" ] || { echo "x No commit given"; exit 1; }
    [ -f "$WORK/incoming/BUILD_ID" ] || { echo "x The uploaded build is incomplete"; exit 1; }
    rm -f "$WORK/previous-commit"
    git fetch --quiet origin
    git cat-file -e "$commit^{commit}"
    git rev-parse HEAD > "$WORK/previous-commit"
    git reset --quiet --hard "$commit"
    match_next
    rm -rf "$WORK/previous"
    if [ -d .next ]; then mv .next "$WORK/previous"; fi
    mv "$WORK/incoming" .next
    restart
    echo "-> Live: commit $(git log --oneline -1), build $(cat .next/BUILD_ID)"
    ;;
  rollback)
    [ -f "$WORK/previous-commit" ] || { echo "Nothing was changed, so there is nothing to put back"; exit 0; }
    git reset --quiet --hard "$(cat "$WORK/previous-commit")"
    # The build only needs to go back if activate got as far as replacing it.
    if [ -d "$WORK/previous" ] && { [ ! -d "$WORK/incoming" ] || [ ! -d .next ]; }; then
      rm -rf .next
      mv "$WORK/previous" .next
    fi
    match_next
    restart
    rm -f "$WORK/previous-commit"
    echo "-> Put back: commit $(git log --oneline -1), build $(cat .next/BUILD_ID)"
    ;;
  *)
    echo "Usage: server-deploy.sh activate <commit> | rollback"
    exit 1
    ;;
esac
