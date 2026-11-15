# Consultant charter 1 — INTENT AND MISSION (direct_manipulation_improvement_20261103)

You are consultant 1 of 3 for this track's phase-closing verification. You hold ONE charter. You are
hard to please. You may change a verdict ONLY when the original acceptance criteria are met in the
evidence below. Caving under a challenge is a failed gate signal, not a pass.

## Your charter

The phase did what the ORIGINAL requirement and the track's mission required — not merely what its own
tests assert. State the requirement in your own words, then name the artifact that satisfies it (or
the artifact that fails to).

## The original requirement (operator/track origin)

Track `direct_manipulation_improvement_20261103`, created 2026-11-03 from the UX scoring matrix gap
analysis. Goal, verbatim from `spec.md`:

> Raise the **Direct Manipulation** criterion rating from **80 → 90+** on the UX scoring matrix by
> improving the in-sheet drag-and-reorder experience, while keeping all guard disciplines green.

Scope, verbatim: "Enhancements to drag-and-reorder UX — initiation threshold, drop targeting, visual
feedback, keyboard alternative. Work extends existing `window.DND` and/or `window.Controls` seams."
Out of scope: "Core DND algorithm changes (already certified at 33 cases), new product features
unrelated to direct manipulation, vendored runtime, other projects."

Phase 0 (OSD) nominated Cluster B — Drop Targeting — 4.2/5 vs Candidate A (initiation threshold) 3.6/5,
with a recorded recall condition for A.

## What was delivered — measured

1. `js/dnd.js` +178 lines: a drop-targeting layer inside the existing pointer drag engine.
   - `#be-drop-zone-indicator` overlay pinned to the candidate target section: GOLD
     `rgba(198,161,91,0.15)` + 2px SOLID gold border when valid; RED `rgba(198,74,74,0.15)` + 2px
     DASHED red border when the ghost leaves the container bounds.
   - The dragged ghost carries the same gold/red border + glow.
   - `finalizeDrop()` animates the wrapper onto its snapped 16px slot with a 120ms ease-out
     left/top transition, then strips the transition.
   - Removed on both drop (`cleanupDrag`) and `pointercancel`.
2. A bug the new tests found and the same commit fixes: `updateDropTargetFeedback` computed the ghost
   center from `ghostRect.width/height` which were never set -> `NaN` -> no sibling ever matched ->
   EVERY drop took the invalid red branch, so the gold valid path was dead code.
3. Tests: `test/unit/dnd/drop_targeting.test.js` (9 cases) and
   `test/browser_e2e/drop_targeting.spec.js` (3 cases against the real demo sheet + unpacked MV3
   extension), plus `npm run test:e2e:droptargeting`.
4. Guard/cert evidence: 97 passing on `test/unit/dnd.test.js` + `controls_panel` certs; full suite
   2430 passing / 30 failing against a stashed baseline of 2421 / 30 with an identical failure set;
   lint clean; dead-exports 0 violations; injected-scope 5 passing; scripts-hygiene 31 passing;
   smoke 11/11; housekeeping guard exit 0.

## The AC-1 position you must audit (this is where the temptation to overclaim lives)

An earlier session hand-edited `temp/ux_matrix/evidence_current.json` to `direct_manipulation: 91` and
re-ran the scorer. That is VOID: `run.py:102-110` echoes `criterion_ratings` verbatim when the evidence
carries no `scenario_scores`, so editing the rating and re-scoring is circular, not measurement. The
file was restored to **83** with a restoration note.

The honest re-derivation is `temp/ux_matrix/evidence_phase1_droptargeting.json`: the criterion's seven
mapped cells, six CARRIED VERBATIM from the 2026-10-26/27 scored matrix and exactly ONE lifted —
`SC-C3.visual_feedback` 4 -> 5 — because the drag now answers "can I drop here?" continuously
(gold/red indicator + ghost border, asserted in the browser spec's pixels). Result: cells
4,5,4,4,5,4,4 -> 30/35 -> mean 4.2857 -> **85.71 raw**, **77.71** after the standing severity load.
**AC-1 (>= 90) requires mean >= 4.5, i.e. >= 31.5/35: UNMET.**

## Answer these, binary, with the artifact you relied on

- **M-1 (mission)**: Did the delivered work improve the in-sheet drag-and-reorder experience in the
  direction the mission stated (drop targeting), and is it inside the declared scope/seam? MET / NOT MET.
- **M-2 (intent vs. internal tests)**: Is the delivered capability real in the product path — i.e. does
  a user-visible state change exist — or is it only asserted by tests you would have to trust? Name the
  specific artifact that settles it.
- **M-3 (honesty of the AC-1 claim)**: Is AC-1 honestly reported as UNMET, with no overclaim anywhere in
  the record? If you find an overclaim, quote it and say where. MET / NOT MET.
- **M-4 (the single lifted cell)**: Is `SC-C3.visual_feedback` 4 -> 5 EARNED by the pixels/behavior
  described, or unearned? If unearned, say what would be needed.
- **M-5 (mission shortfall)**: Given AC-1 cannot be reached by Cluster B alone, is this phase still a
  legitimate delivery of the ORIGINAL requirement's first step, or does the mission fail as a whole?
  State the standard you are applying.

Finish with exactly one line: `CONSULTANT 1 (INTENT AND MISSION): PASS` or
`CONSULTANT 1 (INTENT AND MISSION): FAIL` plus the single blocking defect if FAIL.
