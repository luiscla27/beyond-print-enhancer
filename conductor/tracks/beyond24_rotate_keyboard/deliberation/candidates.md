# Deliberation index — beyond24_rotate_keyboard (M-24 / BEYOND-24)

`"deliberation": "inherited_per_ac"` was declared in `metadata.json` at creation. Inheritance covers
BUILDER GRANULARITY (orchestrator deliberation B: per-AC units), not the shape of the WITNESS this
card needs — so the witness shape is deliberated here, before any file was written. Each candidate
lives in its own file so the guard's closure rule can check that every one was judged.

**The card.** `BEYOND-24 | rotate + keyboard-nudge round trips unwitnessed | Minor`, filed by the
goal-grounded recert (`conductor/archive/e2e_goalgrounded_recert_20261101/final_report.md`), whose own
closure rule is *"the class must be re-reproduced by this project's own e2e verification (the judge
record is filing evidence, not closure evidence)"*.

| id | file | shape | fate |
|----|------|-------|------|
| a | `candidate_a_two_specs_autosave_only.md` | TWO single-subject specs, real input, REAL reload, persistence left to the gesture's OWN autosave trigger (no explicit flush) | **ADOPTED** |
| b | `candidate_b_one_combined_spec.md` | ONE spec covering rotate + nudge | **REJECTED** |
| c | `candidate_c_extend_existing_specs.md` | extend `rotation_picker.spec.js` / `undo_stack_class_verification.spec.js` in place | **REJECTED** |
| d | `candidate_d_unit_only_witness.md` | jsdom + fake-indexeddb witness only, no browser | **REJECTED** |

Ranking and per-candidate verdicts: `evaluation_matrix.md`. What each rejection would have cost, and
the condition that brings it back: `counterfactual_ledger.md`.

## The real deliberation (round 1, three model seats, via `vendor/tools/council/cli.py loop`)

The shape above was not chosen in a vacuum: it was put to the OSD council **before** implementation,
and round 1 came back split (`unanimous=False`). The full exchange, with one disposition per seat, is
in `council_round_01.md`. It changed the plan twice:

- the **consultant** rejected the proposal because it let the witness call `persistLayoutNow` /
  Save-to-Browser to force the save — which shorts out the exact trigger under suspicion and would be
  a false GREEN. Accepted: the witness now calls NO save seam at all.
- the **specialist** extended it with two constraining findings: one file per subject (the BEYOND-14 /
  BEYOND-15 sibling-spec precedent) and the failing rotate witness being the licensed falsifier for
  the `js/main.js` fix. Accepted: two specs, and the RED run is captured as AC evidence.

## Inadmissible single-answer decisions (recorded, not padded with a straw rival)

1. **The rotation snap granularity used by the witness** — 15°, because `calculateSnappedAngle` snaps
   to it (`js/main.js:1629`) and `rotation_picker.spec.js` already asserts the multiple. A witness
   that asserted a different multiple would be testing its own arithmetic.
2. **Which angle to assert after the reload** — the DOM's own `dataset.rotation` (the field
   `layout_scan.js:127,281` writes into the record) plus the container's `transform`. Both, because a
   restored `dataset` with an un-restored `transform` would be a record that round-trips while the
   pixels do not.
