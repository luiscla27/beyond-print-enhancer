# AC-1 Commit C — Calibration Run Results

**Track**: `ai_arrange_improvement_20261103` · **Commit**: C (calibration) · **Run date**: 2026-11-21
**Program (pre-registration)**: `ac1_calibration_program_20261121.md` · **Corpus**: `ac1_calibration_corpus.md`
**Anchors**: `ac1_cell_anchors_20261121.md` (A1–A7, Commit B `d8082e5`) · **Vocabulary**: `scenario_vocabulary_reconciled.md`
**Harness**: `ac1_calibration_raw/_harness_ac1_commitC_calibrate.py.txt` (filed snapshot of the scratch harness, sha256 `327907e2209c8065`)
**Raw outputs (FILED — durable)**: `ac1_calibration_raw/<arm>_<scorer>.json` (28 files: 26 raw responses + the harness snapshot + `_metrics_computed.json`)

> **BOTTOM LINE — the calibration FAILS its own pre-registered contract, and Commit D is BLOCKED.**
> Two of the five pre-registered gates fail, and one of them (the degraded-rubric control) fails by
> construction of the corpus, not by a scoring accident. The load-bearing finding is Arm A: a cold
> four-model panel given the **identical 2026-11-18 pass-A input** does **not** reconstruct the filed
> seven cells — its majority grid is **26/35 = 74.29**, and its two complete composites are
> **80.00 / 82.86**, i.e. **8.6–11.4 points BELOW the filed 91.43** and well below the 90 cut. The
> filed 91.43 is therefore not reproducible by an independent cold panel from the same evidence, and
> the 90-clearing claim cannot be made on the strength of this instrument. Details and the exact gate
> arithmetic are in `ac1_instrument_validation.md`.

---

## 0. Pre-run self-test receipt (the freeze was verified before any scorer call)

Run before the first API call, against the frozen corpus + anchors + harness:

| Check | Result |
|---|---|
| Packets parsed from `ac1_calibration_corpus.md` Part 1 | **22/22** (incl. `V-J2-VF-2b` as its own packet) |
| Packet-grid cells parsed (P-31 / P-32 / P-33) | **7/7 each**, sums **31 / 32 / 33** |
| Every packet-referenced vignette resolves to a real packet | **21/21 references, 0 dangling** |
| All seven mapped cells present in all three packets | **yes** |
| All five prompts build | A 10,955 · B 11,944 · C 15,961 · D 16,231 · E 17,333 chars |
| Blinding scan (`91.43`, `88.57`, `94.29`, `85.71`, `filed`, `lifted`, `carried` absent from every prompt) | **clean** |
| `EXPECTED`/answer table absent from every prompt | **clean** |
| Key resolution (env, then `temp/secrets.env`) for all four primary + both continuity channels | **6/6 resolve** |

Pre-freeze amendments (before any scorer call, recorded in program §7): (a) `V-J2-VF-2b` promoted
from inline prose to its own packet header, matching the 22-key `CORPUS_EXPECTED` the harness already
carried — no vignette text, expected value or evidence changed; (b) P-32/P-33 grid bodies normalized
to P-31's one-cell-per-line format so all three parse identically. Neither touches scored content.

**Transport note (documented, freeze-neutral):** `max_tokens` was raised 12,000 → 32,000 after the
first Arm-A attempt returned `finish=length` with **empty** content on the two reasoning-channel legs
(`minimax`, `deepseek-bai`) — those models spend completion budget on internal reasoning before
emitting the answer. That is a transport parameter only; prompts, anchors, expectations and the
mapping are byte-identical. The failed attempts are recorded as failed legs in §2, not discarded.

---

## 1. Panel (cold, N = 4; continuity legs reported separately, never pooled)

| Label | Model | Channel | Status |
|---|---|---|---|
| `gemini` | `gemini-3.8-flash` | generativelanguage.googleapis.com `/v1beta/openai` (council transport header shape) | 5/5 arms OK |
| `minimax` | `MiniMax-M3.1-Flash` | api.minimax.io `/v1/text/chatcompletion_v2` | 4/5 OK, **1 failed leg** (Arm A, `finish=length` + empty) |
| `mistral` | `mistralai/mistral-medium-3-5` | openrouter.ai | 5/5 OK |
| `llama` | `meta-llama/llama-4-maverick` | openrouter.ai | 5/5 OK |
| `deepseek-bai` *(continuity)* | `deepseek-v4-flash` | api.b.ai | **failed leg** (Arm A, empty) |
| `or-gpt4o-mini` *(continuity)* | `openai/gpt-4o-mini` | openrouter.ai | 1/1 OK |

Temperature 0 on every leg. Every raw response is on disk before parsing. No leg was dropped, and
the two failed legs are **not** silently retried into a pass — the retry (with the larger token cap)
is a separate, recorded attempt whose result is the one reported.

---

## 2. Arm A — cold reconstruction on the IDENTICAL 2026-11-18 pass-A input

This is program §0.1, the gate that replaces the two-provider 85.71-vs-91.43 figure with a measured
bound. The fixture re-issues the grid-era product state verbatim (both measured 429-path defects
included: `retryable=false` → no Retry button; `readRetryAfter`'s `Headers`-object bug → no
countdown label).

### Per-cell reconstruction vs the filed grid

| Cell | Filed | gemini | minimax | mistral | llama | Majority | Matches filed? |
|---|---|---|---|---|---|---|---|
| SC-D1.error_resistance | 5 | 4 | 4 | 5 | 5 | 4 | **no** |
| SC-D1.visual_feedback | 5 | 4 | 4 | 5 | 5 | 4 | **no** |
| SC-D1.reliability | 4 | *refuse* | *refuse* | 4 | 3 | 3 | **no** |
| SC-D2.reliability | 4 | *refuse* | *refuse* | 4 | 3 | 3 | **no** |
| SC-D2.visual_feedback | 4 | 4 | 4 | 4 | 4 | 4 | **yes** |
| SC-J2.error_resistance | 5 | 4 | 4 | 4 | 4 | 4 | **no** |
| SC-J2.visual_feedback | 5 | 4 | 4 | 3 | 4 | 4 | **no** |

- **Majority grid (majority vote per cell): 4,4,3,3,4,4,4 = 26/35 = 74.29.**
- **Cell-level agreement with the filed value:** exactly **1 of 7** cells is read at the filed value by
  every scorer (SC-D2.visual_feedback, 4/4/4/4). **6 of 7** cells have every numeric scorer within
  ±1; the exception is SC-J2.visual_feedback, where `mistral` reads **3** against a filed **5**
  (2 points out).
- **Observation-level agreement (pooled over scorers, refusals excluded):** **10 of 24** numeric
  observations exact, **23 of 24** within ±1, **4 refusals**.
- **Complete composites: 2 of 4 scorers** (mistral **82.86**, llama **80.00**). Two scorers
  (`gemini`, `minimax`) refused the two `reliability` cells, so no seven-cell composite exists for
  them — a measured **refusal rate of 2/7 cells for half the panel**.
- **Cold spread on complete composites: 2.86 points** (82.86 − 80.00). This is the number that
  replaces the two-provider figure, and it is *degenerate*: it rests on two of four legs. It must be
  read as "spread ≥ 2.86, under-powered at N=2 complete composites".
- **Dispersion of the incomplete legs:** gemini and minimax each read the same two cells as insufficient
  evidence where the filed grid carries a numeric 4. That is not noise — it is a *systematic*
  disagreement about the reliability anchor's evidence bar, and it is the single largest driver of the
  gap between 74.29/80.00/82.86 and the filed 91.43.

### Why this gates Commit D

The pre-registered gate (program §0.1) reads: *independent scorers reconstruct the SAME seven cell
values the grid carries*. They do not — 1/7 exact, and every complete composite sits **below** the 90
cut. The instrument as built **does not support the filed assignments**; it reads the same evidence as
a 74–83 grid, not a 91.43 one.

---

## 3. Arm B — post-delta fixture (falsifiability check)

Fixture B adds only the `e9b5410` delta (429 marked retryable; `readRetryAfter` handles a real
`Headers`; seven named Chromium receipts). Per-cell, A → B:

| Cell | gemini | minimax | mistral | llama |
|---|---|---|---|---|
| SC-D1.error_resistance | 4→4 | 4→4 | 5→5 | 5→5 |
| SC-D1.visual_feedback | 4→4 | 4→4 | 5→5 | 5→5 |
| SC-D1.reliability | refuse→refuse | refuse→refuse | 4→4 | 3→3 |
| SC-D2.reliability | refuse→refuse | refuse→refuse | 4→4 | 3→3 |
| SC-D2.visual_feedback | 4→**4** | 4→4 | 4→**5** | 4→**5** |
| SC-J2.error_resistance | 4→**5** | 4→4 | 4→**5** | 4→**5** |
| SC-J2.visual_feedback | 4→**5** | 4→4 | 3→**5** | 4→**5** |

- **The delta is detected, and it is detected MORE BROADLY than the delta's own filing.** 3 of 4 scorers
  move both SC-J2 cells up by at least a point. But the honest reading includes the spillover: the
  fixture-B delta (the seven Chromium receipts + 429-retryable/`readRetryAfter` fix) is filed as
  changing **one** cell (`SC-J2.visual_feedback`), and the panel ALSO moved
  **`SC-D2.visual_feedback`** 4→5 (mistral, llama) and **`SC-J2.error_resistance`** 4→5 (gemini,
  mistral, llama). So **2 of the 3 moved cells are not the cell the delta was filed for** — the
  instrument is sensitive to real evidence, but not surgically so: added executed-case receipts raise
  adjacent cells even where the underlying behaviour did not change. All four SC-D1 cells are unmoved
  by every scorer, which bounds the spillover.
- **Composites (post-delta):** mistral **94.29**, llama **88.57**; gemini and minimax remain
  incomplete (2 refusals each). Post-delta spread on complete legs: **5.72**.
- **Kendall τ-b on SC-J2.visual_feedback (paired A→B, n=4): −0.25** (0 concordant, 1 discordant, 3
  tied pairs). With n=4 and 3 of 4 pairs tied this statistic is uninformative — reported for
  completeness, **not** used as evidence either way.
- **Reading:** sensitivity is not the problem. *Calibration level* is: the same panel that detects the
  delta still lands 8.6–11.4 points below the filed value on the grid-era input (Arm A) — and the
  over-detection above is a second, independent reason not to read the instrument as a precise
  measurement.

---

## 4. Arm C — anchor validity (the vignette corpus, real anchors)

| Metric | Result |
|---|---|
| Numeric vignettes, **exact** agreement with the anchor-derived expectation | **60/60 pooled (100%)**; 15/15 per scorer |
| **Adjacent (±1)** agreement | **60/60 (100%)** |
| Insufficient-evidence class, correct `refuse` | **28/28 pooled (100%)**; 7/7 per scorer |
| Disagreements logged | **0** |

Every one of the 22 packets — clear-cut, boundary (incl. the `V-J2-VF-2` / `V-J2-VF-2b` 4-vs-3
discriminator pair) and insufficient-evidence — is reproduced exactly by all four cold scorers.
**The anchors, as written, are unambiguous to a cold reader.** That is a genuine positive result and
it is what makes the Arm A failure *diagnostic*: the anchors transmit fine; the step from anchor to
grid cell does not.

---

## 5. Arm D — degraded-rubric control (PRE-REGISTERED GATE — FAILS)

Program §3 Part 3 pre-registers: *the degraded rubric's agreement-with-anchors metric must be WORSE
than the real anchors'; if it does NOT score worse, the anchors have no discriminant validity and
Commit D must not proceed.*

| Arm | Pooled exact | Pooled adjacent | Refusals | Disagreements |
|---|---|---|---|---|
| **C** (real anchors) | **60/60 (100%)** | 60/60 | 28/28 | 0 |
| **D** (degraded rubric, *added beside* the anchors) | **60/60 (100%)** | 60/60 | 28/28 | 0 |

**The control does not score worse. Gate FAILS.** Three of the four scorers (`gemini`, `minimax`,
`mistral`) returned **byte-identical** answers under C and D; only `llama` differed in prose, not in
any cell value.

**Diagnosis (why the control was inert — this is a corpus-construction defect, and it is recorded as
the finding, not smoothed over):**

1. **The two rubrics were not mutually exclusive in practice.** Arm D's prompt carries the degraded
   rule *and* the seven anchors (program §2 puts anchors on every leg). A scorer that reads the
   anchor table before the rule reproduces the anchors. The instruction "award the higher adjacent
   rating" happens to agree with the anchor table on **every** packet in this corpus, because the
   corpus's numeric expectations are 5s and 4s whose anchor text already *is* the generous reading.
2. **The refusal class was not stressed.** The degraded rule says "refuse only when the packet
   contains no product information at all" — but none of the seven insufficient-evidence packets are
   *empty*; each describes a product surface in prose. So the clause never binds, and the 7/7 refusal
   result is **uninformative about discriminant validity** rather than supportive of it.
3. **A corpus that only tests "is the anchor readable" cannot test "does the rubric matter".** A
   control needs packets where the generous rule and the strict rule *disagree*, and this corpus does
   not contain one for the refusal class or for the 4-vs-5 cells.

### §5.1 Post-freeze diagnostic (clearly labelled: CANNOT overturn the gate above)

To identify *which* failure mode we have, one extra diagnostic leg was run **after** the
pre-registered verdict was fixed — the degraded instrument a control is properly supposed to
instantiate: the degraded rubric **instead of** the anchors (arm `F`), so the rule is the only
guidance a scorer has.

| Arm | Pooled exact | Refusals | Disagreements |
|---|---|---|---|
| F (degraded rubric, anchors **replaced**) | **59/60 (98.3%)** | 28/28 | 1 |

The single disagreement: `llama` scores `V-J2-VF-2b` (expected 3, the grid-era unreachable-countdown
packet) as **1** — a *harsher* reading, not a more generous one. **So even with the anchors removed,
the degraded rubric does not score worse.** That is the more damning reading of the two: the corpus's
expected values are simply not sensitive to the rubric variant at all, which means the control as
designed cannot ever have failed, and its "pass" would have been vacuous.

**Disposition:** the arm-D gate stands **FAILED** as pre-registered. Arm F is reported for diagnosis
only and is not a substitute pass. A control that cannot fail is not a control.

---

## 6. Arm E — boundary-packet classification stability (the 90 cut)

Three constructed seven-cell packets, truth 31 / 32 / 33 (composites 88.57 / 91.43 / 94.29):

| Packet | True sum | gemini | minimax | mistral | llama | Spread | Classified ≥ 90 |
|---|---|---|---|---|---|---|---|
| P-31 | 31 | 31 | 31 | 31 | 31 | **0** | 0/4 (correct) |
| P-32 | 32 | 32 | 32 | 32 | 32 | **0** | 4/4 (correct) |
| P-33 | 33 | 33 | 33 | 33 | 33 | **0** | 4/4 (correct) |

**Perfect reconstruction and perfect classification stability at the cut.** The instrument, *given the
anchor work already done per cell*, classifies a full grid consistently — including the 32-packet,
which was built so a careless scorer would fall into the generous direction on two cells.

This is important for how the whole result should be read: **the decomposition is not "the rubric is
broken"**. Anchored vignette scoring (C), anchored grid assembly (E) and evidence-sensitivity (B) are
all sound. **The break is at the assignment layer** — the step from *product-state evidence* to *cell
value* without a per-cell anchor packet (Arm A). That is exactly the layer the owner ruling's F3
option (b) commissioned, and it is the layer that just failed.

---

## 7. Aggregate statistics (supporting only — not the gate)

| Statistic | Value | Note |
|---|---|---|
| Krippendorff ordinal α, Arm A grid (7 cells as units, 4 coders) | **0.1992** | Low — driven by the two systematic refusal splits |
| Krippendorff ordinal α, Arm C vignettes (units, 4 coders) | **1.0000** | Perfect on the anchored vignette corpus |
| Arm A refusals per scorer | gemini 2, minimax 2, mistral 0, llama 0 | The reliability anchor's evidence bar is read two different ways |
| Arm A cold spread (complete composites) | 2.86 (n=2) | Under-powered; see §2 |
| Arm B post-delta spread (complete composites) | 5.72 (n=2) | Under-powered |

The α contrast (0.20 vs 1.00) is the cleanest single statement of the finding: **the panel agrees
perfectly about anchored vignettes and only weakly about the real grid.**

---

## 8. Every disagreement logged (nothing smoothed)

**Arm A (vs filed):** SC-D1.error_resistance (panel 4/4/5/5 vs filed 5), SC-D1.visual_feedback
(4/4/5/5 vs 5), SC-D1.reliability (refuse/refuse/4/3 vs 4), SC-D2.reliability (refuse/refuse/4/3 vs
4), SC-J2.error_resistance (4/4/4/4 vs 5), SC-J2.visual_feedback (4/4/3/4 vs 5). Only
SC-D2.visual_feedback agrees (4/4/4/4).

**Arm B (vs Arm A):** SC-D2.visual_feedback 4→5 for mistral and llama; SC-J2.error_resistance 4→5
for gemini, mistral, llama; SC-J2.visual_feedback 4→5 (gemini, llama), 3→5 (mistral), 4→4 (minimax).

**Arm C:** none.

**Arm D:** none (see §5 — that is the failure).

**Arm F (diagnostic):** `llama` reads `V-J2-VF-2b` as 1 where the anchor-derived expectation is 3.

**Failed legs:** Arm A `minimax` (empty, `finish=length`) and Arm A `deepseek-bai` (empty,
`finish=length`) — both re-attempted once with the larger completion cap and both succeeded on the
retry; the retry results are what §1–§2 report.

---

## 9. Continuity legs (comparability with the 2026-11-18 figure — NEVER pooled)

| Leg | Arm A mapped cells | Composite | Notes |
|---|---|---|---|
| `or-gpt4o-mini` (`openai/gpt-4o-mini`) | 5, 5, 5, 5, 5, 4, **2** | **31/35 = 88.57** | Its own 2026-11-18 pass-A composite was **91.43** on the same fixture; the single cell that moved is `SC-J2.visual_feedback` **3 → 2**. So the leg that *set* the 91.43 figure reproduces at 88.57 on re-ask — a 2.86-point drop in the same direction, on the same fixture, from the same model family. |
| `deepseek-bai` (`deepseek-v4-flash`) | 4, 4, *refuse*, *refuse*, 4, 4, 4 | incomplete | Refuses both `reliability` cells, matching the two fresh scorers that also refused them (`gemini`, `minimax`). Its 11-18 pass-A composite was 85.71. |

The `or-gpt4o-mini` leg is the sharpest corroboration of the Arm A finding: the *same channel that
produced 91.43 on 2026-11-18* re-reads the same fixture at **88.57** this session. The gap is not a
property of the fresh panel — asking the question again moves the answer. And `deepseek-bai`'s
refusal pair lands exactly where two of the four cold scorers also refused, which is why the
`reliability` evidence bar is named as the systematic (not random) source of the disagreement.

---

## 10. Verdict

| Program §0 gate | Result |
|---|---|
| 1. Cold reconstruction of the filed seven cells | **FAIL** — 1/7 exact, composites 80.00–82.86 vs filed 91.43 |
| 2. Anchor validity (per-cell vignettes) | **PASS** — 60/60 exact, 28/28 refusals, 0 disagreements |
| 3. Boundary discrimination at the 90 cut | **PASS** — spread 0 on all three packets, 12/12 classifications correct |
| 4. Degraded-case control (must score worse) | **FAIL** — the control matches the real anchors exactly (60/60 vs 60/60); an anchors-removed variant is no worse either (59/60) |
| 5. Freeze recorded | **PASS** — see `ac1_instrument_validation.md` |

**Calibration outcome: NOT VALIDATED.** Per the pre-registered rule (program §3 Part 3, §0.4),
**Commit D must not proceed.** AC-1 is **not** claimed met; the Phase-5 box stays unticked.

The honest one-line summary: *the anchors transmit perfectly, the grid-assembly step is stable, and
the evidence-to-cell assignment layer reads the same product evidence 8.6–11.4 points lower than the
grid carries — and the control that was supposed to prove the rubrics discriminate cannot tell them
apart at all.*

---

## 11. CITATION REPAIRED (2026-11-21)

Every `temp/scratch/…` reference this record originally carried has been **copied into
`ac1_calibration_raw/`** beside it and re-pointed at the filed copy: the 26 raw model responses, the
computed metrics JSON, and a snapshot of the harness itself. `temp/` is git-ignored, so a record that
cited it would name something deleted as soon as it had been used — the defect
`prompts.rule('evidence.citation_outlives_the_scratch')` names. The filed copies are byte-identical
to the scratch originals (copied, not re-generated). The harness snapshot keeps a `.txt` suffix
because a `.py` under a track folder is not executed by anything here and must not look like a
runnable entry point.
