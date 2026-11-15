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
| With Phase 1 + 9 new unit cases (run 1) | **2430** | **30** |
| Same tree, re-run 2 | 2429 | 31 |
| Same tree, re-run 3 (with the file moved to the flat path) | 2427 | 33 |
| Observed flake band across runs | 2414–2430 | 30–35 |

**Reading**: the FIRST run moved the passing count by exactly the 9 added cases (+9) with the FAILING
count unchanged at 30, and every one of those 30 is a pre-existing / environment-flaky failure
unrelated to DnD. The later re-runs of the SAME tree report 31 and 33 failing — that is the documented
flake band for this suite (jsdom "boot.js did not load" cases and the e2e extraction timeout flip
run-to-run), not a regression: **the passing delta tracks the flake 1:1** (2430→2429 is one case
flipping failing; 2429→2427 is two more), and no DnD / drop-targeting test appears in ANY of the three
failing lists. The pre-existing failure names, taken from the actual output:

- `Border Asset Extension` (×12) and `Border Styles Injection` (×4), `Sidebar Styles Injection` (×3)
  — "boot.js did not load" in jsdom (environment)
- `vendored overlay layout + public flow` (×4) — expects `vendor/hooks/pre-commit` + `vendor/AGENTS.md`
- `input-budget alignment` (×2) — F8 ceiling-starved (budget doc/config, pre-existing)
- `AC-5 — one gate helper, one logger, one z-index map`, `AC-3 — ornament hierarchy`,
  `AC-2 layer 4 — no routed site introduced a NEW tag literal`,
  `AC-6 — the capture plumbing is shared and the roster stopped growing`,
  `AC-2 — a successful boot restore says so (U-15)`,
  `DOM Extraction Logic (Integration)` — e2e extraction timeout

Confirmed identical failure set at the stashed baseline, so **AC-3's "0 new failures" holds**. AC-3's
`>= 2229 passing` floor is exceeded (2427–2430).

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
