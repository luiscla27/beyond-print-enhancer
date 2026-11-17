# Decision space: sidebar_control_quality_20261116

Question: which mechanism set commits this track to reaching `sidebar_control_quality` ≥ 90 from the honest 83.33 baseline, with every cell movement carried by a falsifiable probe?

**Basis:** the rubric is `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` (sha256:8784e0bd5e1f908723c47d2b995a287ddfe37a457690e0614ff85c93d0f9e55c) and the criterion under test is `sidebar_control_quality` (weight 8%; honest baseline 25/30 = 83.33, target ≥ 90 = 27/30 exactly) with its six mapped cells and their headroom (B1.click 4→5, B2.click 3→4/5, H1.click 4→5, I2.click 4→5; B1.visual and B3.time capped at 5); verified arithmetic: 27/30 = 90.0 exactly, minimal paths B2.click +1 AND one other click cell +1, or B2.click +2. **Basis tie:** sealed against this track's own lock — label `#1`/AC-1, baseline sha256:2c76cb40774ae8b3055ee6ee2ede8e7cac8afd3d0a9018c3efebd2204d0f5087 (metadata.json, key acceptance_criteria.criteria["AC-1"], sealed 2026-11-16T16:48:37Z); `#2` AC-2 (certs 64/38/8 green), `#3` AC-3 (suite failing set unchanged, lint clean), `#4` AC-4 (guard disciplines green) and `#5` AC-5 (every claimed movement carries a falsifiable probe record) are the constraints this decision must not break. [AC-1] is the criterion this decision serves; [AC-5] is the admissibility gate that removes a candidate regardless of its expected points.

**Sources (pinned for provenance — not part of the basis claim):**
- Astra consultation `deliberation/astra_consultation_20261116.md` (sha256:cf7993b6df557f3a5ba496e531af75bac0fe53c1804134c43bf69e1f1569f069) — its preconditions and caveats bind the committed set.
- Predecessor delivered seams `js/controls.js` (sha256:d57220f932f07e283ee3f02d0a9886d21de9e70c22399a3339218d40b2f1d185).
- Predecessor honest close-out grid `conductor/tracks/sidebar_controls_improvement_20261103/evidence_sidebar_control_quality_unchanged.json` (run.py receipt: sidebar_control_quality 83.33).

## Comparison (admissible candidates only — no verdicts in this table)

| Dimension | M1 exact font entry | M2 bulk visibility | M3 direct section toggle |
|---|---|---|---|
| Mapped cell(s) | B2.click (3→4/5) | I2.click (4→5), secondary B1.click | B1.click (4→5) |
| Points to 27/30 | required in every path | one of two sufficient seconds | one of two sufficient seconds |
| Precondition risk | medium (B2 probe) | HIGH (I2 probe — if I2 has no repeated operations, M2 is void) | medium (B1 probe) |
| Effort | small–medium | medium | medium |
| Regression surface | reflow, invalid input, undo noise, certs 64/38 | scope confusion, nested sections, render cost on the 100+ fixture (its own time cell) | data-state-safety gate (hidden section with no way back caps all at 70), print leakage |
| Predecessor synergy | independent (new control beside slider) | pays the named "filter reset clarity" debt | reuses the visibility handler the predecessor made programmatically reachable |

## Candidate M1 — Exact font-size entry paired with a live slider

**verdict candidate_m1:** ADOPTED UNCONDITIONALLY into the committed set. It is the only mechanism present in EVERY minimal path to 27/30, the smallest effort, and the cheapest precondition probe (the B2 baseline probe). Its own file states the precondition falsifiably (repeated slider corrections and/or a separate Apply step today) and carries Astra's caveat verbatim — if the current control already reaches the value in one operation, M1 contributes nothing to [AC-1] and is demoted to an accessibility complement (the B2 accessibility=2 cell is not a mapped cell and is never credited here).

## Candidate M2 — Bulk visibility actions with explicit scope

**verdict candidate_m2:** ADOPTED CONDITIONALLY as the leading second mechanism. Highest single-cell yield (I2.click +1 completes 27/30 with M1) and it pays the predecessor's named "filter reset clarity" debt. Conditional on the Phase 1 I2 probe showing the unchanged scenario contains repeated per-section visibility operations — Astra's own bar: "an invented bulk task cannot establish movement in an unchanged I2 scenario."

## Candidate M3 — Direct section-visibility toggle on the sheet

**verdict candidate_m3:** ADOPTED CONDITIONALLY as the committed substitute. It is Astra's named substitute ("Otherwise substitute direct section toggling with measured B1.click +1"); it completes 27/30 with M1 when M2's precondition fails; and it reuses the predecessor's programmatically-reachable visibility handler so sidebar and sheet state can never disagree. Its own record makes the restoration path part of the mechanism because a hidden section with no way back violates the `data_state_safety` gate.

## Not carried as candidates

Each with its reason; the recall conditions live in `counterfactual_ledger.md`.

- **M4 persistent print-layout feedback** — admissible but DEFERRED to reserve: the only candidate whose risk (preview/output divergence) can invalidate its own measurement, and medium-large effort against candidates reaching the same two points with smaller surfaces.
- **M5 remember explicit choices** — no guaranteed mapped movement (cold-start gets no credit; the scenario set may not exercise returning sessions); storage-seeding hazard confounds the probe.
- **M6 paper/margin presets** — zero mapped-cell headroom (B3.time capped at 5; Astra: "none in B3.time: already 5").
- **Keyboard shortcuts as primary fix** — confounded measurement (trades pointer clicks for focus work; Astra's contract requires keyboard reported separately).
- **Drag interactions** — dominated by M1's exact entry on the precision axis the gap analysis names.
- **Double-click / double-toggle** — two activations are not a one-click shortcut; the rubric counts interactions.
- **Color-picker affordance** — no mapped scenario exercises it.

## Why not M1+M2+M3 all at once

The criterion needs exactly two cell points; building all three spends effort the arithmetic does not require and widens the regression surface (three mechanisms × their cert/undo/print surfaces) against [AC-2] and [AC-3]. The committed set is the minimal plausible path Astra named, with the substitute pre-named so the decision does not reopen if M2's precondition fails. Also rejected as a process: building before probing — the predecessor's voided "86" projection and fabricated "92" both came from rating movement asserted without a probe, and [AC-5] makes that inadmissible permanently.

## Amendment (2026-11-16): the tie stated against the sealed lock

**Appends to:** sha256:954520ce5fa0c674fafdf12d0819c8138f47c113d7de1e297f15ea6131c3690c

The basis tie above names this track's own sealed labels (`#1`..`#5`) and the `#1` baseline hash. The predecessor's criteria are sealed elsewhere (`conductor/tracks/sidebar_controls_improvement_20261103/metadata.json`) and are NOT this track's invariant; [AC-1] explicitly requires the UNCHANGED scenario definitions, which is the guarantee that the predecessor's sealed AC-1 (≥ 90, measured NOT MET at 83.33) is pursued honestly here rather than redefined away. The verdict markers above are the record's own claims (not fenced examples), each sits under a heading naming its own candidate, and the basis precedes them — the guard's AC-2/AC-2b/AC-3 contract.
