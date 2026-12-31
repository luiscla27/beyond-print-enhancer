# Plan — accessibility_improvement_20261103

**Track ID**: `accessibility_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD)
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"

- [x] **Phase 1** — Extraction / Remediation
  - [x] Implement nominated cluster (new module or in-place patch) — in-place ARIA patch, no new module
  - [x] Update `js/background.js` injection order if new module — N/A: no new module (recorded in `phase4_checkpoint.md`)
  - [x] Mirror in `test/unit/encapsulation_debt/debt_harness.js` — N/A: no new top-level seam (recorded in `phase4_checkpoint.md`)
  - [x] Write `phase1_extraction.md` with product changes
  - [x] Run phase test + combined gate

- [x] **Phase 2** — Measured Premise (if applicable)
  - [x] N/A unless new measured premise — N/A: additive DOM attributes only, no new measured premise

- [x] **Phase 3** — Guard-Discipline Continuity
  - [x] `test/unit/injected_scope_collision.test.js` passes
  - [x] Dead-exports tripod passes (audit + check scripts)
  - [x] `test/unit/scripts_hygiene.test.js` passes
  - [x] Full unit suite: ≥ 2229 passing, 0 new failures
  - [x] `npm run lint` clean
  - [x] `node scripts/smoke_low_risk.js` passes (11/11)
  - [x] Accessibility regression test(s) added and passing
  - [x] Record in `phase3_full_suite.md`

- [x] **Phase 4** — Checkpoint + Review + Consultants
  - [x] Checkpoint commit
  - [x] Frontier review PASS
  - [x] 3 consultant verifications UNANIMOUS PASS

- [x] **Phase 5** — Register + Seal + Hand-over
  - [x] Seal criteria (sealed 2026-11-04T00:07:28Z — AC-1..AC-4 locked)
  - [x] Write `final_report.md`
  - [x] Update `conductor/tracks.md`
  - [x] Run UX scoring matrix to confirm ≥ 90 — DEFERRED with AC-1: evidence file holds 62; closing ≥ 90 requires a broader accessibility re-score (future track), not this work alone. **RESOLVED 2026-11-19 by `closeout_sweep_20261119`**: the future track SHIPPED as `conductor/archive/accessibility_rescore_20261112/`, whose `phase4b_severity_rederivation.md` re-derived the severity block class-by-class and measured the honest accessibility ceiling at **85.00** (cells `4,4,4,5,5,5,5,4,4,4,4,3` → 51/60 → mean 4.25 → ×20, all three gates pass, severity 0); the owner adopted `{0,0,0}` in `f15c860` (2026-11-19), and that ruling is the convention the number is read under — so ≥ 90 is **CLOSED AS UNMET-BY-CEILING, not pending**: 90 would need a cell sum ≥ 54 (3 of the 7 four-cells lifted), which is product work with its own evidence, not a re-score, and nothing was rounded up here. AC-1 stays **NOT MET — unmet-but-maximal at 85.00**, exactly as the rescore recorded it. Receipt: `conductor/archive/accessibility_rescore_20261112/phase4b_severity_rederivation.md` §4–§6.