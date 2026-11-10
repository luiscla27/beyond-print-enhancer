#!/usr/bin/env bash
# Scratch (temp/fleet, gitignored): apples-to-apples unit corpus on the BASE tree, in the CURRENT
# environment. The working tree's js/controls.js is a WIP (uncommitted) — it is copied aside and put
# back, never restored from HEAD (that mistake cost a good edit once already).
set -u
cd "$(dirname "$0")/../.." || exit 1
cp js/controls.js temp/fleet/controls_wip_restore.js || exit 1
git checkout a47f87a -- js/controls.js || exit 1
npm test > temp/fleet/npmtest_base2.log 2>&1
echo "base run exit=$?"
grep -E "^ +[0-9]+ (passing|failing|pending)" temp/fleet/npmtest_base2.log
cp temp/fleet/controls_wip_restore.js js/controls.js
echo "restored WIP: backstop lines = $(grep -c 'backstop' js/controls.js) (expect 3), diff vs WIP copy = $(diff -q js/controls.js temp/fleet/controls_wip.js >/dev/null && echo identical || echo DIFFERENT)"
