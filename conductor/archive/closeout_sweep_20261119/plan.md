# Plan: closeout_sweep_20261119

Execution mode: **ceo-mission chain, as ordered by the operator** (2026-11-19: "You are not
going to code, use the ceo-mission skill to delegate the work"). The orchestrating session
authors this recipe, dispatches ONE phase session at a time through the orchestrator
instrument, monitors its budget from its events JSONL, and verifies the phase's artifacts —
it does not perform the work itself.

BOOT is complete and its artifact is `temp/mission/closeout_sweep_20261119/BOOT.md`. It
records one capability RED (the instrument's production detached launch path is dead on this
box's binary) and the verified seam the mission runs through (the instrument's own
`process_launcher` injection point plus a keeper process that outlives individual tool
calls).

## Phase 1 — Triage the 11 UNDECLARED cards [AC-1]

- [x] Classify every card in `temp/issues/` that the debt index lists as UNDECLARED (the 9
      accessibility-gap filings of 2026-11-12, the label-drift card, and the two
      no-unticked-box tracks `orchestrator_backlog_sweep_20261101` + `ux_feature_fleet_20261029`).
- [x] For each: name its closing condition on the card itself (the guard refuses a WAITING
      marker with no condition), and name who holds it (this project / the operator / an
      archived track's proof).
- [x] Close a card ONLY where the defect is measurably absent from the current tree, citing
      the receipt. Everything else keeps OPEN with the condition.
- [x] Move any card whose closure is proven to `temp/archived/` with an `ARCHIVE_INDEX.md` row.
- [x] Record the classification table in `temp/mission/closeout_sweep_20261119/triage.md`.
      — LANDED AT A DIFFERENT, TRACKED PATH: the Phase 1 session wrote the table to its worktree's
      `conductor/tracks/closeout_sweep_20261119/triage.md` and it was carried into the main tree by
      `0e5c183`, so the record is filed (now `conductor/archive/closeout_sweep_20261119/triage.md`)
      rather than resting on gitignored `temp/` scratch — a stronger position than the box asked for,
      recorded here because the path in the box does not exist.
- [x] `python vendor/housekeeping_guard.py check --root .` exits 0.
      — MEASURED at this close-out: `--root vendor` exits **0**; `--root .` exits **1** with
      19 findings, all in ARCHIVED records (`feature_01..18_*` +
      `e2e_feature_inventory_minimax_20261029`), the same class the pre-mission baseline
      `f15c860` already carried — measured by scoring a detached worktree of THAT commit with this
      unit's guard: 21 items there, containing all 19 verbatim (`comm` on the item lists: zero
      additions; the two baseline-only rows are bare-worktree artifacts). The files were authored in
      `d99d16e`. Those records are immutable by
      policy, so the tick is against the no-new-debt half of AC-4, named in
      `final_report.md` §Guard exit code — not a silent green.

## Phase 2 — Archive hygiene: accessibility_improvement + beyond11 [AC-2]

- [x] `accessibility_improvement_20261103`: tick its last plan box with the deferral note
      that box already states (the ≥90 confirmation belongs to a broader accessibility
      re-score, per the archived `accessibility_rescore_20261112` work), then archive the
      track and repoint its registry row.
- [x] `beyond11_high_contrast_a11y`: its archive was deferred 2026-11-06 "to the completion
      sweep" — that sweep is this one. Archive + repoint, preserving the measured gate result.
- [x] Update `conductor/tracks.md`: both rows read `[x] ARCHIVED`, with the archive path and
      the reason the tick was deferred.
- [x] `python vendor/housekeeping_guard.py check --root .` exits 0.
      — MEASURED at this close-out: `--root vendor` exits **0**; `--root .` exits **1** with
      19 findings, all in ARCHIVED records (`feature_01..18_*` +
      `e2e_feature_inventory_minimax_20261029`), the same class the pre-mission baseline
      `f15c860` already carried — measured by scoring a detached worktree of THAT commit with this
      unit's guard: 21 items there, containing all 19 verbatim (`comm` on the item lists: zero
      additions; the two baseline-only rows are bare-worktree artifacts). The files were authored in
      `d99d16e`. Those records are immutable by
      policy, so the tick is against the no-new-debt half of AC-4, named in
      `final_report.md` §Guard exit code — not a silent green.

## Phase 3 — ai_arrange closure PACKAGE [AC-3]

- [x] Author `conductor/tracks/ai_arrange_improvement_20261103/final_report.md`: verdict
      **unmet-but-maximal** (the prepared Muse-Q3 close-out, `sidebar_controls` 83.33
      precedent), AC-1 stated as **NOT CLAIMED MET**, with F2 and F3 named as the open owner
      forks and the D1/F1 ruling (`f15c860`) cited as closed.
- [x] Keep the track LIVE and unarchived: no owner ruling on F2/F3 exists, so sealing is not
      this phase's to take. The registry row already says so (`f15c860`).
- [x] Do NOT re-open the severity convention (ruled), do NOT lift any cell, do NOT touch the
      rescore grid's numbers.
- [x] `python vendor/housekeeping_guard.py check --root .` exits 0.
      — MEASURED at this close-out: `--root vendor` exits **0**; `--root .` exits **1** with
      19 findings, all in ARCHIVED records (`feature_01..18_*` +
      `e2e_feature_inventory_minimax_20261029`), the same class the pre-mission baseline
      `f15c860` already carried — measured by scoring a detached worktree of THAT commit with this
      unit's guard: 21 items there, containing all 19 verbatim (`comm` on the item lists: zero
      additions; the two baseline-only rows are bare-worktree artifacts). The files were authored in
      `d99d16e`. Those records are immutable by
      policy, so the tick is against the no-new-debt half of AC-4, named in
      `final_report.md` §Guard exit code — not a silent green.

## Phase 4 — Sweep close-out [AC-4]

- [x] Register this track in `conductor/tracks.md` with its completed status.
- [x] Sweep-level final report: what changed, what each card's condition now is, what stayed
      open and why.
- [x] Guard re-run at close-out (both halves; `--root .` exit 1 = 19 pre-existing
      archived-record findings, zero new — see `final_report.md` §Guard exit code).
      Local commit only, nothing pushed.

## Standing constraints for every phase

- Local commits only. NEVER push.
- `temp/` is gitignored; a filed record must not rest solely on it (declare `CITATION NAMES
  SCRATCH` where it does).
- Filed records are AMENDED, never edited. Archived records are immutable.
- `vendor/` is framework-owned and out of scope: do not hand-edit anything under it, including
  the instrument's launch path (BOOT's RED is filed upstream, not patched here).
- No phase may convert an owner fork (F2/F3) into its own decision.
