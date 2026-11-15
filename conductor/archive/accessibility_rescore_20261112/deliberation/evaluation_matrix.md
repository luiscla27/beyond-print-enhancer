# Evaluation Matrix — accessibility_rescore_20261112 Phase 1 Cluster Nomination

**Basis:** the acceptance contract in `spec.md` (its `## Acceptance Criteria` bullets AC-1, AC-2,
AC-3, AC-4) — read together with the predecessor's deferral record
`conductor/tracks/accessibility_improvement_20261103/final_report.md` (the three remaining pillars and
the stated defer condition for focus management) and the criterion weights in
`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` (accessibility = weight 6, current 62,
target 90). Every row below is judged against those four criteria plus a predecessor-deferral row;
the basis is declared here, before the first verdict, and was not revised after them.

**Basis tie:** the four acceptance criteria in this evaluation map 1:1 to the track's sealed baseline
(`metadata.json` → `acceptance_criteria.criteria` sealed 2026-11-13T06:07:04Z):
- **#1** (sha256 `017227213515a6d5b147141741dd9e6ee2db66d3a3f1654f995ed2204e0b5374`) — AC-1: Accessibility criterion ≥ 90
- **#2** (sha256 `35b230374054792a4eee6b4593b4521d9c1a4e4e805dabf4c12ae6dcca0231a7`) — AC-2: Core-flow accessibility gate PASS
- **#3** (sha256 `985cb91a0e293fea04631b5db9c947ac6358874efd8b791889d483be71be7bc8`) — AC-3: No regressions (unit suite, lint)
- **#4** (sha256 `e62e14d43861ce7028f964a961d916704b31496b8a58854af96186fa1a3a8998`) — AC-4: Guard disciplines green

## Requirement-by-cluster matrix

| Requirement | Cluster A (Contrast/SC-H3) | Cluster B (Focus Management) | Cluster C (Residual Names/States) |
|-------------|----------------------------|------------------------------|-----------------------------------|
| **AC-1: Accessibility criterion ≥ 90** | **ADMISSIBLE** — Directly targets SC-H3 at 1.0, the single largest drag on the criterion. 13 scenario cells mapped to accessibility; SC-H3 is the floor. | **ADMISSIBLE** — Raises SC-C3 (P0) and 7+ scenario cells requiring keyboard operability. Focus is prerequisite for SC-C3 ≥ 3.9. | **ADMISSIBLE** — Raises all 13 scenario cells by closing dynamic announcement gap. Live regions affect every mapped scenario. |
| **AC-2: Core-flow accessibility gate PASS** | **ADMISSIBLE** — Additive contrast fixes; no behavioral change to keyboard flows. Gate already PASS. | **ADMISSIBLE** — Directly strengthens gate's keyboard operability. Risk: injection-order regression could break traps. | **ADMISSIBLE** — Additive ARIA; no behavioral change. Gate unaffected. |
| **AC-3: No regressions (unit suite, lint)** | **ADMISSIBLE** — In-place CSS token patches. No new modules, no injection changes. Low regression surface. | **CONDITIONAL** — New module extraction adds injection-order dependency. Must follow `refactor_surface_20261101` pattern exactly. `debt_harness.js` mirror required. | **ADMISSIBLE** — In-place patches only. No new modules, no injection changes. Lowest regression surface. |
| **AC-4: Guard disciplines green** | **ADMISSIBLE** — No new top-level bindings. All 4 disciplines unaffected. | **CONDITIONAL** — Adds ONE top-level binding (`window.focusManagement`). Must update `js/background.js` + `debt_harness.js`. Injected-scope collision guard will verify. | **ADMISSIBLE** — No new top-level bindings. All 4 disciplines unaffected. |
| **Predecessor defer condition met?** | N/A — Not deferred. BEYOND-11 complete but standard-mode contrast unverified. | **UNKNOWN** — Deferred with condition: "focus logic isn't scattered across 3 IIFEs in main.js". Requires audit before commitment. | N/A — Not deferred. Infrastructure exists (toasts, progress, live regions). |
| **Orthogonality (unique coverage)** | Covers: SC-H3 (contrast ratios), print_fidelity overlap, standard-mode WCAG AA. | Covers: SC-C3 (keyboard reorder), focus trapping, tab order, restoration — **unique to this cluster**. | Covers: Live regions, `aria-expanded`/`aria-controls`, dynamic announcements — **unique to this cluster**. |
| **Implementation complexity** | Low — token extensions, CSS patches across 4 files. | Medium-High — new module, 9 file touches, injection-order discipline, debt_harness mirror. | Low — in-place ARIA patches across 7 files. No new modules. |
| **Time to criterion impact** | Immediate — G-CONTRAST gate measures 41 pairs; standard-mode baseline can be measured today. | Medium — requires module extraction, test creation, manual keyboard verification. | Immediate — live region additions measurable via new unit tests + screen reader spot-check. |

## Admissibility filter (R1)

All three candidates are **ADMISSIBLE** on AC-1..AC-4. Cluster B carries CONDITIONAL admissibility on
AC-3/AC-4 because a module extraction adds an injection-order dependency — admissible IF the
`refactor_surface_20261101` pattern is followed exactly and its defer condition (a focus-logic audit
of `js/main.js`) passes.

## Verdicts (one per candidate, each isolated to its own subject)

### candidate_a — Contrast / SC-H3, in-place token and print-rule remediation

**Verdict (for: candidate_a.md):** ADMITTED for Phase 1. It is admissible on all four criteria, it
carries the lowest regression surface of the three (in-place patches, no new top-level bindings), its
instrument already exists and is non-vacuous (the G-CONTRAST gate measures 41 pairs in both modes),
and it targets the one scenario cell pinned at the floor (SC-H3 = 1.0), which is the largest single
drag on the accessibility criterion. MEASURED at delivery: standard mode clears 4.5:1 on 41/41 pairs
and HC mode keeps 41/41 (worst 6.41:1), so the cluster's own fastest falsifier came back positive.

### candidate_b — Focus Management, one `window.focusManagement` module

**Verdict (for: candidate_b.md):** RETAINED for a later phase, not admitted for Phase 1. It is the
only cluster that can move SC-C3 (keyboard reorder, P0), but it is the highest-risk of the three: a
new module means one new top-level binding, an injection-order dependency, and a `debt_harness.js`
mirror, and its own predecessor defer condition ("focus logic isn't scattered across 3 IIFEs in
`js/main.js`") is UNKNOWN — the audit has not been run. Committing it first would spend the track's
regression budget on the change with the least measurement and the most to break.

### candidate_c — Residual Names/States, in-place live regions and expanded/controlled states

**Verdict (for: candidate_c.md):** RETAINED for a later phase, not admitted for Phase 1. It is
admissible on all four criteria and has the broadest scenario coverage (all 13 mapped cells), but its
leverage over the criterion is measured only after the floor is lifted: with SC-H3 at 1.0 the criterion
is dominated by that one cell, so announcements cannot move the number until the contrast floor is
fixed. It sequences after the admitted cluster rather than being rejected by it.

## Decision (comparison only — no verdict is stated in this section)

Phase 1 cluster: **candidate_a (Contrast / SC-H3)**, chosen on the utility ranking that follows from
the rows above.

Utility ranking of the admissible set: (1) contrast — targets the mathematical floor, existing
non-vacuous instrument, lowest risk; (2) residual names/states — broadest coverage, lowest risk, but
its effect is masked while the floor cell sits at 1.0; (3) focus management — unique coverage on
SC-C3, highest risk, defer condition unverified.

Rationale in one line: the accessibility criterion is mathematically dragged down by SC-H3 at 1.0, and
the admitted cluster raises that floor using infrastructure that already exists and is already
measured (BEYOND-11 tokens, the G-CONTRAST gate), so it is the cheapest defensible first move.

Decision ID: `d-accessibility_rescore-phase1-cluster-a`. The fate of the two candidates not admitted
here is recorded, with its recall conditions, in `counterfactual_ledger.md`.
