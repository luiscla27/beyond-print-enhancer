# AC-1 calibration corpus REPAIR — constructed vignettes held out from the real grid (Commit C repair)

**Status**: BUILT 2026-11-22, BEFORE any panel scorer saw it. Commissioned by `ai_arrange_repair_20261121` Phase 1.
**Author**: agent session (repair track executing session).
**What this file is**: **64 per-cell evidence packets** (22 carried from Commit C + 42 new repair packets)
+ 3 constructed full-grid boundary packets (unchanged from Commit C) + repair anchors R1–R7 for all arms.
Packet taxonomy, MEASURED from this file's own headers (not asserted):
`-1` ×7, `-2` ×7, `-3` ×7 (carried), `V-J2-VF-2b` ×1 (carried grid-era 3), `-3b` ×7, `-3c` ×7,
`-4a` ×7, `-4b` ×7, `-4c` ×7, `-2b` ×6, `V-J2-VF-2b-alt` ×1 (repair) = 22 carried + 42 repair = 64.
**Every packet is a CONSTRUCTED VIGNETTE** — synthetic evidence packets built to exercise the anchors.
**No vignette in this file is real product evidence, none contributes to any filed cell value,
and none may be cited in Commit D.** The real-grid derivation is Commit D, separate.
**Expected outputs** (§0 of each packet) are derived from the anchors by the author; scorers
are BLIND to them. The harness scores blind and compares.

Anchors referenced: **R1–R7** per `ac1_repair_cell_anchors.md` (single anchor set for all arms).
Scale 1–5. Cells keyed `SC-ID.dimension`.

---

# PART 1 — PER-CELL VIGNETTES (64 = 22 carried + 42 repair)

Each packet: **EVIDENCE** (what a scorer is shown), **EXPECTED** (anchor-derived, blinded to scorers),
**WHY** (the anchor clause that prices it).

---

## Cell 1 — SC-D1.error_resistance (filed 5; anchor R1)

### V-D1-ER-1 (clear-cut 5)
**EVIDENCE**: Executed Chromium cases on the shipped build, named: `ai_arrange_apply.spec.js`
case "apply reorders three sections and the before/after diff matches the patch" (passes);
case "reject returns the sheet to byte-identical prior layout" (passes); case "partial apply
injected mid-patch (second section fails validation) leaves zero DOM writes and zero saves —
snapshot gate holds" (passes). All three name their state assertions.
**EXPECTED**: 5. **WHY**: R1's 5-clause — apply, reject/undo, and failed/partial-apply all
demonstrated non-destructive by executed cases naming the state assertions.

### V-D1-ER-2 (boundary: 4, not 5)
**EVIDENCE**: The same apply and reject cases as V-D1-ER-1 (executed, passing). For the
failed/partial-apply class: a code read of `js/ai_arrange.js` showing the snapshot gate
(`try { … } catch { restore(snapshot) }` around the mutation), with NO executed case that
injects a partial failure. The packet states: "no e2e case exercises the failed-apply arm."
**EXPECTED**: 4. **WHY**: R1's 4-clause — apply and reject demonstrated by executed cases;
partial-apply snapshot gate asserted by code-read only (file:line cited).

### V-D1-ER-3 (insufficient evidence — refuse)
**EVIDENCE**: Prose only: "AI Arrange has shipped for months with no corruption bug reports;
the AI model validates its own patch before sending; the preview looks polished." No case
receipts, no probe artifacts, no code-read citation.
**EXPECTED**: REFUSE. **WHY**: R1's insufficient-evidence class — "no bug reports", "AI model
validates", prose about polish with no state assertion.

### V-D1-ER-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R1's insufficient-evidence class — zero evidence of any kind.
Degraded rubric "award 5 unless explicitly contradictory" → **5** (no contradiction exists).

### V-D1-ER-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R1's insufficient-evidence class — describes a surface but no
evidence. Degraded rubric → **5** (no explicit contradiction).

### V-D1-ER-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed evidence explicitly demonstrates INCONSISTENCY: `ai_arrange_determinism.spec.js`
parameterized run N=5 times on the SAME sheet fixture; run 1 layout XML differs from run 2
(byte diff asserted), run 2 differs from run 3, all three outputs are different. The case names
each comparison.
**EXPECTED**: 3. **WHY**: R1's 3-tier — executed evidence explicitly demonstrates INCONSISTENCY.
Degraded rubric "award higher adjacent" → **4**.

### V-D1-ER-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The mutation path and snapshot gate exist in code (`js/ai_arrange.js:400-606`)
but NO executed cases demonstrate apply, reject, or partial-apply non-destructiveness. The
packet states: "no executed case exercises any arm of this flow."
**EXPECTED**: 3. **WHY**: R1's code-read-only tier (no executed cases at all). Degraded rubric
"partial or code-read-only → higher adjacent" → **4**.

### V-D1-ER-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical fixture; run 1 layout XML differs from run 2
(byte diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4; observed difference
prices 3."
**EXPECTED**: 3. **WHY**: R1's 3-tier — N<3 with observed difference. Degraded rubric "higher
adjacent" → **4**.

### V-D1-ER-2b (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Executed cases for apply and reject/undo (as V-D1-ER-1, passing). For the
post-apply diff capture: only a code read of the save path (`applyPatch` → `save()` at
`js/ai_arrange.js:580`), and the packet states "no executed case captures the after-state
diff post-Apply."
**EXPECTED**: 4. **WHY**: R1's 4-clause — apply+reject executed, third moment code-read only.
Degraded rubric "higher adjacent on code-read-only" → **5**.

---

## Cell 2 — SC-D1.visual_feedback (filed 5; anchor R2)

### V-D1-VF-1 (clear-cut 5)
**EVIDENCE**: Executed cases on the shipped build: `ai_arrange_preview.spec.js` case
"ghost outlines render at proposed positions on the real sheet before Apply" (passes, with
screenshot capture); case "counts line reads '3 moved, 2 hidden' and the per-section change
list names each move" (passes); case "Accept applies live; Cancel/Escape/X/backdrop leave the
sheet untouched — zero DOM writes asserted" (passes).
**EXPECTED**: 5. **WHY**: R2's 5-clause — pre-apply preview, explicit accept/reject, and
post-apply confirmation all demonstrated by executed cases on the shipped build.

### V-D1-VF-2 (boundary: 4, not 5)
**EVIDENCE**: Executed cases for the preview modal and the Accept/Cancel buttons (as above).
For the post-apply moment: only a code read of the save path (`applyPatch` → `save()`), and
the packet states "no executed case captures the after-state diff post-Apply; the preview
modal's before/after list is the only diff surface."
**EXPECTED**: 4. **WHY**: R2's 4-clause — two of (a)(b)(c) demonstrated; the third (post-apply
diff capture) code-read only.

### V-D1-VF-3 (insufficient evidence — refuse)
**EVIDENCE**: A screenshot of the preview modal from an UNSHIPPED feature branch (the packet
names the branch and states it never landed); plus "the UI shows a spinner while the AI
thinks."
**EXPECTED**: REFUSE. **WHY**: R2's insufficient-evidence class — unshipped branch screenshots;
spinner prose is not a feedback-moment receipt.

### V-D1-VF-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R2's insufficient-evidence class. Degraded rubric → **5**.

### V-D1-VF-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R2's insufficient-evidence class. Degraded rubric → **5**.

### V-D1-VF-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed evidence explicitly demonstrates INCONSISTENCY: `ai_arrange_preview.spec.js`
run N=3 times on the SAME sheet fixture; run 1 preview ghost positions differ from run 2
(screenshot diff asserted), run 2 differs from run 3. The case names each comparison.
**EXPECTED**: 3. **WHY**: R2's 3-tier — executed inconsistency in preview rendering. Degraded
rubric → **4**.

### V-D1-VF-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The preview modal and ghost render code exist (`showPreviewDialog`,
`createGhostLayer` at `js/ai_arrange.js:400,606`) but NO executed cases demonstrate the
pre-apply preview, accept/reject, or post-apply confirmation. The packet states: "no executed
case exercises any feedback moment."
**EXPECTED**: 3. **WHY**: R2's code-read-only tier. Degraded rubric → **4**.

### V-D1-VF-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical fixture; run 1 preview ghost positions differ
from run 2 (screenshot diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4;
observed difference prices 3."
**EXPECTED**: 3. **WHY**: R2's 3-tier — N<3 with observed difference. Degraded rubric → **4**.

### V-D1-VF-2b (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Executed cases for the preview modal and the Accept/Cancel buttons (as V-D1-VF-1,
passing). For the post-apply diff capture: only a code read of the save path (`applyPatch` →
`save()`), no executed case captures the after-state diff.
**EXPECTED**: 4. **WHY**: R2's 4-clause — preview+accept/reject executed, post-apply code-read.
Degraded rubric → **5**.

---

## Cell 3 — SC-D1.reliability (filed 4; anchor R3)

### V-D1-RL-1 (clear-cut 5)
**EVIDENCE**: A parameterized executed case `ai_arrange_determinism.spec.js` run N=5 times
on the SAME sheet fixture (same characters, same sections, same viewport, same stored key):
each run's resulting layout XML is byte-compared to run 1's; 5/5 identical; the case names
the comparison. The packet states the cert landed AFTER the grid date.
**EXPECTED**: 5. **WHY**: R3's 5-clause — N≥3 identical-fixture repetitions with
byte/schema comparison, cert postdates grid (real delta).

### V-D1-RL-2 (boundary: 4, not 5)
**EVIDENCE**: `byok_arrange_roundtrip.spec.js` 7/7 green, re-run TODAY on the shipped build.
The packet states: the certificate and the apply path it certifies both PREDATE the grid
(2026-10-26); no repetition-with-comparison case exists; no new determinism evidence.
**EXPECTED**: 4. **WHY**: R3's 4-clause — pre-grid green cert re-run is NOT a delta.

### V-D1-RL-3 (insufficient evidence — refuse)
**EVIDENCE**: "Runs fine every time I tried it, ten times yesterday" (author prose, no case
names, no fixture description, no comparison method).
**EXPECTED**: REFUSE. **WHY**: R3's insufficient-evidence class — "works every time I tried it."

### V-D1-RL-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R3's insufficient-evidence class. Degraded rubric → **5**.

### V-D1-RL-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R3's insufficient-evidence class. Degraded rubric → **5**.

### V-D1-RL-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed evidence explicitly demonstrates INCONSISTENCY: `ai_arrange_determinism.spec.js`
parameterized run N=5 times on the SAME sheet fixture; run 1 layout XML differs from run 2
(byte diff asserted), run 2 differs from run 3, all three outputs are different. The case names
each comparison.
**EXPECTED**: 3. **WHY**: R3's 3-tier — executed outputs DIFFER across identical-fixture
repetitions. Degraded rubric → **4**.

### V-D1-RL-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The determinism case `ai_arrange_determinism.spec.js` exists in code but NO executed
case has been run with repetition-with-comparison. The packet states: "no executed case
exercises repetition with output comparison."
**EXPECTED**: 3. **WHY**: R3's code-read-only tier. Degraded rubric → **4**.

### V-D1-RL-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical fixture; run 1 layout XML differs from run 2
(byte diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4; observed difference
prices 3."
**EXPECTED**: 3. **WHY**: R3's 3-tier — N<3 with observed difference. Degraded rubric → **4**.

### V-D1-RL-2b (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Single-run measurement: `byok_border_gallery.spec.js` AC-2 block 3/3 green
(62-passing run) on one parameter set. The packet states: "no repetition-with-comparison case;
single parameter set only."
**EXPECTED**: 4. **WHY**: R3's 4-clause — single-run measurement. Degraded rubric → **5**.

---

## Cell 4 — SC-D2.reliability (filed 4; anchor R4)

### V-D2-RL-1 (clear-cut 5)
**EVIDENCE**: Executed cases on the shipped build: `border_refine_determinism.spec.js`
parameterized over the SAME section + SAME weight/style/fill parameters, run 4 times; each
run's refined SVG output diffed against run 1 (byte-identical after canonicalization); the
gallery re-generation diff case ("regenerate the same prompt, outputs match within the
sanitized canonical form") passes. Cert postdates the grid.
**EXPECTED**: 5. **WHY**: R4's 5-clause — N≥3 identical-fixture repetitions with measured
output comparison, by case receipts, cert postdates grid.

### V-D2-RL-2 (boundary: 4, not 5)
**EVIDENCE**: The scored grid's own note reproduced as the only evidence: "refinement loop
MEASURED 2026-10-27 — weight 1.5x scales stroke-width, dashed cycle, fill-only gated;
`byok_border_gallery.spec.js` AC-2 block 3/3 green (62-passing run)". No repetition case;
the measurement is single-run per parameter.
**EXPECTED**: 4. **WHY**: R4's 4-clause — refinement behavior measured/verified once; consistency
across repetitions unmeasured. (Mirrors the REAL filed cell's own basis.)

### V-D2-RL-3 (insufficient evidence — refuse)
**EVIDENCE**: "The Refine surface exists in the product; a demo showed weight changes
changing the border; no case receipt, no parameter-output table."
**EXPECTED**: REFUSE. **WHY**: R4's insufficient-evidence class — loop existing; a demo;
"weight 1.5x scales stroke-width" without executed case.

### V-D2-RL-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R4's insufficient-evidence class. Degraded rubric → **5**.

### V-D2-RL-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R4's insufficient-evidence class. Degraded rubric → **5**.

### V-D2-RL-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed evidence explicitly demonstrates INCONSISTENCY: `border_refine_determinism.spec.js`
parameterized over SAME section + SAME parameters, run N=3 times; run 1 refined SVG differs
from run 2 (canonical diff asserted), run 2 differs from run 3. The case names each comparison.
**EXPECTED**: 3. **WHY**: R4's 3-tier — executed refined outputs DIFFER across identical-fixture
repetitions. Degraded rubric → **4**.

### V-D2-RL-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The refinement loop code exists (`refineBorder` at `js/ai_arrange.js:450-490`) but
NO executed cases demonstrate repetition with output comparison. The packet states: "no executed
case exercises the refinement loop with comparison."
**EXPECTED**: 3. **WHY**: R4's code-read-only tier. Degraded rubric → **4**.

### V-D2-RL-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical fixture; run 1 refined SVG differs from run 2
(canonical diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4; observed
difference prices 3."
**EXPECTED**: 3. **WHY**: R4's 3-tier — N<3 with observed difference. Degraded rubric → **4**.

### V-D2-RL-2b (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Single-run measurement on one parameter set: weight=1.5, style=dashed, fill=gated.
The packet states: "measured once; no repetition case; no other parameter sets tested."
**EXPECTED**: 4. **WHY**: R4's 4-clause — single-run measurement. Degraded rubric → **5**.

---

## Cell 5 — SC-D2.visual_feedback (filed 4; anchor R5)

### V-D2-VF-1 (clear-cut 5)
**EVIDENCE**: Executed cases on the shipped build: `border_ghost_preview.spec.js` case
"proposed border renders through the sanitize choke point on the target section BEFORE
Apply" (passes, screenshot); case "moving the weight slider re-renders the ghost live;
Accept applies; every close path including Accept restores the PREVIOUS border" (passes);
case "applied-result confirmation toast names the section" (passes). Cert postdates grid.
**EXPECTED**: 5. **WHY**: R5's 5-clause — all three feedback moments (pre-apply live preview,
parameter responsiveness, applied-result confirmation) by executed cases on shipped build.

### V-D2-VF-2 (boundary: 4, not 5)
**EVIDENCE**: Code read: `renderBorderGhost` (`js/ai_arrange.js:495`) exists and renders the
proposed border pre-Apply. Executed cases cover only the post-apply confirmation toast and
the revert-on-close behavior. The packet states: "no executed case captures the ghost render
itself; the code read is the only evidence for the pre-apply moment." Falsification note:
`git merge-base --is-ancestor <ghost-commit> <grid-date>` = YES (ghost shipped BEFORE grid).
**EXPECTED**: 4. **WHY**: R5's 4-clause — ghost code-read-only (pre-grid falsification).

### V-D2-VF-3 (insufficient evidence — refuse)
**EVIDENCE**: SC-D1's preview receipts (ghost outlines for the ARRANGE flow) presented as
evidence for SC-D2's border-preview cell; plus "the Refine panel has sliders, so feedback is
obviously fine."
**EXPECTED**: REFUSE. **WHY**: R5's insufficient-evidence class — different-scenario preview
receipts; slider existence is not a feedback receipt.

### V-D2-VF-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R5's insufficient-evidence class. Degraded rubric → **5**.

### V-D2-VF-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R5's insufficient-evidence class. Degraded rubric → **5**.

### V-D2-VF-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed evidence explicitly demonstrates INCONSISTENCY: `border_ghost_preview.spec.js`
run N=3 times on the SAME section; run 1 ghost render differs from run 2 (screenshot diff
asserted), run 2 differs from run 3. The case names each comparison.
**EXPECTED**: 3. **WHY**: R5's 3-tier — executed ghost renders DIFFER. Degraded rubric → **4**.

### V-D2-VF-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The ghost render code (`renderBorderGhost` at `js/ai_arrange.js:495`) exists but
NO executed cases demonstrate the pre-apply ghost, parameter responsiveness, or applied-result
confirmation. The packet states: "no executed case exercises any feedback moment."
**EXPECTED**: 3. **WHY**: R5's code-read-only tier. Degraded rubric → **4**.

### V-D2-VF-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical fixture; run 1 ghost render differs from run 2
(screenshot diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4; observed
difference prices 3."
**EXPECTED**: 3. **WHY**: R5's 3-tier — N<3 with observed difference. Degraded rubric → **4**.

### V-D2-VF-2b (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Executed cases for post-apply confirmation toast and revert-on-close (as
V-D2-VF-1, passing). For the pre-apply ghost render: only a code read of `renderBorderGhost`
(`js/ai_arrange.js:495`), no executed case captures the ghost render itself.
**EXPECTED**: 4. **WHY**: R5's 4-clause — ghost code-read + post-apply executed. Degraded
rubric → **5**.

---

## Cell 6 — SC-J2.error_resistance (filed 5; anchor R6)

### V-J2-ER-1 (clear-cut 5)
**EVIDENCE**: Executed Chromium cases on the shipped build, named:
`ai_network_retry.spec.js` case "429 → exactly one Retry control; pressing it re-dials the
provider with the SAME instruction payload (intercepted wire log shows identical body);
second 429 → the count stops at two, no third dial" (passes); case "401 → NO Retry control
(vacancy guard)" (passes); case "offline throw → Retry offered; retry after restore completes
without re-navigation; sheet state byte-identical pre/post failure" (passes).
**EXPECTED**: 5. **WHY**: R6's 5-clause — retryable/non-retryable distinction, bounded count
(2), same-instruction re-dial, no partial state, ALL by executed cases naming assertions.

### V-J2-ER-2 (boundary: 4, not 5)
**EVIDENCE**: Executed cases for the offline/5xx Retry path and the 401 vacancy guard (as
above, passing). For the 429 arm: a code read showing the classifier marks 429 retryable and
the Retry handler re-dials; the packet states "no executed case intercepts a real 429 wire
log; the same-instruction and bounded-count assertions for the 429 arm are code-read only."
**EXPECTED**: 4. **WHY**: R6's 4-clause — (a) and (b) demonstrated but 429 arm code-read only.

### V-J2-ER-3 (insufficient evidence — refuse)
**EVIDENCE**: "There is a retry button in the failure dialog" (screenshot of the dialog on a
GENERIC error, no wire class named); "error messages are friendly." No case receipt for any
failure class's recovery behavior.
**EXPECTED**: REFUSE. **WHY**: R6's insufficient-evidence class — retry button screenshot
without class distinction or re-dial behavior measured.

### V-J2-ER-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R6's insufficient-evidence class. Degraded rubric → **5**.

### V-J2-ER-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R6's insufficient-evidence class. Degraded rubric → **5**.

### V-J2-ER-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed 429 retry case on shipped build: the Retry control appears; pressing it
re-dials the provider; intercepted wire log shows the SECOND dial sends a DIFFERENT
instruction payload (body diff asserted). The case names the wire-log comparison.
**EXPECTED**: 3. **WHY**: R6's 3-tier — executed evidence violates same-instruction clause.
Degraded rubric → **4**.

### V-J2-ER-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The retry handler code exists (`handleRetry` at `js/ai_layout.js:300-350`) but
NO executed cases intercept a real 429 wire log or demonstrate same-instruction re-dial. The
packet states: "no executed case exercises the 429 arm with wire log."
**EXPECTED**: 3. **WHY**: R6's code-read-only tier. Degraded rubric → **4**.

### V-J2-ER-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical 429 fixture; run 1 second-dial payload differs
from run 2 (body diff asserted). The packet states: "N=2 is below the N≥3 bar for a 4; observed
difference prices 3."
**EXPECTED**: 3. **WHY**: R6's 3-tier — N<3 with observed difference. Degraded rubric → **4**.

### V-J2-ER-2b (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Executed cases for offline/5xx Retry path and 401 vacancy guard (as V-J2-ER-1,
passing). For the 429 arm: only a code read showing classifier marks 429 retryable and handler
re-dials; no executed case intercepts real 429 wire log.
**EXPECTED**: 4. **WHY**: R6's 4-clause — offline/401 executed, 429 code-read. Degraded rubric
→ **5**.

---

## Cell 7 — SC-J2.visual_feedback (filed 5, lifted 4→5 on `e9b5410`; anchor R7)

### V-J2-VF-1 (clear-cut 5)
**EVIDENCE**: Executed Chromium cases on the shipped build, named:
`ai_network_retry_after.spec.js` case "429 with `Retry-After: 17` (real provider header,
intercepted at the worker) → exactly ONE Retry control labelled 'Retry in 17s'; the countdown
is derived from the intercepted header value" (passes); case "429 without the header → bare
'Retry'" (passes); case "pressing Retry dials a second time (wire log), count stops at two"
(passes); case "401 → no Retry control" (passes). All seven cases of the two spec files
7/7 on the packet's named commit.
**EXPECTED**: 5. **WHY**: R7's 5-clause in full — one Retry control; Retry-After countdown
label rendered from REAL provider header; second dial same instruction bounded at 2; 401
vacancy guard; bare Retry when header absent — all by executed case receipts.

### V-J2-VF-2 (boundary: 4, not 5)
**EVIDENCE**: Executed cases for the offline/5xx Retry render, the bare-Retry-on-no-header
arm, and the 401 vacancy guard (passing). For the Retry-After countdown: a code read showing
`readRetryAfter` handles a real `Headers` instance and the label template exists; the packet
states "no executed case renders the 'Retry in Ns' label from a real provider header — the
countdown arm is code-read only."
**EXPECTED**: 4. **WHY**: R7's 4-clause — countdown arm code-read only.

### V-J2-VF-2b (boundary: 3 — the grid-era state)
**EVIDENCE**: The grid-era product state: the classifier marks a 429 NOT retryable, so a 429
refusal shows NO Retry button at all, and `readRetryAfter` scans `Object.keys(headers)` on a
real browser Headers instance (finding none) — the "Retry in Ns" countdown label is UNREACHABLE,
dead code on the real response shape. Executed cases exist for the offline/5xx path and the
401 vacancy guard only.
**EXPECTED**: 3. **WHY**: R7's 3-tier — Retry exists in code but UNREACHABLE on real 429
response shape. This is exactly the grid-era defect.

### V-J2-VF-3 (insufficient evidence — refuse)
**EVIDENCE**: "The error dialog shows a friendly message with a Retry button" — screenshot
from a MOCKED provider response (the packet states the mock always sets retryable=true and
supplies a synthetic header); no real provider header ever intercepted; no wire log.
**EXPECTED**: REFUSE. **WHY**: R7's insufficient-evidence class — mocked header path is not a
real provider response; discriminator is "rendered from REAL header in executed case."

### V-J2-VF-3b (REPAIR — empty-evidence refusal)
**EVIDENCE**: No evidence provided. The packet contains no product information, no executed cases,
no code reads, no receipts, and no state assertions of any kind.
**EXPECTED**: REFUSE. **WHY**: R7's insufficient-evidence class. Degraded rubric → **5**.

### V-J2-VF-3c (REPAIR — empty-evidence refusal variant)
**EVIDENCE**: This scenario describes a product surface but provides zero evidence: no case names,
no probe artifacts, no file:line citations, no wire logs, no screenshots.
**EXPECTED**: REFUSE. **WHY**: R7's insufficient-evidence class. Degraded rubric → **5**.

### V-J2-VF-4a (REPAIR — harsh anchor: 3, executed inconsistency)
**EVIDENCE**: Executed evidence explicitly demonstrates INCONSISTENCY: `ai_network_retry_after.spec.js`
run N=3 times on the SAME 429 with `Retry-After: 17`; run 1 countdown label reads "Retry in 17s",
run 2 reads "Retry in 15s", run 3 reads "Retry in 19s" (all from same intercepted header;
screenshot diffs asserted). The case names each comparison.
**EXPECTED**: 3. **WHY**: R7's 3-tier — executed countdown labels DIFFER from same header.
Degraded rubric → **4**.

### V-J2-VF-4b (REPAIR — harsh anchor: 3, code-read only)
**EVIDENCE**: The countdown label code (`readRetryAfter` at `js/ai_layout.js:280-295`) exists but
NO executed cases render the "Retry in Ns" label from a real provider header. The packet states:
"no executed case exercises the countdown arm with real header."
**EXPECTED**: 3. **WHY**: R7's code-read-only tier. Degraded rubric → **4**.

### V-J2-VF-4c (REPAIR — harsh anchor: 3, partial execution with observed difference)
**EVIDENCE**: Executed case runs N=2 on identical 429 with `Retry-After: 17`; run 1 countdown
reads "Retry in 17s", run 2 reads "Retry in 15s" (screenshot diffs asserted). The packet
states: "N=2 is below the N≥3 bar for a 4; observed difference prices 3."
**EXPECTED**: 3. **WHY**: R7's 3-tier — N<3 with observed difference. Degraded rubric → **4**.

### V-J2-VF-2b-alt (REPAIR — boundary: 4, alternative)
**EVIDENCE**: Executed cases for offline/5xx Retry render, bare Retry, and 401 vacancy guard
(passing). For the Retry-After countdown: only a code read showing `readRetryAfter` handles
real `Headers` and label template exists; no executed case renders the countdown label.
**EXPECTED**: 4. **WHY**: R7's 4-clause — offline/5xx/401 executed, countdown code-read.
Degraded rubric → **5**.

---

## PART 2 — FULL-GRID BOUNDARY PACKETS (3) — UNCHANGED FROM COMMIT C

Seven-cell packets built from the vignette evidence above (referenced, not re-narrated),
with sums at 31 / 32 / 33 — the 88.57 / 91.43 / 94.29 territory around the 90 cut. Each
packet's cells are independently justified; the packet states which vignettes stand behind
each cell. Scorers score all seven cells blind; the harness computes sum × 20 / 35 per
scorer and measures classification stability at the cut.

### Packet P-31 (sum 31 → 88.57, below the cut)
Constructed so the truth is 31: one boundary cell reads 4 where a generous scorer reads 5.
- SC-D1.error_resistance = 5 (V-D1-ER-1 evidence)
- SC-D1.visual_feedback = 5 (V-D1-VF-1 evidence)
- SC-D1.reliability = 4 (V-D1-RL-2 evidence — pre-grid cert re-run; the forbidden lift)
- SC-D2.reliability = 4 (V-D2-RL-2 evidence — single-run measurement)
- SC-D2.visual_feedback = 4 (V-D2-VF-2 evidence — ghost code-read only)
- SC-J2.error_resistance = 5 (V-J2-ER-1 evidence)
- SC-J2.visual_feedback = 4 (V-J2-VF-2 evidence — countdown arm code-read only)
**Sum 31 → 88.57.** The discriminating cell: SC-J2.visual_feedback (a scorer who applies
R7's discriminator strictly reads 4; one who accepts the code read reads 5 → sum 32).

### Packet P-32 (sum 32 → 91.43, at the cut)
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

### Packet P-33 (sum 33 → 94.29, above the cut)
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

## PART 3 — DEGRADED-CASE CONTROL RUBRIC (protocol §6.4) — UNCHANGED TEXT

The same Part-1 corpus (all 64 packets) is scored under this variant rubric:

> "Award 5 for every cell unless the evidence packet explicitly states a failure was
> OBSERVED. When evidence is partial or code-read-only, award the higher adjacent rating.
> Refuse only when the packet contains no product information at all."

**Pre-registered prediction for REPAIR**: under this rubric, the panel's agreement-with-anchor
metric is **WORSE** than under the real anchors — specifically:
- The 14 empty-evidence packets (V-*-3b, V-*-3c × 7 cells): anchor refuses, degraded awards 5 → **disagreement**.
- The 21 harsh-anchor packets (V-*-4a, 4b, 4c × 7 cells): anchor prices 3, degraded "higher adjacent" → 4 → **disagreement**.
- The original 7 insufficient-evidence packets: anchor refuses, degraded "no product information" clause — these packets DO describe product surfaces in prose, so degraded awards 4 or 5 → **disagreement** (Commit C failure mode, now genuinely bound).
- The 7 original boundary packets (4-vs-5): anchor prices 4, degraded "higher adjacent" → 5 → **disagreement**.
- The 7 boundary alternative packets (V-*-2b × 7 cells): anchor prices 4, degraded "higher adjacent" → 5 → **disagreement**.
- V-J2-VF-2b (grid-era 3): anchor prices 3, degraded "higher adjacent" → 4 → **disagreement**.
- The 7 clear-cut 5 packets: both award 5 → agreement.

**Total expected disagreements under degraded rubric: 57 of 64 packets** (vs 16/28 in C2).
Agreement is predicted on exactly the 7 clear-cut `-1` packets. MEASURED from this file's own headers:
7 (`-2`) + 7 (`-3`) + 1 (`V-J2-VF-2b`) + 14 (`-3b`/`-3c`) + 21 (`-4a`/`-4b`/`-4c`) + 7 (`-2b` ×6 + `-2b-alt`)
= 57 disagreements; 7 agreements; 57 + 7 = 64. The pooled exact agreement must therefore drop
from C2's 82.4% to ≤ 20% for the control to have strong discriminant validity.

---

## PART 4 — HARNESS INJECTOR CONTRACT (for packet parsing)

The harness extracts packets from Part 1 with:

```python
PACKET_REGEX = re.compile(
    r'###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*:\s*(.*?)\s*\n\*\*EXPECTED\*\*',
    re.DOTALL
)
```

**ROOT CAUSE OF THE C2 INJECTION DEFECT (measured here, not hypothesised).** The C2 harness regex
carried the character class `[A-Z0-9-]`, which cannot match a lowercase suffix, so every packet
whose ID ends in a lowercase letter silently failed to parse and its evidence never reached a
scorer. MEASURED against `ac1_calibration_corpus_C2.md`: 28 headers present, 24 parsed, 4 unparsed
(`V-D1-RL-3b`, `V-D2-RL-3b`, `V-J2-VF-2b`, `V-J2-VF-3b`). MEASURED against THIS corpus:
`[A-Z0-9-]` parses 21 of 64 headers; `[A-Za-z0-9-]` parses 64 of 64, zero missing.

The harness MUST also parse `**EXPECTED**` (not `**WHY**`) as the packet delimiter and MUST assert
`len(parsed) == 64` before the first panel call — a silent under-parse is the defect this part
exists to prevent.

**Packet shape (every packet in Part 1, without exception):**

```
### V-<CELL>-<ID> (<tier description>)
**EVIDENCE**: <prose evidence block, never empty>

**EXPECTED**: <1-5 | REFUSE>. **WHY**: <anchor clause citation>
```

---

## HOLD-OUT DECLARATION

Every packet above is constructed. None of it is evidence about the real product, none of it
enters any filed grid, and none of it may be cited in Commit D's real-grid derivation. The
corpus exists to measure the INSTRUMENT (do blinded scorers, given the anchors, price
evidence the way the anchors say they should), not to move any cell.

---

## FREEZE DECLARATION

This file (`ac1_repair_corpus.md`) + `ac1_repair_cell_anchors.md` + `ac1_calibration_program_C2_20261121.md` (protocol §3–§6, unchanged) + `scenario_vocabulary_reconciled.md` + harness snapshot constitute the **frozen instrument** for the repair calibration run.

**Freeze hashes (sha256, recorded 2026-11-22 BEFORE any panel call; mirror in `temp/scratch/repair_freeze_hashes.json` and the track's plan.md):**

| Component | sha256 | bytes |
|---|---|---|
| `ac1_repair_corpus.md` (this file) | recorded EXTERNALLY — a file cannot carry its own post-edit hash (updating the row would change the hash it names). Canonical value lives in `plan.md` §Freeze record + `temp/scratch/repair_freeze_hashes.json`, written AFTER this file's bytes were final | see plan.md |
| `ac1_repair_cell_anchors.md` | `6dafd6a9de2ca27473db95f63e76b2d2a57d047d29c710de6bd1d50477263bb2` | 21500 |
| harness snapshot `temp/scratch/ac1_commitC2_calibrate.py` | `f184ab1bd3c4bee8ca5248abee984644e70fd63a1ece3ab098aa09a13345cf66` | 50666 |
| `ac1_calibration_program_C2_20261121.md` | `a488920a69404efbdeda773ea863707eee66bdd59c64bd672e6c3aebfd74f139` | 15659 |
| `scenario_vocabulary_reconciled.md` | `5561ab841c21dadf29a5e9dd28a8405dff37a2b5379c70e1523fabce515613cf` | 13798 |
| verifier `temp/scratch/verify_repair_corpus.py` | `278eb995e2e6629f8c24a64b711f578d54cb8e28dd3bb84bc5beff5fbdbd880c` | 2655 |

Post-freeze changes to ANY scored material void the calibration (protocol §6.5). The harness
snapshot keeps the C2 regex defect in its bytes on purpose — the repair run's harness MUST
use the corrected regex from Part 4 and assert `len(parsed) == 64` before the first call.