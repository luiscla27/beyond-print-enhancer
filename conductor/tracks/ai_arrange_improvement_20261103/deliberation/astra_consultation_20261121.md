# Codex Astra consultation — how is AC-1 achieved honestly (2026-11-21)

**Why this consultation exists:** the user directive (session of 2026-11-21) was *"Ask codex Astra
on high on how to achieve AC-1."* Astra = the codex lane's `gpt-6-astra` (catalogue-verified in
`vendor/osd/codex_lane.yaml`), effort `high`, invoked read-only, prompt on stdin — the same
escalation-seat configuration as the sidebar_control_quality consultation of 2026-11-16.
Raw stream: `temp/scratch/astra_ask.events.jsonl` (thread
`01a1fec9-e04a-7ca2-be5b-20898483047a`; 44 events; 4 `agent_message` items; 4 failed shell
attempts — the lane's read-only sandbox rejected its own `powershell Get-Content` and `rg` probes,
Astra recovered by falling back to `cmd /c type`/allowed reads, exactly the read-only behaviour the
sidebar consultation recorded). Brief: `temp/scratch/astra_ac1_brief.md`. Answer:
`temp/scratch/astra_ac1_answer.md` (`CITATION NAMES SCRATCH` for both; the dispositions below are
the durable record).

**Lane receipt:** exit 0; `turn.completed` usage `input_tokens 471174` (cached 413952),
`output_tokens 3857` (reasoning 891) — reported by the client, not estimated.

**Constraints honoured (stated in the brief and kept):** no re-scoring of cells, no cell lifts, no
threshold edits — Astra is advisory; the owner rules.

---

## Astra's answers to the three questions asked

**Q1 — the most defensible reading of the sealed AC-1 sentence.** The **automated composite
criterion**, not "AI Arrange ≥ 90-good-for-humans". Textual evidence: AC-1 names the operational
instrument — *"criterion rating ≥ 90 on UX scoring matrix (`vendor/.reasonix/skills/ux-scoring-matrix/run.py
score` with updated evidence JSON)"* (`spec.md:40`), and the spec's handoff instruction repeats
that exact command. The referenced skill describes its own purpose as a *"machine-verifiable"*
framework computing ratings from E2E scenarios (`vendor/.reasonix/skills/ux-scoring-matrix/SKILL.md:12`).
The broader goal mentions usefulness and user control, but an aspiration supplies no operational
definition and does not insert an unstated human-study requirement into the sealed sentence.
**Consequence Astra states explicitly: 91.43 establishes the numerical predicate for the filed grid;
it does NOT establish that independent evaluators would derive that grid** — `run.py` automates
arithmetic over supplied ratings, it does not derive those ratings from receipts. That upstream
judgment is exactly where F3 lives.

**One record correction Astra made — verified here against the disposition table and adopted.**
The 2026-11-18 consultation table (`consultation_disposition_20261118.md` lines 33-42) has FIVE
score columns for three passes: deepseek A (85.71), openrouter A (91.43), openrouter B (94.29).
So the record shows **two providers**, not three independent identical-input scorers; "94.29" is
openrouter re-run on the FIXED input (pass B = pass A + the `e9b5410` delta), not a third cold
scorer on identical input. The brief's own "three independent BLIND scorers on identical input"
wording overstates the spread's independence. Astra's point stands regardless: pass A's 85.71 and
91.43 still straddle 90, so the correction does not remove F3 — it SHARPENS it (the spread is
produced by fewer, not more, independent observations).

**Q2 — the concrete honest sequence.** Astra's exact words: *"A calculation receipt can establish
the literal numerical condition now. A met-claim that survives blind re-score needs an instrument
change first. No sequence consisting only of rerunning the calculator, preserving receipts, and
changing status fields repairs that distinction."* Acceptance condition, unchanged:
`python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence <evidence.json>` →
`criterion_ratings.ai_arrange >= 90` after the existing gates and severity penalties; evidence must
contain all seven mapped pairs, explicit supported gate values, and the owner-ruled severity
convention; `overall_score`, `expected_ai_arrange_rating`, and the direct-`criterion_ratings`
fallback are NOT acceptance receipts. Four commits:

- **Commit A — interpretation and measurement protocol** (`ac1_interpretation_and_measurement_protocol.md`
  in the track dir): record the owner's composite reading, the unchanged acceptance condition, the
  preserved historical evidence, and the requirement that cell assignments be independently
  reproducible. Specify the calibration procedure BEFORE collecting new judgments (evaluator
  selection, blinding, missing-evidence treatment, disagreement handling). Preserve failed and
  dissenting evaluations.
- **Commit B — repair the evidence-to-cell instrument:** an explicit, operational assignment rule
  for EACH of the seven mapped cells (which observations justify each rating, what distinguishes
  adjacent ratings, what evidence is insufficient). Deterministic extraction where observations
  permit; anchored adjudication where judgment remains. Reconcile the documented 26/28 scenario
  label drift so evaluators assess the same scenarios. Preserve mappings, aggregation, penalties,
  threshold. Add acceptance-input checks that reject missing mapped cells, missing gate evidence,
  and fallback-only inputs — Astra verified the current runner silently averages available pairs
  and defaults absent gates to passing (**verified here against the source**: `run.py:41-47`
  skips missing pairs and divides by the present count; `run.py:56,63,69` default gate results to
  `1.0`/`True`; `run.py:100-110` is the `criterion_ratings`-direct fallback). Governed skill
  changes go through their owning source and delivery process. Merely freezing the existing seven
  numbers reproduces arithmetic without repairing measurement.
- **Commit C — calibration and independent validation evidence** (`ac1_instrument_validation.md`):
  a versioned receipt corpus, anchors, independent assignments, disagreements, and results on
  held-out cases AROUND THE BOUNDARY — including known degraded cases (a rubric that always awards
  high scores proves little). Then freeze the instrument and validate it against the delivered
  product with evaluators blinded to the author's scores and desired outcome. This is what makes a
  blind re-score meaningful: another evaluator can reconstruct the assignments from observations
  under fixed rules, rather than accept the author's JSON.
- **Commit D — acceptance receipt and disposition:** preserve existing evidence unchanged as
  history; file separately derived evidence with source receipts, product/instrument hashes, and
  the command's output. Enter AC-1 met ONLY IF the validated instrument supports the assignments
  AND its output clears 90. Update report, plan, metadata consistently; track closure still
  requires AC-2–AC-4.

Astra's own bound on this: *"This sequence makes an honest decision possible; it cannot promise a
pass. If calibrated evidence falls below 90, the current tree remains unmet. The rubric must not be
adjusted to recover 91.43."*

**Q3 — which of (a)/(b)/(c) for F3.** **(b) — calibration of the instrument**, specifically the
evidence-to-cell assignment layer (the arithmetic is already deterministic). Its cost is a
measurement exercise: explicit anchors, reconciled scenario identities, a calibration corpus,
independent blinded evaluations, held-out evidence of dependable classification near 90. A human
usability study is NOT required for this narrowly defined automated composite; repeating unanchored
scoring until enough evaluators pass is insufficient. Strictly, the sealed sentence alone prescribes
no uncertainty criterion — (b) follows from requiring defensible evidence for it. (a) changes the
target without repairing measurement; (c) changes the acceptance contract and would additionally
need a defensible sampling model and enough independent observations to support the bound. If the
owner instead reads AC-1 as human usability, the recorded 8 users / 10 sheets study inputs must
actually exist, alongside a defined human-outcome measure and a justified mapping to 90 — a
different measurement undertaking from repairing this composite.

---

## Disposition of Astra's findings (per the Muse-First cumulative-approach protocol)

| # | Astra's finding | Disposition | Reason |
|---|---|---|---|
| Q1 | Composite reading is the defensible one; 91.43 is a numerical predicate, not a human-usability claim | **ACCEPTED — matches the owner's own D1 framing.** The closure package already separates the grid's 91.43 from any met-claim, and the council's analyst seat asked for exactly this governing-text reading in all 15 rounds. This file IS the written reading artifact F2's closure asks for — but it is ADVISORY, and D1 makes the reading the owner's to rule, not Astra's or the conductor's. |
| Q1 | Record correction: two providers / three pass columns, not three identical-input blind scorers | **ACCEPTED and ADOPTED.** Verified against `consultation_disposition_20261118.md` lines 33-42 (deepseek A / openrouter A / openrouter B). The pass-B column is the FIXED input, so it is not an identical-input observation at all. F3's spread claim now rests on pass A only (85.71 vs 91.43 — still straddling 90), which is weaker evidence for the instrument's noise floor and should be re-measured with N≥3 cold scorers on identical input as part of Commit C. |
| Q2 | No calculator-rerun/status-flip sequence repairs the blind-re-score distinction; instrument change first | **ACCEPTED — it is the measured form of the council's 15/15 convergent finding** ("admissibility comes before utility"). The closure package's nine-step close-out was always conditioned on the owner ruling F2/F3; Astra names the minimum instrument change that makes a met-claim survive that ruling. |
| Q2 | Commits A-D as the concrete sequence | **FILED, NOT STARTED.** These are the owner's options, not a track plan: the track's Phase 5 box stays UNTICKED, AC-1 stays NOT CLAIMED MET, and Commit B touches a governed skill (`vendor/.reasonix/skills/ux-scoring-matrix/`) whose delivery route is the framework's stamp/sync process, not a hand edit — the AGENTS.md rule "never fix a framework-owned unit in place" applies. The owner rules whether to commission A-D, and in what order. |
| Q3 | Option (b): calibrate the evidence-to-cell assignment layer | **FILED as the recommended answer to F3.** Consistent with the council's breaker diagnosis (four questions, four mechanisms — calibration is the mechanism for the discriminant-validity question). Cost named: anchors, reconciled scenario identities, calibration corpus, blinded independent evaluations, held-out boundary cases. |
| Q3 | If the owner prefers the human reading, the 8 users / 10 sheets inputs must exist | **FILED as the F2 fork's other horn.** Negative inventory already measured: no instrument in this repo measures human usability. Choosing that reading = a different track, a different instrument, a different budget. |

**What Astra did NOT get asked to do, and did not do:** re-score cells, lift cells, edit the
threshold, tick the Phase 5 box, or enter any verdict. Nothing in this consultation changes the
track's state: **LIVE, unsealed, unarchived, AC-1 NOT CLAIMED MET, F2/F3 still owner forks.**

## What this consultation changes about the record

1. **F2 now has a third, textual answer on file** (the composite reading, with the sealed sentence's
   own instrument citation as its evidence) — the owner's D1 ruling can now be made with the
   strongest reading of the sealed text tabled, not just the council's two positions.
2. **F3's recommended mechanism is named** (calibration of the assignment layer), with its cost
   itemized — the owner's (a)/(b)/(c) choice now has a measured price tag beside it.
3. **The blind-scorer spread's provenance is corrected** (two providers, pass A identical-input /
   pass B fixed-input) — the ±5.7 noise-floor figure should be re-derived with N≥3 truly cold
   scorers before it is quoted as the instrument's discriminant-validity bound again.
4. **The runner's silent-averaging and gate-default behaviours are documented as defects to fix in
   Commit B** (verified against source above, not taken on Astra's word) — these matter because
   they let an incomplete evidence JSON score at all.

**Owner's ruling still required, unchanged:** D1/F2 (composite reading vs human reading — Astra
tabled the textual case for composite) and F3 ((a) threshold / (b) calibrate the instrument /
(c) rewrite the acceptance condition — Astra recommends (b) and prices it). Until one is ruled in
writing in this folder, the Phase 5 box stays unticked and the closure package's nine steps stay
staged.
