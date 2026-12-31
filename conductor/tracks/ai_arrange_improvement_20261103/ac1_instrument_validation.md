# AC-1 Commit C — Instrument Validation Record (freeze + verdict)

**Track**: `ai_arrange_improvement_20261103` · **Commit**: C · **Date**: 2026-11-21
**Companion record**: `ac1_calibration_results.md` (raw per-leg outputs, every disagreement)
**Pre-registration**: `ac1_calibration_program_20261121.md` §0 (the five acceptance gates) and §7 (freeze)

---

## 1. Freeze — what the instrument IS, by hash

The instrument was frozen **before the first scorer call**. Every artifact that a scorer's answer
depends on is hashed here; any post-freeze edit to any of them voids the calibration.

| Artifact | SHA-256 (first 16) | Bytes | Role |
|---|---|---|---|
| `ac1_cell_anchors_20261121.md` | `2b085c02b9c7272d` | 15,913 | Anchors A1–A7 (the rating contract) |
| `scenario_vocabulary_reconciled.md` | `5561ab841c21dadf` | 13,798 | Reconciled scenario names/IDs |
| `ac1_interpretation_and_measurement_protocol.md` | `1ca3fc99ad4ce853` | 11,020 | Interpretation protocol (Commit A) |
| `ac1_calibration_program_20261121.md` | `0e08bb2a73fe8895` **at run time** → `abdf15e8e96d97e5` at close-out (doc-only edits; see the note below) | 11,664 → 12,244 | Pre-registered design, metrics, gates |
| `ac1_calibration_corpus.md` | `441678e42c265176` | 19,914 | 22 vignette packets + P-31/32/33 + degraded rubric spec |
| `ac1_calibration_raw/_harness_ac1_commitC_calibrate.py.txt` (filed snapshot of the scratch harness) | `327907e2209c8065` | 43,831 | The harness: prompts, endpoints, mapping, metrics |
| `vendor/.reasonix/skills/ux-scoring-matrix/run.py` | `743e35d0d5599f9b` | 16,764 | `--strict-acceptance` / `--criterion` runner checks (Commit B) |

Prompt hashes actually sent (recorded in each raw output as `prompt_sha`, first 16):

| Arm | Prompt | SHA-256 (first 16) | Chars |
|---|---|---|---|
| A | Fixture A full grid (11-18 pass-A input verbatim) | recorded per raw file | 10,955 |
| B | Fixture B full grid (post-delta) | recorded per raw file | 11,944 |
| C | Vignette corpus + real anchors | `e2b727d25e45e690` | 15,961 |
| D | Vignette corpus + degraded rubric **beside** anchors (pre-registered control) | `054235b99df7e805` | 16,231 |
| E | Packet grids P-31/32/33 + vignettes + real anchors | recorded per raw file | 17,333 |
| F | Vignette corpus + degraded rubric **instead of** anchors (post-freeze diagnostic only) | `ddfe3876a1fe4d06` | 11,656 |

**Freeze integrity: INTACT for every SCORED artifact; the program file's own hash moved after the run
by documentation-only amendments, and that is stated rather than hidden.** The anchors, the vocabulary,
the interpretation protocol and the corpus are byte-identical to their pre-run hashes. The program file
was `0e08bb2a73fe8895` when the scorers ran and is `abdf15e8e96d97e5` at close-out: the post-run edits
are its `Status:` line (EXECUTING → EXECUTED), the §6 artifact map (the raw-output files added) and the
§7 citation repair — **no design, panel, metric, gate or expectation text changed**, and no prompt is
generated from it. Two pre-freeze amendments (recorded in program §7 and results §0) were parser/format
only — `V-J2-VF-2b` promoted from inline prose to its own packet header, and P-32/P-33 grid bodies
normalized to P-31's one-cell-per-line format. Neither changed a vignette, an expected value, or
evidence text.

**Freeze caveat that must be stated:** the harness was edited **between** arms, for transport and
parse defects (`max_tokens` 12,000 → 32,000; JSON extraction rewritten; per-scorer missing
`rows` made non-fatal; degraded-control read from the wrong directory; refusal case-folding).
Those are **scoring-plumbing** fixes, not scored-material changes — but the honest statement is
that the *instrument* (prompts/anchors/corpus) was frozen, while the *transport and parser* were
corrected mid-run, and every correction is listed with its failing-leg evidence in results §0 and
§8. A second calibration would freeze the plumbing too.

---

## 2. Gate-by-gate verdict against the pre-registered contract

Contract: program §0, reproduced verbatim in structure, with the measured result and the verdict.

### Gate 1 — Cold reconstruction of the filed seven cells (program §0.1) — **FAIL**

*Requirement:* independent blinded cold scorers, given the identical 2026-11-18 pass-A fixture,
reconstruct the SAME seven cell values the grid carries; the measured spread replaces the
two-provider 85.71-vs-91.43 figure.

*Measured:* **1 of 7 cells** read at the filed value by every scorer (SC-D2.visual_feedback,
4/4/4/4); **6 of 7** have every numeric scorer within ±1 (the exception is SC-J2.visual_feedback,
where `mistral` reads 3 against a filed 5). At observation level (pooled, refusals excluded):
**10 of 24** exact, **23 of 24** within ±1, **4 refusals**. Majority grid
**26/35 = 74.29**. Complete composites **80.00** (llama) and **82.86** (mistral); two scorers
(`gemini`, `minimax`) refused both `reliability` cells, so no seven-cell composite exists for them.
Cold spread on the two complete legs: **2.86** (under-powered, n=2).

*Verdict:* **FAIL.** The gap to the filed 91.43 is **8.57–11.43 points** — the panel reads the same
evidence far below the cut. The spread requirement is formally *unmet* because only two of four
legs produced a complete composite; the 2.86 figure is reported as a lower bound, not a result.

### Gate 2 — Anchor validity, per cell (program §0.2) — **PASS**

*Requirement:* scorers working from anchors A1–A7 + receipts reproduce the anchor-derived per-cell
expectation, with exact/adjacent agreement measured and EVERY disagreement logged.

*Measured:* **60/60 pooled exact (100%)**, 15/15 per scorer; adjacent 60/60; insufficient-evidence
class **28/28 (7/7 per scorer)**; **0 disagreements**. This includes the sharpest discriminator in
the corpus — the `V-J2-VF-2` (4) vs `V-J2-VF-2b` (3) grid-era pair — which all four scorers separate
correctly.

*Verdict:* **PASS**, decisively. The anchors are unambiguous to a cold reader.

### Gate 3 — Boundary discrimination at the 90 cut (program §0.3) — **PASS**

*Requirement:* on held-out packets constructed to sit on the 4-vs-5 discriminator, the instrument
classifies consistently around the 90 cut.

*Measured:* P-31 = **31** for 4/4 scorers (spread 0, classified < 90 by 4/4); P-32 = **32** for 4/4
(spread 0, ≥ 90 by 4/4); P-33 = **33** for 4/4 (spread 0, ≥ 90 by 4/4). **12/12 classifications
correct, zero spread on every packet.**

*Verdict:* **PASS**, and again decisively — including on P-32, which contains two cells built to
trap a careless scorer in the generous direction.

### Gate 4 — Degraded-case control (program §0.4) — **FAIL**

*Requirement:* a rubric variant that always awards 5 must score WORSE on the calibration metric than
the real anchors; if it does not, the anchors have no discriminant validity and **Commit D must not
proceed**.

*Measured:* Arm D (degraded rubric, anchors also present) = **60/60 exact, 28/28 refusals, 0
disagreements** — **identical** to Arm C. Three of four scorers returned byte-identical answers under
both prompts.

*Verdict:* **FAIL.** By the pre-registered rule, **Commit D is blocked.**

*Diagnosis (recorded as the finding, not excused):* the control was **inert by corpus
construction** — (a) the degraded rule and the anchor table agree on every packet in this corpus (the
numeric expectations are 5s and 4s whose anchor text already *is* the generous reading); (b) the
refusal clause never binds because no insufficient-evidence packet is *empty* — each describes a
product surface in prose, so "refuse only when the packet contains no product information at all"
never fires; (c) a corpus that only tests "is the anchor readable" cannot test "does the rubric
matter". The post-freeze diagnostic Arm F (degraded rubric **replacing** the anchors) scores **59/60**
— no worse either; its single disagreement is `llama` reading `V-J2-VF-2b` as **1** where 3 is
expected, i.e. harsher, not more generous. **A control that cannot fail is not a control.**

### Gate 5 — Freeze recorded before Commit D (program §0.5) — **PASS**

*Measured:* §1 above — seven artifacts hashed, five prompt hashes recorded in the raw outputs, no
post-freeze edit to any scored material.

*Verdict:* **PASS** (with the plumbing caveat in §1 stated in full).

---

## 3. Does the validated instrument support the filed assignments?

**No.** Stated as precisely as the evidence allows:

- **The anchors are validated.** Gates 2 and 3 pass at 100% with zero spread. Anyone working from
  A1–A7 and a per-cell evidence packet reaches the filed cell values. This is a real, reproducible
  result and it is the part of Commit B the fleet should trust.
- **The assignment layer is not validated.** Gate 1 fails: given the *product-state evidence* without
  a pre-digested per-cell anchor packet, an independent cold panel assembles **74.29 / 80.00 / 82.86**
  — not 91.43. The instrument as built does not support the filed assignments, and the 90-clearing
  claim for AC-1 cannot be made on it.
- **The control that was supposed to prove the rubrics discriminate does not discriminate** (Gate 4),
  so the anchors' *discriminant validity* is **unestablished**, not merely unproven. Gates 2 and 3
  show the anchors are *readable*; they do not show they are *load-bearing*, because the control that
  would have shown the difference is inert by construction.

**The decomposition matters for what happens next.** Three independent arms say this is not a broken
rubric: anchored vignette scoring is perfect (C), anchored grid assembly is perfect and stable at the
cut (E), and the instrument is *sensitive* to real evidence change (B). The failure is isolated to one
step: **the evidence-to-cell assignment layer**, which is precisely the layer the owner ruling's F3
option (b) commissioned. It failed on its own terms — and Arm B shows the layer is not even surgically
sensitive: the post-delta fixture is filed as moving **one** cell, while the panel moved **three**
(`SC-J2.visual_feedback`, `SC-J2.error_resistance`, `SC-D2.visual_feedback`). Added executed-case
receipts raise adjacent cells too, which is an over-detection mode that a met-claim would have to
survive and does not.

**Corroboration that this is not panel-specific:** the `or-gpt4o-mini` continuity leg — the model
family whose 2026-11-18 pass-A run *produced* the 91.43 figure — re-reads the same fixture at
**88.57** this session, with `SC-J2.visual_feedback` moving 3 → 2. Asking the question again moves the
answer. And `deepseek-bai` refuses exactly the two `reliability` cells that two of the four fresh
scorers also refused, which identifies the reliability anchor's evidence bar as the **systematic**
(not random) source of the shortfall.

---

## 4. What Commit D may and may not claim

**MAY claim:**
- The Commit B anchors (A1–A7) are a validated, reproducible rating contract: 100% cold-reader
  agreement on 22 constructed packets, including 7/7 refusals and the 4-vs-3 grid-era discriminator.
- The grid-assembly and boundary-classification step is stable: zero spread across four cold scorers
  on three packets straddling the 90 cut.
- The instrument is evidence-sensitive but **not surgically so**: a real product delta moves the cells
  it should, and also two adjacent cells it was not filed against (Arm B over-detection).
- The 2026-11-18 91.43 figure is **not** reproducible on re-ask — not even by the channel that
  produced it (88.57). It should be treated as one draw, not a measurement.

**MAY NOT claim:**
- **That AC-1 is met**, or that any grid clears 90 on the strength of this instrument.
- **That the anchors have discriminant validity.** Gate 4 failed; the control was inert, so this is
  an open question, not a pass.
- **A `run.py score --strict-acceptance` "receipt" as validation of the filed cells.** Running the
  arithmetic over the filed grid would print 91.43 and prove only that the arithmetic works — which
  is exactly the category error Muse flagged on 2026-11-18. That receipt is Commit D's *output*, not
  its *evidence*.
- **That the 90 boundary is a property of the product.** The instrument reads the same evidence
  8.57–11.43 points lower; until that is resolved, the grid's position relative to 90 is an artefact
  of the assignment layer.

---

## 5. Disposition handed forward

1. **Commit D is BLOCKED** (pre-registered rule, Gate 4). No `--strict-acceptance` receipt is
   produced, no Phase-5 tick, AC-1 stays unclaimed.
2. **The blocker is a corpus-construction defect plus an assignment-layer defect**, not a rubric
   defect. Both must be addressed before D can be attempted:
   - the control corpus needs packets where the generous and strict rules *disagree* (empty-evidence
     refusals, and cells whose anchor text is the *harsh* reading) — a control that cannot fail
     cannot validate;
   - the assignment layer needs its own per-cell anchor discipline — Gate 1's failure is the
     measurement of exactly that absence.
3. **The 90 threshold, the arithmetic, the mappings, the gates and the severity model are unchanged**
   by this record (owner ruling 2026-11-21 stands). Nothing here re-sizes the cut.
4. **Every failed leg is filed, not dropped** (results §8): two empty-completion legs, re-attempted
   once and succeeded; one post-freeze diagnostic that does not overturn the pre-registered verdict.

**Verification basis for this record:** `ac1_calibration_raw/*.json` (26 raw responses, filed
verbatim and written to disk before parsing), `ac1_calibration_raw/_metrics_computed.json` (computed
metrics), the harness snapshot beside them, and the self-test receipt in results §0. **CITATION
REPAIRED** — these were scratch paths when the run happened and were copied into the track folder so
the citation outlives the scratch.
