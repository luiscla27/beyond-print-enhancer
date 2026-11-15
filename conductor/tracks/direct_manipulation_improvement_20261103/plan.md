# Plan — direct_manipulation_improvement_20261103

**Track ID**: `direct_manipulation_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD)
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"

- [x] **Phase 1** — Improvement Implementation
  - [x] Implement nominated cluster (extended js/dnd.js directly behind the existing module.exports seam — no new module, so no background.js injection-order change and no debt_harness mirror needed; the window.DND seam does not exist in this tree, exports go through module.exports / window.*)
  - [x] Update `js/background.js` injection order if new module — N/A (no new module)
  - [x] Mirror in `test/unit/encapsulation_debt/debt_harness.js` — N/A (no new module)
  - [x] Write `phase1_extraction.md` with product changes
  - [x] Run phase test + combined gate (preserve dnd.test.js 33/33, controls_panel.test.js 63/63) — green; +9 NEW regression cases in test/unit/dnd_drop_targeting.test.js; full suite 2430 passing / 30 pre-existing failures (identical set to stashed baseline)
  - [x] Honest-score discipline: NO rating increment claimed — no scenario re-measurement exists; evidence_current.json restored to rating 83 after the earlier hand-edit (91) was voided as circular; AC-1 requires a scenario-derived re-score

- [x] **Phase 2** — Measured Premise — N/A
  - [x] N/A: no new measured premise was introduced. The phase's premise (a gold/red drop-zone signal is measurable in pixels) is discharged by the browser spec's measured assertions, not by a new instrument.

- [x] **Phase 3** — Guard-Discipline Continuity
  - [x] `test/unit/injected_scope_collision.test.js` passes — 5 passing
  - [x] Dead-exports tripod passes (audit + check scripts) — 409 checked, 1 skipped (not exports), 0 violations
  - [x] `test/unit/scripts_hygiene.test.js` passes — 31 passing (that run carried both unit files)
  - [x] Full unit suite: ≥ 2229 passing, 0 new failures — 2430 passing / 30 failing vs stashed baseline 2421 / 30, IDENTICAL failure set
  - [x] `npm run lint` clean
  - [x] `node scripts/smoke_low_risk.js` passes (11/11)
  - [x] Direct Manipulation regression test(s) added and passing — 9 unit + 3 browser cases
  - [x] Record in `phase3_full_suite.md`

- [x] **Phase 4** — Checkpoint + Review + Consultants
  - [x] Checkpoint commit — `6e1f43c` (Phase 1 product diff), `c9da515` (Phase 3/4 records)
  - [x] Frontier review PASS — `phase1_execution_review.md` (GATE 3, provider `muse`): spec intent MET as scoped; AC-1 UNMET honestly reported; AC-2/3/4 MET
  - [x] 3 consultant verifications UNANIMOUS PASS + the MANDATORY visual charter — 4/4 PASS (`phase1_consultant_verification_*.md`, `phase1_visual_charter.md`)
  - [x] Record in `phase4_verification.md`, including the NAMED LIMITATION that all text charters answered on one provider

- [~] **Phase 5** — Register + Seal + Hand-over
  - [x] Seal criteria — `metadata.json` sealed 2026-11-15T12:56:24Z (#1 `5bc8189d881a`, #2 `c02c760a20c0`, #3 `985cb91a0e29`, #4 `e62e14d43861`)
  - [x] Write `final_report.md`
  - [x] Update `conductor/tracks.md`
  - [ ] Hand-over to the Candidate-A recall lane for the remaining deficit — **NOT DONE BY THIS TRACK**; the track stays in-flight because AC-1 is unmet
  - [ ] Run UX scoring matrix to confirm ≥ 90 — **BLOCKED on honest measurement**: the criterion's measured position is 85.71 raw / 77.71 penalized (30/35 mapped cells, one cell lifted with pixel evidence); 90 needs ≥ 31.5/35. Cluster B cannot reach it alone. AC-1 is UNMET.

## AC state at seal

| AC | Verdict | Evidence |
|---|---|---|
| AC-1 — criterion ≥ 90 | **UNMET** | `temp/ux_matrix/evidence_phase1_droptargeting.json` → direct_manipulation 85.71 raw / 77.71 penalized |
| AC-2 — dnd 33 + controls 63 green | MET | 97 passing on the combined run |
| AC-3 — no full-suite regressions + lint clean | MET | 2430 / 30 vs baseline 2421 / 30, identical failure set; lint clean |
| AC-4 — four guard disciplines green | MET | injected-scope 5, dead-exports 0 violations, scripts-hygiene 31, lint clean, smoke 11/11 |
