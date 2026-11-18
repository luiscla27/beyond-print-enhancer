# Muse-First cumulative-approach consultation — `ai_arrange_improvement_20261103` (2026-11-18)

**Protocol**: `AGENTS.md` "Muse-First Fix Protocol (CUMULATIVE APPROACH REVIEW)" — binding, all fix
loops. This is the escape valve on the track's THIRD premise attempt (nomination → HALT → addendum).
**Instrument**: `python scripts/muse_gate.py file temp/scratch/muse_brief_ai_arrange_20261118.md
conductor/tracks/ai_arrange_improvement_20261103/consultation_cumulative_20261118.md` →
`provider=muse`, 8079 chars, exit 0. The brief carried all three attempts with measured results, the
scope, the failing acceptance text, and the pixel/code truth, and asked "what am I doing wrong?".
`CITATION NAMES SCRATCH` for `temp/scratch/*` (the brief and the re-score runner are probes; the
numbers they produced are transcribed into this record so the record does not rest on them).

## Verdicts received (verbatim headings)

| # | Muse's finding | Disposition | Reason |
|---|---|---|---|
| Q1 | The one-cell lift is a CONDITIONAL PASS, "fragile": it meets a necessary condition but "fails procedurally" — a self-scored single-cell lift that crosses the threshold, with no independent re-score of the other six cells, is "arithmetic-optimism with better citations". | **ACCEPTED, and then MEASURED — the charge is confirmed, but the direction of my claim survives.** I ran the independent re-score the finding demands (below). It shows the delta moves the cell **in the direction I claimed** and at a **level one point below mine**, and it shows the instrument's own scorer spread straddles AC-1. AC-1 is therefore NOT claimed met. |
| Q1.2 | "If the grid-era scorer believed retry worked, then 4 was inflated and the correct grid-era value was <4" | **ACCEPTED — and independently confirmed.** The two scorers who read the grid-era state (no delta) both put `SC-J2.error_resistance` at **4**, where the carried grid says **5**, and both put `visual_feedback` at **3**, where the carried grid says **4**. The 429 defect is visible to cold readers and is NOT visible in the carried grid. So the carried baseline was inflated, exactly as predicted: `e9b5410` **restores** a score rather than adding one. |
| Q2 | Refusing to pick the severity convention while printing 91.43 is "strategic ambiguity", "selective reporting", "using a convention you refuse to commit to the source of truth". | **ACCEPTED — my F1 handling was wrong, and the file is rewritten.** The evidence JSON's `arithmetic` line said "AC-1 is MET under the 0/0/0 convention"; the store it draws its convention argument from still carries `{0,1,2}`. That is not a neutral statement. `headline_verdict` now states: AC-1 **not claimed met**, both conventions printed (91.43 / 83.43), F1 recorded as a store defect that BLOCKS any future met claim. |
| Q3 | Close AC-1 **unmet-but-maximal**; do not claim met; do not stay in-flight (the remaining work is an owner convention decision, not builder work). Publish both calculations, keep the Chromium receipts, keep the withdrawn lift, file F1 as blocking. | **ACCEPTED IN SUBSTANCE, EXECUTION DEFERRED — and one part of its reasoning corrected.** The two blockers are real and none of the recommended RECORDING steps was skipped (both conventions printed, receipts kept, withdrawn lift kept, F1 filed as blocking — see below). But the VERDICT itself is not mine to enter: `HALT_premise_stale_20261117.md` names the AC-1 disposition **D1** as an owner decision under the ceo-mission "What is NOT delegated" list, and a consultant's recommendation does not convert a delegated-to-the-owner decision into an agent's. The track is therefore NOT closed and NOT archived, and no `final_report.md` was written; the recommendation is filed as the prepared answer, ready to execute on the owner's word. Muse's supporting premise "no further product delta is proposed" is correct for this criterion, and I extend it with the measurement in finding (1) below: no further cell work on this grid could produce a defensible pass either, because the scorer spread crosses the threshold. |
| Q4 | The 26/28 scenario-name drift is CONTAINED for arithmetic (ID-keyed) and FATAL for prose auditability; require full label reconciliation before accepting any future criterion movement. | **ACCEPTED.** The card `temp/issues/ISSUE_ux_matrix_scenario_label_drift_20261118.md` gains Muse's AC-4-style requirement as an explicit blocking condition on future movements. My own lift is exempt only because it cites ID + code path + a Chromium receipt, not a name — which I state in the grid rather than rely on silently. |

## The independent re-score Muse demanded (and what it measured)

Runner: `temp/scratch/independent_rescore_20261118.py` (probe; `CITATION NAMES SCRATCH`). Two blind
passes over identical input — **pass A** describes the product exactly as the grid-era tree behaved
(including, stated flatly, that a 429 shows NO Retry button and the countdown label is unreachable);
**pass B** is pass A plus only the `e9b5410` delta. Neither pass was told the carried values, the
88.57 baseline, the 91.43 result, the AC-1 threshold, or which cell the author lifted. Providers:
DeepSeek V4 Flash and OpenRouter gpt-4o-mini (the Muse key was deliberately NOT used — Muse
supervises this loop, it does not grade cells inside it). Legs that returned no parseable JSON are
reported as failed legs, not discarded silently.

| Cell (the seven `ai_arrange` pairs) | carried grid | author's grid | deepseek A | openrouter A | openrouter B |
|---|---|---|---|---|---|
| SC-D1.error_resistance | 5 | 5 | 5 | 5 | 5 |
| SC-D1.visual_feedback | 5 | 5 | 5 | 5 | 5 |
| SC-D1.reliability | **4** | **4** | 5 | 5 | 5 |
| SC-D2.reliability | **4** | **4** | 5 | 5 | 5 |
| SC-D2.visual_feedback | 4 | 4 | 3 | 5 | 5 |
| SC-J2.error_resistance | **5** | **5** | 4 | 4 | 4 |
| **SC-J2.visual_feedback** | **4** | **5 (lifted)** | **3** | **3** | **4 (moved by the delta)** |
| sum / mean × 20 | 31 → 88.57 | 32 → 91.43 | 30 → **85.71** | 32 → **91.43** | 33 → **94.29** |

`deepseek B` is a FAILED LEG (truncated JSON twice on two separate runs) and is not counted.

**Four findings, in descending importance:**

1. **The instrument's scorer spread straddles AC-1.** Two independent scorers, identical
   grid-era input, no knowledge of any target, produced **85.71** and **91.43** — a 5.7-point spread
   on a threshold set at 90. My author-scored 88.57 sits inside that band. **A single-cell delta of
   +2.86 cannot be resolved against a noise floor of ±5.7.** This is the measured form of Muse's Q1
   failure mode (3), and it is the reason AC-1 cannot be claimed met by ANY cell-level argument on
   this grid — not by mine, not by a future one.
2. **My lift's direction is independently reproduced; its level is not.** Both cold scorers moved
   `SC-J2.visual_feedback` when shown the delta (A 3 → B 4). So `e9b5410` is genuinely observable
   through that dimension — the claim is not nothing. But they place the cell a full point below the
   carried grid and my lifted value, which confirms Q1.2: the grid-era 4 was already inflated.
3. **The carried grid is not reproducible at all.** Six of seven cells disagree with it under cold
   scoring: the independent scorers put SC-D1/SC-D2 `reliability` at 5 (carried 4) and
   `SC-J2.error_resistance` at 4 (carried 5). Two opposite-direction errors inside one criterion —
   the second being precisely the defect the 429 story is about. So "the criterion was at 88.57"
   was never a measurement of a stable object either.
4. **`SC-D2.visual_feedback` is unstable between scorers (3 vs 5), which is the one cell I proposed
   and withdrew.** The withdrawal stands on `git merge-base` evidence regardless of score, and cold
   scoring gives no reason to revisit it — one scorer's 5 is inside a spread, not a confirmation.

## What changed in the track's record because of this exchange

- `evidence_ai_arrange_rescore_20261118.json` — `headline_verdict` added: **AC-1 not claimed met**,
  both conventions printed; the "MET under 0/0/0" sentence deleted.
- `phase0_addendum_premise_measured_20261118.md` §3 — F1 reframed from "an owner fork I decline to
  pick" to "a store defect that BLOCKS any met claim until the store itself is made consistent", and
  a new **F3** added: the measured scorer spread (85.71–94.29 on identical input), which is the
  reason no cell-level argument can settle AC-1.
- `metadata.json` `phases.phase0.addendum.owner_forks_not_closed` — F1 updated to BLOCKING, F3 added.
- `temp/issues/ISSUE_ux_matrix_scenario_label_drift_20261118.md` — gains Muse's blocking condition as
  an explicit rule: no future criterion movement is accepted until the name vocabulary is
  reconciled. The card carries `**Landed as:** none —` because nothing of it is fixed yet.
- `conductor/tracks.md` — the row now states AC-1 is NOT claimed, with the reason, and names the
  prepared close-out verdict as awaiting owner D1.
- **NOT written, deliberately**: `final_report.md`, a seal, an archive move, or a `closed-ac1-unmet`
  registry flip. Muse's Q3 recommends exactly that closure and the recommendation is sound, but the
  AC-1 disposition is owner decision **D1** and this session's own mandate refuses to convert a
  delegated decision into an agent's. The prepared text lives in this file's Q3 row; on the owner's
  word the close-out is one session's work.

**Nothing in this exchange was talked up.** No score in the track's records was raised after reading
Muse's verdicts; the one number that moved (89 → 88.57 as the stated baseline) moved DOWN, and the
AC-1 claim moved from "arguable" to "not claimed". Where I did not comply, I did so with a named
reason (Q3's execution) rather than by quiet omission.
