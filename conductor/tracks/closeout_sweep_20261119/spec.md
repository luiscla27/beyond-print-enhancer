# Track: closeout_sweep_20261119 — the close-out sweep

## Why

The debt index (`temp/issues/INDEX.md`, guard-generated) has carried three classes of
unfinished bookkeeping since early November:

1. **3 actionable tracks** with unticked boxes and no closing condition —
   `ai_arrange_improvement_20261103` (26 boxes; its Phase 1 "nothing to implement" and its
   close-out verdict waiting on owner forks F2/F3), `accessibility_improvement_20261103`
   (1 box, the deferred UX-matrix confirmation), `beyond11_high_contrast_a11y` (1 box,
   archive deferred 2026-11-06 "to the completion sweep").
2. **13 UNDECLARED items** — 11 triage-bucket issue cards, plus two tracks registered with
   no unticked box and no closing condition.
3. **1 WAITING item** — `ISSUE_MSF318`, which names its own condition (the live
   BEYOND-tracker issue creation) and is an OPERATOR action, not an agent one.

The operator ordered the sweep on 2026-11-19 and directed that it be executed through the
ceo-mission skill chain, not as one long coding session.

## What this track is NOT

- It is not a met-claim on anything. `ai_arrange`'s AC-1 stays **NOT CLAIMED MET**: its
  F2 (what the x20 derived number is evidence for) and F3 (the blind scorer spread
  85.71–94.29 crosses the 90 threshold by itself) are owner forks and were not ruled.
- It does not close a card by prose. A card whose defect is real and unfixed keeps its
  OPEN status and gains a named closing condition — writing "closed" over a live defect is
  the fabrication mode this repository has voided twice.

## Authority

- Operator: "Proceed with the close-out sweep … You are not going to code, use the
  ceo-mission skill to delegate the work" (2026-11-19).
- The D1/F1 severity ruling already landed (`f15c860`), so the sweep cannot re-open it.
- Owner forks F2/F3 remain the owner's, unrouted by this track.

## Acceptance criteria

- **AC-1** — Every one of the 11 triage cards carries a classification and a named closing
  condition; no card is closed unless its defect is measurably absent from the current tree,
  and any such closure cites the receipt (test run, grep result, archived-track proof).
- **AC-2** — `accessibility_improvement_20261103` and `beyond11_high_contrast_a11y` are
  either archived with a registry row pointing at `conductor/archive/<track>/`, or carry a
  written keep-live exception naming why.
- **AC-3** — `ai_arrange_improvement_20261103` carries a closure PACKAGE: a `final_report.md`
  whose verdict is unmet-but-maximal and which states AC-1 as NOT CLAIMED MET with F2/F3
  named as the open owner forks. Archival happens only under an owner ruling; absent that,
  the track stays live and the registry row says exactly why.
- **AC-4** — `python vendor/housekeeping_guard.py check --root .` exits 0 with the debt
  index carrying no NEW actionable item, and the work lands as local commits only.
