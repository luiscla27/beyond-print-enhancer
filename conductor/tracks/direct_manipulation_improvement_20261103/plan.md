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
  - [x] Hand-over to the Candidate-A recall lane for the remaining deficit — **DONE 2026-11-15**: the lane executed as Phase 1 bis (see below); Candidate A delivered and measured
  - [x] Run UX scoring matrix to confirm ≥ 90 — **DONE 2026-11-15**: pre-declared acceptance command run on the bis evidence → direct_manipulation **91.43** (raw = penalized, severity 0/0/0, no gate caps). AC-1 MET. See the Phase 1 bis section below.

## AC state at seal

| AC | Verdict | Evidence |
|---|---|---|
| AC-1 — criterion ≥ 90 | **MET (2026-11-15, Phase 1 bis)** | Candidate A recalled per the ledger's corrected condition; measured `temp/ux_matrix/evidence_phase1bis_initiation.json` → direct_manipulation **91.43 raw = 91.43 penalized** (32/35 mapped cells; severity adopted 0/0/0 from the standing phase4 re-derivation). Receipt: `temp/ux_matrix/result_phase1bis_initiation.json` via the pre-declared command. |
| AC-2 — dnd 33 + controls 63 green | MET | 97 passing on the combined run |
| AC-3 — no full-suite regressions + lint clean | MET | 2436 passing / 31 failing (baseline 2430/30 + 6 new bis unit cases; failing set byte-identical to the recorded flake band, no DnD case in it); eslint + border-SVG 40/40 + scripts hygiene OK |
| AC-4 — four guard disciplines green | MET | injected-scope 5 passing · dead-exports 409 checked / 0 violations · scripts-hygiene OK · smoke 11/11 |

## Phase 1 bis — Candidate A recall (executed 2026-11-15, AFTER the Phase 5 seal above)

The Phase 5 seal honestly carried AC-1 UNMET and registered the recall lane. The lane executed:

- **Trigger (both corrected conditions hold)**: (a') Cluster B alone measured 85.71 raw / 77.71
  penalized (30/35 mapped cells, `evidence_phase1_droptargeting.json`) — did NOT reach 90;
  (b) initiation threshold remains a named residual gap in the original matrix gap analysis.
- **Delivered**: `js/dnd.js` — `DRAG_THRESHOLD` 4→8 px (the ledger's Cluster A band, 5-8px, top of
  band), a `.be-drag-armed` cursor marker (grabbing) shown for the whole below-threshold press
  window so the armed state is OBSERVABLE, handover to the committed state at 8px, disarm on every
  exit path (commit / release / cancel). 6 new unit cases + 3 new browser cases
  (`test/browser_e2e/initiation_threshold.spec.js`, wired as `npm run test:e2e:initiation`).
- **Measured** (pre-declared gates, all run as cited): unit 49/49 across both dnd suites;
  `npm run test:e2e:droptargeting` 3/3 (Cluster B unchanged); `npm run test:e2e:initiation` 3/3
  (the 1-7px click band NEVER commits on the real demo sheet — no ghost, wrapper left/top
  byte-identical; 8px+ commits with armed→dragging handover; pointercancel disarms);
  `npm test` 2436 passing / 31 failing (baseline 2430/30 + 6 new cases; failing set byte-identical
  to the recorded flake band, zero DnD cases in it); lint chain clean; smoke 11/11; dead-exports
  0/409; root housekeeping guard exit 0 (the vendor-half guard cannot run in this worktree —
  `vendor/conductor` does not exist — and refuses honestly rather than false-passing).
- **AC-1 measured MET**: `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence
  temp/ux_matrix/evidence_phase1bis_initiation.json` → **direct_manipulation 91.43 ≥ 90**.
  Exactly the two declared cells lifted (SC-C1.reliability, SC-C3.reliability 4→5); continuity
  diffed against the immediate predecessor `evidence_phase1_droptargeting.json` shows EXACTLY
  those two diffs. Severity 0/0/0 adopted from the standing phase4 re-derivation (worth +8: the
  stale {0,1,2} block would score 83.43 penalized on the same 32/35 cells — verified by
  independent re-derivation, and the void condition is declared in advance in the evidence).
- **Documentation defects found and corrected in-session** (recorded, not hidden):
  (1) the plan's first draft cited `npx playwright test` as the browser gate — this repo's browser
  e2e is MOCHA-based (`test/browser_e2e/_helpers.js` + npm scripts); corrected to
  `npm run test:e2e:initiation` after the gate was actually run; (2) the evidence's `carried_from`
  first cited `evidence_complete.json`, but the diff-audit predecessor is
  `evidence_phase1_droptargeting.json` (Cluster B's SC-C3.visual_feedback=5 lift lives between
  them) — citation repaired with the reason stated; (3) the severity re-verification text first
  said "archived COMPLETE tracks" for all three majors — beyond12_settings_export's metadata
  status is ACTIVE (integration-ready; mechanism present in the live tree regardless) — status
  word corrected.

**Track state**: ALL FOUR ACs MET. Awaiting close-out (guard seal + archive + registry row flip).
