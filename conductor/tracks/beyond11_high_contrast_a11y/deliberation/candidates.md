# Deliberation — beyond11_high_contrast_a11y (index)

`"deliberation": "required"` was declared in `metadata.json` at creation (the workflow rule; no
retro-declaration). The candidates below were written before the implementation was chosen, and each
lives in its own file so the guard's closure rule can check that all four were judged.

| id | file | shape | fate |
|----|------|-------|------|
| a | `deliberation/candidate_a_hc_token_set_block.md` | second token set + `body.hc-mode` override block | ADOPTED |
| b | `deliberation/candidate_b_prefers_contrast_media.md` | `@media (prefers-contrast: more)` only | NOT CARRIED (folded in as the "no choice yet" default) |
| c | `deliberation/candidate_c_be_ui_record.md` | `be.ui` record resolved at call time | ADOPTED |
| d | `deliberation/candidate_d_rendered_contrast_gate.md` | gate measures rendered contrast in Chromium | ADOPTED |

Ranking and per-candidate verdicts: `deliberation/evaluation_matrix.md`. What each rejection would
have cost, and the condition that brings it back: `deliberation/counterfactual_ledger.md`.

## Inadmissible single-answer decision (recorded, not padded with a straw rival)

**Which class name carries the mode.** `hc-mode` on `<body>`. There is one candidate because the
target is fixed by two hard constraints and not by taste: the class must be on an ancestor of every
chrome surface (all of them are appended to `document.body`), and AC-3 requires that the print
stylesheet — emitted by a different module (`js/print_styles.js`) — can key off the same state, which
means the class cannot live on any element the print path does not see. No rival is invented here.
