# Deliberation index — beyond25_upload_lifecycle (M-25: upload lifecycle states)

Deliberation: **required** for this Manager. The track contract inherits the orchestrator's
per-AC Builder verdict (deliberation B of `fleet_delegation_beyond12_28`), but six decision
points below are genuinely contested **for this issue**, so each is recorded with its rivals,
the rejection cost, and a verdict instead of a padded "not carried".

Card (verbatim, `conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md`):

> BEYOND-25 upload lifecycle states not demonstrated (file-selection, placed, cancel-after-upload)

## Candidates

| Candidate | Decision point | File | Verdict |
|-----------|----------------|------|---------|
| A | Product-surface scope: what "lifecycle states" must mean here | `candidate_a_product_surface_scope.md` | **ADOPTED A2** — visible, testable state machine in the Custom tab upload panel (idle → selecting → processing → uploaded → placed / cancelled / error) |
| B | Where the state machine lives | `candidate_b_state_machine_location.md` | **ADOPTED B2** — module-scoped in `js/shape_picker.js`, beside the existing `_uploadInFlight` guard |
| C | "cancel-after-upload" semantics | `candidate_c_cancel_after_upload_semantics.md` | **ADOPTED C1** — keep modal Cancel library-only; add a distinct *Cancel upload* affordance in the `uploaded` state that discards the staged shape (library + layout mirror) and reverts the selection |
| D | Verification vehicles per AC | `candidate_d_verification_vehicles.md` | **ADOPTED D1** — jsdom unit for the whole machine + Playwright e2e on the unpacked extension for the three witnessed states + the standing guard suite |
| E | Builder delegation under this environment's measured constraints | `candidate_e_builder_delegation_under_constraints.md` | **ADOPTED E2** — per-AC execution units executed in-session, one `fleet_progress.jsonl` line per unit; AC-3/AC-4 recorded `adapted`, never claimed as spawned agents |
| F | How tests observe the lifecycle | `candidate_f_lifecycle_observability.md` | **ADOPTED F1** — DOM `data-upload-state` on an `aria-live` status region **plus** one annotated `window.ShapePicker.uploadLifecycle` snapshot getter for the post-close `placed` state |

## Evaluation matrix

Full matrix: `evaluation_matrix.md`. Counterfactual (cost of rejecting each adopted verdict):
`counterfactual_ledger.md`.

| Dimension \ Candidate | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Traces to the card verbatim | 3 states named 1:1 | n/a | names the third state | counts per state | preserves the log contract | observes all 3 states |
| Measured, not inferred | DOM + state log | n/a | library length before/after | command + count | command + count | attribute + getter |
| Fails safely | states are additive | smallest diff surface | keeps 2 shipped contracts green | e2e catches real-UI absence | no fabricated evidence | no new globals beyond one seam |
| Reuses repo precedent | picker UX track (B-1/B-2/B-3) | `custom_upload_templates_ux_20260909` C-1 | modal Cancel contract | `custom_shapes_upload.spec.js` | fleet JSONL contract | `debt_*` annotation convention |
| Fleet integration risk | one file + one test file | lowest (no `js/background.js` edit) | lowest (no contract change) | +1 spec file, serialized | n/a | +1 export row (annotated) |

## Seal

All six candidates deliberated with rivals recorded and the rejection cost stated.
Verdicts: **6/6 ADOPTED** as A2, B2, C1, D1, E2, F1. Recorded 2026-11-08 in this directory;
`metadata.json` carries the summary. Boxes in `plan.md` stay `[ ]` until the named command runs.
