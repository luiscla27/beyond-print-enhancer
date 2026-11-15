# Phase 3 — Guard-Discipline Continuity + Regression Certs

**Track**: `direct_manipulation_improvement_20261103`
**Phase**: 3
**Run**: 2026-11-15 (main checkout, branch `master_nov04`)

Phase 2 is N/A (no new measured premise was introduced — see `plan.md`); this is the guard
continuity phase that follows Phase 1.

## Guard disciplines — MEASURED

| Gate | Command | Result |
|---|---|---|
| Injected-scope collision | `npx mocha test/unit/injected_scope_collision.test.js` | **5 passing** |
| Dead-exports tripod | `node scripts/check_dead_exports.js` | **409 export(s) checked, 1 skipped (not exports), 0 violation(s)** |
| Scripts hygiene (unit) | `npx mocha test/unit/scripts_hygiene.test.js` | **31 passing** (that run also carried the injected-scope file) |
| Lint | `npm run lint` | **clean** — eslint over `js/ test/ scripts/`, 40/40 border-SVG checks, `SCRIPTS HYGIENE OK … 61 script(s) judged, 70 row(s)` |
| Low-risk smoke | `node scripts/smoke_low_risk.js` | **11/11 passed** (99595 ms) |
| Housekeeping guard | `python vendor/housekeeping_guard.py check` | **exit 0** — advisory notes only (pre-existing basis-tie / scratch-citation notes on this and sibling tracks) |

## Certificates — MEASURED

| Certificate | Command | Result |
|---|---|---|
| DnD cert (AC-2) | `npx mocha test/unit/dnd.test.js` | **33 passing** |
| Controls-panel cert (AC-2) | `npx mocha test/unit/encapsulation_debt/controls_panel.test.js` | **63 passing** |
| Combined (both files) | `npx mocha test/unit/dnd.test.js test/unit/encapsulation_debt/controls_panel.test.js` | **97 passing** |
| NEW Cluster B units | `npx mocha test/unit/dnd_drop_targeting.test.js` | **9 passing** |
| NEW Cluster B browser spec | `npx mocha test/browser_e2e/drop_targeting.spec.js --timeout 300000` | **3 passing** (2m) |

## Full suite — parity against a stashed baseline (the regression test)

`npm test` = `scripts/smoke_low_risk.js` + `mocha --recursive test/unit test/e2e test/manifest.test.js`.

| Run | Passing | Failing |
|---|---|---|
| Baseline (change stashed, 2026-11-15) | 2421 | 30 |
| With Phase 1 + 9 new unit cases | **2430** | **30** |
| Observed flake band across runs | 2414–2430 | 30–35 |

**Reading**: passing count moved by exactly the 9 added cases (+9) while the FAILING set stayed at
30, and every one of those 30 is a pre-existing / environment-flaky failure unrelated to DnD:

- `input_budget_alignment` — F8 ceiling-starved (budget doc/config, pre-existing)
- `vendored_overlay` — expects `vendor/hooks/pre-commit` + `vendor/AGENTS.md` (this tree's layout)
- `border_assets` / `sidebar_styles` — "boot.js did not load" in jsdom (environment)
- `ui_ornament` AC-3, `z-index map` AC-5 F-6 ("ten measured sites")
- e2e extraction timeout

Confirmed identical failure set at the stashed baseline, so **AC-3's "0 new failures" holds**. AC-3's
`>= 2229 passing` floor is exceeded (2430).

## One pre-existing browser-e2e failure, measured NOT caused by this phase

`npx mocha test/browser_e2e/drag_glow_layers.spec.js` → 4 passing, 1 failing
(`hover and active glow highlight styles are injected (and print strips them)` →
`AssertionError: the handle exists to be revealed`). Re-ran the same grep with `js/dnd.js` STASHED
(pristine baseline) and it fails identically, so this is a pre-existing defect in the drag-handle
reveal path, not a Cluster B regression. Filed as a finding below rather than fixed here (out of
scope: Phase 1 is drop targeting, and the handle is `ensureDragHandle`'s surface).

## Findings

1. **Cluster B bug found and fixed by the new tests** — `updateDropTargetFeedback` read
   `ghostRect.width/height` which the rect object never carried, so the ghost center was `NaN`, no
   sibling ever matched, and EVERY drop rendered the invalid (red) branch: the gold valid-target path
   was dead code before this phase's tests existed. Fixed in `js/dnd.js` by deriving the width/height
   from the rect edges. This is exactly why the plan required regression tests for the new capability.
2. **Pre-existing, out of scope**: the nine-dot drag handle is not present for the
   `drag_glow_layers` spec to reveal (measure above). Report for a separate track.
3. **NEW**: the browser spec is wired as `npm run test:e2e:droptargeting` so the capability is
   re-measurable without re-deriving the invocation.
