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

- [x] **2.1 Cold panel recruitment (2026-12-01)** — `ac1_repair_panel_recon.md` written BEFORE any scored call: N=5 confirmed (`claude`, `deepseek-v4.1`, `qwen`, `gemini-2.5`, `gpt-5-mini`), `glm` EXCLUDED with receipts (3/3 transport drops ~341 s on the real 30k arm-C payload + empty content at every cap; C2 history 3/4 drops), `mistralai/mistral-large` verified reserve (64/64 arm-C). C2's 3 failures root-caused: qwen/gemini HTTP_401 = `OPEN_ROUTER_API_KEY` never in harness env (`temp/secrets.env` not loaded — fixed); glm = single-attempt transport flake (retry 2× added — but the channel fails at scale anyway, excluded). Freshness re-read recorded openly (§2): 21 carried-packet evidence prose was seen by the two C2-answering legs; 3/5 panelists unconditioned on any C2 output; R1–R7 + the 42 repair packets new to all. Muse barred.
- [x] **2.2 Repair harness** — `temp/scratch/ac1_repair_calibrate.py` built from the frozen C2 snapshot with 7 measured fixes: secrets loader (name+length only, never values), R1–R7 anchors parsed from the frozen anchors file (with `(filed: …)` + "filed value" headers STRIPPED for blinding — the anchors doc leaks filed values in its section headers; recorded), Part-4 corrected regex `###\s+(V-[A-Za-z0-9-]+)…` + hard assert `len(parsed) == 64`, EXPECTED map parsed FROM THE CORPUS (no hand-typed map), flat-key `_norm_cells` (C2's nested-shape read is why its majority table came back EMPTY), transport retry ×3, freeze v2 gate (`repair_freeze_hashes_v2.json`; harness refuses to call if any digest drifts). Selftest: 64/64, taxonomy `{5:7, 4:14, REFUSE:21, 3:22}` == Part-3 declaration; all six arm prompts blinding-LEAK-FREE (no `filed`, `**EXPECTED**`, `**WHY**`, sums, composites — C2's arm-E prompt leaked the P-31/32/33 values+sums; repair arm-E REBUILDS the packets as ID→evidence-prose only).
- [x] **2.3 Freeze v2 recorded 2026-12-01 before any scored call** — corpus/anchors/C2-program/verifier digests UNCHANGED vs the 2026-11-22 freeze; vocabulary pinned at the CURRENT file `77a92d62…` (drift `9f76112` measured append-only prose, canonical vocabulary section untouched; frozen-bytes blob preserved `temp/scratch/vocab_frozen_d8082e5.md` = `5561ab84…`); harness snapshot `f184ab1b…` + repair harness digests pinned.

**Deliverable:** `ac1_repair_panel_recon.md` + `temp/scratch/ac1_repair_calibrate.py` + `repair_freeze_hashes_v2.json` ✅

**Phase-2 disclosures (recorded here so the gate can read them):**
- The panel channels were PRE-PROBED on the real arm-A/arm-C payloads 2026-12-01 BEFORE the
  scored run (channel viability + token-budget evidence; full disclosure
  `ac1_repair_panel_recon.md` §6). Probe answers entered no metric; scored material byte-frozen.
- The probes injected the anchors block WITH its `(filed: N)` headers; the scored harness strips
  every `filed` mention (`load_repair_anchors`). The scored prompts are therefore *more* blinded
  than C2's were, and C2's arm-E prompt leaked the boundary packets' values/sums — the repair
  arm-E prompt rebuilds them evidence-only (`load_boundary_packets_text` + leak assert).
- Vocabulary freeze-pin superseded: `9f76112` (operator-gated post-gate act, 2026-11-22) appended
  prose to `scenario_vocabulary_reconciled.md`; measured append-only (canonical vocab section
  byte-identical; diff vs frozen blob preserved `temp/scratch/vocab_frozen_d8082e5.md`). Freeze v2
  pins the CURRENT digest `77a92d62…`.

---

## Phase 3: Blind panel run

- [x] **EXECUTED 2026-12-01** — arms A–F × 5 cold panelists + 6 continuity legs on the frozen instrument: **36/36 legs delivered, transport attempts=1** (C2: 2/5 cold). Raws filed to `temp/scratch/repair_raw/<arm>_<scorer>.json` BEFORE parsing (each record embeds prompt text + prompt_sha + freeze digests + attempt count), mirrored durably to `ac1_repair_raw/`. Failed leg recorded, never dropped: deepseek-v4.1 arm C `finish=length`, 32,000/32,000 reasoning tokens, empty content — surfaced, not silently pooled. Continuity legs run after the panel, never pooled.

---

## Phase 4: Metrics + validation

- [x] **DONE 2026-12-01** — all five ACs computed from filed raws (`repair_metrics.json`, mirror `ac1_repair_raw/_metrics_computed.json`): **AC-1 FAIL** (majority composite 74.29; complete legs 1; cell-match 4/7 — mismatches are exactly the three filed-5 cells read at the anchors' code-read 3-tier; SC-D2.visual_feedback unanimous 4 = filed), **AC-2 PASS** (degraded arm 36 disagreements; exact 21 < 23; flips land in the predicted `-2/-3/-2b/-4b` categories), **AC-3 FAIL** (n=1, spread unmeasurable — refusals, not transport), **AC-4 FAIL-narrow** (spread 1 vs pre-registered 0; 4/5 legs reproduce 31/32/33 exactly; 14/15 classifications correct), **AC-5 FAIL** (refuse-correct 21/21 holds; exact 23/43 — the panel refuses the harsh-3 tier, 46 refuse-votes; qwen solo 42/43). Gate-by-gate verdicts + root causes + the Commit-D may/may-not-claim line: `ac1_repair_instrument_validation.md`. Per-leg data + full 64-packet matrices: `ac1_repair_results.md`. Freeze digests re-verified unchanged post-run (corpus 3649c66a…, anchors aa21bba5…). ANY-FAIL ⇒ unmet disposition; Commit D NOT unblocked.

---

## Phase 5: Filing + registry update

- [x] **DONE 2026-12-01 (close-out, unmet disposition)** — durable files in the track folder: `ac1_repair_program_20261201.md` (pre-registration + §8 outcome), `ac1_repair_panel_recon.md`, `ac1_repair_results.md`, `ac1_repair_instrument_validation.md`, `final_report.md`, `ac1_repair_raw/` (31 leg files + metrics mirror + harness snapshot + freeze mirror + 6 recruitment probes; the frozen corpus/anchors stay at their cited paths). Parent `metadata.json` `commit_C_repair` block updated with the outcome; `conductor/tracks.md` row → CLOSED (honest unmet disposition; AC-1 NOT claimed met); CHANGELOG entry added. **Keep-live exception documented** in `final_report.md` close-out ledger (frozen corpus/anchors are cited by-name in six records + the harness; archival would break digest-verifiability at cited paths). Local commit only — no push, per policy.

---

## Current status

**CLOSED 2026-12-01 — all five phases complete. Verdict: the instrument is REPAIRED (36/36 legs,
64/64 injection, blinding clean, control binds — AC-2 PASS) but the calibration gates do not pass:
AC-1/AC-3/AC-4/AC-5 FAIL on the panel's convergent reading — the filed grid's ceiling cells are not
reconstructible from grid-era code-read evidence under anchors whose 5-tier demands executed
receipts. Honest unmet disposition per the spec's fallback; Commit D stays blocked; the parent
track stays LIVE. Evidence: `ac1_repair_instrument_validation.md` + `ac1_repair_results.md` +
`ac1_repair_raw/`.**
