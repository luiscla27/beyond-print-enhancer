#!/usr/bin/env bash
# Scratch (temp/fleet, gitignored): the RED half of the unit contract, on the BASE tree.
# Bounded and self-restoring: it always puts HEAD's js/controls.js back, and prints the restored state.
set -u
cd "$(dirname "$0")/../.." || exit 1
git checkout a47f87a -- js/controls.js || exit 1
echo "== RED run on base a47f87a js/controls.js"
npx mocha test/unit/print_path_lifecycle.test.js 2>&1 | grep -E "✔|[0-9]\) |passing|failing" | head -12
git checkout HEAD -- js/controls.js
echo "restored: uncommitted js/controls.js changes = $(git status --short js/controls.js | wc -l) (0 = clean)"
