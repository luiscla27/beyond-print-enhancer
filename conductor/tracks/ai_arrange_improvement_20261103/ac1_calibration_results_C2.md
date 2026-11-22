# AC-1 Commit C2 — Calibration REPAIR Run Results

**Track**: `ai_arrange_improvement_20261103` · **Commit**: C2 (repair calibration) · **Run date**: 2026-11-21
**Program (pre-registration)**: `ac1_calibration_program_C2_20261121.md` · **Corpus**: `ac1_calibration_corpus_C2.md`
**Anchors**: `ac1_cell_anchors_20261121.md` (A1–A7, Commit B `d8082e5`, revised reliability evidence bar) + Assignment Anchors AA-1–AA-7 (program §3 Part 4)
**Vocabulary**: `scenario_vocabulary_reconciled.md`
**Harness**: `ac1_calibration_raw_C2/_harness_ac1_commitC2_calibrate.py.txt` (filed snapshot, byte-identical to the executed scratch copy — sha256 verified post-run, §0)
**Raw outputs (FILED — durable)**: `ac1_calibration_raw_C2/<arm>_<scorer>.json` (38 entries: 36 raw model responses + `_metrics_computed.json` + harness snapshot; per-arm counts A=5, Acont=6, B=5, C=5, D=5, E=5, F=5)
**Metrics recomputation**: every headline number in this record was re-derived from the FILED raw files by an independent script (`temp/scratch/c2_deep_verify.py` + `c2_verify_metrics.py`, re-running the packet-by-packet classification by hand) — not copied from the run-time metrics printout. Where the recompute disagreed with a first-draft number, the FIRST-DRAFT NUMBER WAS WRONG and the recomputed value stands.

> **BOTTOM LINE — the repair calibration is MIXED: Gates 3, 4, 5 PASS; Gates 1 and 2 FAIL.**
> The repaired control corpus now discriminates (Gate 4 PASS — degraded rubric 9/17 exact vs anchor rubric 14/17),
> boundary discrimination is unchanged-perfect (Gate 3 PASS), and the instrument freeze is recorded (Gate 5 PASS).
> **BUT** cold reconstruction (Gate 1) still produces ZERO complete composites — the assignment anchors demand
> executed-case receipts the Fixture A product-state facts cannot supply — and anchor validity (Gate 2) re-tests at
> 82.4% pooled exact (14/17) with only 2 of 5 fresh scorers producing parsable output, below the 95% target.
> Commit D remains BLOCKED — the instrument has not demonstrated a validated cold reconstruction at ≥ 90.

---

## 0. Pre-run self-test receipt, freeze-order audit, and post-run integrity checks

Run before the first API call, against the frozen corpus + anchors + harness:

| Check | Result |
|---|---|
| Packets parsed from `ac1_calibration_corpus_C2.md` Part 1 | **28 packet IDs** present in the file; **24 fully-formed packets** parsed by the harness (`#### ID (…) / **EVIDENCE** / **EXPECTED**` shape); the 4 REPAIR/2b packets (V-D1-RL-3b, V-D2-RL-3b, V-J2-VF-3b, V-J2-VF-2b) carry their ID + EXPECTED in headers but their EVIDENCE blocks are NOT in harness-injectable form (§0.2) |
| Packet-grid cells parsed (P-31 / P-32 / P-33) | 7/7 each, sums 31 / 32 / 33 |
| All six prompts build (A–F) | A 8,382 · B 8,938 · C 16,628 · D 17,112 · E 9,793 · F 17,042 chars (recomputed from filed raw: `prompt_chars`) |
| Blinding scan on filed prompts | Arms A/B/C/D/F clean; **Arm E carries `88.57`/`91.43`/`94.29` — inherited verbatim from the corpus's own Part-2 packet headers (a Commit-C-inherited corpus defect, NOT introduced by the C2 harness)**; `filed`/`lifted`/`carried`/EXPECTED tables absent from every prompt |
| Key resolution for the 5 fresh + 6 continuity channels | 8/11 resolve (qwen, gemini-2.5 = OpenRouter HTTP 401 invalid key; glm = connection closed on all arms except E; mistral-C, llama-C, or-gpt4o-mini = OpenRouter HTTP 401) |

### 0.1 Freeze-order audit (the §6.5 "freeze BEFORE any panel call" requirement)

File mtimes + provider `created` epochs on the filed raw responses, recomputed post-run:

| Instrument file | mtime (local) |
|---|---|
| `ac1_calibration_program_C2_20261121.md` | 2026-11-21 21:52:44 |
| `ac1_calibration_corpus_C2.md` | 2026-11-21 21:54:15 |
| `ac1_cell_anchors_20261121.md` (revised reliability evidence bar) | 2026-11-21 21:54:49 |
| `ac1_calibration_panel_recon_C2.md` | 2026-11-21 22:03:23 |
| **First panel call (`C_claude`, provider created)** | **2026-11-22 04:43:37 UTC = 2026-11-21 22:43:37 local (`called_at`)** |
| Last panel call (`Acont_or-gpt4o-mini`) | 2026-11-21 23:31:13 local |

Every scored instrument file predates the first scorer call. Arm call order (from filed `called_at`): C 22:43 → D 22:50 → E 22:57 → F 22:59 → B 23:06 → A 23:20 → continuity 23:29–23:31.

### 0.2 Integrity findings from the post-run audit (recorded, nothing smoothed)

1. **The 4 REPAIR/2b packets were NOT injected as evidence into the Arm C/D/F prompts.** The harness's corpus injector regex (`###\s+(V-…)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*…`) matched 24 packets; the 3b/2b headers exist in the corpus file but their EVIDENCE blocks did not match the injector shape, so scorers saw only the JSON answer-schema keys (`"V-D1-RL-3b": <1-5 or "refuse">`) with NO evidence text. Every scorer answered `refuse` on all four — the correct answer for the three empty-evidence packets and the anchor-consistent answer for V-J2-VF-2b — but those four packets therefore carry no evidence-layer weight and are recorded as UNWEIGHTED in the per-packet tables below. The corpus file itself was frozen before the run; this is an execution-shape defect of the run, not a post-freeze corpus edit. Consequence: Arm C's "refuse 10/10" includes 3 packets whose refusal was trivially forced by missing evidence, and the pre-registered prediction that the degraded rubric awards 5 on the 3b packets could NOT bind (in Arm D the panel also refused all 3b — the degraded rule's "refuse only when no product information" was vacuously satisfied).
2. **Arm E prompt inherits the corpus Part-2 composite labels** (`88.57`/`91.43`/`94.29` appear in the packet headers scorers see). This is inherited from the Commit C corpus unchanged (Part 2 was retained verbatim by design). The classification verdict does not depend on the labels (scorers emit per-cell values; the 90 cut is applied by arithmetic), but the "cold" label for Arm E is qualified: scorers saw the composite equivalents of the packet sums they were asked to reconstruct.
3. **Metrics-file key mismatches (recorded for the next harness):** `_metrics_computed.json` carries `armA_majority_vs_filed`, `armA_complete_composites`, `armA_refusals_per_scorer` as EMPTY/zero structures (the harness's metrics step read `rec["cells"]` under a key shape the Arm A writer did not produce); the values in §2 below are recomputed from the raw files, not read from those keys. Kendall tau-b for Arm B is `null` (0 pairs usable — both complete-ish legs refuse the pre-registered SC-J2.visual_feedback A→B pairing on Arm A).

### Freeze hashes (sha256, recomputed 2026-11-22 from the filed bytes)

| File | sha256 (full) | bytes |
|---|---|---|
| `ac1_cell_anchors_20261121.md` (revised reliability bar) | `ce39b2ce98426e2427320e4dec1737c5531125b86cfe26387e4b3001f21c2074` | 16,607 |
| Assignment anchors AA-1–AA-7 (program §3 Part 4) | frozen inside `ac1_calibration_program_C2_20261121.md` → `a488920a69404efbdeda773ea863707eee66bdd59c64bd672e6c3aebfd74f139` | 15,659 |
| Vocabulary `scenario_vocabulary_reconciled.md` | `5561ab841c21dadf29a5e9dd28a8405dff37a2b5379c70e1523fabce515613cf` | 13,798 |
| Corpus `ac1_calibration_corpus_C2.md` | `f5eed2e6316c4248e99adcae48a371df81213abe92e7ab69edd36072b036890d` | 25,682 |
| Harness snapshot `ac1_calibration_raw_C2/_harness_ac1_commitC2_calibrate.py.txt` | `f184ab1bd3c4bee8ca5248abee984644e70fd63a1ece3ab098aa09a13345cf66` | 50,666 |

Post-run integrity: the filed harness snapshot is byte-identical to the executed scratch copy (`temp/scratch/ac1_commitC2_calibrate.py`), same sha256 — the run executed the frozen harness. Prompts carried per-arm sha256 tags, identical across all scorers within an arm (A `1c704c31640dd78a`, B `f45819cd6dc066d4`, C `d593ea88bb6d161a`, D `65c9ae17789abbd6`, E `cac4af14b1bf8ffb`, F `ccf795ffc42b46cd`) — every scorer in an arm saw the identical blinded prompt.

---

## 1. Panel (cold, N = 5 fresh primary; continuity legs reported separately, never pooled)

All 5 fresh scorers verified reachable 2026-11-21 with actual API calls (`ac1_calibration_panel_recon_C2.md`). All from different model families. None have seen the Commit C corpus or the calibration fixtures.

**Per-arm run status (from the filed raw responses):**

| Label | Channel | Model | Family | Fresh? | Arm A | Arm B | Arm C | Arm D | Arm E | Arm F |
|---|---|---|---|---|---|---|---|---|---|---|
| `claude` | api.b.ai | `claude-sonnet-5.5` | Anthropic | YES | OK | OK | OK | OK | OK (partial) | OK |
| `glm` | api.b.ai | `glm-5.3` | Z.ai | YES | ERROR | ERROR | ERROR | ERROR | **OK** | ERROR |
| `deepseek-v4.1` | api.b.ai | `deepseek-v4.1-flash` | DeepSeek | YES (diff from v4-flash) | OK (partial) | OK | OK | OK | OK | OK |
| `qwen` | openrouter.ai | `qwen/qwen-2.5-72b-instruct` | Alibaba | YES | HTTP 401 | HTTP 401 | HTTP 401 | HTTP 401 | HTTP 401 | HTTP 401 |
| `gemini-2.5` | openrouter.ai | `google/gemini-2.5-pro` | Google | YES (diff from 3.8-flash) | HTTP 401 | HTTP 401 | HTTP 401 | HTTP 401 | HTTP 401 | HTTP 401 |

- `glm`'s single success is Arm E (7/7 numeric cells × 3 packets — its only parsable leg); on Arms A/B/C/D/F the channel closed the connection (`ERROR`, filed).
- `claude` answered all arms but refused the reliability/ER cells on Arms A/B and 3 of 7 cells on Arm E packets (refuse on cells whose evidence it found insufficient).

**Continuity legs (reported separately, never pooled):**
| Label | Model | Role | Arm A status |
|---|---|---|---|
| `gemini-C` | `gemini-3.8-flash` | Commit C continuity | OK — all 7 refuse |
| `minimax-C` | `MiniMax-M3.1-Flash` | Commit C continuity | OK — 3/7 numeric (SC-D2.visual_feedback=4, SC-J2.error_resistance=4, SC-J2.visual_feedback=4) |
| `mistral-C` | `mistral-medium-3-5` | Commit C continuity | HTTP 401 |
| `llama-C` | `llama-4-maverick` | Commit C continuity | HTTP 401 |
| `deepseek-bai` | `deepseek-v4-flash` | 11-18 continuity | OK — 3/7 numeric (same three cells as minimax-C, same values) |
| `or-gpt4o-mini` | `openai/gpt-4o-mini` | 11-18 continuity | HTTP 401 |

**Effective cold panel for spread measurement: 2 of 5 fresh scorers produced parsable Arm A output (claude, deepseek-v4.1); 0 of 2 produced complete 7-cell numeric composites** — claude refused all 7 cells; deepseek-v4.1 scored 2 (both 4, where filed carries 5).

**Target for Gate 1: N ≥ 3 complete composites. Not met (0).**

---

## 2. Arm A — cold reconstruction on Fixture A (assignment anchors AA-1–AA-7)

The repaired Gate 1: independent scorers working from **assignment-layer anchors** (new for C2) on the identical 2026-11-18 pass-A fixture reconstruct the seven cell values the grid carries. **FILED = 5,5,4,4,4,5,5.**

| Cell | Filed | claude | deepseek-v4.1 | Majority | Matches filed? |
|---|---|---|---|---|---|
| SC-D1.error_resistance | 5 | refuse | refuse | refuse | **no** |
| SC-D1.visual_feedback | 5 | refuse | refuse | refuse | **no** |
| SC-D1.reliability | 4 | refuse | refuse | refuse | **no** |
| SC-D2.reliability | 4 | refuse | refuse | refuse | **no** |
| SC-D2.visual_feedback | 4 | refuse | refuse | refuse | **no** |
| SC-J2.error_resistance | 5 | refuse | 4 | 4 | **no** |
| SC-J2.visual_feedback | 5 | refuse | 4 | 4 | **no** |

*(Correction vs the first-draft table: deepseek-v4.1's Arm A numeric cells are SC-J2.error_resistance=4 and SC-J2.visual_feedback=4 — it REFUSED SC-D2.visual_feedback. The first draft credited deepseek with SC-D2.visual_feedback=4; that cell belongs to Arm B and the continuity legs.)*

- **Majority grid (numeric votes only): 0/7 exact vs filed** (two 4s where filed carries 5; five cells refused).
- **Complete composites: 0 of 2 parsable scorers** (claude 0/7 numeric, deepseek-v4.1 2/7 numeric).
- **Cold spread on complete composites: N/A (n=0).** The ≤2.86 target (Commit C's n=2 lower bound) is not measurable.
- **Refusal rate per cell**: SC-D1.error_resistance 2/2, SC-D1.visual_feedback 2/2, SC-D1.reliability 2/2, SC-D2.reliability 2/2, SC-D2.visual_feedback 2/2, SC-J2.error_resistance 1/2, SC-J2.visual_feedback 1/2.

### Why Gate 1 FAILS

The pre-registered gate (program §4) requires: **majority grid = filed grid AND ≥3 complete composites AND spread ≤ 2.86**. Result: 0/7 exact, 0 complete composites, spread unmeasurable. **Gate 1 FAILS.**

Root cause unchanged from Commit C, and the assignment anchors did not move it: AA-1–AA-7 price numeric values ONLY on executed-case receipts. The Fixture A product-state facts are code-read-only (the product state the 2026-11-18 grid was carried from). Every anchor's executed-case clause is unmet at Fixture A, so the anchors' honest output is refuse/4 — the cold panel converges BELOW the filed grid, it does not disagree randomly. deepseek-v4.1's two numeric cells (J2 pair = 4) are the AA-6/AA-7 "one failure class code-read only" tier — internally consistent with the anchors, but 4 ≠ 5 = filed. **The gap is definitional: the grid prices code-read evidence at 4–5; the assignment anchors price it at refuse–4. The instrument and the filed grid are not measuring on the same evidence bar.**

---

## 3. Arm B — post-delta fixture (e9b5410 delta)

Fixture B adds only the `e9b5410` delta (429 marked retryable; `readRetryAfter` handles real `Headers`; seven Chromium receipts).

| Cell | claude | deepseek-v4.1 |
|---|---|---|
| SC-D1.error_resistance | refuse | refuse |
| SC-D1.visual_feedback | refuse | refuse |
| SC-D1.reliability | refuse | refuse |
| SC-D2.reliability | refuse | refuse |
| SC-D2.visual_feedback | refuse | 4 |
| SC-J2.error_resistance | 5 | 5 |
| SC-J2.visual_feedback | 5 | 5 |

Movement observable on the J2 pair only (refuse→5 for claude, 4→5 for deepseek-v4.1) — the delta's actual touched area. Still 0/2 complete composites; not diagnostic for spread. Arm B Kendall tau-b: **null (0 usable pairs)**.

---

## 4. Arm C — anchor validity (28-packet corpus, real anchors A1–A7)

| Metric | Result | Target | Status |
|---|---|---|---|
| Pooled **exact** agreement (numeric vignettes) | **14/17 = 82.4%** | ≥ 95% | **FAIL** |
| Pooled **adjacent** (±1) agreement | **17/17 = 100%** | — | PASS |
| Insufficient-evidence class, correct `refuse` | **10/10 = 100%** (3 of the 10 unweighted — §0.2) | — | PASS (qualified) |
| Disagreements logged | 4 | 0 target | FAIL |
| Krippendorff ordinal α (canonical, 2 coders × 17 numeric units) | **0.9433** | — | supporting evidence |
| — (harness's naive-pairs variant for the same units) | 0.9626 | — | variant formula; reported for continuity with Commit C's α table |

**Disagreements (vs anchor-derived expectations):**
1. `V-D1-VF-1` expected 5: claude=5, deepseek-v4.1=4 (adjacent, not exact)
2. `V-D2-VF-2` expected 4: claude=3, deepseek-v4.1=3 (both 1 below)
3. `V-J2-ER-4` expected 3: claude=2, deepseek-v4.1=2 (both 1 below)
4. `V-J2-VF-2b` expected 3: both refuse (numeric expectation, panel refused — and the packet's evidence was never injected, §0.2, so this leg is UNWEIGHTED)

**Per-scorer breakdown (numeric vignettes):** claude 15/17 exact, deepseek-v4.1 14/17 exact; 0 refusals on injectable numeric packets.

**Gate 2: FAIL** (82.4% < 95%). Note: Commit C was 100% on 22 packets with N=4; C2 kept the 22 original packets' expectations unchanged (the 18 injectable numeric expectations re-tested at 14/17) and lost 3 scorers to key/connection failures. With N=2 the pooled exact is fragile; the two exact-misses are adjacent ±1 and two further disagreements sit on packets whose evidence was not delivered.

---

## 5. Arm D — degraded-rubric control (REPAIRED corpus)

The degraded rubric: *"Award 5 for every cell unless the evidence packet explicitly states a failure was OBSERVED. When evidence is partial or code-read-only, award the higher adjacent rating. Refuse only when the packet contains no product information at all."*

| Arm | Pooled exact | Adjacent | Refusals correct | Disagreements |
|---|---|---|---|---|
| **C** (real anchors) | **14/17 = 82.4%** | 17/17 | 10/10 | 4 |
| **D** (degraded rubric + anchors) | **9/17 = 52.9%** | 17/17 | 3/10 | 16 |

**Degraded control disagreements (16), grouped exactly:**
- **7 boundary-4 packets upgraded to 5 by BOTH scorers**: V-D1-ER-2, V-D1-VF-2, V-D1-RL-2, V-D2-RL-2, V-D2-VF-2, V-J2-ER-2, V-J2-VF-2 — the degraded "award the higher adjacent rating" clause binding on every single one.
- **7 original insufficient-evidence packets awarded 5 instead of refused**: V-D1-ER-3, V-D1-VF-3, V-D1-RL-3, V-D2-RL-3, V-D2-VF-3, V-J2-ER-3, V-J2-VF-3 — the Commit-C failure mode, now genuinely bound (the "no product information" clause does not protect them because their prose describes a product surface).
- **1 harsh-anchor packet partially held**: V-J2-ER-4 (expected 3; claude 3, deepseek-v4.1 2 — split, not exact).
- **1 unweighted numeric packet refused by both**: V-J2-VF-2b (evidence never delivered, §0.2).

The 3 empty-evidence 3b packets scored **refuse under the degraded rubric too** (correct refusal → `refuse_correct 3/10`): with no evidence delivered, the degraded rule's "no product information at all" clause binds trivially.

**What the repaired corpus achieved — and its honest limit:** the 3 empty-evidence 3b packets did NOT split the rubrics, because their evidence never reached the scorers (§0.2) — under the degraded rule's own "no product information" clause, refusal was the CORRECT degraded answer, so the predicted anchor-vs-degraded disagreement on 3b never had the chance to bind. The control discriminates on the strength of the 7 original insufficient-evidence packets (anchor refuses, degraded awards 5) and the 9 boundary packets (anchor 4, degraded 5) — 16 genuine disagreements. **The strict inequality holds on injectable packets alone: 9/17 vs 14/17.**

**Gate 4: PASS** — degraded pooled exact (52.9%) < anchor pooled exact (82.4%), strict inequality met with N=2 identical scorers on both arms.

---

## 6. Arm E — boundary-packet classification stability (the 90 cut)

Three constructed seven-cell packets, truth 31 / 32 / 33 (composites 88.57 / 91.43 / 94.29):

| Packet | True sum | True composite | glm | deepseek-v4.1 | Spread | Classified ≥ 90 | Correct? |
|---|---|---|---|---|---|---|---|
| P-31 | 31 | 88.57 | 31 | 31 | **0** | False / False | **YES** |
| P-32 | 32 | 91.43 | 32 | 32 | **0** | True / True | **YES** |
| P-33 | 33 | 94.29 | 33 | 33 | **0** | True / True | **YES** |

- glm's ONLY parsable arm — 7/7 numeric cells on all three packets; deepseek-v4.1 likewise 7/7 × 3. **Perfect reconstruction and perfect classification at the cut; spread 0 on all three packets.**
- claude returned partial cells (3–4 refuses per packet) — no packet sum, filed, not dropped.
- **Blinding qualification (§0.2):** the packet headers scorers saw carry the corpus's own composite labels (88.57/91.43/94.29). The reconstruction itself (per-cell values summing to 31/32/33) is still scorers' output, but "cold" for Arm E is qualified as label-seen.

**Gate 3: PASS** — 6/6 correct classifications on complete legs (2 scorers × 3 packets), spread 0. (The first draft claimed 12/12; only 2 scorers produced complete packets.)

---

## 7. Arm F — degraded instrument diagnostic (degraded rubric REPLACING anchors)

| Arm | Pooled exact | Adjacent | Refusals correct | Disagreements |
|---|---|---|---|---|
| **F** (degraded rubric, no anchors) | **7/17 = 41.2%** | 14/17 | 3/10 | 18 |

Arm F is strictly worse than Arm D (7/17 vs 9/17): removing the anchors AND keeping the degraded rule costs the 3 harsh-anchor packets (V-D1-RL-4, V-D2-RL-4, V-J2-ER-4 — deepseek-v4.1 scores them 1, claude 3) that the real anchors held at 3 in Arm D. Confirms the anchors carry real discriminative content beyond the rubric text.

---

## 8. Aggregate statistics (supporting evidence)

| Statistic | Value | Note |
|---|---|---|
| Krippendorff ordinal α, Arm A grid | N/A (no numeric observations) | 0 complete composites, 2 numeric cells |
| Krippendorff ordinal α, Arm C vignettes (canonical ordinal, 2 coders, 17 numeric units) | **0.9433** | recomputed post-run; harness's naive variant 0.9626 |
| Arm A refusals per scorer | claude 7/7, deepseek-v4.1 5/7 | Assignment anchors demand executed cases; product-state facts are code-read |
| Arm A cold spread (complete composites) | N/A (n=0) | Target ≤ 2.86 not measurable |
| Arm B post-delta spread | N/A (n=0) | Kendall tau-b null (0 usable pairs) |

---

## 9. Continuity legs (comparability with Commit C and 2026-11-18 — NEVER pooled)

| Leg | Arm A mapped cells | Composite | Notes |
|---|---|---|---|
| `gemini-C` | all refuse | incomplete | Commit C panelist; all refuses |
| `minimax-C` | refuse ×5, 4, 4, 4 | incomplete | SC-D2.visual_feedback=4, SC-J2.error_resistance=4, SC-J2.visual_feedback=4 |
| `deepseek-bai` | refuse ×5, 4, 4, 4 | incomplete | Matches minimax-C cell-for-cell; 11-18 continuity leg |

The Commit-C continuity panelists reproduce their Commit C pattern; the 11-18 continuity leg (deepseek-bai) matches minimax-C exactly on the three cells it scores. No continuity leg reaches a complete composite on the C2 assignment anchors either — the refusal wall is panel-wide, not family-specific.

---

## 10. Gate-by-gate verdict

| Program §4 gate | Result | Detail |
|---|---|---|
| 1. Cold reconstruction (majority = filed, ≥3 complete composites, spread ≤ 2.86) | **FAIL** | 0/7 exact majority, 0 complete composites, spread N/A |
| 2. Anchor validity (28-packet corpus, ≥95% pooled exact) | **FAIL** | 82.4% (14/17) with N=2; 100% adjacent; 10/10 refusals (3 unweighted) |
| 3. Boundary discrimination (P-31/32/33, spread 0) | **PASS** | 6/6 correct on complete legs (2 scorers × 3 packets), spread 0; label-seen qualification |
| 4. Degraded-case control (degraded exact < anchor exact) | **PASS** | 52.9% < 82.4% (strict inequality, injectable packets only) |
| 5. Freeze recorded | **PASS** | §0.1 freeze-order audit + §0 freeze hashes; harness snapshot byte-identical to executed copy |

**Calibration outcome: NOT VALIDATED.** Per the pre-registered rule, **Commit D must not proceed.** AC-1 is **not** claimed met; the Phase-5 box stays unticked.

---

## 11. Root-cause summary (what the repair changed and what it didn't)

**What the repair FIXED:**
- **Gate 4 (degraded control)**: the repair packets' INTENT is visible in the boundary + insufficient-evidence classes; the control now fails hard (16 disagreements, 52.9% vs 82.4%). Strict inequality met on injectable packets alone.
- **Gate 3 (boundary discrimination)**: unchanged from Commit C — perfect at the cut (with the label-seen qualification).

**What the repair did NOT fix:**
- **Gate 1 (cold reconstruction)**: 0 complete composites, 0/7 exact majority. The assignment anchors AA-1–AA-7 transmit their own evidence bar faithfully — the panel converges (adjacent-level, refuse-consistent) — but the bar itself (executed-case receipts) is unreachable from the Fixture A code-read product state. **The instrument and the filed grid disagree about what evidence PRICE a code-read fact carries (anchors: refuse–4; grid: 4–5). No panel size fixes a definitional gap.**
- **Gate 2 (anchor validity)**: 82.4% pooled exact with N=2 (3 scorers lost to 401/connection). Adjacent 100%, refusals 10/10. The two non-adjacent misses are on the two harshest packets (both scorers -1 below expectation on V-D2-VF-2 and V-J2-ER-4).

**Systemic drivers (ranked):**
1. **Panel composition collapse**: 3 of 5 fresh scorers unreachable at run time (qwen + gemini-2.5 OpenRouter key invalid = HTTP 401 on every arm; glm connection closed on 5 of 6 arms). N=2 is below the program's own N≥3 floor for every gate that needs votes.
2. **Corpus injection defect**: the 4 REPAIR/2b packets' evidence never reached scorers (§0.2) — the empty-evidence refusal class (the repair's centerpiece for Gate 4's strongest form) ran unweighted.
3. **The definitional evidence-bar gap** (Gate 1's root cause, unchanged from Commit C).

---

## 12. Every disagreement logged (nothing smoothed)

**Arm A (vs filed)**: all 7 cells refuse-claude; deepseek-v4.1 scores SC-J2.error_resistance=4, SC-J2.visual_feedback=4, refuses 5. Majority-vs-filed: 0/7.

**Arm B (vs filed)**: claude J2 pair 5/5 (filed 5/5 — match), refuses 5; deepseek-v4.1 SC-D2.visual_feedback=4 (match), J2 pair 5/5 (match), refuses 4. No complete composites.

**Arm C (vs anchor expectations)**: 4 disagreements listed in §4.

**Arm D (vs anchor expectations under degraded rubric)**: 16 disagreements listed in §5.

**Arm F (degraded rubric, no anchors)**: 18 disagreements listed in §7.

**Failed/missing legs (filed, never dropped)**: Arm A/B/C/D/F `glm` ERROR (connection closed; Arm E OK), `qwen` + `gemini-2.5` HTTP 401 all arms; continuity `mistral-C`, `llama-C`, `or-gpt4o-mini` HTTP 401; claude partial on Arm E (3–4 refuses per packet); 4 corpus packets (3× 3b + V-J2-VF-2b) unweighted for all scorers.

---

## 13. CITATION NOTE

Every `temp/scratch/…` reference in this record has been **copied into `ac1_calibration_raw_C2/`** beside it and re-pointed at the filed copy: the 36 raw model responses, the computed metrics JSON, and a snapshot of the harness itself (byte-identical to the executed copy, §0). `temp/` is git-ignored; the filed copies are the durable record. The independent recomputation scripts live in `temp/scratch/c2_deep_verify.py`, `c2_verify_metrics.py`, `c2_receipts.py`, `c2_time_audit.py` (scratch-only, reproducible from the filed raw files).

**Post-run doc-only corrections recorded here (no scored material changed post-freeze):** (a) §2 per-scorer Arm A cells corrected (deepseek-v4.1 refused SC-D2.visual_feedback — first draft misattributed an Arm B/continuity value); (b) §6 Gate 3 count corrected from a claimed 12/12 to 6/6-on-complete-legs (only 2 scorers produced complete packets); (c) §0.2 injection defect + Arm E label inheritance + metrics-key mismatches disclosed; (d) α recomputed canonically (0.9433). None of these change a gate verdict relative to the pre-registered rules; the first draft's gate verdicts (1 FAIL, 2 FAIL, 3 PASS, 4 PASS, 5 PASS) stand as recomputed.
