# Deliberation index — beyond23_undo_stack (BEYOND-23)

Deliberation: **required** — BEYOND-23 is one issue with THREE named defect classes
("undo stack depth invisible after reload, history labels clipped, stacked undo/redo toasts
overlap the sheet"), and the card itself lists three candidate remedies ("an undo-depth
affordance (count or history dropdown), full-name tooltips on truncated labels, and toast
stacking that avoids the sheet viewport or collapses to one toast per action class"). Every one
of those is a fork with a rival that a reasonable engineer would pick instead, so the
per-AC Builder verdict inherited from the orchestrator (deliberation B) is instantiated here
against measured premises rather than transcribed.

## Measured premises (read from the tree, not from the judge record)

| Fact | Where | Measurement |
|---|---|---|
| The stack is bounded at 25 and session-scoped | `js/undo.js:32` (`UNDO_STACK_MAX = 25`), `js/undo.js:98-99` ("Session-scoped (O-2) — deliberately NOT serialized with the layout") | source read; the bound is asserted by `test/unit/undo_stack.test.js` |
| The panel shows NO depth today | `js/controls.js:981-1012` (`refreshUndoControl`) sets `label`, `title`, `aria-label`, `disabled` — and nothing else | source read; `test/unit/encapsulation_debt/controls_panel.test.js:753-800` pins exactly those four |
| Long labels are clamped at 24 chars with `…` | `js/undo.js:188-213` (`UNDO_LABEL_MAX = 24`, `undoScreenLabel`) | source read; the panel control was measured at 205px of usable text (AC-V1 round 1, recorded in the docblock) |
| The full label survives only on the CONTROL (`title`/`aria-label`) | `js/controls.js:1008-1009` | source read |
| A toast's message is CSS-ellipsized with NO tooltip | `js/ui_theme.js:2018-2023` (`.be-feedback-msg { white-space: nowrap; overflow: hidden; text-overflow: ellipsis }`) + `js/modals.js:626-630` (no `title` set) | source read — this is the same clipping class in the toast surface, and the card's "full-name tooltips" remedy does not reach it |
| Toasts stack vertically at a fixed anchor over the sheet | `js/modals.js:506-560` (`FEEDBACK_CAP = 3`, `FEEDBACK_LANE_TOP = 36`, `layoutFeedbackLane`) | source read; the lane was added by `feedback_lifecycle_a11y_20260910` for a DIFFERENT defect (toasts drawn on top of each other) |
| An undo emits one `showFeedback` per applied undo | `js/undo.js:662-665` | source read — a rapid Ctrl+Z burst is exactly `n` stacked toasts |

## Candidates

| Candidate | Decision point | File | Verdict |
|-----------|----------------|------|---------|
| A | Where the depth lives: count-only chip on the undo control | `candidate_a_count_only_chip.md` | REJECTED alone (kept as ONE half of B: a count that cannot name any entry still loses every clipped label) |
| B | A session undo-history surface, opened from the panel, listing full labels with the depth in its header and an explicit post-reload empty state | `candidate_b_history_surface.md` | ADOPTED |
| C | Persist the undo stack across reloads so the depth survives | `candidate_c_persisted_stack.md` | REJECTED (breaks ratified O-2; records hold whole live layouts; stale DOM ids after reload) |
| D | Toast stacking: collapse one toast per ACTION CLASS instead of stacking | `candidate_d_toast_collapse.md` | ADOPTED |
| E | Full-name tooltips on every truncated label, including the toast message | `candidate_e_full_name_tooltips.md` | ADOPTED |

## Evaluation matrix

See `evaluation_matrix.md` (dimensions: answers the verbatim defect, fails safely, cost,
reuses repo precedent, verification vehicle exists).

## Counterfactual ledger

See `counterfactual_ledger.md` (cost of each rejected verdict).

## Seal

Verdicts: B, D, E ADOPTED; A REJECTED-alone (its count survives inside B as an at-a-glance
badge); C REJECTED. Three adopted verdicts map one-to-one onto the card's three defect classes,
so each defect class has exactly one closure artifact — recorded in `plan.md` Phase 2 and
measured in `verification.md`.
