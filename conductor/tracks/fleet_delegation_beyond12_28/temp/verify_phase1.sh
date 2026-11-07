#!/usr/bin/env bash
# verify_phase1.sh — self-contained Phase 0 + Phase 1 verification.
# Every claim is a command + a count. Exit 0 only when all checks pass.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

PASS=0
FAIL=0
check(){ if "$@"; then PASS=$((PASS+1)); echo "PASS: $*"; else FAIL=$((FAIL+1)); echo "FAIL: $*"; fi; }

 TRACK="conductor/tracks/fleet_delegation_beyond12_28"
 echo "=== Phase 0 verification ==="
 check test -f "$TRACK/deliberation/candidates.md"
 check test -f "$TRACK/deliberation/evaluation_matrix.md"
 check test -f "$TRACK/deliberation/counterfactual_ledger.md"
 check test -f "$TRACK/deliberation/candidate_a_manager_clustering.md"
 check test -f "$TRACK/deliberation/candidate_b_builder_granularity.md"
 check test -f "$TRACK/deliberation/candidate_c_budget_lanes.md"
 check test -f "$TRACK/deliberation/candidate_d_interrupt_mechanism.md"
 check test -f "$TRACK/deliberation/candidate_e_merge_strategy.md"
 check test -f "$TRACK/deliberation/candidate_f_youtrack_template.md"
 check grep -q '6/6 ADOPTED' "$TRACK/deliberation/evaluation_matrix.md"
 check grep -q '"deliberation": "required"' "$TRACK/metadata.json"

 echo "=== Phase 1.1 verification: 12 Manager folders + stubs ==="
 MANAGERS=(
   beyond12_settings_export
   beyond13_ai_network_error
   beyond14_extension_reload
   beyond15_layer_reorder
   beyond20_success_confirmation
   beyond21_print_path_e2e
   beyond22_canvas_filters
   beyond23_undo_stack
   beyond24_rotate_keyboard
   beyond25_upload_lifecycle
   beyond26_spells_ui
   beyond27_panel_real_estate
 )
 for m in "${MANAGERS[@]}"; do
   check test -d "conductor/tracks/$m"
   check test -f "conductor/tracks/$m/metadata.json"
   check test -f "conductor/tracks/$m/spec.md"
   check test -f "conductor/tracks/$m/plan.md"
 done

 echo "=== Phase 1.2 verification: 12 Manager rows in tracks.md ==="
 check test -f conductor/tracks.md
 # Count Manager rows: lines starting with ### that contain "(Manager;"
 MANAGER_ROWS="$(grep -c '(Manager;' conductor/tracks.md || true)"
 check [ "$MANAGER_ROWS" -eq 12 ]
 echo "manager_rows_in_tracks_md: $MANAGER_ROWS"

 echo "=== Phase 1.3 verification: 12 worktrees off master_nov04 ==="
 MASTER_SHA="$(git rev-parse master_nov04)"
 echo "master_nov04 HEAD: $MASTER_SHA"
 WT_COUNT="$(git worktree list | grep -E 'beyond(1[2-9]|2[0-7])' | wc -l)"
 check [ "$WT_COUNT" -eq 12 ]
 echo "worktree_count: $WT_COUNT"
 # Each worktree HEAD must equal master_nov04 HEAD. Use absolute paths from git worktree list.
 while IFS= read -r line; do
   WT_PATH="$(echo "$line" | awk '{print $1}')"
   WT_NAME="$(basename "$WT_PATH" | sed 's/^dndbeyond-printenhance-//')"
   # map worktree directory name to manager slug
   case "$WT_NAME" in
     beyond12) MGR="beyond12_settings_export" ;;
     beyond13) MGR="beyond13_ai_network_error" ;;
     beyond14) MGR="beyond14_extension_reload" ;;
     beyond15) MGR="beyond15_layer_reorder" ;;
     beyond20) MGR="beyond20_success_confirmation" ;;
     beyond21) MGR="beyond21_print_path_e2e" ;;
     beyond22) MGR="beyond22_canvas_filters" ;;
     beyond23) MGR="beyond23_undo_stack" ;;
     beyond24) MGR="beyond24_rotate_keyboard" ;;
     beyond25) MGR="beyond25_upload_lifecycle" ;;
     beyond26) MGR="beyond26_spells_ui" ;;
     beyond27) MGR="beyond27_panel_real_estate" ;;
     *) MGR="unknown" ;;
   esac
   # make absolute
   WT_PATH_ABS="$(cd "$WT_PATH" && pwd)"
   WT_SHA="$(git -C "$WT_PATH_ABS" rev-parse HEAD 2>/dev/null || echo 'missing')"
   if [ "$WT_SHA" = "$MASTER_SHA" ]; then
     PASS=$((PASS+1)); echo "PASS: worktree $MGR ($WT_NAME) HEAD == master_nov04 ($WT_SHA)"
   else
     FAIL=$((FAIL+1)); echo "FAIL: worktree $MGR ($WT_NAME) HEAD=$WT_SHA != master_nov04=$MASTER_SHA"
   fi
 done < <(git worktree list | grep -E 'beyond(1[2-9]|2[0-7])')

 echo "=== Phase 1.5 verification: orchestrator prompt exists ==="
 check test -f "$TRACK/prompts/orchestrator_prompt.md"

 echo "=== Cross-document consistency ==="
 check grep -q '"managers": 12' "$TRACK/metadata.json"
 check grep -qF '"[ORCH-1]": "All 12 Manager tracks' "$TRACK/metadata.json"
 check grep -qF '"[ORCH-2]": "12 git worktrees' "$TRACK/metadata.json"
 check grep -q '1.1 Create 12 Manager tracks' "$TRACK/plan.md"
 check grep -q '1.4 Verify worktrees: .*shows 12 new entries' "$TRACK/plan.md"
 check grep -q '12 distinct' conductor/tracks.md
 check grep -q '12 BEYOND issues delivered' conductor/tracks.md
 check grep -q '12 (one per BEYOND' "$TRACK/plan.md"
 check grep -q 'Spawn 12 Manager agents' "$TRACK/plan.md"
 check grep -q 'all 12 BEYOND acceptance criteria' "$TRACK/plan.md"
 check grep -q 'worktree remove <path>.*for all 12' "$TRACK/plan.md"

 echo "=== Phase 1 plan.md checkboxes ==="
 # Count [x] in Phase 1 section (1.1-1.5)
 PHASE1_X="$(sed -n '/^## Phase 1/,/^## Phase 2/p' "$TRACK/plan.md" | grep -c '\[x\]' || true)"
 check [ "$PHASE1_X" -eq 5 ]
 echo "phase1_checked_boxes: $PHASE1_X"

 echo "=== SUMMARY ==="
 echo "pass: $PASS"
 echo "fail: $FAIL"
 if [ "$FAIL" -gt 0 ]; then
   echo "VERIFICATION FAILED"
   exit 1
 fi
 echo "VERIFICATION PASSED"
