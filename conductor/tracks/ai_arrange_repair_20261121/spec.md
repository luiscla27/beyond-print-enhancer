# Track Specification: ai_arrange_repair_20261121

**Parent track:** `ai_arrange_improvement_20261103` (Commit C verdict NOT VALIDATED)
**Type:** repair/remediation
**Owner:** operator (manual ruling: "B" — repair the instrument's assignment layer and control corpus)

## Goal

Produce a validated calibration instrument (Commit C re-run) whose cold reconstruction gate PASSes on the filed grid values, and whose degraded-rubric control can FAIL, by repairing the two defects measured in the first calibration run:

1. **Assignment layer** — the evidence-to-cell mapping is not surgically evidence-sensitive (Krippendorff α 0.1992 on grid vs 1.0000 on anchored vignettes; `e9b5410` delta moves 3 cells, 3 of 4 scorers move cells the delta does not touch; `reliability` anchor's evidence bar causes 2/4 scorers + deepseek continuity leg to read it as insufficient where the grid carries 4).
2. **Control corpus inert** — no packet in the first corpus has empty evidence (each describes a product surface in prose), so the degraded rubric's "refuse only when no product information at all" clause never binds, making the control match the real anchors 60/60 and 28/28 (three of four scorers byte-identical under both prompts).

## Acceptance criteria (pre-registered, immutable after freeze)

- **AC-1 (cold reconstruction gate):** On the IDENTICAL 2026-11-18 pass-A fixture (grid-era input), a panel of ≥3 cold independent scorers reconstructs the filed seven-cell grid (SC-D1: ER=5, VF=5, RL=4; SC-D2: RL=4, VF=4; SC-J2: ER=5, VF=5) with **majority grid composite ≥ 90.00** AND each mapped cell's majority vote matching the filed value. (The first run: 74.29 / 80–82.86, 1 of 7 cells at filed value with every scorer, 6 of 7 within ±1.)
- **AC-2 (control can fail):** A degraded-rubric control arm on the repair corpus produces at least one disagreement vs the real anchors (i.e., the generous and strict rubrics genuinely disagree on ≥1 packet), so the control is not inert by corpus construction.
- **AC-3 (identical-input spread):** ≥3 complete cold legs on the identical pass-A fixture; spread measured and reported. (First run: only 2 complete legs, spread 2.86 on n=2.)
- **AC-4 (blind boundary discrimination):** P-31/P-32/P-33 boundary packets maintain spread 0 at the 90 cut (already PASS in first run; must not regress).
- **AC-5 (anchor validity):** 100% exact agreement on anchored vignettes and correct refusals (already PASS; must not regress).

## Non-goals

- No rubric tuning to recover 91.43.
- No change to the 90 threshold, arithmetic, mappings, gates, or severity model.
- The filed grid values (91.43) are the target; if the repaired instrument still cannot reconstruct them, the track concludes with an honest unmet disposition (same as the first run's fallback).

## Inputs (frozen from first run)

- `conductor/tracks/ai_arrange_improvement_20261103/ac1_calibration_program_20261121.md` (protocol §3–§6)
- `conductor/tracks/ai_arrange_improvement_20261103/ac1_cell_anchors_20261121.md` (anchors)
- `conductor/tracks/ai_arrange_improvement_20261103/scenario_vocabulary_reconciled.md`
- `conductor/tracks/ai_arrange_improvement_20261103/ac1_interpretation_and_measurement_protocol.md`
- First run's raw data: `ac1_calibration_raw/` (26 responses + computed metrics)

## Outputs (durable, same pattern as first run)

- `ac1_repair_program_YYYYMMDD.md` — pre-registration for the repair run (this spec + freeze record)
- `ac1_repair_corpus.md` — rebuilt corpus: ≥22 evidence packets + P-31/P-32/P-33 + degraded control packets where generous/strict genuinely disagree
- `ac1_repair_panel_recon.md` — panel recruitment + continuity legs + Muse-barred note
- `ac1_repair_results.md` — per-leg outputs, per-cell reconstruction, majority votes, boundary stability, degraded control verdict, every disagreement logged
- `ac1_repair_instrument_validation.md` — gate-by-gate verdict, freeze hashes, what Commit D may claim
- `ac1_repair_raw/` — raw responses + computed metrics + harness snapshot (filed from scratch)

## Success definition

**All five ACs PASS** → instrument validated → Commit D unblocked (fresh `run.py score --strict-acceptance` receipt over filed grid + disposition).

**Any AC FAIL** → track closes with unmet disposition (AC-1 NOT CLAIMED MET, Phase 5 box unticked), parent track stays LIVE with the repaired instrument's limits measured.

## Timeline

- Day 0: Spec freeze + corpus rebuild + panel recruitment (this track's plan)
- Day 1–2: Blind panel run (arms A–E + continuity + degraded control)
- Day 3: Metrics computation + validation record + filing

## Related decisions

- Astra Q2 sequence (4 commits A–D) — this track is Commit C re-run.
- Owner ruling F3 option (b): "calibrate the instrument's assignment layer" — the arithmetic is already deterministic; anchors, corpus, blinded evaluators, held-out boundary cases are the work.
- Muse-First cumulative-approach protocol applies: every iteration must present all prior approaches + measured results and ask why they failed before proposing the next.