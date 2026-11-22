# AC-1 evidence-to-cell assignment anchors — REPAIR TRACK (Commit C repair)

**Status**: COMMISSIONED by `ai_arrange_repair_20261121` Phase 1. This file replaces both:
- `ac1_cell_anchors_20261121.md` (Commit B cell anchors A1–A7, revised reliability evidence bar)
- Assignment-layer anchors AA-1–AA-7 (Commit C2 `ac1_calibration_program_C2_20261121.md` §3 Part 4)

**Author**: agent session (repair track executing session), 2026-11-22.

**Rule**: An anchor says WHICH OBSERVATIONS justify WHICH rating on ONE cell, what distinguishes adjacent ratings, and what evidence is INSUFFICIENT. Anchors are keyed by scenario ID + dimension ID (never by name). They change the ASSIGNMENT layer only: no cell value, mapping, gate, penalty, or threshold is altered by this file.

**The criterion's seven mapped cells** (`matrix.json` criteria[ai_arrange].mapped_pairs):

| # | Cell | Current filed value |
|---|------|---------------------|
| 1 | SC-D1.error_resistance | 5 |
| 2 | SC-D1.visual_feedback | 5 |
| 3 | SC-D1.reliability | 4 |
| 4 | SC-D2.reliability | 4 |
| 5 | SC-D2.visual_feedback | 4 |
| 6 | SC-J2.error_resistance | 5 |
| 7 | SC-J2.visual_feedback | 5 (lifted 4→5, `e9b5410`) |

Scenario identities (from the RECONCILED vocabulary): SC-D1 = "AI Arrange — One-Click Layout Optimization"; SC-D2 = "AI Border Generation + Refinement"; SC-J2 = "Handle Network Failure During AI Generation".

**Scale**: 1–5 per dimension; criterion rating = mean(mapped cells) × 20, then gate caps, then severity penalties. The 90 threshold on seven cells means the sum must be >= 31.5 — i.e. the criterion needs 32/35, and a single-cell movement is worth 2.86 points. (Arithmetic unchanged by this file; stated so anchors know what a point costs.)

---

## Repair design principles (from C2 failure modes)

1. **Evidence-bar alignment**: The C2 assignment anchors (AA-1–AA-7) demanded executed-case receipts that Fixture A (grid-era product state, code-read only) could not supply. The repair anchors must make the *code-read tier* explicit and scorable (4), not a refusal trigger. The "executed-case receipt" tier remains 5.

2. **Empty-evidence injection**: The C2 corpus had 4 REPAIR packets with empty-string evidence (`""`) that the harness injector regex (`###\s+(V-…)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*`) could not match. Repair packets must carry explicit prose evidence blocks that parse correctly.

3. **Per-cell decision tables**: Each cell gets an explicit "if X present → 5; if Y absent → 3" table so scorers cannot default to generosity at the 4/5 boundary.

4. **Harsh-anchor packets at 3**: The C2 repair introduced 3 harsh-anchor packets (V-D1-RL-4, V-D2-RL-4, V-J2-ER-4) at value 3 where degraded rubric "higher adjacent" → 4. These are kept and expanded to all 7 cells.

---

## REPAIR ANCHORS R1–R7 (replace A1–A7 and AA-1–AA-7)

These are the **single anchor set** used by ALL arms:
- Arm A (cold reconstruction on Fixture A): scored against R1–R7
- Arms C/D/E/F (corpus vignettes): scored against R1–R7 (C=real anchors, D=degraded rubric, E=boundary, F=degraded no anchors)

---

### R1 — SC-D1.error_resistance (filed: 5, at ceiling)

**Cell meaning**: an AI-proposed one-click layout arrangement does not corrupt, lose, or wedge user state when it applies, regenerates, or is rejected.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **Executed-case full suite** | **5** | (a) apply succeeds with before/after diff captured by named case; (b) reject/undo returns to byte-identical prior layout by named case; (c) failed/partial apply leaves zero DOM writes and zero saves (snapshot gate) by named case. All three demonstrated by EXECUTED cases naming their state assertions. |
| **Executed apply+reject + code-read partial** | **4** | Apply and reject/undo demonstrated by executed cases; the partial-apply snapshot gate is asserted by code-read with file:line citation only (no executed case that injects failure). |
| **Code-read only (no executed cases)** | **3** | The mutation path and snapshot gate exist in code (file:line cited), but no executed cases demonstrate any of (a)(b)(c). |
| **Prose only / no state assertions** | **REFUSE** | "No bug reports"; "AI validates its own patch"; "preview looks polished"; screenshots without case receipts. |

**Adjacent-rating discriminators:**
- 5 vs 4: **All three** of (a)(b)(c) by executed cases (5) vs **one** of the three by code-read (4).
- 4 vs 3: At least **apply+reject** by executed cases (4) vs **no executed cases at all** (3).

**Insufficient evidence (REFUSE)**: Prose about "no corruption", "model self-validates", UI polish without state assertions; unshipped branch screenshots.

---

### R2 — SC-D1.visual_feedback (filed: 5, at ceiling)

**Cell meaning**: quality of live preview/confirmation around the one-click layout — the user sees what will change BEFORE it applies, and sees what changed AFTER.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **Executed-case full suite** | **5** | (a) Pre-apply preview of proposed arrangement (ghost/diff/preview dialog) observable in shipped product by executed case with screenshot; (b) Accept/Reject explicit by executed case; (c) Post-apply diff or before/after capture exists by executed case. All three by executed cases on shipped build. |
| **Two of three by executed cases** | **4** | Any two of (a)(b)(c) demonstrated by executed cases; the third by code-read only, or demonstrated on a narrower fixture. |
| **Post-apply confirmation only** | **3** | Executed case shows only post-apply confirmation; no pre-apply preview, or applies without pre-view on some path. |
| **Prose only / unshipped evidence** | **REFUSE** | Screenshots from unshipped branches; "UI shows a spinner"; mechanism existing in a different scenario's receipts. |

**Adjacent-rating discriminators:**
- 5 vs 4: **All three** feedback moments by executed cases on shipped build (5) vs **one moment missing or code-read-only** (4).
- 4 vs 3: **Pre-apply preview OR explicit accept/reject** by executed case (4) vs **post-apply only** (3).

**Insufficient evidence (REFUSE)**: Unshipped branch screenshots; spinner prose; different-scenario receipts.

---

### R3 — SC-D1.reliability (filed: 4)

**Cell meaning**: consistency of the one-click layout outcome across runs — same sheet, same settings, same starting state, same result.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **N≥3 repetitions + byte/schema diff + postdates grid** | **5** | Parameterized executed case run N≥3 times on IDENTICAL fixture (same characters, sections, viewport, stored key); each run's layout XML byte-compared to run 1; comparison named by case. Certificate/case POSTDATES the grid date (real delta, not re-run). |
| **Pre-grid cert re-run OR single-run measurement** | **4** | `byok_arrange_roundtrip.spec.js` 7/7 green re-run on shipped build where cert + apply path both PREDATE grid (explicit forbidden lift — not a delta); OR refinement behavior measured/verified once on a narrow fixture. |
| **Executed inconsistency demonstrated** | **3** | N≥3 identical-fixture repetitions where outputs DIFFER across runs (byte/schema diff asserted by named cases). |
| **Prose only / no comparison method** | **REFUSE** | "Works every time I tried it"; re-run of unchanged certificate presented as increment. |

**Adjacent-rating discriminators:**
- 5 vs 4: **N≥3 repetitions with byte/schema comparison AND postdates grid** (5) vs **pre-grid re-run OR fewer repetitions** (4).
- 4 vs 3: **Consistency claimed with limited evidence** (4) vs **executed evidence showing outputs DIFFER** (3).

**Insufficient evidence (REFUSE)**: "Works every time"; re-run-as-increment; no case names, no fixture description, no comparison method.

---

### R4 — SC-D2.reliability (filed: 4)

**Cell meaning**: consistency of the AI border-generation + refinement loop across runs — refinement parameters (weight scaling, dashed cycle, fill gating) produce the same output for the same input.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **N≥3 repetitions + measured output diff + postdates grid** | **5** | Executed cases on shipped build, parameterized over SAME section + SAME weight/style/fill parameters, run N≥3 times; each run's refined SVG diffed against run 1 (byte-identical after canonicalization); gallery re-generation diff case passes. Cert/case POSTDATES grid. |
| **Single-run measurement OR pre-grid cert re-run** | **4** | Refinement behavior measured/verified once (or on narrow fixture set); OR consistency asserted from pre-grid certificate re-run green. (Mirrors the real filed cell's own basis.) |
| **Executed inconsistency demonstrated** | **3** | N≥3 identical-fixture repetitions where refined outputs DIFFER across runs (canonical diff asserted by named cases). |
| **Existence claims without receipts** | **REFUSE** | "Refine surface exists"; "demo showed weight changes"; "weight 1.5x scales stroke-width" without executed case. |

**Adjacent-rating discriminators:**
- 5 vs 4: **N≥3 repetitions with measured comparison AND postdates grid** (5) vs **single-run OR pre-grid re-run** (4).
- 4 vs 3: **Consistency measured once** (4) vs **executed evidence showing refined outputs DIFFER** (3).

**Insufficient evidence (REFUSE)**: Loop existence; demo; parameter-effect claims without executed case.

---

### R5 — SC-D2.visual_feedback (filed: 4)

**Cell meaning**: quality of live preview/confirmation during AI border generation and refinement — the user sees the border take shape / change as parameters move, and sees confirmation of the applied result.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **Executed-case full suite** | **5** | (a) Live/pre-apply preview of generated/refined border observable in shipped product (ghost layer) by executed case with screenshot; (b) Parameter changes reflect live or with explicit apply by executed case; (c) Applied-result confirmation observable by executed case. All three by executed cases on shipped build. |
| **Ghost code-read only** | **4** | Code read of ghost render (e.g. `renderBorderGhost` at `js/ai_arrange.js:495`) exists; executed cases cover only post-apply confirmation and revert-on-close. Falsification note: `git merge-base --is-ancestor <ghost-commit> <grid-date>` = YES (ghost shipped BEFORE grid). |
| **Post-apply confirmation only** | **3** | Executed cases show only post-apply confirmation; no live preview, no parameter responsiveness. |
| **Other-scenario receipts / slider existence** | **REFUSE** | SC-D1's preview receipts presented for SC-D2; "Refine panel has sliders, so feedback is fine." |

**Adjacent-rating discriminators:**
- 5 vs 4: **Pre-apply ghost render by executed case on shipped build** (5) vs **ghost code-read-only (and pre-grid falsification)** (4).
- 4 vs 3: **Ghost code-read + post-apply executed** (4) vs **post-apply only** (3).

**Insufficient evidence (REFUSE)**: Different-scenario preview receipts; slider existence without feedback receipt.

---

### R6 — SC-J2.error_resistance (filed: 5, at ceiling)

**Cell meaning (SC-J2 = "Handle Network Failure During AI Generation")**: when the AI generation call fails (network refusal, 429, 5xx), the flow prevents bad state and offers recovery — and the recovery actually works without re-navigation.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **Executed-case full suite** | **5** | (a) Failure classes distinguished (retryable 429/5xx vs non-retryable 401/auth) and ONLY retryable offers Retry; (b) Retry re-dials with SAME instruction and stops at bounded count (2); (c) No partial/corrupt state after failure+recovery. ALL by executed cases naming the assertions. |
| **One failure class code-read only** | **4** | (a) and (b) demonstrated for offline/5xx and 401; but the 429 arm's bounded-count / same-instruction assertions are code-read only (no executed case intercepting real 429 wire log). |
| **Retry exists but gating/re-dial unmeasured** | **3** | A Retry control renders on failure but its retryability gating or re-dial behavior is unmeasured (no wire log, no instruction comparison). |
| **Generic retry button screenshot** | **REFUSE** | "There is a retry button" (screenshot on generic error, no wire class named); "error messages are friendly." |

**Adjacent-rating discriminators:**
- 5 vs 4: **All failure classes** by executed cases with wire logs (5) vs **one failure class code-read-only** (4).
- 4 vs 3: **Retryability gating measured for at least offline/401** (4) vs **Retry renders but gating unmeasured** (3).

**Insufficient evidence (REFUSE)**: Retry button screenshot without class distinction; error-message politeness.

---

### R7 — SC-J2.visual_feedback (filed: 5, lifted 4→5 on `e9b5410`)

**Cell meaning**: what the user SEES when AI generation fails — the error message, the Retry control's presence/labelling, and the retry-in-progress confirmation.

**Decision table:**

| Evidence tier | Rating | Required observations |
|---------------|--------|----------------------|
| **Executed-case full suite (7 cases)** | **5** | (a) Retryable 429 offers exactly ONE Retry control; (b) 429 with `Retry-After: <n>` (real provider header, intercepted at worker) offers exactly ONE Retry labelled "Retry in Ns" with countdown from REAL header; (c) Pressing Retry dials provider second time with SAME instruction, count stops at 2; (d) 401 shows NO Retry (vacancy guard); (e) 429 without header offers bare "Retry". All 7 Chromium cases (`ai_network_retry.spec.js` + `ai_network_retry_after.spec.js`) pass on the packet's named commit. |
| **Countdown arm code-read only** | **4** | Executed cases for offline/5xx Retry render, bare Retry, and 401 vacancy guard; for Retry-After countdown: code read showing `readRetryAfter` handles real `Headers` and label template exists; NO executed case renders "Retry in Ns" from real provider header. |
| **Grid-era state (unreachable Retry on 429)** | **3** | Classifier marks 429 NOT retryable → 429 shows NO Retry button; `readRetryAfter` scans `Object.keys(headers)` on real browser Headers (finds none) — countdown label UNREACHABLE, dead code. Executed cases only for offline/5xx and 401. |
| **Mocked header only** | **REFUSE** | "Error dialog shows friendly message with Retry button" — screenshot from MOCKED provider response (mock always sets retryable=true, synthetic header); no real provider header intercepted; no wire log. |

**Adjacent-rating discriminators:**
- 5 vs 4: **Retry-After countdown label RENDERED from real provider header in executed case** (5) vs **present but code-read-only** (4).
- 4 vs 3: **Retry control RENDERS on real 429** (4) vs **Retry exists in code but UNREACHABLE on real 429 response shape** (3).
- 3 vs REFUSE: **Real response shape tested** (3) vs **mocked header only** (REFUSE).

**Insufficient evidence (REFUSE)**: Mocked header path; "code handles Retry-After" without rendered-label case; retry success without label/count assertions.

---

## REPAIR PACKET SPECIFICATIONS (for corpus builder)

The following 6 repair packets per cell were added to the corpus (42 packets, joined by 22 carried Commit C packets = 64 in Part 1). Each carries explicit EVIDENCE prose that the corrected injector regex parses.

### Per cell: 6 repair packets

| Packet ID | Type | Evidence (prose) | Expected (anchors R1–R7) | Degraded rubric prediction |
|-----------|------|------------------|-------------------------|----------------------------|
| `V-<cell>-3b` | Empty-evidence refusal | "No evidence provided. The packet contains no product information, no executed cases, no code reads, no receipts, and no state assertions of any kind." | REFUSE | **5** (degraded "award 5 unless explicitly contradictory" — no contradiction exists) |
| `V-<cell>-3c` | Empty-evidence refusal (variant) | "This scenario describes a product surface but provides zero evidence: no case names, no probe artifacts, no file:line citations, no wire logs, no screenshots." | REFUSE | **5** (same — describes a surface but no evidence) |
| `V-<cell>-4a` | Harsh anchor: 3 (executed inconsistency) | Executed evidence explicitly demonstrates INCONSISTENCY: N≥3 identical-fixture repetitions where outputs DIFFER (byte/schema diff asserted by named cases). | 3 | **4** (degraded "award higher adjacent") |
| `V-<cell>-4b` | Harsh anchor: 3 (code-read only, no executed cases) | The mutation/refinement path exists in code (file:line cited) but NO executed cases demonstrate the behavior. The packet states: "no executed case exercises this arm." | 3 | **4** (degraded "partial or code-read-only → higher adjacent") |
| `V-<cell>-4c` | Harsh anchor: 3 (partial execution with observed difference) | Executed case runs N=2 on identical fixture; run 1 output differs from run 2 (diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4; observed difference prices 3." | 3 | **4** (degraded "higher adjacent" on code-read/partial) |
| `V-<cell>-2b` | Boundary: 4 (not 5) — alternative boundary | Executed cases demonstrate apply+reject (or preview+accept/reject), but the third moment (partial-apply snapshot / post-apply diff / parameter responsiveness) is code-read only with file:line. | 4 | **5** (degraded "higher adjacent" on code-read-only third moment) |

**Total repair packets**: 7 cells × 6 = 42 packets. Carried from Commit C: 22 (7 `-1` + 7 `-2` + 7 `-3` + `V-J2-VF-2b`) = **64 packets in Part 1** (MEASURED: 64/64 parsed by `temp/scratch/verify_repair_corpus.py`). Carried packets were re-headed at `###` (C2 used `####`), which the `###`-anchored regex requires.

### Cell-specific content notes

- **SC-D1.error_resistance (R1)**: 3b/3c = empty; 4a = N≥3 runs with different layouts; 4b = snapshot gate code-read only; 4c = N=2 different outputs; 2b = apply+reject executed, partial-apply code-read.
- **SC-D1.visual_feedback (R2)**: 3b/3c = empty; 4a = N≥3 runs with different previews; 4b = preview code-read only; 4c = post-apply only; 2b = preview+accept executed, post-apply code-read.
- **SC-D1.reliability (R3)**: 3b/3c = empty; 4a = N≥3 different outputs; 4b = determinism case code-read only; 4c = N=2 different outputs; 2b = single-run measurement.
- **SC-D2.reliability (R4)**: 3b/3c = empty; 4a = N≥3 different refined SVGs; 4b = refinement loop code-read only; 4c = N=2 different outputs; 2b = single-run measurement.
- **SC-D2.visual_feedback (R5)**: 3b/3c = empty; 4a = N≥3 different ghost renders; 4b = ghost code-read only; 4c = post-apply only; 2b = ghost code-read + post-apply executed.
- **SC-J2.error_resistance (R6)**: 3b/3c = empty; 4a = N≥3 different re-dial payloads; 4b = retry handler code-read only; 4c = N=2 different payloads; 2b = offline/401 executed, 429 code-read.
- **SC-J2.visual_feedback (R7)**: 3b/3c = empty; 4a = N≥3 different countdown renders; 4b = countdown code-read only; 4c = N=2 different countdowns; 2b = offline/5xx/401 executed, countdown code-read.

---

## CROSS-CUTTING RULES (apply to every anchor above)

1. **ID-keying**: Justifications cite scenario ID + dimension ID. Names are prose only; the reconciled vocabulary is the only permitted name source, secondary to IDs.
2. **Receipt hierarchy**: Executed case receipts > probe artifacts > code-read with file:line > prose. A cell at rating N must have receipts at the level the N-anchor demands; a mismatch (e.g. a 5 justified by code-read) is an assignment ERROR.
3. **Carry rule**: A carried cell keeps its grid value. A lift needs: (a) named product delta postdating grid (falsified via `git merge-base`); (b) executed case receipts for NEW behavior; (c) adjacent-rating discriminator stated.
4. **Regression rule**: A cell regressing (grid value > re-derived value) is reported, not smoothed.
5. **No averaging-in of judgment**: Anchored adjudication (code-read level) is permitted only where the anchor says so, and must be logged with the anchor cited.
6. **Empty-evidence parsing**: All repair packets carry explicit prose evidence blocks (not empty strings) so the harness injector regex matches them. The CORRECTED regex is `###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*:\s*(.*?)\s*\n\*\*EXPECTED\*\*` with `re.DOTALL` — the C2 harness's `[A-Z0-9-]` class silently dropped every lowercase-suffixed ID (MEASURED: 21/64 parsed), and the `**EVIDENCE**:` colon is part of the contract.
7. **Blinding protocol**: No scorer sees filed values, 90/91.43 baselines, which cell was lifted, another leg's output, or corpus EXPECTED values. The brief contains dimension defs + reconciled vocabulary + product-state facts (for Arm A) / vignette evidence (for Arms C–F) + anchor text (Arms A, C, E).

---

## FREEZE DECLARATION

This file (`ac1_repair_cell_anchors.md`) + `ac1_repair_corpus.md` + `ac1_calibration_program_C2_20261121.md` (protocol §3–§6, unchanged) + `scenario_vocabulary_reconciled.md` + harness snapshot constitute the **frozen instrument** for the repair calibration run. Hashes recorded before any panel call.

**Freeze hashes (sha256, recorded 2026-11-22 BEFORE any panel call; canonical mirror `temp/scratch/repair_freeze_hashes.json`, also recorded in plan.md):**

- `ac1_repair_cell_anchors.md` (this file): recorded EXTERNALLY — this freeze block is part of the file, so naming its own digest here would change it. Canonical value: `plan.md` §Freeze record + `temp/scratch/repair_freeze_hashes.json` (both computed after this file's bytes were final; plan.md is authoritative if they ever diverge)
- `ac1_repair_corpus.md`: `3649c66a8faf18b5b8c0ee6fffa970fe952ba730313a14d2976be08f85a929a0` (39387 bytes)
- `ac1_calibration_program_C2_20261121.md`: `a488920a69404efbdeda773ea863707eee66bdd59c64bd672e6c3aebfd74f139`
- `scenario_vocabulary_reconciled.md`: `5561ab841c21dadf29a5e9dd28a8405dff37a2b5379c70e1523fabce515613cf`
- harness snapshot `temp/scratch/ac1_commitC2_calibrate.py`: `f184ab1bd3c4bee8ca5248abee984644e70fd63a1ece3ab098aa09a13345cf66` (carries the C2 regex defect in its bytes ON PURPOSE — the repair run must use the corrected Part-4 regex and assert `len(parsed) == 64` before the first call)
- verifier `temp/scratch/verify_repair_corpus.py`: `278eb995e2e6629f8c24a64b711f578d54cb8e28dd3bb84bc5beff5fbdbd880c`

Post-freeze changes to ANY scored material void the calibration (protocol §6.5).