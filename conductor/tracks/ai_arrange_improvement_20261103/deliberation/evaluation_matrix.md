# Decision space: ai_arrange_improvement_20261103

Question: which AI Arrange cluster (User preview/override vs Undo granularity) raises the AI Arrange criterion from 78 → 90+ with the fewest new surface concepts, given the UX scoring matrix gap analysis?

**Basis:** the gap analysis from the UX scoring matrix (`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`): current 78, target 90+, weight 8%. Existing certs: `test/unit/ai_layout_schema.test.js` (142 cases), `test/browser_e2e/byok_arrange_roundtrip.spec.js` (6 E2E). "Usefulness and user control" dimension rates lower.

**Basis tie:** the track's acceptance criteria are the manifold this rubric judges against — [AC-1] (criterion ≥ 90 on matrix, sha256:c33b504fc925), [AC-2] (existing certs stay green, sha256:13020056636e), [AC-3] (no regressions in full suite), [AC-4] (guard disciplines green). Sealed 2026-11-17 via `python vendor/housekeeping_guard.py seal --track ai_arrange_improvement_20261103`.

## Comparison

| Dimension | Candidate A (Preview/Override) | Candidate B (Undo Granularity) |
|---|---|---|
| **Impact on criterion** | +10–12 points (preview directly addresses "usefulness" gap) | +6–8 points (undo addresses "control" but not "usefulness") |
| **Implementation effort** | Medium (new preview UI + diff engine) | Medium (undo stack redesign) |
| **Regression risk** | Medium (new UI surface) | Low (extends existing undo) |
| **Testability** | High (E2E preview flow) | High (unit undo tests) |
| **Standards alignment** | ISO 9241-110 (user control), 9241-210 (preview) | ISO 9241-110 (reversibility) |
| **Future extensibility** | Foundation for explanation + confidence | Independent enhancement |

## Candidate A — User preview/override

**verdict candidate_a:** ADOPTED. Highest weighted score (4.0/5). Directly targets the "usefulness and user control" gap cited in UX matrix. Preserves certified AI Arrange algorithm (142 cases + 6 E2E). Clear Phase 1 extraction path: extend `window.AIArrange` with preview namespace. Meets the basis: preview before apply is the primary "usefulness" gap.

## Candidate B — Undo granularity

**verdict candidate_b:** REJECTED (for Phase 1). Lower weighted score (3.2/5). Doesn't solve the core "usefulness" gap (user can't see/approve before apply). Could be Phase 2 enhancement if preview alone doesn't reach ≥ 90.
**Recall condition:** adopt B instead only if preview implementation proves sufficient for ≥ 90 without undo granularity, OR user research shows undo granularity > preview for control perception.

## Amendment (2026-11-18): the premise this rubric scored is measured stale

**Appends to:** sha256:e900b87ac428e903283809a87bb5e5e638ce2c158508c55f7602431d4c4a5046

**Verdicts are UNCHANGED by this amendment** (candidate_a ADOPTED, candidate_b REJECTED for Phase 1,
C/D deferred), and nothing above this line was edited. What is corrected is the **basis the rubric
judged against**, which the two lines above state as measured fact and measurement now falsifies:

- The **question line** and the **Basis** both say the criterion is at **78**. MEASURED: the primary
  store (`temp/ux_matrix/evidence_current.json`) carries `ai_arrange: 89`, and the honest
  cell-level raw over the standing grid is **88.57** (31/35 mapped cells x20; 80.57 once that file's
  own `{critical 0, major 1, minor 2}` severity carry is applied). 78 is
  `temp/ux_matrix/score_run_20261029.json`'s `synthetic_proxy.current` — the OVERALL figure, not this
  criterion. So the projected `+10-12` in the Comparison table describes a gap of 12 points that does
  not exist; AC-1's real gap was **1.43**.
- Candidate A's adopting reason is that preview-before-apply is absent. It was NOT absent: the
  move/hide ghost preview shipped in `1059ad3` (2026-09-21) and the border ghost on the border branch
  at `55d4dc0` (2026-09-30), which `git merge-base --is-ancestor 55d4dc0 ab340d8` proves was already
  in the lineage the 2026-10-26/27 grid measured. Both predate this track's creation (2026-11-03).
  The `Regression risk: Medium (new UI surface)` and `Implementation effort: Medium (new preview UI +
  diff engine)` rows therefore priced work that was already shipped.
- **B's recall condition cannot fire as written, and B would move no cell if it did.** Its first
  trigger reads "adopt B instead only if preview implementation proves sufficient for >= 90
  without undo granularity" - which is the state in which B is NOT needed, so the clause names its
  own negation (identical wording in `sidebar_controls_improvement_20261103`, i.e. a template
  defect rather than this track's typo; worth a card, not a silent fix). Substantively: B (undo
  granularity), C (explanation) and D (confidence) each address a dimension that appears in NO
  mapped pair of this criterion - the seven are error_resistance, visual_feedback and reliability
  on SC-D1/SC-D2/SC-J2 - so promoting any of them would first require new mapped pairs, which is
  a matrix change and an owner decision, not a track phase.

**Record**: `phase0_addendum_premise_measured_20261118.md` (the correction, with the receipts),
`evidence_ai_arrange_rescore_20261118.json` (the honest cell grid — one defensible lift,
`SC-J2.visual_feedback` 4->5, the 429 retry confirmation fixed in `e9b5410` 2026-11-08, proven by
`ai_network_retry` + `ai_network_retry_after` 7/7 in real Chromium), `HALT_premise_stale_20261117.md`
(the halt that preceded this). The two owner forks the addendum refuses to close (the severity
convention that makes AC-1 read MET at 91.43 or UNMET at 83.43, and what an x20 automated
derivation is evidence FOR) are named in `metadata.json` `phases.phase0.addendum`.
