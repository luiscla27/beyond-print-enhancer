# refactor_main_js_monolith_20261117 — Continue shrinking js/main.js by delegating dominants to standalone modules

**Created**: 2026-11-17
**Status**: [ ] in-flight — Phase 0 OSD complete (analysis already done)
**Source analysis**: `conductor/refactor_analysis_20261101.md` (range `c5caf02..HEAD`, 62 commits)

## Goal

Continue the refactor-forward direction established in the post-maintenance-refactor range: extract the next dominant clusters from `js/main.js` into standalone modules behind `window.*` seams, bootable via `debt_harness.js`, and proven with concrete unit tests. The analysis identified `js/main.js` as the single most honest "what still needs doing" item — the range added seams and delegation but did not extract the next dominants.

## Scope

- **Target**: `js/main.js` — the remaining monolith (~2000+ lines)
- **Pattern to follow**: `border_refine.js`, `persistence.js`, `undo.js`, `recovery_ui.js`, `layer_manager.js` style extraction
- **Seams to create/use**: `window.*` boundaries (activation overlay, in-flight marker, layer three-mode control, border refinement surface — already defined and used)
- **Test substrate**: `debt_harness.js` boot order, concrete DOM-outcome unit tests in `test/unit/encapsulation_debt/`
- **Guards to keep live**: `injected_scope_collision.test.js`, `dead_exports.test.js` + audit tripod, `scripts_hygiene` arms 8/9, `border_corpus_adjustability.test.js` model

## Key Dominants to Extract (from analysis)

1. **Boot/restore plumbing** — `window.Boot.boot()` seam already exists; could delegate more of the boot orchestration
2. **Modal orchestration** — `showFeedback`, `showInputModal`, `showFallbackModal`, `showProgress`, `clearProgress`
3. **Shape/persistence orchestration** — `createShape`, `deleteShape`, save/load paths
4. **DnD/surface coordination** — the in-flight marker exposure, activation overlay mount/dismiss

## Deliverables

- New standalone module(s) extracted from main.js
- `debt_harness.js` updated to boot new module(s) in correct extension order
- Concrete DOM-outcome unit test(s) in `test/unit/encapsulation_debt/`
- All existing guards green (injected-scope, dead-exports, scripts-hygiene, border-corpus)
- Criteria sealed at creation