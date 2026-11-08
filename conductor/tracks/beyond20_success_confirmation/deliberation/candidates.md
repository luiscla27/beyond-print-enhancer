# deliberation index — beyond20_success_confirmation (BEYOND-20)

Question: BEYOND-20's certified class is **"no success confirmation after Save"**. Before any code was
written, this track had to answer THREE questions, in this order:

1. **What exactly did the judge see (and not see)?** — the class must be re-derived from the sealed
   judge record, not from the issue title.
2. **Where can a confirmation legally live** for each Save affordance? — a geometry/vocabulary
   question, answered by measuring z-index bands rather than by preference.
3. **What counts as a "success confirmation"?** — sealed as four admissibility tests in
   `evaluation_matrix.md` BEFORE implementation, so the code was written to the rubric and not the
   rubric to the code.

| # | Document | Verdict |
|---|----------|---------|
| A | `candidate_a_state_tokened_confirmation.md` — state-tokened in-dialog confirmation on the dialog's existing status line + artifact-naming for the download save | **ADOPTED** (full) |
| B/C | `candidate_b_c_inadmissible.md` §B — raise the house toast for a modal save; §C — a new persistent "last saved" panel surface | **REJECTED** on the basis tests (reasons + recall conditions in `counterfactual_ledger.md`) |
| — | `evaluation_matrix.md` | four admissibility tests, one comparison table, per-candidate verdicts |
| — | `counterfactual_ledger.md` | every rejection + the measured condition that would flip it (incl. D1–D3 reduced-scope variants) |
| — | `delegation_disposition.md` | Builder-per-AC granularity verdict and the measured probe that decided it |
| — | `meta.json` | sealed decision record |

## The class, re-derived from the sealed record (not from the title)

`conductor/archive/e2e_goalgrounded_recert_20261101/execution/minimax_control/feature_07_persistence.json`,
`verbatim_verdict_text`, video 1 (`byok_settings_persistence`) — Layer 2, "Missing or rough":

> "No visible success feedback follows a Save action in the settings dialog."
> "No error state is shown for a failed save or store write."

The same file, video 3 (`persistence_panel`) — Layer 2, "Basic affordances working":

> "Browser save provides immediate, readable confirmation through **"Saved to browser."**"

and "Missing or rough": "No visible download progress or **download-success confirmation** appears."

**So the class is not "the product never confirms a save".** The judge CREDITED the browser-save
confirmation in words and flagged two things instead: (i) the AI-settings dialog's Save, and (ii) the
Save-to-PC download. A closure that re-litigates (browser save) would be fixing a non-defect; a
closure that ignores (i)/(ii) would leave the filed class open. This split is what the AC set encodes.
