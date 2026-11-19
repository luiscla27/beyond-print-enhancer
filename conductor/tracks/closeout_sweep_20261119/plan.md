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

- [ ] Classify every card in `temp/issues/` that the debt index lists as UNDECLARED (the 9
      accessibility-gap filings of 2026-11-12, the label-drift card, and the two
      no-unticked-box tracks `orchestrator_backlog_sweep_20261101` + `ux_feature_fleet_20261029`).
- [ ] For each: name its closing condition on the card itself (the guard refuses a WAITING
      marker with no condition), and name who holds it (this project / the operator / an
      archived track's proof).
- [ ] Close a card ONLY where the defect is measurably absent from the current tree, citing
      the receipt. Everything else keeps OPEN with the condition.
- [ ] Move any card whose closure is proven to `temp/archived/` with an `ARCHIVE_INDEX.md` row.
- [ ] Record the classification table in `temp/mission/closeout_sweep_20261119/triage.md`.
- [ ] `python vendor/housekeeping_guard.py check --root .` exits 0.

## Phase 2 — Archive hygiene: accessibility_improvement + beyond11 [AC-2]

- [ ] `accessibility_improvement_20261103`: tick its last plan box with the deferral note
      that box already states (the ≥90 confirmation belongs to a broader accessibility
      re-score, per the archived `accessibility_rescore_20261112` work), then archive the
      track and repoint its registry row.
- [ ] `beyond11_high_contrast_a11y`: its archive was deferred 2026-11-06 "to the completion
      sweep" — that sweep is this one. Archive + repoint, preserving the measured gate result.
- [ ] Update `conductor/tracks.md`: both rows read `[x] ARCHIVED`, with the archive path and
      the reason the tick was deferred.
- [ ] `python vendor/housekeeping_guard.py check --root .` exits 0.

## Phase 3 — ai_arrange closure PACKAGE [AC-3]

- [ ] Author `conductor/tracks/ai_arrange_improvement_20261103/final_report.md`: verdict
      **unmet-but-maximal** (the prepared Muse-Q3 close-out, `sidebar_controls` 83.33
      precedent), AC-1 stated as **NOT CLAIMED MET**, with F2 and F3 named as the open owner
      forks and the D1/F1 ruling (`f15c860`) cited as closed.
- [ ] Keep the track LIVE and unarchived: no owner ruling on F2/F3 exists, so sealing is not
      this phase's to take. The registry row already says so (`f15c860`).
- [ ] Do NOT re-open the severity convention (ruled), do NOT lift any cell, do NOT touch the
      rescore grid's numbers.
- [ ] `python vendor/housekeeping_guard.py check --root .` exits 0.

## Phase 4 — Sweep close-out [AC-4]

- [ ] Register this track in `conductor/tracks.md` with its completed status.
- [ ] Sweep-level final report: what changed, what each card's condition now is, what stayed
      open and why.
- [ ] `python vendor/housekeeping_guard.py check --root .` exit 0; local commit only.

## Standing constraints for every phase

- Local commits only. NEVER push.
- `temp/` is gitignored; a filed record must not rest solely on it (declare `CITATION NAMES
  SCRATCH` where it does).
- Filed records are AMENDED, never edited. Archived records are immutable.
- `vendor/` is framework-owned and out of scope: do not hand-edit anything under it, including
  the instrument's launch path (BOOT's RED is filed upstream, not patched here).
- No phase may convert an owner fork (F2/F3) into its own decision.
