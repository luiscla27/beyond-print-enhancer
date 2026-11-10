# Evaluation matrix — beyond23_undo_stack (BEYOND-23)

Standalone extraction of the matrix summarized in `candidates.md` (plan step 0.2 names this file).

| Dimension \ Candidate | A (count-only chip) | B (history surface) | C (persisted stack) | D (toast collapse) | E (full-name tooltips) |
|---|---|---|---|---|---|
| Answers the verbatim defect class | one of three, partially (depth only, as a bare count) | all three (depth + full labels + honest post-reload state) | the reload sentence only, by changing the product's documented scope | the stacking sentence, exactly | the clipping sentence, on every surface that clips |
| Fails safely | yes (cosmetic only) | yes (no `Modals` -> one `showFeedback` sentence; empty stack -> honest empty state) | **no** — an undo that half-matches a foreign DOM silently no-ops | yes (opt-in `opts`; every existing caller unchanged) | yes (attribute only) |
| Cost | one function, ~10 lines | one row + one modal + 2 seams (dead-export count bump) | new storage path + boot rehydrate + the most expensive spec in the inventory | ~30 lines in one function + 2 caller args | 4 attribute assignments |
| Reuses repo precedent | `refreshAiControls` shape (event-driven re-label) | `__createModal` + `.be-restore-*` rows from `showRestoreSurface`; `be-undo-stack-changed` event | none (new mechanism) | existing `layoutFeedbackLane` + `FEEDBACK_CAP` | the rule already stated at `js/controls.js:1008` |
| Contradicts a ratified decision | no | no | **yes** — O-2 (`js/undo.js:98-99`) and two shipped sentences (`js/controls.js:1003`, `js/recovery_ui.js:68-71`) | no (keeps the lane and the cap) | no |
| Verification vehicle | a unit test reading the control's chip | unit + browser spec (open the surface on the real boot; reload arm for the empty state) | a host-reload spec that does not exist today | unit test asserting ONE node carries `×2` | unit + browser spec reading `title` |
| Closure artifact for BEYOND-23 | screenshot of the chip | screenshot of the surface listing full labels | n/a (rejected) | screenshot after a 3x undo burst | screenshot with a hover-able full name |

## Verdicts

| Candidate | Adopted | Rivals rejected (cost) |
|---|---|---|
| A | as ONE half of B (the at-a-glance chip) | count-only (leaves every clipped label unrecoverable; a `0` explains nothing) |
| B | yes — the surface, with depth in its header and the post-reload empty state | n/a (no rival survives; A is folded in) |
| C | no | persistence (breaks O-2, unsafe replays, unbounded cost, unverifiable cheaply) |
| D | yes — collapse per action class | reposition-the-lane (any fixed anchor covers this full-bleed sheet; a second anchor to keep in step) |
| E | yes — tooltips on control, rows and toast message | widen-the-pill (the width budget is already measured and spent) |

**Verdicts: B, D, E ADOPTED; A REJECTED-alone (folded into B); C REJECTED.**
