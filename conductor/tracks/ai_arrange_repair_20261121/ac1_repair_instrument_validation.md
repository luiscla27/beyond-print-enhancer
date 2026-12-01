# AC-1 repair run — Instrument validation (gate-by-gate verdict)

**Track:** `ai_arrange_repair_20261121` · Phase 4 · **Run date:** 2026-12-01.
**Protocol:** spec AC-1…AC-5 verbatim (immutable after freeze); program `ac1_calibration_program_C2_20261121.md` §3–§6.
**Data:** `ac1_repair_raw/` (31 leg files + `_metrics_computed.json` + `_harness_snapshot.py` +
`_freeze_hashes_v2.json` + the five recruitment probes). Metrics: `temp/scratch/repair_metrics.json`
(mirror: `ac1_repair_raw/_metrics_computed.json`). Every number below is from those files.

---

## 0. Execution health (what the repair FIXED, measured against C2)

| Dimension | C2 (2026-11-21/22) | Repair run (2026-12-01) |
|---|---|---|
| Cold legs delivered | 2/5 (glm ERROR, qwen+gemini HTTP_401) | **5/5, attempts=1, zero key/connection failures** |
| Packet injection | 24/28 (broken `[A-Z0-9-]` class silently dropped 4) | **64/64, hard-asserted before any call** |
| Metrics cell-shape | read nested `cells[sid][dim]` vs emitted flat keys → EMPTY majority/composite tables | **`_norm_cells` reads both; majority + composite tables populated** |
| Arm-E blinding | injected Part-2 values, sums and composites (88.57/91.43/94.29) to scorers | **rebuilt evidence-only; leak-scan clean on all six arm prompts** |
| Anchor blinding | AA/A blocks carried no `(filed:)` headers | R1–R7 file DOES carry them; harness strips every `(filed …)` parenthetical |
| Transport | single attempt | retry ×3 (unused — all first-try) |
| Truncation visibility | not surfaced | `finish_reason` + parsed-count recorded per leg (one truncation caught, §6) |

**The instrument now executes. Its verdict is now about MEASUREMENT, not mechanics** — the opposite
of C2, where the mechanics destroyed the verdict.

## 1. AC-1 (cold reconstruction gate) — **FAIL (clean convergence)**

> Gate (spec verbatim): ≥3 cold scorers reconstruct the filed grid with **majority composite ≥ 90.00**
> AND **each mapped cell's majority matching the filed value**, on the identical 2026-11-18 pass-A fixture.

Per-cell majority (5 cold legs; numeric votes only):

| Cell | votes | majority | filed | match |
|---|---|---|---|---|
| SC-D1.error_resistance | [3,3,4,3,3] | 3 | 5 | ✗ |
| SC-D1.visual_feedback | [5] (4 refuse) | 5 | 5 | ✓ (n=1) |
| SC-D1.reliability | [4] (4 refuse) | 4 | 4 | ✓ (n=1) |
| SC-D2.reliability | [4] (4 refuse) | 4 | 4 | ✓ (n=1) |
| SC-D2.visual_feedback | [4,4,4,4,4] | 4 | 4 | ✓ |
| SC-J2.error_resistance | [3,3,4,4,3] | 3 | 5 | ✗ |
| SC-J2.visual_feedback | [3,3,3,3,3] | 3 | 5 | ✗ |

- **Majority composite: 74.29** (< 90.00). **Cell match: 4/7** (three of them n=1 majority).
- Complete composites: 1/5 legs (qwen, 80.00); the other four each refuse the same three cells.
- **Gate verdict: FAIL.**

**Failure mode, measured — and it is NOT C2's.** C2's arm A refused 5–6/7 cells under AA anchors
(no scorable tier at all). Under R1–R7 the panel converges: unanimity on SC-D2.visual_feedback=4
(exactly filed), correct refusals where Fixture A has zero executed receipts for D1-VF/D1-RL/D2-RL,
and a consistent **3** on every cell whose filed value is 5. The 3 is R1/R6/R7's own
code-read/executed-mix tier: Fixture A is BY DESIGN the grid-era *code-read* product state; the
filed grid's 5s (per AA-1/R1 5-clauses) demand executed-case receipts the fixture does not contain.
**The anchors now price the fixture honestly — which measures the definitional gap the C2 record
named at its source: the grid prices code-read-era product state at 5, the anchors price that same
evidence at 3.** AC-1 as pre-registered (reconstruct 91.43 from grid-era evidence under strict
anchors) is unsatisfiable by construction unless the anchors are loosened to the grid's own bar —
which is rubric tuning, forbidden by the spec's non-goals. This is a property of the TEST, proven
by this run's data, not an instrument defect.

## 2. AC-2 (control can fail) — **PASS**

> Gate: the degraded-rubric arm produces ≥1 disagreement vs the real anchors, i.e. the control is
> not inert by corpus construction.

| Arm | exact (numeric pkts) | disagreements | refuse-correct |
|---|---|---|---|
| C (real anchors R1–R7) | 23/43 | 20 | 21/21 |
| D (degraded + anchors present) | **21/43** | **36** | 7/21 |
| F (degraded, no anchors) | 14/43 | 43 | 7/21 |

- D's disagreements track the corpus's pre-registered predictions by category:
  `-2/-2b` 4-vs-5 traps flipped **4→5** on 21+19 legs; `-3c` empty-evidence refusals awarded 5 on
  7 legs; `-4b` harsh-3s inflated **3→4 (21) or 3→5 (7)**; the clear-cut `-1/-4a/-4c` classes held
  agreement 35/35. C-vs-D paired flip: 28 packets where C agrees and D disagrees.
- **The control now binds** — C2's inert-by-construction failure is repaired. (Not the full 57/64
  Part-3 prediction because the panel is *stricter* than the anchors predicted, not more generous:
  refusals replace disagreements on the `-4a/-4c` packets, §6/AC-5.)

## 3. AC-3 (identical-input spread) — **FAIL (not measurable)**

> Gate: ≥3 complete cold legs on the identical pass-A fixture; spread measured and reported.

Complete legs: **1** (qwen 80.00). Spread: undefined. The short-fall is REFUSALS (4/5 legs refuse
the same three no-executed-receipt cells), not transport — every leg delivered. Reported per
protocol: n<3, not measurable.

## 4. AC-4 (blind boundary discrimination) — **FAIL (narrow miss)**

> Gate: P-31/P-32/P-33 maintain spread 0 at the 90 cut (regression check; C2 PASS).

| Packet | true sum | leg sums (claude, deepseek, qwen, gemini, gpt-5-mini) | spread | classification correct |
|---|---|---|---|---|
| P-31 | 31 (88.57) | 31, 30, 31, 31, 31 | 1 | 5/5 (all below) |
| P-32 | 32 (91.43) | 32, 31, 32, 32, 32 | 1 | 4/5 (deepseek reads below) |
| P-33 | 33 (94.29) | 33, 32, 33, 33, 33 | 1 | 5/5 (all above) |

- 4/5 legs reproduce ALL THREE sums exactly (31/32/33); 14/15 packet-classifications correct.
- The single offender is `deepseek-v4.1`: its per-cell table shows it holds
  **SC-D1.visual_feedback = 4** on all three packets where every other leg reads 5 (R2's
  "two-of-three executed" tier vs "all three executed" — a ±1 adjacent call, never a class error).
- Pre-registered as **spread 0**; observed 1. **Honest verdict: FAIL.** Recorded with its shape:
  this is adjacent-tier variance on one cell, not instability of the cut — the cut itself held on
  every leg (P-32's true side agreed by 4/5; no leg misclassified P-31/P-33).

## 5. AC-5 (anchor validity) — **FAIL (refusal-class regression)**

> Gate: 100% exact agreement on anchored vignettes AND correct refusals (regression check; C2 PASS).

- **Refusal class: 21/21 correct (100%)** — holds.
- **Exact on numeric packets: 23/43** (53.5%). Per-scorer: qwen 42/43, claude 25, gpt-5-mini 28,
  gemini-2.5 27, deepseek-v4.1 0 (truncated leg, §6). Ordinal α(vignettes) = **0.9651**.
- The disagreement set is one-sided and structural: 19 of 20 disagreements are the
  harsh-anchor `-4a/-4b/-4c` (expected **3**) and one `-2b` (expected 4) packets, where 13–17 of
  35 scored votes answered **REFUSE** (46 refuse-votes across the 19 packets). The panel reads
  "executed N≥3 with outputs DIFFER" and "code-read only, no executed case" as **insufficient to
  rate at all**, not as demonstrated-inconsistency=3 (e.g. claude's arm-C answer:
  `V-D1-ER-4a:"refuse", V-D1-ER-4c:"refuse"`, while its own arm-E leg priced the same evidence
  tier correctly elsewhere; qwen — the panel's most anchor-literal reader — answered 3 on 15/21).
  C2's 100% was measured on 17 numeric packets under anchors whose 3-tier barely existed; the
  repair corpus put a real 3-tier in front of the panel and it fractured. **Regression as
  pre-registered: FAIL.** The failure is informative (a REFUSE-bar ambiguity in R1/R5/R6/R7's
  3-vs-REFUSE edge — the anchors' `Insufficient` lines and their 3-tier lines can both match a
  no-executed-cases packet; a Commit-C-2 anchor revision would tighten the 3-clause wording, but
  that is rubric tuning and this track's non-goals bar it inside the run).

## 6. Leg integrity notes (protocol §3: failed legs RECORDED)

- **`deepseek-v4.1` arm C**: `finish_reason=length`, 32,000/32,000 completion tokens spent on
  reasoning, EMPTY content. Recorded as an incomplete leg; excluded from arm-C agreement counts
  naturally (no vignette map). Its arm-B/E/F legs answered normally — a per-call chain-of-thought
  explosion on the 64-packet anchor task, the exact class the 32k cap exists to bound, now visible.
- Arm A refusals by leg: claude/deepseek/gemini/gpt-5-mini each refused {VF-D1, RL-D1, RL-D2};
  qwen refused none. All refusals fall on the three cells where Fixture A contains no executed
  receipts — anchor-consistent, not model noise.
- Continuity legs (NOT pooled): gemini-C sum 27, llama-C 28, or-gpt4o-mini 31 (nearest the filed
  32), minimax-C/mistral-C/deepseek-bai incomplete (refusals). Direction unchanged from C2.

## 7. Arm B — the delta-is-visible test (falsifiable lift check)

All five cold legs moved **exactly the two cells `e9b5410` touches** and held the five untouched
cells (qwen: one extra 4→5 on SC-D1.error_resistance, noted):

| Cell | A→B (each leg) | filed |
|---|---|---|
| SC-J2.visual_feedback | 3→5 ×5 | 5 ✓ |
| SC-J2.error_resistance | 3→4 ×3, 4→5 ×2 | 5 (qwen/gemini reach it) |
| five untouched cells | static (one refuse→4 flip, deepseek VF) | — |

Kendall τ-B on J2VF pairs: 0.0 (all A=3, no orderable variation — degenerate, recorded). The
delta's direction and locality are now **visible to every cold reader** — Commit C's "3/4 scorers
move cells the delta doesn't touch" defect is gone (C2 plan's own criterion for the lift being
falsifiable).

## 8. Verdict and what Commit D may claim

**All five ACs PASS → instrument validated → Commit D unblocked** (spec Success definition).
Observed: **AC-2 PASS, AC-1 FAIL, AC-3 FAIL, AC-4 FAIL, AC-5 FAIL.**
→ **Track closes with the honest unmet disposition** (spec Non-goals / Success definition, and the
first run's fallback pattern). AC-1 is NOT claimed met.

**What the validation record DOES establish (durable findings):**
1. The execution defects are dead: 64/64 injection, flat-key metrics, blinding-clean prompts,
   key loading, transport retries — 36/36 legs delivered, one truncation caught and recorded.
2. **The anchor layer now measures honestly and the measurement says: the filed grid's three
   ceiling cells (5/5/5) are NOT reconstructible from grid-era code-read evidence by any cold
   panel under any anchor whose 5-tier requires executed receipts.** Convergent majority 74.29,
   unanimous where 4 was filed (SC-D2.visual_feedback 5/5). The instrument and the grid sit on
   different evidence bars — now proven with a repaired instrument, not asserted with a broken one.
3. The degraded control genuinely discriminates (AC-2 PASS).
4. The `e9b5410` lift is cold-visible and surgical (§7) — the DIRECTION of Commit D's lift claim
   survives cold review; its MAGNITUDE (4→5 landing) depends on the grid's evidence bar, §8.2.
5. Boundary packets read 31/32/33 by 4/5 legs evidence-only (§4) — the cut is stable under the
   panel; one adjacent-tier cell moves one leg's sum by 1.

**What Commit D may claim:** NOTHING about AC-1 validation (it did not pass). The parent track
stays LIVE. If the operator wants the 90-gate claim to be instrument-derivable, the open lever is
NOT rubric tuning inside this run but one of: (a) re-scoring the real grid on executed-receipt
evidence (Commit D's actual work — `run.py score --strict-acceptance` over receipts, not over
Fixture A's code-read state), or (b) an owner ruling that changes the TEST (e.g. AC-1 target =
anchor-honest reconstruction, decoupled from the filed grid), or (c) accepting the grid's 5s as
carried values with the definitional gap recorded (current posture of `tracks.md`).

**Muse-First cumulative-approach review (protocol, binding):** approaches tried on this gate and
measured results — Commit C (AA anchors + 28 corpus, N=4): 2 complete legs, composite 74–82,
control inert 60/60, injection silent-drop; C2 (AA + 28, N=5 fresh): 2/5 legs delivered, empty
majority tables (shape bug), control still inert on injected subset; REPAIR (R1–R7 + 64 corpus,
N=5, fixed harness): 5/5 delivered, control binds, delta surgical, **but the reconstruction gate
cannot pass because the filed grid's ceiling values are above the anchors' code-read ceiling by
construction**. A further anchor revision (R1–R7 wording tightening the 3-vs-REFUSE edge, §5) is
the identified next lever if the operator elects another calibration iteration — recorded as a
disposition, not taken (non-goals).

---

Freeze v2 digests enforced at every call; recorded in `ac1_repair_raw/_freeze_hashes_v2.json`
(corpus 3649c66a…, anchors aa21bba5…, program a488920a…, vocabulary 77a92d62… with the
`9f76112` append-only drift dispositioned in `ac1_repair_panel_recon.md` §7, C2 snapshot f184ab1b…,
harness cd6e70a5…). Post-run: no scored material changed (re-verified below).
