# AC-1 repair calibration program (pre-registration) — Commit C REPAIR run

**Track:** `ai_arrange_repair_20261121` · **Written:** 2026-12-01, BEFORE the first scored panel call.
**Supersedes for this run:** `ac1_calibration_program_C2_20261121.md` §1–§2 (panel + harness
mechanics) while KEEPING its §3–§6 (blinding, anchors discipline, arms, metrics) unchanged, as the
repair spec's Inputs require. Acceptance criteria are the spec's AC-1…AC-5, sealed
`2026-11-22T08:13:28Z` (`metadata.json.acceptance_criteria` — per-criterion sha256s; none reworded
here).

## 1. What this run calibrates

Whether the REPAIRED instrument (repair anchors R1–R7 + 64-packet repair corpus) satisfies five
pre-registered gates on a cold blinded panel, so that a subsequent real-grid derivation (Commit D)
can cite the instrument rather than the author. Nothing in this run scores the real product; the
corpus is constructed vignettes (hold-out declaration, corpus header).

## 2. Panel (recruitment receipts: `ac1_repair_panel_recon.md`)

Cold N=5: `claude-sonnet-5.5`, `deepseek-v4.1-flash` (api.b.ai), `qwen/qwen-2.5-72b-instruct`,
`google/gemini-2.5-pro`, `openai/gpt-5-mini` (OpenRouter). Excluded with receipts: `glm-5.3`
(channel cannot complete the payload: 3/3 transport drops ~341 s + reasoning-exhaustion empty
content at every cap). Reserve: `mistralai/mistral-large` (64/64 verified). Continuity (never
pooled): gemini-3.8-flash, MiniMax-M3.1-Flash, mistral-medium-3-5, llama-4-maverick,
deepseek-v4-flash, gpt-4o-mini. Muse barred.

## 3. Arms (identical semantics to C2 program §4, on the repair corpus + R1–R7)

A Fixture-A cold reconstruction · B Fixture-B (delta visibility) · C anchors-validity ·
D degraded control (must be able to FAIL) · E boundary packets P-31/32/33 · F degraded-no-anchors
diagnostic. 32k completion cap; temperature 0; strict JSON; per-protocol §3 a failed leg is
RECORDED, never guessed or dropped.

## 4. Blinding (hardened against the two C2 leaks, measured this session)

Scorers never see: filed values (the R-file's `(filed: …)` headers are STRIPPED by
`load_repair_anchors`), the 88.57/91.43/94.29 sums (arm-E packets REBUILT evidence-only by
`load_boundary_packets_text` — C2 injected them verbatim), the 90 threshold, EXPECTED/**WHY**
fields (regex stops at the delimiter), another leg's output. Selftest scans every arm prompt for
the leak tokens; all six PASS clean (recorded `plan.md` Phase 2.2).

## 5. Metrics (pre-registered, unchanged) — and the harness-shape fixes that make them computable

Per AC: majority-vs-filed table, complete-composite spread, exact/adjacent/refuse-correct counts
per arm, α(ordinal) grid + vignettes, τ-B arm-B, boundary classification stability. The C2 metrics
bug (nested-key read vs flat-key emission → empty tables) is fixed in `_norm_cells` (accepts both).

## 6. Freeze (v2) and the drift lesson applied

`temp/scratch/repair_freeze_hashes_v2.json` (mirror `ac1_repair_raw/_freeze_hashes_v2.json`),
recorded BEFORE the first scored call; the harness REFUSES to call if any digest drifts:
corpus `3649c66a…`, anchors `aa21bba5…`, C2 program `a488920a…`, C2 snapshot `f184ab1b…`,
verifier `278eb995…`, repair harness `cd6e70a5…`, panel recon `a2b2e2a4…`, vocabulary
`77a92d62…` — the last RE-PINNED: the 2026-11-22 pin `5561ab84…` went stale when operator-gated
drain commit `9f76112` appended prose to `scenario_vocabulary_reconciled.md`; the delta was
measured append-only (canonical vocabulary section byte-identical; frozen blob preserved
`temp/scratch/vocab_frozen_d8082e5.md`). Disposition recorded `ac1_repair_panel_recon.md` §7.

## 7. Known limitation declared BEFORE the run

The panel channels were dry-run on the real arm-A/arm-C payloads for recruitment (§6 disclosure):
endpoints stateless, probe answers entered no metric, scored material byte-frozen before and after
probes, scored prompts strictly MORE blinded than probe prompts. A reviewer who rejects this
separation can void the run exactly as C2's successor voided C2 — that is what the raws are for.

## 8. Outcome (added at close, 2026-12-01 — the pre-registration above is untouched)

**AC-1 FAIL · AC-2 PASS · AC-3 FAIL · AC-4 FAIL · AC-5 FAIL** → instrument EXECUTES cleanly
(36/36 legs, 64/64 injection, blinding clean) but the cold reconstruction gate cannot be met:
the panel converges at majority composite **74.29** and prices the filed 5-cells at the anchors'
code-read 3-tier — proving, with a working instrument, the definitional gap the C2 record asserted
with a broken one. Full verdicts: `ac1_repair_instrument_validation.md`; per-leg data:
`ac1_repair_results.md`; raws: `ac1_repair_raw/`. Track closes with the honest unmet disposition;
Commit D stays blocked; parent track stays LIVE.
