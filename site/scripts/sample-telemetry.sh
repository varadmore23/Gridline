#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
repo=data/2026
rev=$(cat scripts/telemetry.rev)
if [ ! -d "$repo/.git" ]; then
  git clone --filter=blob:none --no-checkout --depth=1 https://github.com/varadmore23/Gridline.git "$repo"
fi
cd "$repo"
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin https://github.com/varadmore23/Gridline.git
fi
if ! git remote get-url upstream >/dev/null 2>&1; then
  git remote add upstream https://github.com/TracingInsights/2026.git
fi
git config remote.origin.promisor true
git config remote.origin.partialclonefilter blob:none
git cat-file -e "$rev^{commit}" || git fetch --depth=1 origin "$rev"
git show "$rev:Australian Grand Prix/Practice 1/ALB/10_tel.json" | jq -e '.tel | select(length > 0) | map_values(length)'
