#!/bin/bash
# check-live.sh <site url> <build id>
# Waits until the live site serves this build, then checks that every page answers 200,
# comes from this build, and that its scripts and styles exist.

SITE=$1
BUILD=$2
TRIES=${TRIES:-24}
PAUSE=${PAUSE:-5}
PAGES="/ /posts/frontend-24-years /projects/endbringers /projects/arnold /projects/wreck-works /projects/the-margin /projects/brians-origin /tags/claude"

status() { curl -s -g -m 30 -o /dev/null -w '%{http_code}' "$1"; }

check_all() {
  local page file code asset bad=0
  file=$(mktemp)
  for page in $PAGES; do
    code=$(curl -s -m 30 -o "$file" -w '%{http_code}' "$SITE$page")
    if [ "$code" != 200 ]; then echo "  x $code $page"; bad=1; continue; fi
    if ! grep -qF -- "$BUILD" "$file"; then echo "  x old version $page"; bad=1; continue; fi
    for asset in $(grep -oE '/_next/static/[^"\\ ]+\.(js|css)' "$file" | sort -u); do
      [ "$(status "$SITE$asset")" = 200 ] || { echo "  x missing $asset on $page"; bad=1; }
    done
    echo "  ok $page"
  done
  if [ "$(status "$SITE/api/github")" != 200 ]; then echo "  x /api/github"; bad=1; fi
  rm -f "$file"
  return $bad
}

for try in $(seq "$TRIES"); do
  if curl -s -m 30 "$SITE/" | grep -qF -- "$BUILD"; then
    echo "-> $SITE serves build $BUILD"
    check_all && exit 0
  else
    echo "-> Waiting for build $BUILD ($try of $TRIES)"
  fi
  sleep "$PAUSE"
done
echo "x The live site is not right with build $BUILD"
exit 1
