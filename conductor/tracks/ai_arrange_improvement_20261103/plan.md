# Plan — ai_arrange_improvement_20261103

**Track ID**: `ai_arrange_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD) — **COMPLETE, then CORRECTED 2026-11-18**
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"
  - [x] *(added by the correction)* `phase0_addendum_premise_measured_20261118.md` + `evidence_ai_arrange_rescore_20261118.json`, `phase0_nomination.md` carries its correction banner, `deliberation/evaluation_matrix.md` carries a dated amendment (hash-pinned, guard reports `COMPLIANT BY AMENDMENT`)

- [ ] **Phase 1** — Improvement Implementation — **NOT RUN: nothing to implement.**
  The nominated cluster (preview/override before apply) is already in the product —
  `showPreviewDialog`/`createGhostLayer` at `1059ad3` (2026-09-21), `renderBorderGhost` at
  `55d4dc0` (2026-09-30, an ancestor of the grid-era `ab340d8`). Dispatching a builder here would
  re-ship shipped code; that is what `HALT_premise_stale_20261117.md` stopped. Blocked on owner
  decisions D1-D3 (the two owner forks in §3 of the addendum; and B/C/D have no mapped cell to move,
  so promoting one is a matrix change, not a track phase). **F1/severity fork CLOSED by the owner
  2026-11-19 (adopt {0,0,0})** — the store now carries it, and measure_zero_click.js's stale hardcode
  was repaired in the same commit. **F2/F3 RULED BY THE OWNER 2026-11-21** (`owner_ruling_F2_F3_20261121.md`):
  F2 = the automated composite reading (AC-1 is `run.py score`'s arithmetic predicate over a filed
  grid, NOT a human-usability claim; Muse's category-error finding stands as a limit, not a veto);
  F3 = Astra's option (b), calibrate the evidence-to-cell assignment layer (arithmetic, threshold,
  mappings, gates, severity all unchanged). **Astra's Commits A-D are the track's commissioned work
  plan** — A (interpretation/measurement protocol) and B (per-cell anchors A1-A7 + reconciled
  scenario vocabulary + `run.py` acceptance-input checks: `--strict-acceptance`, `--criterion`,
  validate advisories) are EXECUTED AND FILED 2026-11-21 (commit `d8082e5`; regression receipts
  33/33 in `temp/scratch/ac1_commitB_verify.py` + live-store invariance); **C (calibration) EXECUTED
  AND FILED 2026-11-21 — VERDICT: NOT VALIDATED.** Record:
  [`ac1_calibration_results.md`](ac1_calibration_results.md) (raw per-leg outputs, every
  disagreement logged) + [`ac1_instrument_validation.md`](ac1_instrument_validation.md) (freeze
  hashes, gate-by-gate verdict, what Commit D may claim). Measured against the five pre-registered
  gates: Gate 2 (anchor validity, 60/60 exact, 28/28 refusals) **PASS**; Gate 3 (boundary
  classification at the 90 cut, 12/12 correct, spread 0 on all three packets) **PASS**; Gate 5
  (freeze recorded) **PASS**; **Gate 1 (cold reconstruction of the filed seven cells) FAIL** — a
  four-model cold panel on the identical 2026-11-18 pass-A fixture reads a majority grid of
  **26/35 = 74.29** with complete composites **80.00 / 82.86** vs the filed **91.43** (1/7 cells
  exact, 8.57-11.43 points low; the `or-gpt4o-mini` continuity leg that *produced* 91.43 re-reads
  88.57 on re-ask); **Gate 4 (degraded-rubric control must score worse) FAIL** — the control matches
  the real anchors exactly (60/60 vs 60/60; an anchors-replaced diagnostic is no worse at 59/60),
  so the anchors' discriminant validity is **unestablished**, not merely unproven. **D is therefore
  BLOCKED by the pre-registered rule** — no `--strict-acceptance` receipt is produced, and nothing
  was tuned to recover 91.43. **AC-1 remains NOT CLAIMED MET; the Phase 5 box stays
  UNTICKED** — the ruling's own condition: the met-claim needs the validated instrument's support
  AND a clearing output, and the instrument just failed its own calibration.
  - [ ] Implement nominated cluster (extend window.AIArrange or new companion module)
  - [ ] Update `js/background.js` injection order if new module
  - [ ] Mirror in `test/unit/encapsulation_debt/debt_harness.js`
  - [ ] Write `phase1_extraction.md` with product changes
  - [ ] Run phase test + combined gate (preserve ai_layout_schema.test.js 142/142, byok_arrange_roundtrip.spec.js 6/6)

- [ ] **Phase 2** — Measured Premise (if applicable)
  - [ ] N/A unless new measured premise

- [ ] **Phase 3** — Guard-Discipline Continuity
  - [ ] `test/unit/injected_scope_collision.test.js` passes
  - [ ] Dead-exports tripod passes (audit + check scripts)
  - [ ] `test/unit/scripts_hygiene.test.js` passes
  - [ ] Full unit suite: ≥ 2229 passing, 0 new failures
  - [ ] `npm run lint` clean
  - [ ] `node scripts/smoke_low_risk.js` passes (11/11)
  - [ ] AI Arrange regression test(s) added and passing
  - [ ] Record in `phase3_full_suite.md`

- [ ] **Phase 4** — Checkpoint + Review + Consultants
  - [ ] Checkpoint commit
  - [ ] Frontier review PASS
  - [ ] 3 consultant verifications UNANIMOUS PASS

- [ ] **Phase 5** — Register + Seal + Hand-over
  - [ ] Seal criteria
  - [ ] Write `final_report.md`
  - [ ] Update `conductor/tracks.md`
  - [ ] Run UX scoring matrix to confirm ≥ 90
## Closure package 2026-11-19

**Verdict prepared: `unmet-but-maximal` — NOT ENTERED. AC-1 is NOT CLAIMED MET.** Full package: [`final_report.md`](final_report.md) (this section is the pointer; the report is the record).

- **Why not met is a fork, not a failure:** F3 — the instrument's own blind scorer spread (85.71 / 91.43 / 94.29 on identical input, measured 2026-11-18) straddles the 90 threshold by itself, so no cell-level argument on this grid can settle AC-1. F2 — what the x20 automated composite is evidence for — is unresolved. Both are **owner forks**. F1 (severity convention) was ruled by the owner on 2026-11-19 (`f15c860`: `{0,0,0}`) and is closed.
- **Phase 5 box state (unchanged by this package):** `Run UX scoring matrix to confirm >= 90` stays **UNTICKED**. The grid reads **91.43** under the ruled `{0,0,0}` convention (32/35 cells ×20, one cell lifted: `SC-J2.visual_feedback` 4→5 on the `e9b5410` receipt), but that box is a **met-claim** and F2/F3 are unruled. Every other box in this plan keeps its prior state; nothing was ticked here.
- **Delivered and measured (not new work — inventory + receipts):** Cluster A shipped before the track opened — preview/override ghosts for move/hide (`showPreviewDialog` `js/ai_arrange.js:400`, `createGhostLayer` `:606`, `1059ad3` 2026-09-21) and for borders (`renderBorderGhost` `:495`, `55d4dc0` 2026-09-30, an ancestor of the grid-era `ab340d8`). Receipts 2026-11-18: `ai_layout_schema` 144/144, `byok_arrange_roundtrip` 7/7, `byok_border_roundtrip` 7/7, `ai_network_retry*` 7/7 in Chromium, `ai_arrange` + 3 guards 94/94, full suite 2484/0. Re-verified 2026-11-19 in this package session: `ai_layout_schema` 144/144, `npm run lint` clean, `housekeeping_guard check --root .` exit 0.
- **What this package does NOT do:** it does not seal, does not archive (the track stays under `conductor/tracks/` and stays in the guard's actionable bucket — honest, it is open), does not lift a cell, does not re-score, does not touch `temp/ux_matrix/`, and flips no acceptance verdict.
- **To close:** the owner rules F2/F3 in writing (an artifact filed in this folder), then the nine steps in `final_report.md` §4 — fresh `run.py` receipt over the filed grid, cert refresh, tick the box on that receipt, set `metadata.json` status, `housekeeping_guard.py seal --track ai_arrange_improvement_20261103`, registry row, `git mv` to `conductor/archive/`, guard check again. One ruling away; nothing needs re-deriving.

## Council delegation 2026-11-21 — F2/F3 put to the council; it returned UNRESOLVED, so this box stays unticked

**Delegation record:** [`council_delegation_F2_F3_20261121.md`](council_delegation_F2_F3_20261121.md). The owner's instruction was *"Delegate the decisions to the council"*, so the two forks went to `skill/council` (three seats, three distinct providers, breaker cadence 3). Transcript `temp/council/`, cumulative record `temp/council/state.json`, divergence ledger `temp/council/divergence_ledger.md`.

- **The council ran 15 rounds — its cap — and closed `unresolved`.** Per the loop's own close-out rule (*"at the cap without unanimity → STOP … the referee never picks a side after the cap"*), **no side was picked and nothing was silently extended. F2 and F3 remain UNRULED.**
- **F2 — no decision, actively contested:** the consultant seat rejected in every round on the category-error ground itself (*"automated composite is not a usability study"*); the analyst seat asked in every round for the governing acceptance text before any number is interpreted.
- **F3 — no formal unanimity, but 15/15 rounds of the identical convergent finding:** all three seats blocked on the same measured fact every round — an instrument whose inter-rater spread straddles the 90 cut-score has **zero discriminant validity at that boundary**. Recorded as a finding, **not** written up as a unanimous vote.
- **Breaker (4 wakeups, rounds 3/6/9/12), cumulative record only:** the same diagnosis each time — *"admissibility comes before utility"*; the four questions (acceptance contract, x20's meaning, the instrument's 90-threshold discrimination, whether the intervention changed outcomes) need four different mechanisms, not one more measurement round.
- **Consequence, and the reason this box stays UNTICKED:** the delegation did not produce a decision, so **AC-1 remains NOT CLAIMED MET** and its disposition remains the owner's (**D1**, `HALT_premise_stale_20261117.md`). The track stays LIVE, unsealed, unarchived, in the guard's actionable bucket because it is open. No cell was lifted, nothing was re-scored, `temp/ux_matrix/` was not touched.
- **Back to the owner, two questions each with its one closing artifact:** (1) F2 — does AC-1 mean the automated composite grid, or AI Arrange being ≥90-good for humans? Artifact: a written reading of the sealed AC-1 sentence. (2) F3 — may the grid carry a verdict at 90 given its own ±5.7 spread? Artifact: a decision among (a) move the threshold, (b) replace/calibrate the instrument to a tighter spread, or (c) rewrite the acceptance condition to acknowledge the uncertainty (e.g. "composite ≥ 90 **and** the lower bound of the blind-scorer 95% CI ≥ 90").

## Codex Astra escalation 2026-11-21 — the owner's "ask Astra on high how to achieve AC-1"

**Consultation record:** [`deliberation/astra_consultation_20261121.md`](deliberation/astra_consultation_20261121.md). Instrument: the escalation seat (`gpt-6-astra`, effort `high`, read-only lane — same configuration as the sidebar track's 2026-11-16 consultation). Raw stream `temp/scratch/astra_ask.events.jsonl` (thread `01a1fec9-e04a-7ca2-be5b-20898483047a`, exit 0), brief `temp/scratch/astra_ac1_brief.md`, answer `temp/scratch/astra_ac1_answer.md`.

- **Q1 (reading):** the most defensible reading of the sealed sentence is the **automated composite criterion** — AC-1 names `run.py score` with updated evidence JSON as its operational test, and the skill calls itself machine-verifiable. **91.43 is the numerical predicate for the filed grid; it is NOT a claim that independent evaluators would derive that grid** — `run.py` does arithmetic over supplied ratings, it does not derive them from receipts. That upstream judgment is exactly where F3 lives.
- **Q2 (sequence):** *"A calculation receipt can establish the literal numerical condition now. A met-claim that survives blind re-score needs an instrument change first."* Four commits: **A** interpretation-and-measurement protocol; **B** repair the evidence-to-cell instrument (explicit assignment rule per mapped cell, label reconciliation, and input checks — the runner silently averages available pairs and defaults absent gates to passing, verified at `run.py:41-47,56,63,69,100-110`); **C** calibration + blinded independent validation evidence with held-out boundary cases; **D** acceptance receipt and disposition (enter met only if the validated instrument supports the assignments and clears 90). **It cannot promise a pass — if calibrated evidence falls below 90 the tree stays unmet, and the rubric must not be tuned to recover 91.43.**
- **Q3 (F3 fork):** **(b) — calibrate the instrument's assignment layer** (the arithmetic is already deterministic); a human usability study is not required for this composite, but anchors + a calibration corpus + blinded evaluators + held-out boundary cases are. (a) changes the target without repairing measurement; (c) changes the acceptance contract and needs its own sampling model.
- **One record correction, adopted:** the 2026-11-18 re-score table's "94.29" is openrouter on the FIXED input (pass B), not a third identical-input scorer — the spread is **two providers / three pass columns**, and the truly identical-input spread is pass A only (85.71 vs 91.43). Still straddles 90, so F3 stands — but the noise-floor figure should be re-derived with N≥3 cold scorers before it is quoted as the instrument's discriminant bound again.
- **Disposition: FILED, NOT STARTED.** Commits A–D are the owner's options, not a track plan. Commit B touches a governed skill (`vendor/.reasonix/skills/ux-scoring-matrix/`) — the framework's stamp/sync delivery route, not a hand edit. **Track state unchanged: LIVE, unsealed, unarchived; AC-1 NOT CLAIMED MET; F2/F3 remain owner forks; the Phase 5 box stays UNTICKED.** What the consultation adds: F2's strongest textual reading is now tabled (composite, citing the sealed sentence's own instrument), F3's recommended mechanism is named and priced, and the runner's silent-averaging/gate-default behaviours are documented as Commit-B defects.

## Owner ruling 2026-11-21 (continuation) — **option (b) COMMISSIONED: repair iteration Commit C2**

**Ruling artifact:** `owner_ruling_F2_F3_20261121.md` (already ruled F2=composite, F3=option (b)). The owner's choice on the post-Calibration-C fork: **option (b) — commission repair iteration**.

- **What this means:** Rebuild the control corpus with packets where generous and strict rubrics genuinely disagree (empty-evidence refusals, harsh-anchor cells) so the control CAN fail. Add per-cell anchor discipline to the evidence-to-cell assignment layer. Recruit more scorers so the identical-input spread is measured on N≥3 complete legs instead of 2. Revise the reliability anchor's evidence bar (the systematic driver: 2 of 4 scorers read it as insufficient where the grid carries 4).
- **Metadata updated:** `commit_C2_repair_ruling` block added to `metadata.json` with status `RULING_RECEIVED`, owner_choice `b`.
- **Next action:** Pre-register Commit C2 calibration program, then execute. Track stays LIVE, unsealed, unarchived; AC-1 NOT CLAIMED MET; Phase 5 box UNTICKED.
