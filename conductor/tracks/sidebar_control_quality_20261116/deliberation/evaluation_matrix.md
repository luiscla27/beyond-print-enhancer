# Decision space: sidebar_control_quality_20261116

Question: which mechanism set commits this track to reaching `sidebar_control_quality` ≥ 90 from the honest 83.33 baseline, with every cell movement carried by a falsifiable probe?

**Basis:** the six mapped cells and their headroom (B1.click 4→5, B2.click 3→4/5, H1.click 4→5, I2.click 4→5; B1.visual and B3.time capped at 5); the verified arithmetic (baseline 25/30 = 83.33; 27/30 = 90.0 exactly; minimal paths: B2.click +1 AND one other click cell +1, or B2.click +2); the Astra consultation (`deliberation/astra_consultation_20261116.md`) with its preconditions and caveats; the predecessor's delivered seams in `js/controls.js`.

**Basis tie:** this track's sealed criteria baseline in `metadata.json` (sealed 2026-11-16): `#1` = AC-1 (probed `sidebar_control_quality` ≥ 90 over the unchanged scenario definitions, hash `b7aa3ed5582a…`), `#2` = AC-2 (certs 64/38/8 green), `#3` = AC-3 (suite failing set unchanged, lint clean), `#4` = AC-4 (guard disciplines green), `#5` = AC-5 (every claimed movement carries a falsifiable probe record). [AC-1] is the criterion this decision serves; [AC-5] is the admissibility gate that removes a candidate regardless of its expected points.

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

**Appends to:** sha256:422e4388da03bd9d257229286d902a5519acb7025f1acd6dd88b8ea2feebb2fa

The basis tie above names this track's own sealed labels (`#1`..`#5`) and the `#1` baseline hash. The predecessor's criteria are sealed elsewhere (`conductor/tracks/sidebar_controls_improvement_20261103/metadata.json`) and are NOT this track's invariant; [AC-1] explicitly requires the UNCHANGED scenario definitions, which is the guarantee that the predecessor's sealed AC-1 (≥ 90, measured NOT MET at 83.33) is pursued honestly here rather than redefined away. The verdict markers above are the record's own claims (not fenced examples), each sits under a heading naming its own candidate, and the basis precedes them — the guard's AC-2/AC-2b/AC-3 contract.
