# plan — M-21: print path e2e

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      — RUN: `deliberation/` holds 4 files. Inherited verdict recorded in `builder_verdict_per_ac.md`
      (per-AC units, not re-litigated); the track-level OSD that WAS needed is the closure choice
      itself (`decision_space.md`: 5 candidates A-E; `evaluation_matrix.md`: scored, candidate B
      adopted for the harness and E2 for the completion copy; `counterfactual_ledger.md`: what each
      rejected candidate would have cost). `ls deliberation/` → 4 files.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond21_print_path_e2e/`
      — RUN: `ls conductor/tracks/beyond21_print_path_e2e/` → the folder exists in the worktree.
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
      — RUN: `ls` → 3 files present, plus `verification.md` and `final_report.md` on close-out.
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
      — RUN: `grep -c 'beyond21_print_path_e2e' conductor/tracks.md` → 2. (An uncommitted earlier edit
      had written this track's status text into the `beyond12_settings_export` block; reverted with
      `git checkout -- conductor/tracks.md` and re-applied to this block — `git diff` now shows 1 block.)
- [x] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      — RUN as a DEVIATION: no external Builder process was dispatched (see
      `deliberation/builder_verdict_per_ac.md` §"Deviation recorded"). The five units were executed
      in-worktree by this session as the Builder; the independence cost is stated in
      `verification.md` §AC-3 and paid down by the red/green pair in §AC-6.

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree
      — RUN: `js/controls.js` (completion + error notices), `test/unit/print_path_lifecycle.test.js`,
      `test/browser_e2e/beyond21_print_path_e2e.spec.js`, `test/browser_e2e/spec_inventory.json`.
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      — RUN: `wc -l temp/fleet/fleet_progress.jsonl` → 7.
- [ ] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      — `not_carried`: no subordinate Builder sessions existed to poll. This session's own token
      state is logged per unit instead (`fleet_progress.jsonl` → `token_state`, `used` is an
      estimate and is labelled as one).
- [ ] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      — `not_carried` for the same reason: no interrupt target. No handoff MD was needed because
      every AC either MET its command+count or is recorded as `not_carried`.

## Phase 3 — Integration Readiness

- [ ] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      — LEFT UNCHECKED ON PURPOSE, because it is not literally true and the command says so:
      lint is **37 checks / 0 violations**; the unit corpus is **2241 passing / 7 pending / 30
      failing** where base `a47f87a` is **2237 / 7 / 34** and `comm -13` between the failing sets is
      **empty** (0 new failures); the new e2e spec is **5 passing**; the whole-corpus browser gate is
      **287 passing / 167 pending / 4 failing, collection ok**, and all 4 failing spec files reproduce
      on the base tree (measured per file — see `verification.md` §"Browser gate"). This worktree's
      baseline is red for missing `vendor/` inputs, so "green" cannot be claimed; what IS measured is
      "no new failures, 6 fewer". The stale `spec_pending.json` (167 vs 161) is handed to the
      Orchestrator as a finding — it belongs to track `gate_coverage_20260912` and this track's spec
      contributes 0 pending cases.
- [x] 3.2 All ACs measured (command + count), not claimed
      — RUN: `verification.md` (per-AC rows) + `final_report.md` (dispositions).
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration
      — RUN: `git log --oneline a47f87a..HEAD` → local commits; no `git push` was run; no remote was
      contacted. Untracked paths are gitignored `temp/` scratch only.

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
      — left for the Orchestrator by design; this Manager does not file, integrate, or push.
