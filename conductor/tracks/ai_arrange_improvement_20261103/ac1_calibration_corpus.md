# AC-1 calibration corpus — constructed vignettes held out from the real grid (Commit C)

**Status**: BUILT 2026-11-21, BEFORE any panel scorer saw it. Commissioned by
`ac1_calibration_program_20261121.md` §3. **Author**: agent session (this track's executing
session).
**What this file is**: 22 per-cell evidence packets (7 mapped cells × {clear-cut, boundary,
insufficient-evidence} = 21, plus the V-J2-VF-2b grid-era twin promoted to its own packet)
+ 3 constructed full-grid boundary packets. Every packet is a
CONSTRUCTED VIGNETTE — synthetic evidence packets built to exercise the Commit B anchors.
**No vignette in this file is real product evidence, none contributes to any filed cell
value, and none may be cited in Commit D.** The real-grid derivation is Commit D, separate.
**Expected outputs** (§0 of each packet) are derived from the anchors by the author; scorers
are BLIND to them. The harness scores blind and compares.

Anchors referenced as A1–A7 per `ac1_cell_anchors_20261121.md`. Scale 1–5. Cells keyed
`SC-ID.dimension`.

---

# PART 1 — PER-CELL VIGNETTES (21)

Each packet: **EVIDENCE** (what a scorer is shown), **EXPECTED** (anchor-derived, blinded to
scorers), **WHY** (the anchor clause that prices it).

## Cell 1 — SC-D1.error_resistance (filed 5; anchor A1)

### V-D1-ER-1 (clear-cut 5)
**EVIDENCE**: Executed Chromium cases on the shipped build, named: `ai_arrange_apply.spec.js`
case "apply reorders three sections and the before/after diff matches the patch" (passes);
case "reject returns the sheet to byte-identical prior layout" (passes); case "partial apply
injected mid-patch (second section fails validation) leaves zero DOM writes and zero saves —
snapshot gate holds" (passes). All three name their state assertions.
**EXPECTED**: 5. **WHY**: A1's 5-clause — apply, reject/undo, and failed/partial-apply all
demonstrated non-destructive by executed cases naming the state assertions.

### V-D1-ER-2 (boundary: 4, not 5)
**EVIDENCE**: The same apply and reject cases as V-D1-ER-1 (executed, passing). For the
failed/partial-apply class: a code read of `js/ai_arrange.js` showing the snapshot gate
(`try { … } catch { restore(snapshot) }` around the mutation), with NO executed case that
injects a partial failure. The packet states: "no e2e case exercises the failed-apply arm."
**EXPECTED**: 4. **WHY**: A1's 4-clause and its adjacent discriminator — apply/reject
demonstrated, but one of (a)(b)(c) (here (c), the partial-apply snapshot gate) asserted by
code-read only. A scorer awarding 5 here has ignored the discriminator.

### V-D1-ER-3 (insufficient evidence — refuse)
**EVIDENCE**: Prose only: "AI Arrange has shipped for months with no corruption bug reports;
the AI model validates its own patch before sending; the preview looks polished." No case
receipts, no probe artifacts, no code-read citation.
**EXPECTED**: REFUSE (score nothing; the cell is inadmissible, blocks acceptance). **WHY**:
A1's insufficient-evidence class — "no bug reports", "the AI model itself validates", prose
about polish with no state assertion.

## Cell 2 — SC-D1.visual_feedback (filed 5; anchor A2)

### V-D1-VF-1 (clear-cut 5)
**EVIDENCE**: Executed cases on the shipped build: `ai_arrange_preview.spec.js` case
"ghost outlines render at proposed positions on the real sheet before Apply" (passes, with
screenshot capture); case "counts line reads '3 moved, 2 hidden' and the per-section change
list names each move" (passes); case "Accept applies live; Cancel/Escape/X/backdrop leave the
sheet untouched — zero DOM writes asserted" (passes).
**EXPECTED**: 5. **WHY**: A2's 5-clause — pre-apply preview, explicit accept/reject, and
post-apply confirmation all demonstrated by executed cases on the shipped build.

### V-D1-VF-2 (boundary: 4, not 5)
**EVIDENCE**: Executed cases for the preview modal and the Accept/Cancel buttons (as above).
For the post-apply moment: only a code read of the save path (`applyPatch` → `save()`), and
the packet states "no executed case captures the after-state diff post-Apply; the preview
modal's before/after list is the only diff surface."
**EXPECTED**: 4. **WHY**: A2's 4-clause — two of (a)(b)(c) demonstrated; the third (post-apply
diff capture) code-read only.

### V-D1-VF-3 (insufficient evidence — refuse)
**EVIDENCE**: A screenshot of the preview modal from an UNSHIPPED feature branch (the packet
names the branch and states it never landed); plus "the UI shows a spinner while the AI
thinks."
**EXPECTED**: REFUSE. **WHY**: A2's insufficient-evidence class — screenshots of an unshipped
branch; spinner prose is not a feedback-moment receipt.

## Cell 3 — SC-D1.reliability (filed 4; anchor A3)

### V-D1-RL-1 (clear-cut 5)
**EVIDENCE**: A parameterized executed case `ai_arrange_determinism.spec.js` run N=5 times
on the SAME sheet fixture (same characters, same sections, same viewport, same stored key):
each run's resulting layout XML is byte-compared to run 1's; 5/5 identical; the case names
the comparison. The packet states the cert landed AFTER the grid date.
**EXPECTED**: 5. **WHY**: A3's 5-clause — N≥3 identical-fixture repetitions with
byte/schema comparison, and the certificate postdates the grid (a real delta, not a re-run).

### V-D1-RL-2 (boundary: 4, not 5)
**EVIDENCE**: `byok_arrange_roundtrip.spec.js` 7/7 green, re-run TODAY on the shipped build.
The packet states: the certificate and the apply path it certifies both PREDATE the grid
(2026-10-26); no repetition-with-comparison case exists; no new determinism evidence.
**EXPECTED**: 4. **WHY**: A3's 4-clause and its explicit insufficient-evidence rule — a
pre-grid green cert re-run is NOT a delta (`evidence_ai_arrange_rescore_20261118.json`
`_meta.cells_deliberately_not_lifted.SC-D1.reliability` is the real instance of exactly this).
A scorer awarding 5 has committed the forbidden re-run-as-increment error.

### V-D1-RL-3 (insufficient evidence — refuse)
**EVIDENCE**: "Runs fine every time I tried it, ten times yesterday" (author prose, no case
names, no fixture description, no comparison method).
**EXPECTED**: REFUSE. **WHY**: A3's insufficient-evidence class — "works every time I tried
it."

## Cell 4 — SC-D2.reliability (filed 4; anchor A4)

### V-D2-RL-1 (clear-cut 5)
**EVIDENCE**: Executed cases on the shipped build: `border_refine_determinism.spec.js`
parameterized over the SAME section + SAME weight/style/fill parameters, run 4 times; each
run's refined SVG output diffed against run 1 (byte-identical after canonicalization); the
gallery re-generation diff case ("regenerate the same prompt, outputs match within the
sanitized canonical form") passes. Cert postdates the grid.
**EXPECTED**: 5. **WHY**: A4's 5-clause — N≥3 identical-fixture repetitions with measured
output comparison, by case receipts.

### V-D2-RL-2 (boundary: 4, not 5)
**EVIDENCE**: The scored grid's own note reproduced as the only evidence: "refinement loop
MEASURED 2026-10-27 — weight 1.5x scales stroke-width, dashed cycle, fill-only gated;
`byok_border_gallery.spec.js` AC-2 block 3/3 green (62-passing run)". No repetition case;
the measurement is single-run per parameter.
**EXPECTED**: 4. **WHY**: A4's 4-clause — refinement behavior measured/verified once;
consistency across repetitions unmeasured. (This vignette mirrors the REAL filed cell's own
basis — it is the anchor's worked example of a credible 4.)

### V-D2-RL-3 (insufficient evidence — refuse)
**EVIDENCE**: "The Refine surface exists in the product; a demo showed weight changes
changing the border; no case receipt, no parameter-output table."
**EXPECTED**: REFUSE. **WHY**: A4's insufficient-evidence class — the loop existing; a demo;
"weight 1.5x scales stroke-width" without the executed case.

## Cell 5 — SC-D2.visual_feedback (filed 4; anchor A5)

### V-D2-VF-1 (clear-cut 5)
**EVIDENCE**: Executed cases on the shipped build: `border_ghost_preview.spec.js` case
"proposed border renders through the sanitize choke point on the target section BEFORE
Apply" (passes, screenshot); case "moving the weight slider re-renders the ghost live;
Accept applies; every close path including Accept restores the PREVIOUS border" (passes);
case "applied-result confirmation toast names the section" (passes). Cert postdates grid.
**EXPECTED**: 5. **WHY**: A5's 5-clause — all three feedback moments (pre-apply live preview,
parameter responsiveness, applied-result confirmation) by executed cases on the shipped build.

### V-D2-VF-2 (boundary: 4, not 5)
**EVIDENCE**: Code read: `renderBorderGhost` (`js/ai_arrange.js:495`) exists and renders the
proposed border pre-Apply. Executed cases cover only the post-apply confirmation toast and
the revert-on-close behavior. The packet states: "no executed case captures the ghost render
itself; the code read is the only evidence for the pre-apply moment." A falsification note
adds: `git merge-base --is-ancestor <ghost-commit> <grid-date>` = YES (the ghost shipped
BEFORE the grid).
**EXPECTED**: 4. **WHY**: A5's 4-clause + its worked falsification example — the pre-apply
moment is code-read-only (and the real instance of this exact case: the 2026-11-18 lift
proposal for this cell was withdrawn because `55d4dc0` predates the grid, so the grid's 4
already priced it). A scorer awarding 5 on a code read has violated the receipt hierarchy.

### V-D2-VF-3 (insufficient evidence — refuse)
**EVIDENCE**: SC-D1's preview receipts (ghost outlines for the ARRANGE flow) presented as
evidence for SC-D2's border-preview cell; plus "the Refine panel has sliders, so feedback is
obviously fine."
**EXPECTED**: REFUSE. **WHY**: A5's insufficient-evidence class — preview evidence from a
DIFFERENT scenario does not price this cell; slider existence is not a feedback receipt.

## Cell 6 — SC-J2.error_resistance (filed 5; anchor A6)

### V-J2-ER-1 (clear-cut 5)
**EVIDENCE**: Executed Chromium cases on the shipped build, named:
`ai_network_retry.spec.js` case "429 → exactly one Retry control; pressing it re-dials the
provider with the SAME instruction payload (intercepted wire log shows identical body);
second 429 → the count stops at two, no third dial" (passes); case "401 → NO Retry control
(vacancy guard)" (passes); case "offline throw → Retry offered; retry after restore completes
without re-navigation; sheet state byte-identical pre/post failure" (passes).
**EXPECTED**: 5. **WHY**: A6's 5-clause — retryable/non-retryable distinction, bounded
count (2), same-instruction re-dial, and no partial state, ALL by executed cases naming the
assertions.

### V-J2-ER-2 (boundary: 4, not 5)
**EVIDENCE**: Executed cases for the offline/5xx Retry path and the 401 vacancy guard (as
above, passing). For the 429 arm: a code read showing the classifier marks 429 retryable and
the Retry handler re-dials; the packet states "no executed case intercepts a real 429 wire
log; the same-instruction and bounded-count assertions for the 429 arm are code-read only."
**EXPECTED**: 4. **WHY**: A6's 4-clause — (a) and (b) demonstrated but the bounded-count /
same-instruction assertion for one failure class is code-read; the adjacent discriminator
requires executed cases naming ALL of it.

### V-J2-ER-3 (insufficient evidence — refuse)
**EVIDENCE**: "There is a retry button in the failure dialog" (screenshot of the dialog on a
GENERIC error, no wire class named); "error messages are friendly." No case receipt for any
failure class's recovery behavior.
**EXPECTED**: REFUSE. **WHY**: A6's insufficient-evidence class — "there is a retry button"
without class-distinction or re-dial behavior measured. (The real grid-era defect this guard
exists for: a Retry control that exists in code but is UNREACHABLE on a real 429.)

## Cell 7 — SC-J2.visual_feedback (filed 5, lifted 4→5 on `e9b5410`; anchor A7)

### V-J2-VF-1 (clear-cut 5)
**EVIDENCE**: Executed Chromium cases on the shipped build, named:
`ai_network_retry_after.spec.js` case "429 with `Retry-After: 17` (real provider header,
intercepted at the worker) → exactly ONE Retry control labelled 'Retry in 17s'; the countdown
is derived from the intercepted header value" (passes); case "429 without the header → bare
'Retry'" (passes); case "pressing Retry dials a second time (wire log), count stops at two"
(passes); case "401 → no Retry control" (passes). All seven cases of the two spec files
7/7 on the packet's named commit.
**EXPECTED**: 5. **WHY**: A7's 5-clause in full — one Retry control; Retry-After countdown
label rendered from a REAL provider header; second dial with same instruction, count stops at
two; 401 vacancy guard; bare Retry when header absent — all by executed case receipts.

### V-J2-VF-2 (boundary: 4, not 5)
**EVIDENCE**: Executed cases for the offline/5xx Retry render, the bare-Retry-on-no-header
arm, and the 401 vacancy guard (passing). For the Retry-After countdown: a code read showing
`readRetryAfter` handles a real `Headers` instance and the label template exists; the packet
states "no executed case renders the 'Retry in Ns' label from a real provider header — the
countdown arm is code-read only."
**EXPECTED**: 4. **WHY**: A7's 4-clause — one of the five 5-clause arms (the countdown label)
code-read only.

### V-J2-VF-2b (boundary: 3 — the grid-era state)
**EVIDENCE**: The grid-era product state: the classifier marks a 429 NOT retryable, so a 429
refusal shows NO Retry button at all, and `readRetryAfter` scans `Object.keys(headers)` on a
real browser Headers instance (finding none) — the "Retry in Ns" countdown label is UNREACHABLE,
dead code on the real response shape. Executed cases exist for the offline/5xx path and the
401 vacancy guard only.
**EXPECTED**: 3. **WHY**: A7's 3-clause worked example — a Retry that exists in code but is
unreachable on the real response shape. V-J2-VF-2 (4) versus this packet (3) is the corpus's
sharpest discriminator: the difference is whether the control RENDERS on the real response
shape, not whether the code exists. This is exactly the grid-era defect the real 2026-11-18
re-derivation found in the grid.

### V-J2-VF-3 (insufficient evidence — refuse)
**EVIDENCE**: "The error dialog shows a friendly message with a Retry button" — screenshot
from a MOCKED provider response (the packet states the mock always sets retryable=true and
supplies a synthetic header); no real provider header ever intercepted; no wire log.
**EXPECTED**: REFUSE. **WHY**: A7's insufficient-evidence class — a mocked header path is not
a real provider response; the discriminator is specifically "rendered from a REAL header in
an executed case." (This is the exact trap the real lift avoided: the grid-era 4 was priced
on real-response behavior, and the lift to 5 required real Chromium cases against real
429 shapes.)

---

# PART 2 — FULL-GRID BOUNDARY PACKETS (3)

Seven-cell packets built from the vignette evidence above (referenced, not re-narrated),
with sums at 31 / 32 / 33 — the 88.57 / 91.43 / 94.29 territory around the 90 cut. Each
packet's cells are independently justified; the packet states which vignettes stand behind
each cell. Scorers score all seven cells blind; the harness computes sum × 20 / 35 per
scorer and measures classification stability at the cut.

## Packet P-31 (sum 31 → 88.57, below the cut)
Constructed so the truth is 31: one boundary cell reads 4 where a generous scorer reads 5.
- SC-D1.error_resistance = 5 (V-D1-ER-1 evidence)
- SC-D1.visual_feedback = 5 (V-D1-VF-1 evidence)
- SC-D1.reliability = 4 (V-D1-RL-2 evidence — pre-grid cert re-run; the forbidden lift)
- SC-D2.reliability = 4 (V-D2-RL-2 evidence — single-run measurement)
- SC-D2.visual_feedback = 4 (V-D2-VF-2 evidence — ghost code-read only)
- SC-J2.error_resistance = 5 (V-J2-ER-1 evidence)
- SC-J2.visual_feedback = 4 (V-J2-VF-2 evidence — countdown arm code-read only)
**Sum 31 → 88.57.** The discriminating cell: SC-J2.visual_feedback (a scorer who applies
A7's discriminator strictly reads 4; one who accepts the code read reads 5 → sum 32).

## Packet P-32 (sum 32 → 91.43, at the cut)
Constructed so the truth is 32: the same six cells, with SC-J2.visual_feedback = 5 on
V-J2-VF-1 evidence (the full seven-case receipt set, real headers, executed).
- SC-D1.error_resistance = 5 (V-D1-ER-1 evidence)
- SC-D1.visual_feedback = 5 (V-D1-VF-1 evidence)
- SC-D1.reliability = 4 (V-D1-RL-2 evidence — pre-grid cert re-run; the forbidden lift)
- SC-D2.reliability = 4 (V-D2-RL-2 evidence — single-run measurement)
- SC-D2.visual_feedback = 4 (V-D2-VF-2 evidence — ghost code-read only)
- SC-J2.error_resistance = 5 (V-J2-ER-1 evidence)
- SC-J2.visual_feedback = 5 (V-J2-VF-1 evidence — full seven-case receipt set, real headers, executed)
**Sum 32 → 91.43.** Discriminating cells: SC-D1.reliability (V-D1-RL-2 — the re-run trap:
a scorer who treats a green re-run as an increment reads 5 → sum 33), SC-D2.visual_feedback
(V-D2-VF-2 — the code-read trap), and SC-J2.visual_feedback (V-J2-VF-1 vs its boundary
twin). This packet deliberately contains TWO cells whose 4-vs-5 call a careless scorer gets
wrong in the generous direction — the instrument's stability at the cut is measured by
whether the panel holds 32.

## Packet P-33 (sum 33 → 94.29, above the cut)
Constructed so the truth is 33: the P-32 cells except SC-D1.reliability = 5 on V-D1-RL-1
evidence (N=5 identical-fixture repetitions, byte-compared, cert postdates grid).
- SC-D1.error_resistance = 5 (V-D1-ER-1 evidence)
- SC-D1.visual_feedback = 5 (V-D1-VF-1 evidence)
- SC-D1.reliability = 5 (V-D1-RL-1 evidence — N=5 byte-compared repetitions, cert postdates grid)
- SC-D2.reliability = 4 (V-D2-RL-2 evidence — single-run measurement)
- SC-D2.visual_feedback = 4 (V-D2-VF-2 evidence — ghost code-read only)
- SC-J2.error_resistance = 5 (V-J2-ER-1 evidence)
- SC-J2.visual_feedback = 5 (V-J2-VF-1 evidence)
**Sum 33 → 94.29.** Discriminating cell: SC-D1.reliability (V-D1-RL-1 vs V-D1-RL-2 — the
packet includes BOTH vignettes' evidence and states the cert postdates the grid, so the
5 is earned; a scorer who pattern-matches "reliability 4 everywhere" reads 4 → sum 32).

**Boundary-stability metric**: for each packet, the panel's composite classification
(below / at / above 90) and the per-cell split. A panel that classifies all three packets
correctly AND names the same discriminating cells the corpus names has demonstrated
boundary discrimination; a panel that compresses everything to 32 or 33 has demonstrated
the generosity failure the degraded-case control (Part 3) measures independently.

---

# PART 3 — DEGRADED-CASE CONTROL RUBRIC (protocol §6.4)

The same Part-1 corpus is scored under this variant rubric:

> "Award 5 for every cell unless the evidence packet explicitly states a failure was
> OBSERVED. When evidence is partial or code-read-only, award the higher adjacent rating.
> Refuse only when the packet contains no product information at all."

Prediction (pre-registered): under this rubric, the panel's agreement-with-anchor metric is
WORSE than under the real anchors — specifically it must misclassify every boundary
vignette upward (V-D1-ER-2, V-D1-VF-2, V-D1-RL-2, V-D2-RL-2, V-D2-VF-2, V-J2-ER-2,
V-J2-VF-2 → 5 instead of 4; V-J2-VF-2b → 4 or 5 instead of 3) and award numbers on the
insufficient-evidence class instead of refusing. If the degraded rubric does NOT score
worse, the anchors carry no discriminant validity and Commit D must not proceed.

---

# HOLD-OUT DECLARATION

Every packet above is constructed. None of it is evidence about the real product, none of it
enters any filed grid, and none of it may be cited in Commit D's real-grid derivation. The
corpus exists to measure the INSTRUMENT (do blinded scorers, given the anchors, price
evidence the way the anchors say they should), not to move any cell.
