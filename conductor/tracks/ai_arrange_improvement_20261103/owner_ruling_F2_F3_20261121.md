# Owner ruling — F2 and F3, `ai_arrange_improvement_20261103` (2026-11-21)

**Ruled by**: the owner (operator), via the session's decision prompt, 2026-11-21.
**Closes**: the two owner forks carried open since `HALT_premise_stale_20261117.md` (D1) and
`consultation_disposition_20261118.md` / `council_delegation_F2_F3_20261121.md` (F2, F3).
**Fork F1** (severity convention) was ruled earlier, 2026-11-19, commit `f15c860` (`{0,0,0}`) —
already closed; restated here only for completeness.

This is the artifact `final_report.md` section 3 demanded ("One dated owner-ruling artifact in this
track folder ... Nothing else converts this fork — not a consultation, not a consultant, not this
report") and the precondition Astra's escalation named for any met-claim.

---

## F2 — what AC-1's number is evidence for: **RULED — the automated composite reading**

**Ruling (verbatim from the owner's choice):** "Composite grid (Astra's reading)."

- AC-1 means: **the `ai_arrange` criterion rating computed by
  `vendor/.reasonix/skills/ux-scoring-matrix/run.py score` over a filed evidence JSON is >= 90**
  after the existing gates and severity penalties, under the ruled `{0,0,0}` convention.
- Textual warrant (tabled by the Astra escalation, `deliberation/astra_consultation_20261121.md`
  Q1): the sealed sentence itself names the operational test — "criterion rating >= 90 on UX
  scoring matrix (`vendor/.reasonix/skills/ux-scoring-matrix/run.py score` with updated evidence
  JSON)" (`spec.md:40`); the skill describes its own purpose as a machine-verifiable framework
  (`SKILL.md:12`).
- **The category-error finding stands as a limit, not as a veto.** Muse's accepted finding (an x20
  automated derivation is not a usability study; the 8-users/10-sheets standard does not exist
  here) is NOT reversed by this ruling. The composite is now the acceptance **contract**; what it
  establishes is "the filed grid clears the matrix's arithmetic at >= 90." What it does NOT
  establish — and what no future session may imply from this ruling — is a human-usability claim.
  The human-reading horn of F2 is rejected as the contract, not denied as a consideration.

**Consequence:** the closure package's "ruling in favour of the number" branch
(`final_report.md` section 4, steps 1-9) is the governing branch — **sequenced behind F3's
instrument repair**, per the next section.

## F3 — the instrument's spread at the 90 boundary: **RULED — option (b), calibrate the instrument**

**Ruling (verbatim from the owner's choice):** "(b) Calibrate the instrument."

The owner adopted Astra's Q3 recommendation (and the mechanism the council's 15/15 convergent
finding pointed at — "admissibility comes before utility"):

- **The evidence-to-cell assignment layer is what gets calibrated** — explicit, operational
  assignment rules for each of the criterion's seven mapped cells (which observations justify each
  rating, what distinguishes adjacent ratings, what evidence is insufficient), deterministic
  extraction where observations permit, anchored adjudication where judgment remains, plus the
  runner's acceptance-input checks (reject missing mapped cells, missing gate evidence,
  fallback-only inputs — Astra verified the current runner silently averages present pairs only
  and defaults absent gates to passing).
- The arithmetic layer is already deterministic; the threshold (90), the mappings, the aggregation,
  the gates and the severity penalties are **unchanged by this ruling**. No cell is lifted, no
  score is re-derived, and no rubric value is adjusted to recover 91.43 — Astra's bound is adopted
  verbatim: "This sequence makes an honest decision possible; it cannot promise a pass. If
  calibrated evidence falls below 90, the current tree remains unmet."
- **Calibration cost, as priced by Astra and accepted by the ruling:** explicit anchors;
  reconciliation of the documented 26/28 scenario-label drift (`matrix.json:220` and siblings —
  the closeout sweep's triage row 11 keeps that card OPEN as class (b)); a calibration corpus with
  versioned receipts; independent blinded evaluations; and held-out cases **around the 90
  boundary** (a rubric that only agrees on easy cases proves nothing).
- The previously quoted +/-5.7 blind-scorer spread is **re-derived before use**: the Astra
  consultation corrected its provenance (two providers / three pass columns — the 94.29 column is
  openrouter on the FIXED input, not a third identical-input scorer). The identical-input spread
  is pass A only (deepseek 85.71 vs openrouter 91.43), and the calibration's first leg is a fresh
  N>=3 cold-scorer measurement on identical input.

## What this ruling does NOT do

- It does **not** claim AC-1 met. The Phase 5 box stays **UNTICKED** and the verdict stays
  **NOT CLAIMED MET** until Astra's Commit D condition holds: *the validated (calibrated)
  instrument supports the assignments AND its output clears 90* — with the fresh receipt over the
  filed grid pasted in the same breath as the box tick (`final_report.md` section 4 step 4).
- It does **not** seal, archive, re-score, lift a cell, or touch `temp/ux_matrix/`.
- It does **not** delegate: Commits A-D are executed by agent sessions under this track; the
  met-claim itself remains the owner's to accept on the receipt.

## Program commissioned (Astra's Commits A-D, now the track's work plan)

| Commit | Artifact | State |
|---|---|---|
| A — interpretation & measurement protocol | `ac1_interpretation_and_measurement_protocol.md` (this folder) | commissioned |
| B — repair the evidence-to-cell instrument + runner input checks | per-cell assignment rules (7 mapped cells) + `run.py` acceptance-input checks | commissioned |
| C — calibration & independent validation | `ac1_instrument_validation.md`: receipt corpus, anchors, N>=3 blinded cold scorers, held-out boundary cases, disagreement log | commissioned |
| D — acceptance receipt & disposition | fresh `run.py` receipt over the filed grid; AC-1 met entered only if the validated instrument supports the assignments and the output clears 90 | **blocked on C** |

**Track state, deliberately unchanged by the ruling itself:** LIVE, unsealed, unarchived; AC-1
NOT CLAIMED MET; the close-out package (`final_report.md`) remains the prepared answer and its
section-4 steps 1-9 now execute in the order the calibration program produces admissible evidence.
