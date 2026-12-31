# AC-1 interpretation and measurement protocol — `ai_arrange_improvement_20261103` (Commit A)

**Status**: COMMISSIONED by the owner ruling `owner_ruling_F2_F3_20261121.md` (F2 = composite
grid, Astra's reading; F3 = option (b), calibrate the instrument). This is Astra's Commit A.
**Author**: agent session (this track's executing session), 2026-11-21.
**Scope**: the `ai_arrange` criterion ONLY (its seven mapped pairs). It does not re-derive,
re-label, or re-judge any other criterion, and it changes no cell value, no threshold, no mapping,
no gate, and no penalty.

---

## 1. The acceptance contract, as ruled

- **The sealed sentence** (`spec.md:40`, criteria hash `c33b504fc925…`): AC-1 is the `ai_arrange`
  criterion rating >= 90 on the UX scoring matrix, measured by
  `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence <evidence.json>`.
- **The ruling (2026-11-21, F2)**: the automated composite reading governs. The acceptance
  condition is **`criterion_ratings.ai_arrange >= 90` after the existing gates and severity
  penalties under the ruled `{0,0,0}` convention**, computed by the named command over a FILED
  evidence JSON.
- **Explicitly NOT acceptance receipts** (Astra Q2; adopted): `overall_score`,
  `expected_ai_arrange_rating`, `expected_arithmetic`, or the direct-`criterion_ratings` fallback.
  The runner's fallback exists for validation convenience; a score produced through it is void for
  acceptance.
- **The category-error limit (Muse, accepted; ruling preserves it)**: the composite is a
  regression-guard contract over e2e-derived cells. It is NOT, and never becomes, a human-usability
  claim. No prose may cite this criterion's number as evidence about human users. The 8-users/
  10-sheets standard is not required by the ruled reading and is not claimed to exist.

## 2. What a met-claim requires (the four admissibility conditions)

A future session may tick Phase 5's box and enter AC-1 MET only when ALL FOUR hold:

1. **Instrument validity (Commit C's output).** The evidence-to-cell assignment layer is calibrated:
   per-cell anchors exist for all seven mapped cells (Commit B), and the calibration exercise
   (Commit C) demonstrates that independent blinded evaluators reconstruct the SAME cell values
   from the SAME receipts, with agreement measured around the 90 boundary specifically, and with
   the calibration corpus versioned in this folder.
2. **Reproducible arithmetic.** `run.py score` over the filed evidence JSON prints
   `ai_arrange` >= 90, with all seven mapped pairs present, explicit gate values, and the `{0,0,0}`
   severity block — and the runner's acceptance-input checks (Commit B) reject the file if any of
   that is missing. The receipt pasted into the record is the command's OWN stdout, not a
   transcribed number.
3. **Cell provenance.** Every one of the seven cells cites: the scenario ID, the dimension, the
   score, and the receipt(s) behind it (probe artifact, e2e case names, or — for carried cells —
   the grid-era source row verbatim). A cell whose provenance is "the scorer said so" is
   inadmissible. A lifted cell additionally cites the falsification check that the delta
   postdates the grid on this branch (the `git merge-base` discipline of
   `evidence_ai_arrange_rescore_20261118.json` `_meta.cell_changes`).
4. **Blind re-score survival.** A re-score by an evaluator who did not author the grid, blinded to
   the author's values and to the threshold, reproduces the criterion rating >= 90 under the
   calibrated anchors. One author-side run is never sufficient (the measured failure mode this
   protocol exists to prevent).

## 3. Measurement rules (binding on every future cell assignment under this criterion)

- **ID-keyed vocabulary.** Cells are keyed by scenario ID + dimension ID. Scenario NAMES are
  prose only; the label-drift defect (26/28 names differ from the scored grid's source;
  `matrix.json:220` SC-J2 is the documented instance) means any assignment justified by reading a
  `matrix.json` name is void. The reconciled vocabulary is `scenario_vocabulary_reconciled.md`
  (Commit B); anchors cite IDs and the scored-grid acceptance text, never the drifted names.
- **Identical-fixture discipline.** Baseline and candidate cells are assigned from observations on
  identical sheet fixtures, settings, viewport, and starting state (Astra's 2026-11-16 sidebar
  measurement contract, adopted there and here).
- **Carried cells stay verbatim.** A cell carried from the grid keeps its grid value unless a
  falsification probe shows the grid-date state differed from what the scorer measured (the
  SC-J2.visual_feedback 4→5 lift is the template: grid-era code read, defect found in it, fix
  commit named, 7 Chromium cases as receipt). "Re-ran a green cert" is NOT a delta (the
  `cells_deliberately_not_lifted.SC-D1.reliability` entry states this rule explicitly).
- **Missing evidence scores nothing — and blocks.** A cell with no receipt behind it is not
  averaged in at the author's discretion; under the Commit B runner checks its ABSENCE fails the
  score run for acceptance purposes. Anchored adjudication (Commit B rules) is the only path for
  judgment cells, and it must name its anchors and its disagreement handling.
- **Preserve dissent and failure.** Failed calibration legs, rejected assignments, and evaluator
  disagreements are filed, not discarded (the `deepseek B` failed leg in the 2026-11-18 re-score is
  the model: reported as failed, counted as failed, never silently dropped).
- **No rubric tuning to a target.** The threshold (90), mappings, aggregation, gates and penalties
  are fixed by the ruling. If calibrated evidence reads below 90 the criterion is UNMET and the
  record says so. Adjusting anchors or rubric values to recover 91.43 is the fabrication class
  this program exists to close.

## 4. The instrument's own defects being repaired (measured, not asserted)

Astra's Q2 findings, verified against source in this session before commissioning:

- `run.py:41-47` (`compute_criterion_rating`): skips absent mapped pairs and divides by the count
  of PRESENT pairs — an incomplete evidence JSON silently scores. **Commit B adds input checks**
  (§5) that reject a file missing any mapped pair for the criterion being scored.
- `run.py:56,63,69` (`apply_gate_caps`): `gate_results.get(key, 1.0)` / `.get(key, True)` — absent
  gate fields default to PASSING, so no cap ever applies. Commit B's checks require explicit gate
  values.
- `run.py:100-110` (`score`): the `criterion_ratings`-direct fallback lets a file with NO
  `scenario_scores` score at all, bypassing every mapped-pair check. Commit B makes fallback-only
  input an acceptance failure.
- `matrix.json` `scenarios[].name` drift (26/28; card `ISSUE_ux_matrix_scenario_label_drift_20261118`,
  re-triaged class (b) OPEN in `conductor/archive/closeout_sweep_20261119/triage.md` row 11).
  Commit B files the reconciled vocabulary as a TRACKED artifact (the drifted source corpus is
  gitignored `temp/` — the reconciliation must not live there; see the scq council's basis finding).

## 5. Acceptance-input checks (the Commit B runner contract, stated here so the code is the
implementation of this section, not the source of it)

For the criterion named on the command line (default: all ten), `run.py score` must refuse —
non-zero exit, named reason — when ANY of:

1. a mapped pair of that criterion is absent from `scenario_scores` (the seven for `ai_arrange`);
2. a gate field is missing or non-explicit (`zero_click_preview_success_rate`, `data_state_safety`,
   `core_flow_accessibility` must all be present with values);
3. the input relies on the `criterion_ratings`-direct fallback (no `scenario_scores` at all) —
   valid for `validate`, void for `score`;
4. severity counts are absent (the `{0,0,0}` convention must be explicit in the file, per the
   F1 ruling's provenance requirement).

Backward compatibility: the checks are keyed to the criterion being read; a file scoring criterion X
does not require criterion Y's pairs. The seven-pair `ai_arrange` grids filed in this track
(`evidence_ai_arrange_rescore_20261118.json`) already satisfy 1, 2 and 4 and must score UNCHANGED
(91.43) after the check lands — that invariance is Commit B's regression receipt.

## 6. Calibration and validation plan (Commit C — commissioned, executed next)

1. **Fresh N>=3 cold-scorer spread** on identical input (the 2026-11-18 pass-A grid), providers
   distinct, blinded to the author's values and the threshold — replaces the two-provider figure
   with a measured bound.
2. **Anchor corpus**: the seven mapped cells, each with its receipts (grid-era rows, the `e9b5410`
   Chromium cases, the `ab340d8` code reads) scored by >= 3 independent evaluators under the
   Commit B anchors; disagreement log filed.
3. **Held-out boundary cases**: scenarios chosen to sit near adjacent ratings (4 vs 5 on
   `visual_feedback`, 4 vs 5 on `error_resistance`), scored blind; the instrument's classification
   consistency around the 90 cut-score is the number that matters, not agreement on easy cells.
4. **Degraded-case control**: a rubric variant that always awards high scores must score WORSE on
   the calibration metric than the real anchors (agreement-on-easy-cases proves little; Astra's
   own caveat, adopted).
5. **Freeze + validate**: instrument frozen (anchors + runner checks versioned in this folder),
   then validated against the delivered product with evaluators blinded to the author's scores and
   the desired outcome.

## 7. What this protocol does NOT do

- It does not claim AC-1 met, tick any box, re-score any cell, lift any cell, edit any threshold,
  or seal/archive anything.
- It does not rule anything — F1/F2/F3 are the owner's; F2/F3 are now RULED (see the ruling file);
  this protocol executes under that ruling.
- It does not touch `temp/ux_matrix/` or any gitignored corpus; every artifact it names lives in
  this tracked folder.

## 8. Artifact map

| Artifact | Commit | State |
|---|---|---|
| `owner_ruling_F2_F3_20261121.md` | ruling (precondition) | FILED |
| `ac1_interpretation_and_measurement_protocol.md` (this file) | A | FILED |
| `ac1_cell_anchors_20261121.md` + runner input checks + `scenario_vocabulary_reconciled.md` | B | **FILED** — anchors A1–A7 + cross-cutting rules; vocabulary reconciled (tracked, with arithmetic-invariance receipt); `run.py` ships `--strict-acceptance` + `--criterion` and `validate` advisories. Regression receipts: `temp/scratch/ac1_commitB_verify.py` 33/33, live-store invariance (89 passthrough, exit 0, no receipt). Delivery route verified: skill is project-local (`governance.yaml` `local:`; absent from `governance.stamps.json` and framework-wide), edit commissioned by the owner ruling; CHANGELOG mirror filed. |
| `ac1_instrument_validation.md` + calibration corpus | C | commissioned — next |
| fresh `run.py` receipt + verdict entry | D | blocked on C |
