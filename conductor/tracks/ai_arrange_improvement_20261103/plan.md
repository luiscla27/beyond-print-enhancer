# Plan — ai_arrange_improvement_20261103

**Track ID**: `ai_arrange_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD) — **COMPLETE, then CORRECTED 2026-11-18**
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"
  - [x] *(added by the correction)* `phase0_addendum_premise_measured_20261118.md` + `evidence_ai_arrange_rescore_20261118.json`, `phase0_nomination.md` carries its correction banner, `deliberation/evaluation_matrix.md` carries a dated amendment (hash-pinned, guard reports `COMPLIANT BY AMENDMENT`)

- [ ] **Phase 1** — Improvement Implementation — **NOT RUN: nothing to implement.**
  The nominated cluster (preview/override before apply) is already in the product —
  `showPreviewDialog`/`createGhostLayer` at `1059ad3` (2026-09-21), `renderBorderGhost` at
  `55d4dc0` (2026-09-30, an ancestor of the grid-era `ab340d8`). Dispatching a builder here would
  re-ship shipped code; that is what `HALT_premise_stale_20261117.md` stopped. Blocked on owner
  decisions D1-D3 (the two owner forks in §3 of the addendum; and B/C/D have no mapped cell to move,
  so promoting one is a matrix change, not a track phase). **F1/severity fork CLOSED by the owner
  2026-11-19 (adopt {0,0,0}) — the store now carries it, and measure_zero_click.js's stale hardcode
  was repaired in the same commit.** What still blocks close-out: F2 (what the number is evidence
  for) and F3 (the instrument's scorer spread) — both owner forks; the prepared verdict
  (unmet-but-maximal, the sidebar 83.33 precedent) is filed in `consultation_disposition_20261118.md` Q3.
  - [ ] Implement nominated cluster (extend window.AIArrange or new companion module)
  - [ ] Update `js/background.js` injection order if new module
  - [ ] Mirror in `test/unit/encapsulation_debt/debt_harness.js`
  - [ ] Write `phase1_extraction.md` with product changes
  - [ ] Run phase test + combined gate (preserve ai_layout_schema.test.js 142/142, byok_arrange_roundtrip.spec.js 6/6)

- [ ] **Phase 2** — Measured Premise (if applicable)
  - [ ] N/A unless new measured premise

- [ ] **Phase 3** — Guard-Discipline Continuity
  - [ ] `test/unit/injected_scope_collision.test.js` passes
  - [ ] Dead-exports tripod passes (audit + check scripts)
  - [ ] `test/unit/scripts_hygiene.test.js` passes
  - [ ] Full unit suite: ≥ 2229 passing, 0 new failures
  - [ ] `npm run lint` clean
  - [ ] `node scripts/smoke_low_risk.js` passes (11/11)
  - [ ] AI Arrange regression test(s) added and passing
  - [ ] Record in `phase3_full_suite.md`

- [ ] **Phase 4** — Checkpoint + Review + Consultants
  - [ ] Checkpoint commit
  - [ ] Frontier review PASS
  - [ ] 3 consultant verifications UNANIMOUS PASS

- [ ] **Phase 5** — Register + Seal + Hand-over
  - [ ] Seal criteria
  - [ ] Write `final_report.md`
  - [ ] Update `conductor/tracks.md`
  - [ ] Run UX scoring matrix to confirm ≥ 90