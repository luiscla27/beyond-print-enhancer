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

- [ ] **Phase 2** — Measured Premise (if applicable)
  - [ ] N/A unless new measured premise

- [ ] **Phase 3** — Guard-Discipline Continuity
  - [ ] `test/unit/injected_scope_collision.test.js` passes
  - [ ] Dead-exports tripod passes (audit + check scripts)
  - [ ] `test/unit/scripts_hygiene.test.js` passes
  - [ ] Full unit suite: ≥ 2229 passing, 0 new failures
  - [ ] `npm run lint` clean
  - [ ] `node scripts/smoke_low_risk.js` passes (11/11)
  - [ ] Direct Manipulation regression test(s) added and passing
  - [ ] Record in `phase3_full_suite.md`

- [ ] **Phase 4** — Checkpoint + Review + Consultants
  - [ ] Checkpoint commit
  - [ ] Frontier review PASS
  - [ ] 3 consultant verifications UNANIMOUS PASS

- [ ] **Phase 5** — Register + Seal + Hand-over
  - [ ] Seal criteria
  - [ ] Write `final_report.md`
  - [ ] Update `conductor/tracks.md`
  - [ ] Run UX scoring matrix to confirm ≥ 90 — **BLOCKED on honest measurement**: requires a scenario-level re-score (scenario_scores) with Cluster B exercised per scenario; the current honest rating is 83, not 90. AC-1 is UNMET.