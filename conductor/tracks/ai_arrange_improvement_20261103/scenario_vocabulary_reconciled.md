# Reconciled scenario vocabulary — UX scoring matrix (Commit B, part 2)

**Status**: COMMISSIONED by `owner_ruling_F2_F3_20261121.md` (F3 = (b)). Part 2 of Commit B: the
ID-keyed vocabulary that every future cell assignment, anchor citation, and prose reference must
use for the scenarios the matrix scores. Fixes the defect carded as
`ISSUE_ux_matrix_scenario_label_drift_20261118` (closeout-sweep triage row 11, class (b) OPEN;
receipt required by that card's `closes on:` clause: a committed before/after table of all ID->name
pairs **plus** a `run.py score` printing the SAME per-criterion numbers — the arithmetic-untouched
proof — which is supplied in the same commit as this file).

**Why a TRACKED file**: the scored grid's source corpus (`temp/e2e_test_matrix.md` +
`temp/e2e_test_matrix_scored.md`) is gitignored `temp/` content — the scq council's basis finding
("authoritative UNCHANGED scenario definitions do not exist in this repository") is true of what
EXISTS. This file is the tracked vocabulary going forward. It does not edit `matrix.json`'s
`scenarios[].name` values (see "Delivery route" below); it is the canonical name source the
anchors and the calibration cite, and the before/after table that satisfies the card.

**Method (no hand transcription)**: names extracted mechanically from the corpus
(`temp/e2e_test_matrix_scored.md` `#### SC-XX:` headings) and from
`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` `scenarios[].name`, by
`temp/scratch/ac1_label_reconcile.py` (probe; CITATION NAMES SCRATCH — the TABLE below is the
durable record).

---

## 1. The defect, measured repo-wide (worse than the card's "26/28 names differ")

The card described NAME drift. The mechanical reconciliation shows the shared-ID corpus and the
matrix often describe **different flows at the same ID** — an id-space identity drift, not just
label drift:

- matrix SC-B1 "Toggle Section Visibility" vs corpus SC-B1 "Browse & Apply Premade Border"
- matrix SC-B2 "Adjust Font Size" vs corpus SC-B2 "Apply AI-Generated Border"
- matrix SC-C1 "Drag Section to Reorder" vs corpus SC-C1 "Toggle Section Visibility for Print"
- matrix SC-D1 "AI Arrange — Auto Layout" vs corpus SC-D1 "AI Arrange — One-Click Layout
  Optimization" (same flow, different name — benign)
- matrix SC-D2 "AI Arrange — Regenerate" vs corpus SC-D2 "AI Border Generation + Refinement"
  (**different flow** — and the criterion's four D2 cells carry the corpus border row's values
  verbatim: 4,4,4,4,4,3,4)
- matrix SC-J2 "Print with Custom CSS Injected" vs corpus SC-J2 "Handle Network Failure During AI
  Generation" (**different flow** — the documented instance; the grid's J2 cells are the network-
  failure row's values verbatim: 4,3,5,3,4,3,4)
- Name agreement at shared IDs: **1 of 28** (SC-A1 only). The card's "26 of 28 differ, only SC-A1
  and SC-H3 agree" counted near-misses; mechanical exact-match is 1/28.
- Corpus coverage: 27 scored rows; matrix has 28 scenarios. **SC-F3 is in matrix.json but has NO
  scored row** (the scored-md's own header note: "Scored rows: 27"). Any matrix.json cell keyed to
  SC-F3 would have no corpus definition behind it (none of the ten criteria map SC-F3 — checked:
  `mapped_pairs` across all criteria cite SC-A1..A3, B1..B3, C1..C3, D1..D2, E1..E3, F1..F2, G1..G3,
  H1..H3, I1..I2, J1..J3; SC-F3 appears in no criterion's pairs — so no arithmetic is affected).

## 2. The reconciled vocabulary (canonical, ID-keyed)

**Continuation (2026-11-22, post-gate):** the drift this record measured is REPAIRED at the source —
the operator approved at the drain's plan gate ("Yeah, applied post gate") and matrix.json:220 now
reads SC-J2 "Handle Network Failure During AI Generation" (post-fix sha256 `fe41bc03…`; receipts:
archived record's third continuation, CHANGELOG, drain ledger). One prose correction, append-only:
this record's freeze claim was wrong — the repair corpus freeze pins NO matrix.json hash (its six
pinned artifacts are the corpus, anchors, degraded rubric, verify script and harness regex); the
frozen instrument was unaffected because the freeze does not cover the rubric file, not because a
pin matched. This record's remaining role is historical: the dated measurement of the drift
(1/28 exact agreement) and the ID-keyed-arithmetic analysis that kept the rescore honest while the
label was wrong.

For each ID: the CORPUS name (the flow the grid's cells were actually scored on — this is the
identity a cell means), the matrix.json name (drifted, kept for the before/after receipt), and the
corpus acceptance text anchor for the three ai_arrange scenarios (full acceptance criteria for
those; the rest cite the corpus file:line so the vocabulary stays a pointer, not a fork of the
corpus).

### 2a. The three `ai_arrange` scenarios — full identity records

**SC-D1 — corpus: "AI Arrange — One-Click Layout Optimization"** (matrix.json name: "AI Arrange —
Auto Layout" — same flow, drifted label). Corpus: `temp/e2e_test_matrix_scored.md:185` heading;
steps: open panel → click "AI Arrange" → wait (progress shown) → review proposed changes
(before/after diff shown) → click Accept (live update) → print preview. Acceptance criteria:
processing < 10s; before/after comparison visible; Accept/Reject buttons clear; layout
improvements measurable (less whitespace, better grouping). Grid row (scored-md:478): 4,4,5,3,5,4,4
composite 4.1. Mapped to `ai_arrange`: error_resistance, visual_feedback, reliability.

**SC-D2 — corpus: "AI Border Generation + Refinement"** (matrix.json name: "AI Arrange —
Regenerate" — DIFFERENT FLOW at the same ID; the corpus flow is border generation + parameter
refinement, not layout regeneration). Corpus: `temp/e2e_test_matrix_scored.md:200` heading; steps:
click "AI Border" → wait for generation → review 3+ variants → click Refine on one variant →
adjust parameters (weight, style) → regenerate → accept → print preview. Acceptance criteria:
initial generation < 15s; refinement < 8s; parameters actually affect output; all variants pass
sanitization. Grid row (scored-md:479): 4,4,4,4,4,3,4 composite 3.9, note "RESOLVED 2026-10-27
(ux_quick_wins Phase 4, option A): refinement loop MEASURED — weight 1.5x scales stroke-width,
dashed cycle, fill-only gated `not_adjustable`; byok_border_gallery.spec.js AC-2 block 3/3 green
(62-passing run), 20/20 unit tests". Mapped to `ai_arrange`: reliability, visual_feedback.

**SC-J2 — corpus: "Handle Network Failure During AI Generation"** (matrix.json name: "Print with
Custom CSS Injected" — DIFFERENT FLOW; the documented drift instance, `matrix.json:220`). Corpus:
`temp/e2e_test_matrix_scored.md:434` heading; steps: start AI Border generation → simulate network
failure (offline or API error) → verify graceful error message + retry button offered → retry
after restore → completes. Acceptance criteria: error message user-friendly (not technical);
retry works without re-navigating; no partial/corrupt state left. Grid row (scored-md:494):
4,3,5,3,4,3,4 composite 3.7, note "VERIFIED 2026-10-26: network error → retry → recovery, clear
msg". Mapped to `ai_arrange`: error_resistance, visual_feedback.

### 2b. The other 25 IDs — pointer form

Each row: ID | corpus name (scored-md heading, file:line) | matrix.json name (drifted) | scored
(row in the results table, scored-md:469-495) | in matrix mapped_pairs? (which criteria).

| ID | Corpus name (scored-md) | matrix.json name (drifted) | Scored row |
|----|--------------------------|----------------------------|------------|
| SC-A1 | Fresh Install — Onboarding to First Print (:49 area) | Fresh Install — Onboarding to First Print | 4.0 |
| SC-A2 | Returning User — One-Click Print | Returning User — Open Panel, Adjust, Print | 4.6 |
| SC-A3 | Print Settings Persistence Across Sessions | Switch Character — Re-open Panel, Print | 4.0 |
| SC-B1 | Browse & Apply Premade Border | Toggle Section Visibility | 4.0 |
| SC-B2 | Apply AI-Generated Border | Adjust Font Size | 3.1 |
| SC-B3 | Adjust Global Theme/Filter | Change Paper Size / Margins | 4.0 |
| SC-C1 | Toggle Section Visibility for Print | Drag Section to Reorder | 3.9 |
| SC-C2 | Per-Layer Print Control (Advanced) | Toggle Layer Visibility | 3.9 |
| SC-C3 | Layer Reordering Affects Print Order | Keyboard Reorder (Accessibility) | 3.9 |
| SC-D1 | AI Arrange — One-Click Layout Optimization | AI Arrange — Auto Layout | 4.1 |
| SC-D2 | AI Border Generation + Refinement | AI Arrange — Regenerate | 3.9 |
| SC-E1 | Upload Custom SVG Shape | Print Subset (Selected Sections) | 3.9 |
| SC-E2 | Save & Load Custom Template | Save as PDF with Custom Filename | 3.6 |
| SC-E3 | Switch Between Premade Templates | Print to Specific Printer Tray | 4.0 |
| SC-F1 | Expand Spell Descriptions for Print | Settings Persist Across Reloads | 3.6 |
| SC-F2 | Spell Detail Sections — Collapse/Expand Toggle | Undo Last Action | 3.9 |
| SC-F3 | (no corpus heading — UNSCORED, 27-row corpus) | Recover from Corrupt Storage | — |
| SC-G1 | Undo Accidental Section Deletion | Network Failure During Print | 4.4 |
| SC-G2 | Redo After Undo | Invalid Template Selection | 3.7 |
| SC-G3 | Recovery After Extension Reload | Keyboard Undo After Error | 3.6 |
| SC-H1 | Global Font Size Adjustment | Print Preview Matches Output | 4.4 |
| SC-H2 | Responsive Scaling Verification | Margins & Bleed Correct | 3.9 |
| SC-H3 | High Contrast Mode for Accessibility | High Contrast / Large Text Mode | 1.0 |
| SC-I1 | Sequential Multi-Character Print | Cold Start < 500ms | 3.7 |
| SC-I2 | Settings Sync Across Profiles (If Supported) | Large Character Sheet (100+ sections) | 4.0 |
| SC-J1 | Detect & Fix Clipped Content in Print | Print with Missing Assets | 3.9 |
| SC-J2 | Handle Network Failure During AI Generation | Print with Custom CSS Injected | 3.7 |
| SC-J3 | Handle DDB Site Changes (Regression Guard) | Print from Embedded Viewer | 3.7 |

(Corpus headings verified by `temp/scratch/ac1_label_reconcile.py` + `ac1_scenario_blocks.py`;
line numbers for the 2a trio stated exactly, the rest cited by the results-table range
scored-md:469-495 and the heading scan. The probe is scratch; this table is the record.)

## 3. What this means for `ai_arrange` specifically (the criterion this track owns)

- The criterion's seven cells sit on SC-D1 (corpus: one-click layout — matches the matrix label's
  intent), SC-D2 (corpus: BORDER generation + refinement — the matrix label "AI Arrange —
  Regenerate" is a DIFFERENT flow), and SC-J2 (corpus: network failure during AI generation — the
  matrix label "Print with Custom CSS Injected" is a DIFFERENT flow).
- The cells' VALUES are the corpus rows' values verbatim (measured 2026-11-18, dimension-for-
  dimension; re-confirmed this session against scored-md:478,479,494). The arithmetic is sound;
  the LABELS attached to two of its three scenarios were wrong in matrix.json.
- **Consequence for AC-1 prose**: any statement like "SC-J2 must stay 3 — grep for custom-CSS-
  injection feedback" (the accessibility_rescore_20261112 §5 mode the 2026-11-18 addendum caught)
  is void — it describes a scenario the criterion does not measure. Every anchor in
  `ac1_cell_anchors_20261121.md` cites the CORPUS identity.
- **D2 note for the record**: the criterion named "AI Arrange" measures, on 4 of its 7 cells, the
  AI BORDER flow (SC-D2 reliability + visual_feedback) and, on 2 of 7, the AI-generation network-
  failure flow (SC-J2). Only 3 of 7 cells (SC-D1's) are the one-click layout flow itself. That is
  a matrix-MAPPING observation for the owner (a mapping change is a matrix change, not a track
  phase — the D2 finding in `final_report.md` §3), recorded here because the vocabulary
  reconciliation makes it visible. No mapping is changed by this file.

## 4. Delivery route (why this file exists instead of a matrix.json edit)

- `governance.yaml` declares `skill/ux-scoring-matrix` PROJECT-LOCAL (Codex-Sol authored,
  2026-10-29) — the closeout-sweep triage row 11's caution ("confirm that reading before editing")
  is resolved: MEASURED this session, the unit is absent from `governance.stamps.json` (grep = 0
  hits) and absent framework-wide (`find ../modelstack_framework -name "*ux-scoring*"` = empty).
  It is not fetched; it is authored here. Direct edit is therefore legal.
- **But the edit is still NOT made in this commit**, deliberately: (a) `matrix.json`'s `name`
  fields feed the drift comparison for OTHER tracks' filed records; (b) the card's own receipt
  clause wants the before/after table (this file IS it) plus the arithmetic-invariance proof
  (supplied by the same commit's `run.py score` receipt, below); (c) the relabel decision —
  whether matrix.json's names move to the corpus vocabulary or the corpus is re-headed — is an
  instrument-governance choice the calibration program (Commit C) should ratify with the anchors
  in hand, not a silent mid-program edit. **The ruling's no-rubric-tuning bound applies**: labels
  are not rubric values, but the same discipline governs. The recommended relabel (corpus names
  into matrix.json, SC-F3 marked UNSCORED-in-corpus) is staged as the follow-up once Commit C's
  corpus is versioned against these IDs.

## 5. Arithmetic-invariance receipt (the card's second required half)

`run.py score` over the filed grid before and after this vocabulary work must print identical
per-criterion numbers. Executed in the same commit as this file — see
`ac1_commitB_verification_20261121.md` for the two receipts (the runner changes added in the same
commit are acceptance-input checks that DO NOT fire on complete grids, so 91.43 is reproduced
exactly; the invariance claim is measured, not asserted).

## 6. Standing rule going forward

1. Cell assignments, anchors, briefs, and council records cite scenario **IDs** plus (for prose)
   the CORPUS name from this file — never matrix.json's drifted names.
2. matrix.json `scenarios[].name` is treated as DRIFTED LABELS pending the Commit-C-ratified
   relabel; no new prose may be justified by reading them.
3. The corpus (`temp/e2e_test_matrix*.md`) is gitignored and mutable; this file is its tracked
   snapshot for identity purposes. If the corpus is ever re-authored, THIS file is re-issued with
   a new date suffix and the diff recorded — the vocabulary is never edited in place.
4. SC-F3 stays UNSCORED until a corpus row exists for it; no criterion may map a cell onto it
   without one (none does today; the check is part of Commit B's runner validation, which warns on
   mapped pairs whose scenario has no corpus identity record).
