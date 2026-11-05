# Plan — zero_click_preview_improvement_20261103

**Track ID**: `zero_click_preview_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD)
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"

- [ ] **Phase 1** — Artifact Build (measurement later withdrawn)
  - [ ] Implement nominated cluster (defect remediation, defaults tuning, representative-sheet inventory, or gate instrumentation, per OSD)
  - [ ] Update `js/background.js` injection order only if a new module is introduced
  - [ ] Mirror in `test/unit/encapsulation_debt/debt_harness.js` only if a new top-level seam is introduced
  - [x] Write `phase1_extraction.md` with product changes — **measurement in it later invalidated; see the correction banner**
  - [ ] Run phase test + combined gate
  - [ ] Claim AC-1/AC-2 closure on a measured rate — **not allowed**: Phase 1 built the artifact and an initial (later-invalidated) measurement; its AC-1/AC-2 claims are withdrawn. Phase 1 closed on artifact construction only, not on a measured rate.

- [x] **Phase 2** — Measured Premise
  - [x] Build or update an evidence artifact that reproduces the zero-click preview success rate from representative sheets and defect counts
  - [x] Record measurement method, sheet coverage, and defect classification in `phase2_evidence_method.md`
  - [x] 10-sheet representative set over the 7 character types, labels verified against the character payload
  - [x] Classifier falsified by its own suite: `test/unit/zero_click_classifier.test.js` (17 cases)
  - [x] Measured rate 1.0 → ≥95% band → cap 100, with the non-blocking trailing decoration page recorded as an observation

- [x] **Phase 3** — Guard-Discipline Continuity
  - [x] `test/unit/injected_scope_collision.test.js` passes
  - [x] Dead-exports tripod passes (audit + check scripts)
  - [x] `test/unit/scripts_hygiene.test.js` passes
  - [x] Full unit suite: ≥ 2229 passing, 0 new failures
  - [x] `npm run lint` clean
  - [x] `node scripts/smoke_low_risk.js` passes (11/11)
  - [x] Zero-click gate evidence artifact can be re-run by a fresh session
    (cold-start reproducibility fixed — `scripts/measure_zero_click.js` reopens a sheet's tab up to 3× on
    injection failure; cold run 10/10, rate 1.0, every Phase 2 number reproduced; recorded in
    `phase3_full_suite.md`)
  - [x] Record in `phase3_full_suite.md`

- [ ] **Phase 4** — Checkpoint + Review + Consultants
  - [ ] Checkpoint commit
  - [ ] Frontier review PASS
  - [ ] 3 consultant verifications UNANIMOUS PASS

- [ ] **Phase 5** — Register + Seal + Hand-over
  - [ ] Seal criteria
  - [ ] Write `final_report.md`
  - [ ] Update `conductor/tracks.md`
  - [ ] Run UX scoring matrix to confirm zero-click gate cap == 100

## Notes for the fresh session

- The target is a **gate**, not a criterion. Do not treat the 94% → 95% move as a cosmetic score bump. The gate cap is what currently holds the whole matrix at 84.
- The acceptance test is **measurable**: `gate_results.zero_click_preview_success_rate` fed into `run.py score --evidence`.
- If the nominated cluster touches print defaults or defects, keep the change as small as the evidence supports. Rising a gate by 1 percentage point does not justify a large print-readiness refactor on its own.
- If the nominated cluster is instrumentation/evidence, the deliverable is a reproducible rate, not a report.
- Phase 2 delivered the measured rate; Phase 1 did not. Phase 1 built the artifact and recorded an initial measurement that was later invalidated (v1 captured the un-injected tab; see `phase1_extraction.md` correction banner) — its AC-1/AC-2 closure claims are withdrawn, so the plan does not read as if Phase 1 closed on a measured rate. The real measurement is Phase 2's, in `phase2_evidence_method.md` and `temp/ux_matrix/zero_click_gate_evidence.json`, and the artifact is now `scripts/measure_zero_click.js` v2. Phase 2's checkboxes stand.
