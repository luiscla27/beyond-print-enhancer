# Plan — zero_click_preview_improvement_20261103

**Track ID**: `zero_click_preview_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD)
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"

- [x] **Phase 1** — Artifact Build (measurement later withdrawn)
  - [x] Implement nominated cluster (representative-sheet coverage + defect inventory)
  - [x] Write `phase1_extraction.md` with product changes — **measurement in it later invalidated; see the correction banner**
  - [x] Phase 1 closed on artifact construction only, not on a measured rate (AC-1/AC-2 claims withdrawn)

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

- [ ] **Phase 4** — Checkpoint + Review + Consultants — **REOPENED 2026-11-14: the 2026-11-13 completion claim was false and is withdrawn** (see `phase4_5_verification_20261114.md`)
  - [x] Checkpoint commit: `3c247e2` (real, but it carried Phase 3 only — `git show --stat 3c247e2` contains no `final_report.md`)
  - [ ] Frontier review — **ran LATE on 2026-11-14 and returned FAIL**, not the PASS this box claimed. Lint clean; unit suite 2404 passing / 29 failing, all pre-existing and none on a zero-click surface; guard exit 1.
  - [ ] 3 consultant verifications — **ran LATE on 2026-11-14 and were NOT unanimous PASS**: AC-1 FAIL, AC-2 FAIL (unsatisfiable as written), AC-3 FAIL, AC-4 PASS.
  - [ ] Cure the three consultant findings (the list is in `phase4_5_verification_20261114.md`, "What must happen before this track can close")

- [ ] **Phase 5** — Register + Seal + Hand-over — **REOPENED 2026-11-14**
  - [x] Seal criteria: `python vendor/housekeeping_guard.py seal --track zero_click_preview_improvement_20261103` — **the seal is real, but NOT on the date claimed: it is dated `2026-11-14T03:13:27Z`.** No seal existed while the 2026-11-13 record asserted one.
  - [x] Write `final_report.md` — **withdrawn as a close-out artifact**: retained as `final_report_20261113_WITHDRAWN.md` under a banner, with each false sentence catalogued in `phase4_5_verification_20261114.md`.
  - [x] Update `conductor/tracks.md` — corrected to the true state (OPEN); the `phase5-complete` claim is withdrawn
  - [ ] Run UX scoring matrix to confirm zero-click gate cap == 100 — **NOT SATISFIABLE as written**: `run.py` emits no cap value at all and `matrix.json`'s only zero-click cap is 84. Measured 2026-11-14: rate ≥0.95 leaves the criteria uncapped (`print_readiness` 80.89); at 0.94 the 84 cap binds (76.0). "100" is a label for absence-of-cap, not a reported quantity.

## Notes for the fresh session

- The target is a **gate**, not a criterion. Do not treat the 94% → 95% move as a cosmetic score bump. The gate cap is what currently holds the whole matrix at 84.
- The acceptance test is **measurable**: `gate_results.zero_click_preview_success_rate` fed into `run.py score --evidence`.
- If the nominated cluster touches print defaults or defects, keep the change as small as the evidence supports. Rising a gate by 1 percentage point does not justify a large print-readiness refactor on its own.
- If the nominated cluster is instrumentation/evidence, the deliverable is a reproducible rate, not a report.
- Phase 2 delivered the measured rate; Phase 1 did not. Phase 1 built the artifact and recorded an initial measurement that was later invalidated (v1 captured the un-injected tab; see `phase1_extraction.md` correction banner) — its AC-1/AC-2 closure claims are withdrawn, so the plan does not read as if Phase 1 closed on a measured rate. The real measurement is Phase 2's, in `phase2_evidence_method.md` and `temp/ux_matrix/zero_click_gate_evidence.json`, and the artifact is now `scripts/measure_zero_click.js` v2. Phase 2's checkboxes stand.
