# AC-1 evidence-to-cell assignment anchors — `ai_arrange` criterion (Commit B, part 1)

**Status**: COMMISSIONED by `owner_ruling_F2_F3_20261121.md` (F3 = option (b), calibrate the
instrument). This is Astra's Commit B, part 1 of 2 (the anchor half; part 2 is the runner's
acceptance-input checks + the reconciled vocabulary, same session).
**Author**: agent session (this track's executing session), 2026-11-21.
**Rule**: an anchor says WHICH OBSERVATIONS justify WHICH rating on ONE cell, what distinguishes
adjacent ratings, and what evidence is INSUFFICIENT. Anchors are keyed by scenario ID + dimension
ID (never by name — see the label-drift defect, part 2). They change the ASSIGNMENT layer only:
no cell value, mapping, gate, penalty, or threshold is altered by this file.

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

Scenario identities (from the RECONCILED vocabulary, part 2 — the scored grid's own words, not
matrix.json's drifted names): SC-D1 = "AI Arrange — One-Click Layout Optimization"; SC-D2 = "AI
Border Generation + Refinement"; SC-J2 = "Handle Network Failure During AI Generation".

**Scale**: 1–5 per dimension; criterion rating = mean(mapped cells) × 20, then gate caps, then
severity penalties. The 90 threshold on seven cells means the sum must be >= 31.5 — i.e. the
criterion needs 32/35, and a single-cell movement is worth 2.86 points. (Arithmetic unchanged by
this file; stated so anchors know what a point costs.)

---

## Anchor A1 — SC-D1.error_resistance (filed: 5, at ceiling)

**Cell meaning (from the scored grid's acceptance text)**: an AI-proposed one-click layout
arrangement does not corrupt, lose, or wedge user state when it applies, regenerates, or is
rejected.

**What justifies each rating:**
- **5** — the apply path is demonstrated non-destructive across: (a) apply succeeds with
  before/after diff captured; (b) reject/undo returns to the exact prior layout (1-step undo);
  (c) a failed/partial apply leaves no partial state (snapshot gate). Receipts: probe artifacts
  or e2e case names naming the state assertions.
- **4** — apply/reject/undo demonstrated non-destructive, but one of (a)(b)(c) is asserted by
  code-read or a narrower fixture set rather than a case that fails on corruption.
- **3** — non-destructive apply shown only on the happy path; failure-mode state untested.
- **<=2** — corruption or loss observed or demonstrable on a mapped failure path.

**Adjacent-rating discriminator (4 vs 5)**: a *named, executed* corruption/partial-state case
(5) versus code-read or happy-path-only evidence (4).

**Insufficient evidence (scores nothing, blocks acceptance)**: "no bug reports"; "the AI model
itself validates"; prose about UI polish with no state assertion.

**Current assignment basis (provenance, not re-justification)**: carried verbatim from the grid;
grid-era source row SC-D1 4,4,5,3,5,4,4 (temp/e2e_test_matrix_scored.md results table; the
scored-md row note records the panel buttons' aria-label remediation). At ceiling: no lift
possible; any future claim of regression needs a corruption receipt, not a code-read.

---

## Anchor A2 — SC-D1.visual_feedback (filed: 5, at ceiling)

**Cell meaning**: quality of the live preview/confirmation around the one-click layout — the user
sees what will change BEFORE it applies, and sees what changed AFTER.

**What justifies each rating:**
- **5** — (a) pre-apply preview of the proposed arrangement (ghost/diff/preview dialog) is
  observable in the shipped product; (b) accept/reject is explicit; (c) post-apply diff or
  before/after capture exists; (d) all three demonstrated by case receipts on the shipped build.
- **4** — any two of (a)(b)(c) demonstrated; the third asserted by code-read only, or demonstrated
  on a fixture narrower than the mapped scenario.
- **3** — preview exists but is partial (e.g. post-apply confirmation only), or applies without
  pre-view on some path.
- **<=2** — apply with no preview and no confirmation.

**Adjacent-rating discriminator (4 vs 5)**: all three feedback moments demonstrated by executed
cases on the shipped build (5) versus one moment missing or code-read-only (4).

**Insufficient evidence**: screenshots of an unshipped branch; "the UI shows a spinner"; the
mechanism existing in a different scenario's receipts.

**Current assignment basis**: carried verbatim (grid 5). Provenance note from the grid-era record:
the move/hide ghost preview (`showPreviewDialog`, `createGhostLayer`, `js/ai_arrange.js:400,:606`)
shipped in `1059ad3` 2026-09-21 — BEFORE the 2026-10-26/27 grid date — so the grid's 5 already
priced it (this is the Cluster A "already ships" finding of `phase0_addendum_premise_measured_20261118.md`).

---

## Anchor A3 — SC-D1.reliability (filed: 4)

**Cell meaning**: consistency of the one-click layout outcome across runs — same sheet, same
settings, same starting state, same result.

**What justifies each rating:**
- **5** — repeated executed runs (N >= 3 named cases or one parameterized case run >= 3 times) on
  identical fixtures show identical output (layout bytes or the schema-validated equivalent); a
  green certificate whose cases predate the grid counts only as a re-run, NOT as a delta.
- **4** — consistency demonstrated on fewer than 3 repetitions, or across non-identical fixtures
  (different sheets), or by a certificate that predates the grid and was merely re-run green.
- **3** — executed evidence explicitly demonstrates INCONSISTENCY: N>=3 identical-fixture
  repetitions where outputs DIFFER across runs (byte/schema diff asserted by named cases).
- **<=2** — observed non-determinism (different layouts on identical input) with corruption or
  loss of user state.

**Adjacent-rating discriminator (4 vs 5)**: N>=3 identical-fixture repetitions with byte/schema
comparison (5) versus a pre-grid green cert re-run, or a smaller N (4).

**Adjacent-rating discriminator (3 vs 4)**: executed cases showing outputs DIFFER across
identical-fixture repetitions (3) versus fewer-than-3 repetitions or re-run-only evidence (4).

**Insufficient evidence**: "works every time I tried it"; a re-run of an unchanged certificate
presented as an increment (explicitly forbidden — see `evidence_ai_arrange_rescore_20261118.json`
`_meta.cells_deliberately_not_lifted.SC-D1.reliability`: the 7/7 re-run of
`byok_arrange_roundtrip.spec.js` was green but is NOT a delta, because the cert and the apply path
it certifies both predate the grid).

**Current assignment basis**: carried verbatim (grid 4). The 2026-11-18 re-derivation explicitly
declined to lift this cell on the green-re-run argument.

---

## Anchor A4 — SC-D2.reliability (filed: 4)

**Cell meaning**: consistency of the AI border-generation + refinement loop across runs — the
refinement parameters (weight scaling, dashed cycle, fill gating) produce the same output for the
same input.

**What justifies each rating:**
- **5** — N>=3 identical-fixture repetitions with measured output comparison; the refinement loop's
  determinism demonstrated by case receipts (e.g. gallery re-generation diffing).
- **4** — refinement behavior measured/verified once (or on a narrow fixture set), or consistency
  asserted from a pre-grid certificate re-run green.
- **3** — executed evidence explicitly demonstrates INCONSISTENCY: N>=3 identical-fixture
  repetitions where refined outputs DIFFER across runs (canonical diff asserted by named cases).
- **<=2** — refinement output varies on identical input with corruption or loss of user state.

**Adjacent-rating discriminator (4 vs 5)**: as A3 — repetitions with comparison (5) versus
single/verified-once or re-run-only (4).

**Adjacent-rating discriminator (3 vs 4)**: executed cases showing refined outputs DIFFER across
identical-fixture repetitions (3) versus fewer-than-3 repetitions or re-run-only evidence (4).

**Insufficient evidence**: the refinement loop existing; a demo; "weight 1.5x scales stroke-width"
without the executed case that shows it (note: the scored-md's SC-D2 row note records exactly such
a MEASURED landing 2026-10-27 — `byok_border_gallery.spec.js` AC-2 block 3/3 — which is why the
grid's 4 is credible, and why re-scoring it higher needs NEW repetition evidence, not the same
receipts).

**Current assignment basis**: carried verbatim (grid 4); the lift proposed for this cell on
2026-11-18 was falsified via `git merge-base` (the border preview shipped pre-grid in `55d4dc0`)
and withdrawn — the withdrawn rationale is itself filed.

---

## Anchor A5 — SC-D2.visual_feedback (filed: 4)

**Cell meaning**: quality of live preview/confirmation during AI border generation and
refinement — the user sees the border take shape / change as parameters move, and sees
confirmation of the applied result.

**What justifies each rating:**
- **5** — (a) live/pre-apply preview of the generated/refined border observable in the shipped
  product (e.g. the ghost layer); (b) parameter changes reflect live or with explicit apply;
  (c) applied-result confirmation observable; all three by executed case receipts.
- **4** — two of the three demonstrated, or all three with one on a narrower fixture than the
  mapped scenario.
- **3** — post-apply confirmation only; no live preview.
- **<=2** — generation completes with no visual confirmation of what was produced.

**Adjacent-rating discriminator (4 vs 5)**: the pre-apply preview moment demonstrated by executed
cases on the shipped build (5) versus absent or code-read-only (4). The 2026-11-18 falsification
record is the worked example: `renderBorderGhost` (`js/ai_arrange.js:495`) looked like a post-grid
delta, but `git merge-base --is-ancestor 55d4dc0 ab340d8` = YES — it shipped 2026-09-30, BEFORE the
grid date — so the grid's 4 already priced it and the lift was withdrawn.

**Insufficient evidence**: the ghost layer existing in code without a case receipt; preview
evidence from a different scenario (SC-D1's preview receipts do not price SC-D2's cell); a green
re-run of an unchanged certificate.

**Current assignment basis**: carried verbatim (grid 4).

---

## Anchor A6 — SC-J2.error_resistance (filed: 5, at ceiling)

**Cell meaning (SC-J2 = "Handle Network Failure During AI Generation")**: when the AI
generation call fails (network refusal, 429, 5xx), the flow prevents bad state and offers
recovery — and the recovery actually works without re-navigation.

**What justifies each rating:**
- **5** — (a) failure classes are distinguished (retryable 429/5xx vs non-retryable 401/auth) and
  only retryable failures offer Retry; (b) Retry re-dials with the SAME instruction and stops at a
  bounded count (2); (c) no partial/corrupt state after failure+recovery; all by executed case
  receipts naming the assertions.
- **4** — (a) and (b) demonstrated but the bounded-count or same-instruction assertion is
  code-read; or non-retryable vacancy (no Retry on 401) shown only by probe, not by case.
- **3** — a Retry control exists on failure but its retryability gating or re-dial behavior is
  unmeasured.
- **<=2** — failure offers no recovery, or recovery re-navigates/loses state.

**Adjacent-rating discriminator (4 vs 5)**: executed cases naming the retryable/non-retryable
distinction AND the second-dial count AND the same-instruction assertion (5) versus a subset shown
by probe/code-read (4).

**Insufficient evidence**: "there is a retry button" (the grid-era defect — the button existed in
code but was UNREACHABLE on a real 429 because retryable was false and the Retry-After label
never rendered; see the SC-J2.visual_feedback lift record); error-message politeness without
recovery behavior.

**Current assignment basis**: carried verbatim (grid 5). Ceiling note: the 2026-11-18 re-derivation
found the grid's 5 concealed a real defect (the unreachable Retry), which was priced on the
VISUAL_FEEDBACK cell instead (A7) — the ceiling here was honest because the recovery path, once
the user had a control, did work; the defect was the control's absence, which is feedback, not
error-resistance logic. This distinction is exactly the kind of adjacent-cell judgment the anchors
exist to pin down.

---

## Anchor A7 — SC-J2.visual_feedback (filed: 5; lifted 4→5 on `e9b5410`, 2026-11-08, BEYOND-13)

**Cell meaning**: what the user SEES when AI generation fails — the error message, the Retry
control's presence/labelling, and the retry-in-progress confirmation.

**What justifies each rating:**
- **5** — (a) a retryable network refusal offers exactly ONE Retry control; (b) a 429 carrying
  `Retry-After: <n>` offers exactly ONE Retry labelled "Retry in Ns" with the countdown derived
  from a REAL provider response header (not a stub); (c) pressing Retry dials the provider a
  second time with the same instruction, and the count stops at two; (d) a NON-retryable class
  (401) shows NO Retry (vacancy guard); (e) a bare Retry (no Retry-After) is offered when the
  header is absent. Receipts: the seven Chromium cases of `ai_network_retry.spec.js` /
  `ai_network_retry_after.spec.js` (7/7 on `e9b5410`, 2026-11-08).
- **4** — the Retry control renders on a real failure, but the Retry-After countdown label is
  unreachable (dead code path), or the second-dial is asserted by code-read only, or the vacancy
  guard is missing.
- **3** — a generic error message with no actionable Retry, or a Retry that exists in code but is
  unreachable on the real response shape (this is EXACTLY the grid-era state: `fail(...,
  retryable=false)` in the 429 arm + `readRetryAfter` scanning a `Headers` instance's own keys
  via `Object.keys` and finding none — grid-era `ab340d8` `js/ai_layout.js` 429 arm and
  `readRetryAfter`).
- **<=2** — a technical/unfriendly failure surface with no recovery affordance.

**Adjacent-rating discriminator (4 vs 5)**: the Retry-After countdown label demonstrably RENDERED
from a real provider header in an executed case (5) versus present-but-unreachable or
code-read-only (4). The 2026-11-18 falsification record is the worked example of why the grid's 4
was inflated-but-not-fictitious: the defect was visible to cold readers, and `e9b5410` restored
the score the cell should have carried rather than adding a new capability.

**Insufficient evidence**: a mocked header path only; "the code handles Retry-After" without a
rendered-label case; retry success counted without the label/count assertions.

**Current assignment basis**: the one LIFTED cell in the filed grid (4→5), justified by the
`e9b5410` delta with the `git log --since` falsification that `d99d16e` (2026-11-04) was a squash
delivering pre-grid-measured work, and receipt-pinned by the seven named Chromium cases. The lift
carries its own audit trail in `evidence_ai_arrange_rescore_20261118.json` `_meta.cell_changes`.

---

## Cross-cutting rules (apply to every anchor above)

1. **ID-keying.** Justifications cite scenario ID + dimension ID. Names are prose only; the
   reconciled vocabulary (part 2) is the only permitted name source, and even it is secondary to
   IDs.
2. **Receipt hierarchy.** Executed case receipts > probe artifacts > code-read with file:line >
   prose. A cell at rating N must have receipts at the level the N-anchor demands; a mismatch
   (e.g. a 5 justified by code-read) is an assignment ERROR, caught by the Commit C calibration's
   blinded re-derivation.
3. **Carry rule.** A carried cell keeps its grid value. A lift needs: (a) a named product delta
   postdating the grid on this branch (falsified against squashes via `git merge-base`); (b)
   executed case receipts for the NEW behavior; (c) the adjacent-rating discriminator stated.
4. **Regression rule.** A cell regressing (grid value > re-derived value) is reported, not
   smoothed — the 2026-11-18 cold-scorer disagreement on SC-D1/SC-D2 reliability (5 vs carried 4)
   and SC-J2 error_resistance (4 vs carried 5) is the measured instance of why cold re-derivation
   is part of admissibility, not optional polish.
5. **No averaging-in of judgment.** Anchored adjudication (rule 2's code-read level) is permitted
   only where the anchor says so, and must be logged with the anchor cited.
