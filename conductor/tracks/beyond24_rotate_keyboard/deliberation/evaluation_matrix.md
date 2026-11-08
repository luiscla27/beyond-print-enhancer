# Evaluation matrix — BEYOND-24 witness shape

**Basis:** the criteria scored are this track's own [BR-1] … [BR-5] (`spec.md` §6) plus the card's
closure rule, transcribed from
`conductor/archive/e2e_goalgrounded_recert_20261101/final_report.md`: *"the class must be re-produced
by this project's own e2e verification (the judge record is filing evidence, not closure evidence)"*.
Where a cell is decided by an instrument, the instrument is named in the row.

Scored 1 = worst, 5 = best. Candidate ids are the file names in this directory:
`a` = two specs / autosave-only, `b` = one combined spec, `c` = extend the existing files,
`d` = unit-only witness.

| Criterion | Instrument | a | b | c | d |
|---|---|---|---|---|---|
| [BR-1] rotate round trip witnessed with the gesture's OWN persist trigger | the spec, against the unpatched tree | **5** | 2 | 2 | 1 |
| [BR-2] nudge round trip witnessed the same way | the spec | **5** | 5 | 4 | 1 |
| [BR-3] the witness can FAIL for this card's defect (measured falsifier) | the RED run pre-fix | **5** | 3 | 3 | **1** |
| [BR-4] guard suite stays green / inventory stays deliberate | `gen_spec_inventory.js` + `e2e_plumbing_guard.test.js` | 4 (inventory regeneration owed — deliberate, stated) | 4 | **5** (no new file) | **5** (no new file) |
| Attribution: a RED names one feature | the spec file's name | **5** | 2 | 2 | 3 |
| Reuses proven harness plumbing (`bootPage`, `reinject`, `contentCall`, `pointerGesture`) | the harness | 4 | 4 | **5** | 2 |
| Cost of one run (5 = cheapest) | measured: `rotation_picker.spec.js` = 4 passing in 2m | 3 | **4** | 3 | **5** |
| Contamination risk between cases (shared persistent profile) | the context's storage | 4 | 2 | 2 | **5** |
| Respects the sibling-spec precedent (BEYOND-14 / BEYOND-15) | those files' own headers | **5** | 1 | 1 | n/a |

**Adopted: `a`.** It wins the three criteria this card is actually about ([BR-1], [BR-2], [BR-3]) and
loses only on run cost and on inventory work — both recorded as known costs rather than hidden: the
inventory regeneration is a deliberate, stated act (`scripts/gen_spec_inventory.js` +
`spec_pending.json` untouched), and the run cost is one boot per case, which is the harness's own
granularity anyway.

## Verdicts

### candidate_a_two_specs_autosave_only.md

**Verdict:** ADOPTED. The deciding detail is that its GREEN cannot be produced by the test's own write:
no candidate but this one leaves the persist to the gesture, so no candidate but this one can go RED on
the `js/main.js` rotate hole that the code reading measured (`grep -c scheduleAutosave` = 0 in the
rotate block).

### candidate_b_one_combined_spec.md

**Verdict:** REJECTED. Attribution beats the one context launch it saves; the split is what the two
sibling precedents in this same suite already settled.

### candidate_c_extend_existing_specs.md

**Verdict:** REJECTED. Both host files state a subject that a persistence case would violate, and
BEYOND-14 already paid for this lesson and wrote it down.

### candidate_d_unit_only_witness.md

**Verdict:** REJECTED. The unit layer is already green on a tree that carries the defect this card
names — that is the measurement, not an opinion.
