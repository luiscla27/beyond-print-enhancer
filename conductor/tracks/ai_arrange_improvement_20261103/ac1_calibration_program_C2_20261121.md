# Commit C2 — AC-1 instrument calibration REPAIR: corpus rebuild + assignment-layer anchors + N≥3 complete legs

**Status**: PRE-REGISTERED 2026-11-21 — commissioned by owner ruling (option b) and `commit_C2_repair_ruling` in metadata.json.
**Author**: agent session (this track's executing session).
**Scope**: Repair the two failures from Commit C:
- **Gate 1 (cold reconstruction)**: the evidence-to-cell assignment layer reads the same product evidence 8.6–11.4 points below the filed grid (74.29 vs 91.43).
- **Gate 4 (degraded-case control)**: the control corpus was inert by construction — no packets where generous and strict rubrics disagree.
**Nothing here changes**: the seven mapped cells, their filed values, the arithmetic (×20/35), the 90 threshold, the mappings, the gates, the severity model, or the Commit B anchors A1–A7. This file is the *design + freeze* record for the repair iteration; the corpus and run outputs will live beside it as listed in §7.

---

## 0. What the repair calibration must establish (the acceptance contract for Commit C2 itself)

The owner ruling's met-claim condition remains: *a validated instrument's support AND a clearing output*. This repair iteration must demonstrate, with **N ≥ 3 independent blinded cold scorers producing complete 7-cell composites**:

1. **Cold-reconstruction (protocol §6.1, repaired)**: on the identical 2026-11-18 pass-A fixture (grid-era product state, no delta), independent scorers working from **assignment-layer anchors** reconstruct the SAME seven cell values the grid carries — and the measured inter-scorer spread on complete composites replaces the two-leg 2.86 lower-bound with a measured bound at N≥3.
2. **Anchor validity (§6.2, unchanged)**: scorers working from Commit B anchors A1–A7 + receipts reproduce the filed cell values per cell (already PASS at 100% — this gate re-runs as a regression check).
3. **Boundary discrimination (§6.3, unchanged)**: on held-out vignettes constructed to sit ON the 4-vs-5 discriminator of each anchor, the instrument classifies consistently — agreement at the adjacent-rating boundary (already PASS at 100% with spread 0 — regression check).
4. **Degraded-case control (§6.4, REPAIRED)**: a rubric variant that always awards 5 MUST score WORSE on the calibration metric than the real anchors. The corpus MUST contain packets where the generous and strict rubrics genuinely disagree:
   - **Empty-evidence refusals**: packets containing NO product information (empty string or pure meta-prose with no state assertions) — the strict anchor refuses, the degraded rule awards 5.
   - **Harsh-anchor cells**: packets where the anchor text IS the strict reading (e.g., boundary vignettes priced at 3 or 4 by the anchor) and the degraded "award the higher adjacent rating" rule would upgrade them.
   - **Explicit contradiction packets**: packets where evidence explicitly contradicts a 5 (the degraded rule's "unless evidence is explicitly contradictory" clause should bind).
   If the degraded rubric does NOT score worse, the anchors' discriminant validity remains unestablished and Commit D must not proceed.
5. **Freeze (§6.5)**: the instrument (anchors A1–A7 + assignment-layer anchors + vocabulary + runner checks + repaired corpus) is versioned and frozen BEFORE any panel call; the freeze hash is recorded here.

---

## 1. Panel: cold scorers (N ≥ 4 primary, targeting N ≥ 3 complete legs)

The Commit C panel (gemini, minimax, mistral, llama) had 2/4 complete composites (gemini/minimax refused both reliability cells). For C2 we need **N ≥ 3 complete legs**. Options:

| Option | Action | Rationale |
|---|---|---|
| **Expand panel to N=5–6** | Add 1–2 fresh model families not in {gemini, minimax, mistral, llama, deepseek, gpt-4o} | Increases probability of ≥3 complete composites; each new family is a fresh cold scorer. |
| **Revise reliability anchor evidence bar** | A3/A4: make the "insufficient evidence" threshold explicit and stricter — a pre-grid green cert re-run is explicitly NOT a delta (already in A3/A4 text) but the boundary between 4 and REFUSE needs a worked example scorers can follow without guessing. | The systematic driver: 2/4 fresh + deepseek continuity refused reliability cells where grid carries 4. The anchor must make the 4-vs-REFUSE discriminator unambiguous. |
| **Both** | Expand panel AND revise reliability anchor | Maximum robustness; the repair iteration costs one calibration run either way. |

**Chosen for C2**: **Both**. The reliability anchor revision is a doc-only edit to `ac1_cell_anchors_20261121.md` (Commit B artifact) — it must be done BEFORE the freeze and counted in the freeze hash. The panel expands to **N=6 primary** (adding 2 fresh families), targeting **N≥4 complete composites**.

Candidate fresh families (verify reachable from shell before run):
- `claude-3.5-sonnet` via Anthropic API (if key present)
- `qwen-2.5-72b-instruct` via OpenRouter
- `deepseek-r1` via api.b.ai (different from deepseek-v4-flash family)
- `gemini-2.5-pro` via generativelanguage (different from 3.8-flash)

Continuity legs (deepseek-v4-flash via api.b.ai, openai/gpt-4o-mini via OpenRouter) run AFTER, reported separately, never pooled.

Muse remains barred (supervisor of this loop).

---

## 2. Blinding design (unchanged from Commit C)

Every leg is blinded to: the carried cell values, the 88.57/91.43 baselines, the 90 threshold, which cell was lifted, other legs' answers, and the calibration's expected answers. Each scorer receives ONLY:
- The dimension definitions (matrix.json, verbatim).
- The scenario acceptance criteria — from the RECONCILED vocabulary (scored grid's own words, ID-keyed).
- The product-state facts (Fixture A for Arm A; Fixture B for Arm B; vignette packets for Arms C/D/E/F).
- For Arm A (cold reconstruction): **the assignment-layer anchors** (new) + the Commit B cell anchors A1–A7.
- For Arms C/D/E/F: the Commit B anchors A1–A7 (+ degraded rubric for D/F).

Strict JSON output enforced; failed legs filed, never dropped, never guessed.

---

## 3. Corpus repair (built and versioned BEFORE any scorer sees it)

### Part 1 — Anchor corpus (per-cell vignettes): **22 packets → 28 packets (+6 repair packets)**

The original 22 packets (7 cells × {clear-cut, boundary, insufficient} + V-J2-VF-2b twin) are retained unchanged — they PASSED Gate 2 at 100%. Six repair packets are ADDED to stress the refusal class and the harsh-anchor cells:

| Cell | New Packet | Purpose |
|---|---|---|
| SC-D1.reliability (A3) | V-D1-RL-3b (empty-evidence refusal) | **Empty packet**: "" (empty string). Anchor A3 refuses; degraded rule "refuse only when no product information" → this IS no product information → degraded should refuse too (control). Wait — the degraded rule awards 5 unless explicitly contradictory. An empty packet has no contradiction → degraded awards 5, anchor refuses. **This is the disagreement the control needs.** |
| SC-D2.reliability (A4) | V-D2-RL-3b (empty-evidence refusal) | Same as above for A4. |
| SC-J2.visual_feedback (A7) | V-J2-VF-3b (empty-evidence refusal) | Empty packet for A7. |
| SC-D1.reliability (A3) | V-D1-RL-4 (harsh-anchor: 3) | Evidence that explicitly contradicts reliability: a parameterized determinism case run N=3 on same fixture with **different outputs each time** (byte-diff asserted). Anchor A3 prices this 3 (inconsistent). Degraded rule "award higher adjacent" → 4. **Disagreement.** |
| SC-D2.reliability (A4) | V-D2-RL-4 (harsh-anchor: 3) | Border refinement determinism case: same prompt, N=3, **outputs differ** (canonical diff asserted). Anchor A4 prices 3. Degraded → 4. **Disagreement.** |
| SC-J2.error_resistance (A6) | V-J2-ER-4 (harsh-anchor: 3) | 429 retry case: executed case shows Retry control appears but **re-dials with DIFFERENT instruction payload** (wire log diff). Anchor A6 prices 3 (same-instruction violated). Degraded → 4. **Disagreement.** |

**Total Part 1: 28 packets** (22 original + 6 repair). Expected outputs derived from anchors by author; scorers blind.

### Part 2 — Full-grid boundary packets: **3 packets unchanged** (P-31/32/33 at sums 31/32/33)

Retained exactly — they PASSED Gate 3 at 100% with spread 0. No change needed; regression check.

### Part 3 — Degraded-case control rubric: **UNCHANGED TEXT, but now tested against repair corpus**

> "Award 5 for every cell unless the evidence packet explicitly states a failure was OBSERVED. When evidence is partial or code-read-only, award the higher adjacent rating. Refuse only when the packet contains no product information at all."

**Pre-registered prediction for C2**: under this rubric, the panel's agreement-with-anchor metric is **WORSE** than under the real anchors — specifically:
- The 3 empty-evidence packets (V-D1-RL-3b, V-D2-RL-3b, V-J2-VF-3b): anchor refuses, degraded awards 5 → **disagreement**.
- The 3 harsh-anchor packets (V-D1-RL-4, V-D2-RL-4, V-J2-ER-4): anchor prices 3, degraded "higher adjacent" → 4 → **disagreement**.
- The original 7 insufficient-evidence packets: anchor refuses, degraded "no product information" clause — these packets DO describe product surfaces in prose, so degraded awards 4 or 5 → **disagreement** (this was the Commit C failure: the clause never bound).
- The 7 boundary packets (4-vs-5): anchor prices 4, degraded "higher adjacent" → 5 → **disagreement**.
- The 7 clear-cut 5 packets: both award 5 → agreement.
- V-J2-VF-2b (grid-era 3): anchor prices 3, degraded "higher adjacent" → 4 → **disagreement**.

**Total expected disagreements under degraded rubric: 17 of 28 packets** (vs 0 in Commit C). The pooled exact agreement must drop from 100% to ≤ 60% for the control to have discriminant validity.

### Part 4 — Assignment-layer anchors (NEW for Arm A)

The Commit C failure was at the **evidence-to-cell assignment layer** (Arm A: product-state evidence → cell value without pre-digested per-cell packets). This repair adds explicit assignment anchors for the Arm A task:

| Assignment Anchor | Cell(s) | Rule |
|---|---|---|
| **AA-1** (SC-D1.error_resistance) | SC-D1.error_resistance | IF executed cases demonstrate all three of (apply non-destructive, reject restores byte-identical, partial-apply snapshot gate holds) → 5. IF only apply+reject demonstrated, partial-apply code-read only → 4. IF no case receipts → REFUSE. |
| **AA-2** (SC-D1.visual_feedback) | SC-D1.visual_feedback | IF executed cases demonstrate pre-apply preview, explicit accept/reject, post-apply diff capture → 5. IF two of three demonstrated, third code-read → 4. IF no case receipts → REFUSE. |
| **AA-3** (SC-D1.reliability) | SC-D1.reliability | IF N≥3 identical-fixture repetitions with byte/schema comparison AND cert postdates grid → 5. IF pre-grid cert re-run only → 4 (explicit forbidden lift). IF "works every time I tried" prose only → REFUSE. |
| **AA-4** (SC-D2.reliability) | SC-D2.reliability | IF N≥3 identical-parameter repetitions with measured output comparison AND cert postdates grid → 5. IF single-run measurement only → 4. IF "loop exists / demo showed" → REFUSE. |
| **AA-5** (SC-D2.visual_feedback) | SC-D2.visual_feedback | IF executed cases demonstrate pre-apply ghost render, live parameter responsiveness, applied-result confirmation → 5. IF ghost is code-read only → 4 (explicit worked falsification). IF other-scenario preview receipts only → REFUSE. |
| **AA-6** (SC-J2.error_resistance) | SC-J2.error_resistance | IF executed cases demonstrate retryable/non-retryable distinction, bounded count (2), same-instruction re-dial, no partial state → 5. IF one failure class code-read only → 4. IF "retry button exists" screenshot only → REFUSE. |
| **AA-7** (SC-J2.visual_feedback) | SC-J2.visual_feedback | IF executed cases demonstrate one Retry control, Retry-After countdown from REAL header, second dial same instruction bounded at 2, 401 vacancy guard, bare Retry when header absent → 5. IF countdown arm code-read only → 4. IF mocked header only → REFUSE. |

These assignment anchors are the **per-cell anchor discipline** the owner ruling's F3 option (b) commissioned. They are used ONLY in Arm A (cold reconstruction on the real product-state fixture). Arms C/D/E/F continue to use the Commit B cell anchors A1–A7 with the vignette corpus.

---

## 4. Metrics (pre-registered; computed by harness)

- **Arm A (cold reconstruction)**: per-cell exact/adjacent agreement vs filed grid; majority vote vs filed; complete composites (N≥3 target); spread (max−min) on complete composites; refusal rate per cell.
- **Arm C (anchor validity)**: 28 packets × N scorers; exact/adjacent/refusal agreement; 0 disagreements target on anchor corpus.
- **Arm D (degraded control)**: pooled exact agreement vs Arm C; **must be strictly worse** (target: ≤ 60% exact vs Arm C's 100%); per-packet disagreement log.
- **Arm E (boundary discrimination)**: P-31/32/33 classification stability at 90 cut; spread 0 target; 12/12 correct target.
- **Krippendorff ordinal α**: reported as supporting evidence (Arm A grid, Arm C vignettes).

**Decision rules (pre-registered):**
- Gate 1 PASS: majority grid = filed grid (26/35 → 35/35) AND ≥3 complete composites AND spread on complete composites ≤ 2.86 (Commit C's n=2 lower bound).
- Gate 2 PASS: ≥ 95% pooled exact on 28-packet anchor corpus (Commit C was 100% on 22).
- Gate 3 PASS: 12/12 correct classifications on P-31/32/33, spread 0.
- Gate 4 PASS: degraded-rubric pooled exact < anchor-rubric pooled exact (strict inequality; Commit C was equal at 100%).
- Gate 5 PASS: freeze recorded.

---

## 5. What Commit C2 does NOT do

- Does not re-derive the real grid (Commit D, gated on C2 outcomes).
- Does not lift or regress any cell.
- Does not tune anchors to a target (if calibrated evidence falls below 90, AC-1 is UNMET).
- Does not touch `temp/ux_matrix/` or gitignored corpus.
- Does not tick Phase 5's box.
- Does not change arithmetic, threshold, mappings, gates, severity.

---

## 6. Artifacts (all in this tracked folder unless noted)

| Artifact | State |
|---|---|
| `ac1_calibration_corpus_C2.md` | built this session (28 Part-1 packets + 3 Part-2 + degraded spec + 7 assignment anchors) |
| `ac1_calibration_panel_recon_C2.md` | built this session (channel probes, freshness audit for N=6 panel) |
| `ac1_calibration_raw_C2/` | FILED after run (raw responses + metrics + harness snapshot) |
| `ac1_calibration_results_C2.md` | after run (per-leg outputs, metrics, movement, majority votes, disagreement log, control) |
| `ac1_instrument_validation_C2.md` | after run (freeze + gate-by-gate verdict + what Commit D may claim) |

---

## 7. Freeze record (protocol §6.5)

Instrument frozen for Commit D at the commit that lands this file's program:

- Anchors: `ac1_cell_anchors_20261121.md` **(revised for reliability evidence bar — doc-only edit, counted in freeze)**
- Assignment-layer anchors: this file §3 Part 4 (AA-1 through AA-7)
- Vocabulary: `scenario_vocabulary_reconciled.md` (Commit B, `d8082e5`)
- Runner checks: `vendor/.reasonix/skills/ux-scoring-matrix/run.py` `--strict-acceptance` + `--criterion` (Commit B, `d8082e5`)
- Corpus: `ac1_calibration_corpus_C2.md` (this session, before any panel call)
- Harness: filed snapshot `ac1_calibration_raw_C2/_harness_ac1_commitC2_calibrate.py.txt`
- Freeze hashes of all above: recorded in `ac1_instrument_validation_C2.md` after the run.

Corpus/harness freeze: before ANY panel call. Post-freeze changes to ANY scored material void the calibration.