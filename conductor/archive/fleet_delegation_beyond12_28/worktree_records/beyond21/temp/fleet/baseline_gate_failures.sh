#!/usr/bin/env bash
# Scratch (temp/fleet, gitignored): are the 4 browser-gate failures pre-existing at base a47f87a?
# Runs each failing spec file in its OWN mocha process (harness trap: never batch two e2e specs),
# on the BASE js/controls.js, then restores the worktree's HEAD version.
set -u
cd "$(dirname "$0")/../.." || exit 1
echo "== tree: $(git rev-parse --short HEAD) ; swapping js/controls.js to a47f87a"
git checkout a47f87a -- js/controls.js || exit 1
for f in manual_verification_phase0 affordance_drag_hover_shadows drag_glow_layers manual_verification_phase4; do
  echo "=== BASE $f"
  npx mocha "test/browser_e2e/$f.spec.js" --timeout 900000 2>&1 \
    | grep -E "^ +[0-9]+ (passing|failing|pending)|AssertionError|FAILING" | head -6
done
git checkout HEAD -- js/controls.js
echo "restored: $(git status --short js/controls.js | wc -l) uncommitted change(s) in js/controls.js (0 = clean)"
