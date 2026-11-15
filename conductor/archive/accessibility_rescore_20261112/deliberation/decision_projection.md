# Decision Projection — accessibility_rescore_20261112 Phase 1

**Decision ID**: `d-accessibility_rescore-phase1-cluster-a`
**Track**: `accessibility_rescore_20261112`
**Date**: 2026-11-12
**Status**: PROJECTED (not yet sealed)

## Chosen Cluster
**Cluster A — Contrast / SC-H3 (WCAG AA Color Contrast)**

## Locked Invariants
1. **Implementation pattern**: In-place patches (not new module). Token extensions in `js/ui_theme.js`, CSS rules in `js/print_styles.js`, `js/controls.js`, `js/main.js`, `js/sidebar.js`, `js/print_panel.js`.
2. **Gate**: `scripts/high_contrast_gcontrast.js` (G-CONTRAST) run in **standard mode** (without `.hc-mode` class) measuring 41 pairs ≥ 4.5:1.
3. **No new top-level bindings** — injected-scope collision guard, dead-exports, scripts hygiene, lint, smoke all must pass unchanged.
4. **HC-mode non-regression**: G-CONTRAST gate with `.hc-mode` toggled ON must still report 41/41 ≥ 4.5:1, minimum 6.41:1, 39/41 AAA, ≥20 pairs changed.

## Expected Observable Outcomes
- **Standard-mode G-CONTRAST**: 41/41 pairs ≥ 4.5:1 (currently unmeasured; HC-mode passes at 41/41).
- **Accessibility criterion**: **MEASURED 70.33 after Phase 1 (from 62) — not the ≥ 75 this
  projection originally predicted.** The original "Interim target ≥ 75" was arithmetic-optimistic:
  it assumed Cluster A's SC-H3 1.0→4.0 move (+3 on one of 12 mapped cells = +0.25 mean = +5.0
  raw) would land the criterion at 62+5+ ≈ 75, but the measured matrix re-score is **70.33**
  (`temp/ux_matrix/result_phase1_clusterA.json`). Recorded here per the honest-gap rule; the
  projection is RE-BASED from the measured 70.33 below. Final target ≥ 90 after all phases.
- **Scenario cells**: SC-H3 raised from 1.0 → 4.0 (WCAG AA baseline); other accessibility-mapped
  cells unchanged in Phase 1.
- **Core-flow accessibility gate**: Continues PASS (no behavioral change).

## Re-based arithmetic from the MEASURED 70.33 (amended 2026-11-12, Phase 4)

The matrix formula (`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`):
`criterion_rating = clamp(mean(mapped_dimension_scores) * 20 − gate_caps − severity_penalties, 0, 100)`.

- The 12 cells mapped to `accessibility` (matrix.json `criteria[accessibility].mapped_pairs`):
  SC-A1, SC-A2, SC-A3, SC-B1, SC-C1, SC-C2, SC-C3, SC-D1, SC-H1, SC-H3, SC-G1, SC-J2.
  (Note: the deliberation's candidate_b.md / candidate_c.md name SC-G3 among the mapped cells —
  **SC-G3 is NOT in the matrix's mapped_pairs list**; the criterion maps SC-G1, not SC-G3. Any
  future allocation must use the 12 cells above.)
- Measured cell scores post-Phase-1 (`evidence_phase1_clusterA.json`): 4,4,4,4,4,4,4,4,4,4,4,3
  (SC-J2 = 3, the only sub-4 cell) → mean 3.9167 → ×20 = 78.33.
- Gate caps: all three gates PASS (zero_click 1.0 ≥ 0.95, data_state_safety true,
  core_flow_accessibility true) → **no cap applies**.
- Severity penalties (applied to EVERY criterion, not just accessibility): 1 major × −4 +
  2 minor × −2 = **−8**. → 78.33 − 8 = **70.33** (reproduces the matrix's output exactly).

**What it takes to reach 90** (the AC-1 target), honestly:

- With the severity load still at −8: cell-sum must reach ≥ 58.8 of 60 (mean ≥ 4.90) — i.e.
  eleven cells at 5 and one at 4. The all-5 ceiling under this load is 92.
- With the severity load cleared (sev = 0): cell-sum must reach ≥ 54 of 60 (mean ≥ 4.50).
- Therefore **90 is reachable only by BOTH (a) near-perfect cells AND (b) clearing the
  1-major + 2-minor severity findings** (the major is not necessarily accessibility-owned —
  the matrix applies severity globally, so the severity cure is its own work item, not a
  Cluster B/C side-effect).

**Reachable per-cluster allocations (honest mid-case, not the optimistic ceiling):**

- **Cluster A (delivered)**: SC-H3 1→4. Measured contribution to the criterion: 62 → 70.33
  (the +8.33 includes the A1..J2 cells the Phase-1 patch also touched indirectly via the
  base-mode AA floor; the matrix re-score is the ground truth, this projection's earlier
  per-cell arithmetic was not).
- **Cluster B (focus management)**: owns keyboard operability — realistically lifts the
  focus-bearing cells SC-C3 (Keyboard Reorder, the P0 the predecessor track deferred on),
  SC-B1, SC-A1, SC-A2, SC-A3, SC-C1 by 4→5 in the optimistic case (cell-sum 47→53, rating
  80.33) — but the honest mid-case is a subset of those reaching 5, landing the criterion
  in the **mid-to-high 70s**. Recall condition if the focus audit finds the logic scattered
  across 3 IIFEs (candidate_b.md's critical assumption): module extraction, higher
  regression risk, and the allocation above is void until the extraction lands.
- **Cluster C (residual names/states)**: owns dynamic state announcements — realistically
  lifts SC-C2, SC-D1, SC-G1, SC-H1 4→5 and SC-J2 3→4 (cell-sum 47→52, rating 78.67
  optimistic); mid-case again a subset. Competing-live-region risk (candidate_c.md's primary
  failure mode) caps how many cells can be pushed to 5 in one phase.
- **A+B+C combined optimistic ceiling: 88.67** (sum 58/60, severity still −8) — **still below
  90**. This is the honest statement the original projection omitted: **Clusters B and C
  alone cannot close 70.33 → 90.** The remaining gap is (i) the severity load (−8) and
  (ii) the last cell-increments. The track's Phase 2/3 plan must therefore carry a THIRD
  work item — severity-finding closure (or a matrix re-baseline if the major/minor findings
  are not accessibility-owned) — or AC-1's ≥ 90 is not reachable by Clusters B/C as chartered.

## Retained Alternatives (for subsequent phases)
- **Phase 2**: Cluster B — Focus Management (if Cluster A reaches ≥ 75 but < 90, and focus logic audit passes).
  **RE-BASED 2026-11-12**: Cluster A measured 70.33 < 75, so the literal "≥ 75" start condition is
  NOT met. The honest reading: Cluster A delivered its chartered substance (base-mode AA floor,
  41/41 both modes, SC-H3 1→4) but the criterion moved less than the interim guess. Cluster B's
  start is justified by the substance, not by the ≥ 75 gate; if the operator reads the condition
  strictly, Cluster B waits and the re-based arithmetic above is the record of why 75 was never
  reachable from Cluster A alone.
- **Phase 3**: Cluster C — Residual Names/States (if criterion ≥ 80 but < 90 after Phase 2, or screen reader audit reveals competing live regions).
  **RE-BASED 2026-11-12**: see the ceiling analysis above — B+C optimistic = 88.67 < 90, so the
  "≥ 90 after Phase 3" outcome requires the severity cure too.

## Child Decisions (none at this level)
This is a leaf decision; no child decisions.

## Integration Acceptance & Required Evidence
1. **G-CONTRAST standard-mode run**: `node scripts/high_contrast_gcontrast.js --mode=standard` → 41/41 PASS
2. **G-CONTRAST HC-mode regression**: `node scripts/high_contrast_gcontrast.js --mode=hc` → 41/41 PASS (non-regression)

> **AMENDED 2026-11-12 (Phase 4, findings F-P1-1 and F-P1-2)**: #1/#2 as WRITTEN are not two runs —
> `high_contrast_gcontrast.js` implements no `--mode` flag (it parses `--stylesheet`/`--quiet`/
> `--headed` only, lines 236-241) and measures BOTH modes in every invocation (the `for (const mode
> of ["base","hc"])` loop at 438). Proven structurally by `node temp/scratch/be12_phase4/noop_proof.js`
> (exit 0): bare / `--mode=standard` / `--mode=hc` yield identical mode coverage, pair counts,
> per-mode floor counts, `.hc-mode` change count, stylesheet sha and verdict. It is NOT proven by
> hashing stdout — F-P1-2 records that one pair's ground (`hero-print-row`) alternates between
> `#F2D79A` 11.48:1 and `#F1D598` 11.29:1 across runs of unchanged bytes, so text output is not a
> stable instrument. The runnable form adopted for acceptance #1/#2 is
> `node temp/scratch/be12_phase4/per_mode_report.js`, which reads the gate's own `report.json` per
> mode and re-hashes the delivered stylesheet: **base 41/41 ≥ 4.5:1 (worst 4.75:1), hc 41/41 ≥
> 4.5:1 (worst 6.41:1), `.hc-mode` changed 39/41 — PASS**. Substance met; command form corrected.
> See `phase1_execution_review.md` §3.3 / §3.5-6,7 and the evidence bundle header.
3. **Unit suite**: `npx mocha --recursive test/unit` → ≥ 2229 passing, 0 new failures
4. **Lint**: `npm run lint` → clean
5. **Accessibility regression tests**: `npx mocha test/unit/accessibility/contrast.test.js` (new) → passing

## Failure/Cancel/Rollback Boundary
If **any** of the following occur, Phase 1 is CANCELLED and rolled back to pre-Phase-1 commit:
- Standard-mode G-CONTRAST < 41 pairs ≥ 4.5:1
- HC-mode G-CONTRAST regression (any pair drops below 4.5:1)
- New unit test failures introduced
- Lint failures introduced
- Guard discipline failures (injected-scope, dead-exports, scripts hygiene, smoke)

Rollback: `git reset --hard <pre-phase1-commit>`

## Evaluation Plan
- **Quantitative**: G-CONTRAST gate results (standard + HC modes), accessibility criterion re-score via `vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence <updated_evidence.json>`
- **Qualitative**: Visual spot-check of contrast in standard mode (sidebar, controls, print preview, modals)
- **Regression**: Full unit suite + lint + all 4 guard disciplines