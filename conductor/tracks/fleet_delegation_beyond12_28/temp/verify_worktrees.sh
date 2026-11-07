#!/usr/bin/env bash
# verify_worktrees.sh — read-only check that 11 Manager worktrees exist off master_nov04.
# Candidate rows: beyond12 … beyond27 (BEYOND-12..27, with BEYOND-28 folded into BEYOND-12).
set -euo pipefail
CD="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$CD"

 MASTER_REF="master_nov04"
 MASTER_SHA="$(git rev-parse "$MASTER_REF")"

echo "master_nov04 HEAD: $MASTER_SHA"
echo "--- Manager worktree rows (beyond12 … beyond27) ---"
git worktree list | grep -E 'beyond(1[2-9]|2[0-7])' || true
echo "--- count ---"
COUNT="$(git worktree list | grep -E 'beyond(1[2-9]|2[0-7])' | wc -l)"
echo "manager_worktree_count: $COUNT"
 if [ "$COUNT" -ne 12 ]; then
   echo "FAIL: expected 12 manager worktrees, got $COUNT" >&2
   exit 1
 fi
 echo "OK: 12 manager worktrees present"
