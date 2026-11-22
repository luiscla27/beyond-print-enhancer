# Plan: ai_arrange_repair_20261121

**Track:** `ai_arrange_repair_20261121` (repair of `ai_arrange_improvement_20261103` Commit C)
**Created:** 2026-11-21
**Owner ruling:** B (repair assignment layer + control corpus)

---

## Phase 0: Spec freeze + inputs audit [x]

- [x] Spec written and frozen (spec.md) — pre-registered ACs 1–5, non-goals, inputs, outputs
- [x] Parent track's calibration artifacts inventoried (ac1_calibration_program, corpus, panel_recon, results, validation, raw/)
- [x] First run's failure modes catalogued with evidence:
  - Assignment layer: α 0.1992 (grid) vs 1.0000 (vignettes); delta `e9b5410` moves 3 cells; 3/4 scorers move SC-D2.VF (delta doesn't touch); reliability anchor → 2/4 + continuity read insufficient at grid=4
  - Control inert: 0/22 packets have empty evidence; degraded rubric matches anchors 60/60 + 28/28
  - Spread: n=2 complete legs on identical pass-A fixture (2.86)
  - Refusals: 2/4 scorers refuse both reliability cells (4 pooled)

---

## Phase 1: Corpus rebuild [x]

**Goal:** Build a corpus where (a) the assignment layer has per-cell anchor discipline, (b) the degraded control has packets where generous/strict genuinely disagree.

- [x] **1.1 Per-cell anchor discipline (AC-1)** — `ac1_repair_cell_anchors.md` written: repair anchors R1–R7 replace A1–A7 + AA-1–AA-7, each carrying a per-cell decision table, explicit 3-vs-4 and 4-vs-5 discriminators, and a REFUSE bar. The reliability anchors (R3/R4) carry the revised evidence bar the first run's failure mode demanded (3 now means "executed evidence of INCONSISTENCY at N≥3", not "single-run success").
- [x] **1.2 Control corpus with genuine disagreements (AC-2)** — `ac1_repair_corpus.md` built: **64 per-cell packets** (22 carried from Commit C + 42 repair = 7 cells × 6). The repair set is 14 empty-evidence refusal packets (`-3b`/`-3c`), 21 harsh-anchor-3 packets (`-4a`/`-4b`/`-4c`), and 7 boundary-4 alternatives (`-2b`). Every packet carries explicit EVIDENCE prose, so the injector parses every one.
- [x] **1.3 Full corpus package + verification** — Part 1 (64 vignettes) + Part 2 (P-31/P-32/P-33 unchanged) + Part 3 (degraded rubric, prediction **57 of 64 disagreements vs 7 agreements**) + Part 4 (harness injector contract). Verified by `temp/scratch/verify_repair_corpus.py` → **PASS**: 64 headers / 64 parsed, 0 empty EVIDENCE blocks, taxonomy 22 carried + 42 repair, Part 2/3/4 present.
- [x] **C2 injection defect fixed (root-caused, measured)** — the C2 harness regex carried `[A-Z0-9-]`, which cannot match a lowercase suffix. MEASURED: the broken class parses **21 of 64** headers; `[A-Za-z0-9-]` parses **64 of 64**. Against the C2 corpus itself: 28 headers, the broken class parses 24, the fixed class parses 28 (the 4 unparsed are exactly `V-D1-RL-3b`, `V-D2-RL-3b`, `V-J2-VF-2b`, `V-J2-VF-3b`). The repair harness MUST use the Part-4 regex and assert `len(parsed) == 64` before the first panel call.

### Freeze record (2026-11-22, BEFORE any panel call — protocol §6.5)

sha256 of every scored component; canonical mirror `temp/scratch/repair_freeze_hashes.json`. Any
post-freeze change to scored material voids the run.

| Component | sha256 | bytes |
|---|---|---|
| `ac1_repair_corpus.md` | `3649c66a8faf18b5b8c0ee6fffa970fe952ba730313a14d2976be08f85a929a0` | 39387 |
| `ac1_repair_cell_anchors.md` | `aa21bba52949af6699e231c60ca131b829542984a317dc4cd9f268b909dfff9a` | 22811 |
| harness snapshot `temp/scratch/ac1_commitC2_calibrate.py` | `f184ab1bd3c4bee8ca5248abee984644e70fd63a1ece3ab098aa09a13345cf66` | 50666 |
| `ac1_calibration_program_C2_20261121.md` | `a488920a69404efbdeda773ea863707eee66bdd59c64bd672e6c3aebfd74f139` | 15659 |
| `scenario_vocabulary_reconciled.md` | `5561ab841c21dadf29a5e9dd28a8405dff37a2b5379c70e1523fabce515613cf` | 13798 |
| verifier `temp/scratch/verify_repair_corpus.py` | `278eb995e2e6629f8c24a64b711f578d54cb8e28dd3bb84bc5beff5fbdbd880c` | 2655 |

**Deliverable:** `ac1_repair_corpus.md` (frozen before any panel call) ✅

---

## Phase 2: Panel recruitment + harness prep
- [ ] Phase 2 NOT STARTED — cold panel recruitment + repair harness prep

### 2.1 Cold panel (≥3 complete legs target)

- Same 4 channels: `gemini-3.8-flash`, `MiniMax-M3.1-Flash`, `mistral-medium-3-5`, `llama-4-maverick`
- Temperature 0, strict JSON, blinding protocol (no filed values, no 90/91.43 in prompts)
- Completion cap: 32k tokens (first run: 12k exhausted 2 models)
- Continuity legs: `deepseek-v4-flash` (api.b.ai), `openai/gpt-4o-mini` (OpenRouter) — **not pooled**, reported separately
- Muse barred as supervisor

### 2.2 Harness updates (ac1_commitC_calibrate.py → ac1_repair_calibrate.py)

- Parse per-cell anchors from the new anchor file
- Add empty-evidence / harsh-anchor packet parsing
- Pre-registered metrics unchanged (ACs 1–5)
- Freeze hashes recorded in raw outputs before any panel call

---

## Phase 3: Blind panel run
- [ ] Phase 3 NOT STARTED — arms A–E + F on the frozen corpus

Run arms A–E + F (continuity) + D (degraded control) on frozen corpus:

- **Arm A:** Full grid (7 scenarios × 7 dims) on 2026-11-18 pass-A fixture
- **Arm B:** Full grid on 2026-11-18 pass-B fixture (post-delta)
- **Arm C:** Vignettes (22 per-cell packets)
- **Arm D:** Degraded rubric on same vignettes
- **Arm E:** Packet grids (P-31/P-32/P-33)
- **Arm F:** Continuity legs on Arm A fixture

**Every raw response filed to `ac1_repair_raw/<arm>_<scorer>.json` before parsing.** Failed legs (empty, refused, timeout) filed with status — never dropped.

---

## Phase 4: Metrics + validation
- [ ] Phase 4 NOT STARTED — compute ACs, gate-by-gate verdict

- Compute all 5 ACs from filed raw data
- Gate-by-gate verdict in `ac1_repair_instrument_validation.md`
- Freeze hash (sha256 of corpus + anchors + harness + protocol) recorded
- If ALL PASS → Commit D unblocked; if ANY FAIL → unmet disposition, track closes

---

## Phase 5: Filing + registry update
- [ ] Phase 5 NOT STARTED — durable files, parent metadata, tracks.md, CHANGELOG

- Durable files: `ac1_repair_program.md`, `ac1_repair_corpus.md`, `ac1_repair_panel_recon.md`, `ac1_repair_results.md`, `ac1_repair_instrument_validation.md`, `ac1_repair_raw/`
- Parent track `metadata.json` updated with repair track reference
- `conductor/tracks.md` row added for repair track
- CHANGELOG entry for Commit C repair run

---

## Current status

**Phase 0 + Phase 1 complete (corpus rebuilt, integrity verified PASS, instrument FROZEN 2026-11-22 before any panel call). Phases 2–5 pending. Next: panel recruitment + harness prep (Phase 2) — the repair harness must adopt the corrected Part-4 regex and assert 64/64 parsed before the first call.**