# Decision space: beyond20_success_confirmation (BEYOND-20)

Question: how is the certified absence class **"no success confirmation after Save"** closed with the
fewest new surface concepts, for the Save affordances the sealed judge record actually names?

**Basis:** four admissibility tests, derived from the sealed record and declared 2026-11-07 BEFORE any
implementation — the code was then written to this rubric, not the rubric to the code. Every quotation
is from `conductor/archive/e2e_goalgrounded_recert_20261101/execution/minimax_control/feature_07_persistence.json`
(`verbatim_verdict_text`; `prompt_version: v3 CONTROL`, i.e. the unprimed arm — these findings were the
judge's own discovery, not prompt-seeded).

| test | wording | sealed as |
|---|---|---|
| **T1 STATE** | a confirmation must be distinguishable from the dialog's static prose by something a machine can read AND an eye can see — a state attribute/class plus ink weight and colour — not by wording alone | AC-1 |
| **T2 OUTCOME** | the confirmation must name WHAT was saved (provider/model + key state; filename + size for a download), so "it worked" is not the whole message | AC-2, AC-5 |
| **T3 NO STALE STATE** | a later failure may never leave a success confirmation on screen; state, class, role and `aria-live` flip together | AC-3 |
| **T4 DURABILITY** | the confirmation must survive the handler's own post-save re-render and leave only on the next user action or dialog close — never on a timer | AC-4 |

T1 is the test the finding literalises: the pre-fix node IS a live region with correct copy, so any fix
graded on "does a message exist" would pass against the defect. T2 and T3 come from the same judge
paragraph ("No error state is shown for a failed save or store write"). T4 is in the record by
omission: the judge samples video at 5 fps, so a timer-dismissed confirmation is a confirmation the
certification cannot see.

## Comparison (no verdicts in this section — each option is judged under its own heading below)

| Option | T1 state | T2 outcome | T3 no stale state | T4 durability | Visibly over an open modal? |
|---|---|---|---|---|---|
| **A** — state-tokened in-dialog confirmation on the existing `.be-ai-status` live region + artifact-naming for the download save | YES (`data-be-save-state` + `be-ai-status-*` + weight/ink) | YES (provider/model/key state; filename/size) | YES (state+role+aria-live flip; success copy cleared) | YES (no timer; survives `loadSettings().then(render)`) | **YES** — it lives inside the 100000-band overlay |
| **B** — reuse the house toast (`showFeedback(..., "success")`) | YES | partly (message text only) | YES | NO (dwell timer ~3 s) | **NO** — lane 800 under overlay 100000 |
| **C** — new persistent "last saved" panel stamp | YES | partly | n/a | YES | **NO** — panel is behind the same overlay |
| **D1** — flip Save-to-Browser toast `info` → `success` | YES | NO | YES | NO | n/a (panel action, no modal) |
| **D2** — recolour the status line, keep `"Saved."` | YES | NO | partly | YES | YES |
| **D3** — auto-dismiss the confirmation | YES | YES | YES | NO | YES |

## Candidate A — state-tokened in-dialog confirmation

**verdict candidate_a_state_tokened_confirmation:** **ADOPTED (full).**

The only option that satisfies all four tests *and* is physically visible where the judge was looking.
Its decisive advantage is not aesthetic: the modal answer must live in the modal, because the toast
lane sits 99,200 z-index rungs below `.be-modal-overlay` (`js/ui_theme.js:2006` vs
`js/print_styles.js:1596`) — so §B would have shipped an invisible fix. The half that IS at panel level
(A2, the download save) reuses the existing toast lane legitimately, because no modal is open at that
moment, and it needs no new vocabulary at all: it only stops discarding a filename it already computed.

Scope boundary, deliberately narrow: the **browser save is not re-litigated**. The sealed record credits
it in words — "Browser save provides immediate, readable confirmation through 'Saved to browser.'" —
and BEYOND-19's own e2e pins that outcome toast's `info` kind and text
(`test/browser_e2e/state_feedback_save_to_browser.spec.js`, AC-5 case, "the OUTCOME toast is unchanged").
Re-touching it would be fixing a non-defect and breaking a live assertion (ledger D1).

## Candidate B / C — toast-only and panel-stamp

**verdict candidate_b_c_inadmissible:** **REJECTED** on the basis tests — §B fails T4 and the physical
visibility column outright (measured bands, not preference); §C fails T2's "answers the finding" reading
and spends BEYOND-27's panel real-estate on a BEYOND-20 dialog finding. Recall conditions are in
`counterfactual_ledger.md`.

## What this matrix does NOT credit

- **Effort or file count.** Touching two files loses to touching none; admissibility is whether the
  confirmation is STATEFUL, NAMED, NON-STALE and STILL THERE, in the place the user is standing.
- **The judge's finding count as a score.** One feature bundle named this class; the filing graded it
  Major. The verdict grades the FIX, and whether the class is closed is a re-judgment question for a
  future certification run — this track is not allowed to claim it.
- **A passing unit suite as closure.** The cases assert state (attribute + class + role + aria-live),
  so the closure is falsifiable at the level the finding was made; but the camera question ("a person
  watching a video sees a confirmation") remains a re-certification question for the same reason.
