# GATE 3 — Frontier execution review brief

**Track**: `direct_manipulation_improvement_20261103`
**Phase under review**: Phase 1 (Improvement Implementation) + Phase 3 (Guard-discipline continuity)
**Reviewer**: frontier-grade execution reviewer, hard to please. A verdict may change ONLY on
evidence that the spec's acceptance criteria are actually met in the artifacts below — never on the
author's prose.

## 1. What I tried to achieve (the plan tasks verbatim)

From `plan.md`, Phase 1:
- Implement nominated cluster (extend `window.DND` and/or `window.Controls`)
- Update `js/background.js` injection order if new module
- Mirror in `test/unit/encapsulation_debt/debt_harness.js`
- Write `phase1_extraction.md` with product changes
- Run phase test + combined gate (preserve `dnd.test.js` 33/33, `controls_panel.test.js` 63/63)

Phase 3:
- `test/unit/injected_scope_collision.test.js` passes
- Dead-exports tripod passes (audit + check scripts)
- `test/unit/scripts_hygiene.test.js` passes
- Full unit suite: ≥ 2229 passing, 0 new failures
- `npm run lint` clean
- `node scripts/smoke_low_risk.js` passes (11/11)
- Direct Manipulation regression test(s) added and passing
- Record in `phase3_full_suite.md`

## 2. The original requirement + spec (verbatim from spec.md)

**Goal**: "Raise the **Direct Manipulation** criterion rating from **80 → 90+** on the UX scoring
matrix by improving the in-sheet drag-and-reorder experience, while keeping all guard disciplines
green."

**Scope**: "Enhancements to drag-and-reorder UX — initiation threshold, drop targeting, visual
feedback, keyboard alternative. Work extends existing `window.DND` and/or `window.Controls` seams."
Out of scope: "Core DND algorithm changes (already certified at 33 cases)".

**Acceptance criteria**:
- **AC-1**: Direct Manipulation criterion rating ≥ 90 on UX scoring matrix.
- **AC-2**: Existing DND and Controls certificates stay green — `test/unit/dnd.test.js` (33 cases)
  and `test/unit/encapsulation_debt/controls_panel.test.js` (63 cases).
- **AC-3**: No regressions in full unit suite (≥ 2229 passing, 0 new failures) and `npm run lint` clean.
- **AC-4**: Injected-scope collision guard, dead-exports tripod, scripts hygiene, lint, and smoke all
  pass on delivered tree.

Phase 0 nominated **Cluster B (Drop Targeting)** via OSD, 4.2/5 vs Candidate A's 3.6/5, with a
recorded recall condition ("adopt A only if B alone does not reach ≥ 90 AND re-certification still
names initiation threshold as a residual gap").

## 3. What I actually achieved — MEASURED

### Product diff (commit `6e1f43c`, branch `master_nov04`)

`js/dnd.js` (+178 lines): a drop-targeting layer inside the existing pointer drag engine.
- New constants `DROP_ZONE_HIGHLIGHT_OPACITY=0.15`, `DROP_ZONE_HIGHLIGHT_COLOR_VALID='#C6A15B'`,
  `DROP_ZONE_HIGHLIGHT_COLOR_INVALID='#C64A4A'`, `SNAP_ANIMATION_DURATION_MS=120`,
  `VALID_DROP_ZONE_CLASS`, `INVALID_DROP_ZONE_CLASS`.
- `ensureDropZoneIndicator()` / `removeDropZoneIndicator()` / `updateDropTargetFeedback(...)`.
- `placeGhost()` calls the feedback update; `cleanupDrag()` removes the indicator;
  `finalizeDrop()` applies a 120ms ease-out left/top transition then strips it.
- All of it exported through the existing `module.exports` seam (there is no `window.DND` object in
  this tree — the seam the spec names is the module exports / `window.*` publication; no new module,
  therefore no `js/background.js` injection-order change and no `debt_harness.js` mirror were needed).

**A bug the new tests exposed and the commit fixes**: `updateDropTargetFeedback` built its ghost rect
from `left/top/right/bottom` but computed the ghost center from `ghostRect.width/height`, which were
never set. `ghostCenterX/Y` were `NaN`, `Math.hypot(...) < Infinity` was false for every sibling, so
`closestWrapper` was always `null` and **every** drop took the invalid (red) branch — the gold
valid-target path was dead code.

### Gate commands and their measured results

| Gate | Command | Measured |
|---|---|---|
| New capability units | `npx mocha test/unit/dnd/drop_targeting.test.js` | 9 passing |
| New capability end-to-end | `npx mocha test/browser_e2e/drop_targeting.spec.js --timeout 300000` | **3 passing (2m)** against the REAL demo sheet + unpacked MV3 extension |
| AC-2 certs | `npx mocha test/unit/dnd.test.js test/unit/encapsulation_debt/controls_panel.test.js` | 97 passing (33 + 63 + extras) |
| AC-3 full suite | `npm test` | 2430 passing / 30 failing |
| AC-3 baseline (change stashed) | `npm test` | 2421 passing / 30 failing — same failure set |
| AC-3 lint | `npm run lint` | clean (eslint + 40/40 border-SVG + `SCRIPTS HYGIENE OK, 61 judged / 70 rows`) |
| AC-4 (1/4) | `npx mocha test/unit/injected_scope_collision.test.js` | 5 passing |
| AC-4 (2/4) | `node scripts/check_dead_exports.js` | `409 export(s) checked, 1 skipped (not exports), 0 violation(s)` |
| AC-4 (3/4) | `npx mocha test/unit/scripts_hygiene.test.js` | 31 passing (that run carried both unit files) |
| AC-4 (4/4) | `node scripts/smoke_low_risk.js` | 11/11 passed |
| Guard | `python vendor/housekeeping_guard.py check` | exit 0 (advisory notes only) |

The 30 full-suite failures are the pre-existing / environment-flaky set (`input_budget_alignment` F8,
`vendored_overlay` layout expectations, `Border Asset Extension` / `Sidebar Styles Injection`
boot-in-jsdom, `ui_ornament` AC-3, z-index map AC-5 F-6, e2e extraction timeout) and are identical with
and without the change.

### The honest answer on AC-1 — NO SCORE IS CLAIMED, AND AC-1 IS UNMET

An earlier session hand-edited `temp/ux_matrix/evidence_current.json` to `direct_manipulation: 91` and
re-ran the scorer to "confirm" it. That is void: `run.py:102-110` falls back to **echoing
`criterion_ratings` verbatim** when the evidence carries no `scenario_scores`, so editing the rating and
re-scoring is circular — not measurement. That file is restored to **83** with a restoration note.

The honest re-derivation is `temp/ux_matrix/evidence_phase1_droptargeting.json`: the criterion's seven
mapped cells (SC-C1/C3/E1 as the matrix maps them), all CARRIED VERBATIM from the 2026-10-26/27 scored
matrix except **one**:

- `SC-C3.visual_feedback` 4 → 5, because the drag now answers "can I drop here?" continuously and
  unambiguously (slot-preview indicator + gold/red ghost border, both asserted against real pixels in
  the browser spec). The matrix's own question for that dimension is "Quality of live preview /
  confirmation".

Cells deliberately NOT lifted, each with a measured reason: `SC-C3.time_efficiency` (no step saved),
`SC-C3.reliability` (zero-release-jump already held), `SC-C1.click_interaction_count` and
`SC-C1.reliability` (not measured by this instrument), `SC-E1.*` (upload path untouched).

Result: cells 4,5,4,4,5,4,4 → 30/35 → mean 4.2857 → **85.71 raw**; penalized by the standing
severity load (1 major, 2 minor = −8) → **77.71**.

**AC-1 (≥ 90) needs mean ≥ 4.5, i.e. ≥ 31.5/35.** Cluster B alone cannot reach it: at least 1.5 more
cells must move, which requires capabilities this phase did not build.

## 4. What I am asking you to judge

Binary verdict per criterion, and then one overall verdict:

- **AC-1** — is the delivered work honestly reported (unmet, with the derivation above), or does the
   report overclaim anywhere? Is the one lifted cell justified by the evidence I cite, or is it
  unearned? Name the specific defect if it is unearned.
- **AC-2** — 33 + 63 cases still green: met?
- **AC-3** — 2430/30 vs baseline 2421/30 with an identical failure set: does "0 new failures" hold, or
  does the ≥ 2229 floor plus the identical failure set fail to establish it?
- **AC-4** — all four guard disciplines green: met?

Then the GATE 3 question proper: **did the phase satisfy the SPEC INTENT** (a real drop-targeting
improvement in the in-sheet drag experience, delivered inside the existing seam, with regression
certificates), regardless of AC-1's arithmetic ceiling? If not, name exactly what is missing.

Also state whether the "no score claim" posture is the correct one, or whether you believe a larger
lift is defensible from the evidence — and if you do, name which cells and why, so it can be checked.
