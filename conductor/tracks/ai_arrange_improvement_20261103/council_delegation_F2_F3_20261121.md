# Council delegation record — F2 / F3 on `ai_arrange_improvement_20261103`

**Date**: 2026-11-21 (deliberation run 2026-11-20T20:39–21:01Z) · **Track**: `ai_arrange_improvement_20261103`
**Delegated by**: the owner, instruction verbatim — *"Delegate the decisions to the council"*
**Instrument**: `skill/council` (`python vendor/tools/council/cli.py`), roster
`specialist=gemini-3.8-flash@gemini`, `consultant=muse-spark-1.3-contributor@muse`,
`analyst=codex-exec-read-only@osd_codex_lane`, breaker `gpt-5.6-luna-pro@nous`
(three distinct providers; the runner refuses a roster that shares one).
**Transcript**: `temp/council/round-01..15-{brief,specialist,consultant,analyst}.answer.md`
**Cumulative record**: `temp/council/state.json`
**Divergence ledger**: `temp/council/divergence_ledger.md`
**Loop identity**: `council.loop` sha256 `6abede217cf907c4`, cap 15, breaker cadence 3.

---

## Outcome: the delegation did NOT produce a decision

The council ran **15 rounds — its cap — and closed `unresolved`**. Per the loop's own close-out
rule (*"At the cap without unanimity → STOP. Record the transcript and re-anchor the user: the
referee never picks a side after the cap and never silently extends it"*), **no side was picked,
nothing was silently extended, and no verdict is entered here.**

This is the honest state of the delegation, and it is the state the track must carry:

| Fork | Council outcome | What it means |
|---|---|---|
| **F2** — what the x20 number is evidence for | **NO DECISION — actively contested** | The consultant seat rejected in every one of the 15 rounds on the category-error ground itself (*"accepted finding that automated composite is not a usability study"*); the analyst seat asked, in every round, for the governing acceptance text to be tabled before any number is interpreted. No seat ever agreed. |
| **F3** — the instrument's blind-scorer spread | **NO FORMAL UNANIMITY — but 15/15 rounds of identical convergent finding** | All three seats blocked on the same measured fact in every round: an instrument whose inter-rater spread straddles the 90 cut-score has zero discriminant validity at that boundary. No seat ever varied from it. Formally this is not a unanimous `agree`; substantively it is as close as this roster gets. |

**Breaker**, woken 4 times (rounds 3, 6, 9, 12) and given the cumulative record only, named the
same blind spot every time — *"Admissibility comes before utility"*: the four questions (is there
an acceptance contract; what does x20 measure; can the instrument distinguish scores at 90; did
the intervention change outcomes) were being treated as one "need more data" problem when each
needs a different mechanism. That is a diagnosis of the deliberation, not a decision on either fork.

---

## The two forks, as the council received them

**F2 — what the x20 number is evidence for**
- *Position A*: AC-1 means "the automated composite grid clears 90" — the matrix is a regression
  guard, its x20 derivation from e2e composites is the intended evidence standard, and 91.43
  clears the threshold under the owner-ruled `{0,0,0}` convention.
- *Position B*: AC-1 means "AI Arrange is ≥90-good for humans". Muse's category-error finding
  (accepted in full) states the matrix's evidence standard for a usability study is 8 users / 10
  sheets; none exist. An automated composite is not a usability study, so the number cannot carry
  a met-claim regardless of its value.

**F3 — the instrument's blind-scorer spread**
- Measured: three independent blind scorers on identical grid-era input produced **85.71 / 91.43 /
  94.29** — a 5.7-point spread with the author baseline (88.57) inside it. The single defensible
  cell lift (+2.86 on `SC-J2.visual_feedback`) is an order of magnitude below that noise floor.
- *Position A*: the spread is an accepted known limitation; 91.43 is the governing number.
- *Position B*: a measurement standard must be fixed before any number is admissible — N
  independent scorers, a stated agreement rule (e.g. Krippendorff's α ≥ 0.8), and a minimum margin
  over threshold (e.g. ≥ 5 points). Without it, **no** number is admissible: not 85.71, not 91.43,
  not 94.29.

---

## Evidence the council was given (all pre-existing, nothing produced for it)

- `conductor/tracks/ai_arrange_improvement_20261103/spec.md` — the SEALED AC-1 text (`--issue @file`).
- `evidence_ai_arrange_rescore_20261118.json` — 7 mapped cells ×20, 32/35 = **91.43** under
  `{0,0,0}`; one cell lifted (`SC-J2.visual_feedback` 4→5 on the `e9b5410` 429-retry receipt,
  7 Chromium cases); six cells carried verbatim.
- `consultation_disposition_20261118.md` §"The independent re-score Muse demanded" — the
  85.71 / 91.43 / 94.29 spread on identical input.
- `temp/ux_matrix/score_run_20261029.json` — Muse's category-error finding, accepted in full.
- Negative inventory: no instrument in this repo measures human usability; `run.py` computes
  automated composites from e2e receipts only.

---

## What this record does NOT do

- It does **not** rule F2. The council did not decide it and the referee did not decide it.
- It does **not** rule F3. The convergence is recorded as a finding; it was never a unanimous vote,
  and it is not written up as one.
- It does **not** tick the Phase 5 box, seal the track, archive it, lift a cell, re-score, or touch
  `temp/ux_matrix/`.
- It does **not** convert a delegation that returned `unresolved` into an owner decision.

**Track state, unchanged and deliberately so:** LIVE, unsealed, unarchived, still in the
housekeeping guard's actionable bucket because it is still open; **AC-1 remains NOT CLAIMED MET**
and its disposition remains the owner's (decision **D1**, `HALT_premise_stale_20261117.md`).

---

## Re-anchored to the owner — the question the council could not answer

The delegation is complete and its answer is "the council cannot settle these". Two forks therefore
come back to the owner, each with the one artifact that would close it:

1. **F2** — *Does AC-1 mean the automated composite grid, or AI Arrange being ≥90-good for humans?*
   Closing artifact: a written reading of the SEALED AC-1 sentence in `spec.md`. If it means the
   grid, F2 closes immediately (the number already exists). If it means humans, AC-1 needs a
   different instrument and a different track.
2. **F3** — *Is the grid allowed to carry a verdict at 90 given its own ±5.7 spread?* Closing
   artifact: a decision among the three the loop surfaced — (a) move the threshold, (b) replace or
   calibrate the instrument to a tighter spread, or (c) rewrite the acceptance condition to
   acknowledge the uncertainty (e.g. "composite ≥ 90 **and** the lower bound of the blind-scorer
   95% CI ≥ 90").

Until at least F3 is answered, **AC-1 is undecidable by this instrument at this threshold** — that
is a measurement statement the council's 15-round convergence supports, and it is the only statement
this record makes about AC-1.
