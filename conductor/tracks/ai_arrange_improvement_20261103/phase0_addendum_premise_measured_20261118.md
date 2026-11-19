# Phase 0 ADDENDUM — the nomination's premise, re-measured (ai_arrange_improvement_20261103)

**Date**: 2026-11-18 · **Session**: CEO-chain resume (no builder dispatched, no product byte written)
**Supersedes**: `phase0_nomination.md` §"Starting point (stated explicitly)" and the rationale
sentence at line 24. It does NOT re-run the OSD: the candidate set, the matrix and the counterfactual
ledger stay as recorded — what changed is the PREMISE they were scored against, and this file is the
measured correction `HALT_premise_stale_20261117.md` §"What would re-open Phase 1" asked for.

## 1. What the nomination asserted, and what the tree measures

| Claim (phase0_nomination.md / spec.md / metadata.json) | MEASURED 2026-11-18 |
|---|---|
| "AI Arrange criterion rating = **78** in `temp/ux_matrix/evidence_current.json`" | **False.** That file carries `ai_arrange: 89`. 78 was the 2026-10-29 OVERALL score (`temp/ux_matrix/score_run_20261029.json` → `synthetic_proxy.current = 78`), not the ai_arrange criterion. |
| "the gap is **12** points (78 → 90)" | **False.** The honest gap on the pre-delta grid is **1.43** points (88.57 → 90). |
| "`evidence_current.json` … the live score run returns … AI Arrange at 78" | The live run returns **89**, via `run.py:104-112`'s **fallback**: the file has no `scenario_scores`, so `run.py` echoes the hand-written number back and prints "Used criterion_ratings directly from evidence". That fallback is the exact vector behind the two voided fabrications this repo owns (the `direct_manipulation` 91 and the `sidebar_control_quality` 92 seal). |
| Cluster A: "the user cannot see or approve the AI's proposed arrangement before it is applied" | **False on every tree since 2026-09-21.** `showPreviewDialog` + `createGhostLayer` landed in `1059ad3` (2026-09-21), five weeks before the track was created and five weeks before the grid that priced it. The border half (`renderBorderGhost`, `js/ai_arrange.js:495`) landed on the border branch at `55d4dc0` (2026-09-30) and rode into master in the `d99d16e` squash (2026-11-04) — its branch tip `55d4dc0` is an **ancestor of `ab340d8` (2026-10-27)**, i.e. the grid-era scorer already had it. |

**What 89 actually is, and why it is not a rating.** The unchanged cell grid
(`temp/ux_matrix/evidence_complete.json`, provenance `temp/e2e_test_matrix_scored.md:24`, scored
2026-10-26/27) gives the seven mapped ai_arrange cells `5,5,4,4,4,5,4` = 31/35 → mean 4.428571 → ×20
= **88.57**. `evidence_current.json`'s 89 is that raw **rounded to a whole number with the severity
block never applied** — which is what the track's own `evidence.json`
`current_rating_proof.derived_from` says it is ("mean of mapped scenario dimensions … x20 scale").
Scored under the file's own `{0,1,2}` carry the same cells give **80.57** (MEASURED:
`run.py score --evidence temp/ux_matrix/evidence_phase1_clusterA.json`).

## 2. The honest re-derivation, from cells (the deliverable)

`conductor/tracks/ai_arrange_improvement_20261103/evidence_ai_arrange_rescore_20261118.json` — a
`scenario_scores` grid (three whole scenarios, all seven dimensions each, carried verbatim from
`evidence_complete.json` except one cell), the same single-criterion shape the repo's two accepted
honest grids use (sidebar addendum: 5 scenarios; `evidence_phase1bis_initiation.json`: 3 scenarios).

Receipt (the command IS the acceptance instrument):

```
python vendor/.reasonix/skills/ux-scoring-matrix/run.py score \
  --evidence conductor/tracks/ai_arrange_improvement_20261103/evidence_ai_arrange_rescore_20261118.json
→ criterion_ratings.ai_arrange = 91.43        (severity {0,0,0}, gates pass)
→ same cells with the stale {0,1,2} carry    = 83.43
```

**ONE cell lifted, with a measured delta behind it — `SC-J2.visual_feedback` 4 → 5.**
SC-J2 in the grid's own source (`temp/e2e_test_matrix_scored.md:434`) is *"Handle Network Failure
During AI Generation"*, whose acceptance criteria include **"Retry works without re-navigating"**.
At the grid date the retry it credited **did not exist for the class that carries a retry window**:
`js/ai_layout.js`'s 429 arm passed `retryable: false` (`git show ab340d8:js/ai_layout.js`, the arm
is `fail("rate_limit", detail, status, false, …)`) while the consumer renders its Retry control only
`if (retryable && onRetry)` (`js/ai_arrange.js:1230`), and `readRetryAfter` returned null for every
real response because it demanded a plain object while the worker hands it a `Headers` instance
(`js/background.js:576`). Both were fixed and proven on 2026-11-08 in **`e9b5410`** — the ONLY
functional change to these seven cells that postdates the grid on this branch. Proof re-run this
session in real Chromium: `ai_network_retry.spec.js` + `ai_network_retry_after.spec.js` = **7 passing,
0 failing** (incl. "a 429 carrying `Retry-After: 17` offers exactly ONE Retry, labelled `Retry in 17s`,
and pressing it dials again" and two vacancy guards). `error_resistance` stays at its ceiling 5 —
that ceiling is *why* an unlabelled-broken retry could hide behind it.

**A lift this session proposed and then FALSIFIED, recorded rather than deleted** (it is the
evidence for §1's Cluster-A finding): `SC-D2.visual_feedback` 4 → 5 on "the pre-apply border preview
postdates the grid (`git log -S renderBorderGhost` → `d99d16e`, 2026-11-04)". `git log --all -S`
also returns `55d4dc0` (2026-09-30), and `git merge-base --is-ancestor 55d4dc0 ab340d8` = YES, and
`git show ac3c72f:js/ai_arrange.js | grep -c renderBorderGhost` = 3, and the grid-era branch already
carried the cancel-on-preview case. So the scorer already priced the preview; re-scoring it now is
the arithmetic-optimism mode `accessibility_rescore_20261112/deliberation/decision_projection.md`
was re-based for. Same treatment for `SC-D1.reliability` (its cert is green at 7/7 but predates the
grid) and `SC-D2.reliability`.

## 3. Three forks this session will NOT close by picking a side

> §3 was written as two forks. The independent re-score Muse's Q1 demanded (2026-11-18,
> `consultation_disposition_20261118.md`) produced a THIRD and it is the one that actually decides
> AC-1, so the section heading changed rather than the finding being parked somewhere quieter.

- **F1 — the severity convention (owner).** `temp/ux_matrix/evidence_current.json` still carries
  `{0,1,2}`; `conductor/archive/accessibility_rescore_20261112/phase4b_severity_rederivation.md`
  (owner decision 2026-11-15) re-derived it to `{0,0,0}` with a class-by-class proof and that value
  was adopted by `evidence_phase1bis_initiation.json` and the sidebar addendum. `run.py` applies the
  block GLOBALLY, so AC-1 reads **MET (91.43)** or **UNMET (83.43)** purely by convention. This
  addendum carries both and rules neither; the store's global block was left untouched (rewriting it
  silently moves ten criteria in the live store, and the two minors behind it are still named nowhere).
  **STATUS RAISED TO BLOCKING (2026-11-18, after the Muse review —
  `consultation_disposition_20261118.md` Q2).** Muse's finding is correct and accepted: the first
  draft of `evidence_ai_arrange_rescore_20261118.json` said "AC-1 is MET under the 0/0/0 convention"
  while leaving `evidence_current.json` carrying the opposite block — adopting a convention in the
  derived file without committing the source of truth to it is selective reporting, not neutrality.
  The file now prints both numbers and claims neither. Until the store is made internally
  consistent, **no met-claim on any criterion in this matrix is admissible**, because every
  criterion's verdict depends on which block the reader happens to apply.
  **RULED 2026-11-19 — the owner adopted `{0,0,0}`, closing this fork.** The ruling landed in one
  commit, in three parts: (a) `temp/ux_matrix/evidence_current.json` now carries
  `severity_issues {0,0,0}` plus a `severity_block_ruling_20261119` block citing the phase4b proof
  and naming what the retired `{0,1,2}` carry was (its 1 major = three findings all closed by
  archived tracks; its 2 minors named nowhere — a finding with no record cannot honestly be carried
  either); (b) `scripts/measure_zero_click.js`'s hardcoded `{0,1,2}` default (the copy-forward
  mechanism that had kept the stale block alive past its refutation) was replaced with a
  store-derived read that FAILS LOUDLY if the store is unreadable, so the retired convention cannot
  silently return in a future measurement artifact; (c) this addendum, the rescore grid's `_meta`,
  `metadata.json`, `plan.md` and the registry row are amended — not rewritten — to close the fork.
  The store-internal inconsistency F1 named is gone; a met-claim is no longer blocked on
  convention. What F1's closure does NOT do: it does not touch F3 (the blind scorer spread
  85.71–94.29 crosses the threshold by itself, so no cell-level argument settles AC-1 on this grid),
  F2 (what the number is evidence for), or D2 (clusters B/C/D have no mapped cell). AC-1 remains
  **not claimed met**; the close-out verdict prepared in `consultation_disposition_20261118.md` Q3
  stands, awaiting the owner's F2/F3 word.
- **F3 — the instrument's own scorer spread (measured, 2026-11-18).** The independent re-score
  Muse's Q1 demanded (`consultation_disposition_20261118.md`) produced, on IDENTICAL grid-era input,
  **85.71** (deepseek pass A) and **91.43** (openrouter pass A) — a 5.7-point spread on a threshold
  set at 90, with my author-scored 88.57 inside that band. A single-cell delta of +2.86 cannot be
  resolved against a noise floor of ±5.7, so **no cell-level argument — this session's or a future
  one — can settle AC-1 on this grid**. This is the third reason the addendum rules neither fork:
  even with F1 and F2 closed, the instrument's spread alone crosses the AC-1 threshold.
- **F2 — what the number is EVIDENCE FOR (owner).** `temp/ux_matrix/score_run_20261029.json` records
  Muse accepting, in full, the category-error finding: an x20 derivation from automated e2e composites
  "reported as a matrix score without the matrix's evidence standard (8 users / 10 sheets /
  usability-study inputs — none exist)". Every track in this family has already had to say which
  side of that line it is on. If AC-1 means "the automated grid clears 90", it is met (or not) per F1.
  If it means "AI Arrange is ≥ 90-good for humans", the honest answer is that no instrument in this
  repo measures that, and the track closes AC-1 unmet-but-maximal like `sidebar_controls_improvement_20261103` (83.33).

## 4. State of the record after this addendum

- **The OSD record was amended, not rewritten.** `deliberation/evaluation_matrix.md` carries a dated
  `## Amendment (2026-11-18)` section pinned to `sha256:e900b87ac428…` of the text before the marker
  (the guard verifies the pin and reports `deliberation COMPLIANT BY AMENDMENT`). Verdicts are
  unchanged. The amendment also dispositions a SECOND premise defect: B's recall condition as
  templated ("adopt B only if A proves sufficient for ≥ 90 without B") names the state in which B
  is not needed, so it can never fire — the identical wording sits in
  `sidebar_controls_improvement_20261103`, which makes it a template defect, and it is recorded on
  the issue card rather than silently fixed per-track.
- Cluster A: **already implemented** — no Phase 1 build owed. Certificates re-run green:
  `byok_arrange_roundtrip` 7/7, `byok_border_roundtrip` 7/7, `ai_layout_schema` 144/144,
  `ai_arrange` + 3 guards 94/94.
- Clusters B (per-move undo granularity), C (decision explanation), D (confidence scoring): still
  deferred, and **none of them has a mapped cell to move** — the criterion's seven cells are
  error-resistance / visual-feedback / reliability on SC-D1/SC-D2/SC-J2; the nomination's own claim
  that they target "usefulness" was never expressible in this matrix. Any of them would need a new
  grid row, which is a matrix change, not a track.
- **The one product-adjacent thing this session DID change**: `test/e2e/extraction.test.js` never
  loaded `js/boot.js` (extracted out of main.js by `refactor_surface_20261101`) nor
  `js/shape_orchestration.js` (Candidate A of `refactor_main_js_monolith_20261117`), so `js/main.js:2864`
  took its `!window.Boot` early-return, the startup sequence never ran, and the suite's one red was
  that harness. Full suite: **2484 passing / 0 failing** (was 2483/1). Reproduced in a clean
  worktree at `8bf55cb` first, which is what falsified the "Candidate A regression" hypothesis this
  session opened with.
- **Filed, not fixed**: `temp/issues/ISSUE_ux_matrix_scenario_label_drift_20261118.md` —
  `matrix.json`'s `scenarios[].name` values disagree with the grid the cells come from (26 of 28
  differ; SC-J2 = "Print with Custom CSS Injected" there vs "Handle Network Failure During AI
  Generation" in the source). IDs/values match, so arithmetic is safe; prose claims keyed to the
  names are not. The accessibility track's "SC-J2 must stay 3 — grep for custom-CSS-injection
  feedback → 0 hits" is a worked instance. YouTrack filing was attempted and is blocked on
  credentials here — recorded, not retried.
