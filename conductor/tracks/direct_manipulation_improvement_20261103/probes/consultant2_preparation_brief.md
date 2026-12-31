# Consultant charter 2 — PREPARATION FOR FURTHER PHASES + INTEGRATION WITH THE TRACK GOALS

You are consultant 2 of 3 for this track's phase-closing verification. You hold ONE charter, you are
hard to please, and you may change a verdict ONLY when the original acceptance criteria are met in the
evidence. Do not soften a verdict to be agreeable.

## Your charter

The next phase can START from what this phase left: no hidden prerequisite consumed without being
recorded, no interface the next phase cannot consume, no step the next phase would have to silently
redo, and no lane that dead-ends short of the track's stated goal.

## Track goal (verbatim from spec.md)

> Raise the **Direct Manipulation** criterion rating from **80 → 90+** on the UX scoring matrix by
> improving the in-sheet drag-and-reorder experience, while keeping all guard disciplines green.

Acceptance criteria: AC-1 criterion >= 90; AC-2 existing certs (dnd 33, controls_panel 63) stay green;
AC-3 no full-suite regressions (>= 2229 passing, 0 new) + lint clean; AC-4 all four guard disciplines
green. `criteria_sealed: false` — the criteria have NOT been sealed yet (that is Phase 5).

## What this phase left behind — the artifacts a next phase would consume

Product / test surface:
- `js/dnd.js` — the drop-targeting layer, exported through the existing `module.exports` seam
  (`ensureDropZoneIndicator`, `removeDropZoneIndicator`, `updateDropTargetFeedback` + 6 constants).
  NOTE: there is no `window.DND` object in this tree; the spec's "window.DND seam" names the module's
  export/publication surface. No new module was created, so `js/background.js` injection order and
  `test/unit/encapsulation_debt/debt_harness.js` needed no change — recorded as N/A in `plan.md`.
- `test/unit/dnd/drop_targeting.test.js` — 9 jsdom cases.
- `test/browser_e2e/drop_targeting.spec.js` — 3 raw-pointer cases; wired as
  `npm run test:e2e:droptargeting`.
- `package.json` — the new script.
- Track records: `phase1_extraction.md`, `phase3_full_suite.md`, `phase1_execution_review.md`
  (GATE 3 verdict: AC-1 UNMET / AC-2..4 MET, spec intent met as scoped), and
  `phase1_consultant_verification_intent-and-mission.md` (consultant 1 PASS).
- UX evidence: `temp/ux_matrix/evidence_phase1_droptargeting.json` (scenario_scores re-derivation,
  85.71 raw / 77.71 penalized) and `temp/ux_matrix/evidence_current.json` restored to 83 with a
  restoration note.

Known-open state a next phase inherits:
- **AC-1 is UNMET.** Cluster B alone yields 30/35 cells; >= 90 needs >= 31.5/35. The OSD's recall
  condition for Candidate A (initiation threshold) is now live: "adopt A only if B alone does not
  reach >= 90 AND re-certification still names initiation threshold as a residual gap."
- **Pre-existing, out of scope**: `test/browser_e2e/drag_glow_layers.spec.js` fails on
  `hover and active glow highlight styles are injected` -> "the handle exists to be revealed". It fails
  IDENTICALLY with `js/dnd.js` stashed, so it is not a Cluster B regression; it is a live defect in
  the nine-dot drag-handle reveal path that no track currently owns.
- Full suite has 30 pre-existing failures (input-budget F8, vendored-overlay layout, jsdom boot in
  Border Asset / Sidebar Styles, ui_ornament AC-3, z-index AC-5 F-6, e2e extraction timeout).

## Answer these, binary, with the artifact you relied on

- **P-1**: Can a next phase start from this tree without redoing any of this phase's work? Name one
  concrete prerequisite that would have to be redone, or state none.
- **P-2**: Is every interface this phase introduced consumable and recorded (exports, npm script, test
  entry points, evidence files)? Name any that is missing or unreachable.
- **P-3**: Are the N/A decisions (`js/background.js`, `debt_harness.js`) legitimate, i.e. is it TRUE
  that no new module was created and no injection mirror is needed? Verify against the tree.
- **P-4**: Does the remaining work dead-end short of the track's goal, or is there a live, recorded
  path to AC-1 (name it)? A lane that cannot reach the stated goal is a FAIL of this charter.
- **P-5**: Is the record complete enough that a fresh session needs no conversation context — i.e. are
  the measured gates, the AC-1 shortfall arithmetic, and the recall condition all written into the
  track folder? Name any gap.

Finish with exactly one line: `CONSULTANT 2 (PREPARATION AND INTEGRATION): PASS` or
`CONSULTANT 2 (PREPARATION AND INTEGRATION): FAIL` plus the single blocking defect if FAIL.
