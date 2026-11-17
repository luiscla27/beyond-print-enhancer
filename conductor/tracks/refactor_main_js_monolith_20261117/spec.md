# Technical Specification: refactor_main_js_monolith_20261117

## Audit Evidence

**Source**: `conductor/refactor_analysis_20261101.md` — range `c5caf02..HEAD` (62 commits, post-maintenance-refactor surface)

**Key Findings**:
- The range `c5caf02..HEAD` is a genuine refactor-forward range: it extracts/extends real standalone modules (`border_refine.js`, `persistence.js`, `undo.js`, `recovery_ui.js`, `layer_manager.js` side mode control, `print_styles.js`, `ui_theme.js`)
- It adds a real testability substrate (`debt_harness.js` + concrete DOM-outcome unit tests)
- It turns two recurring/invisible failure classes into machine-checked guards (injected-scope collision, border-corpus premise)
- It refreshes scripts-hygiene guard from arms 1-7 to arms 1-9
- It adds real product seams (activation overlay, shared in-flight marker, layer three-mode control, border refinement surface) AND USES them
- **The one thing it does NOT do**: shrink `js/main.js` meaningfully — main.js is touched for seams, not re-extracted
- **Assessment**: "the remaining monolith is the single most honest 'what still needs doing' item in the range"

**Existing Seams (defined + used in the range)**:
- `window.showProgress` / `window.clearProgress` — shared in-flight marker (BEYOND-19 AC-5)
- `window.mountActivationOverlay` / `window.dismissActivationOverlay` — activation overlay (BEYOND-18)
- Layer three-mode control — reader of two persisted flags, no fourth field
- Border refinement surface — thin UI over `window.AiBorder` with choke-point invariant at build time

**Test Substrate**:
- `debt_harness.js` — boots production files in extension order via jsdom with `__DDB_TEST_MODE__`
- `test/unit/encapsulation_debt/` — `controls_panel.test.js`, `properties_panel.test.js`, `spells_ui.test.js` (concrete DOM-outcome tests)
- `test/unit/injected_scope_collision.test.js` — guards top-level binding collisions
- `test/unit/dead_exports.test.js` + `scripts/audit_dead_exports.js` + `scripts/check_dead_exports.js` — dead-export tripod
- `test/unit/border_corpus_adjustability.test.js` — re-runs the measured premise on every test run

**No prior audit evidence available** for this specific extraction track — the analysis is the evidence.

## Acceptance Criteria

- **AC-1** — Extract at least one dominant cluster from `js/main.js` into a new standalone module behind a `window.*` seam, following the `border_refine.js` / `persistence.js` pattern (thin module, call-time seam resolution, used by at least one product caller in the same track)
- **AC-2** — Update `debt_harness.js` to boot the new module(s) in correct extension script order; add concrete DOM-outcome unit test(s) in `test/unit/encapsulation_debt/` that prove the module is isolable and testable
- **AC-3** — All existing guards remain green: `injected_scope_collision.test.js` (no new top-level binding collisions), `dead_exports.test.js` + audit tripod (zero violations), `scripts_hygiene` arms 8/9, `border_corpus_adjustability.test.js` (premise unchanged)
- **AC-4** — No file under `js/**` (other than the new module and `debt_harness.js` updates), no `manifest.json`, and no test file is modified except as required by AC-1/AC-2 (git status -- js/ shows only intended changes)
- **AC-5** — Criteria sealed at creation via `python vendor/housekeeping_guard.py seal --track refactor_main_js_monolith_20261117`