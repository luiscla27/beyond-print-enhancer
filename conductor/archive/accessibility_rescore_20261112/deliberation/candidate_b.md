# Candidate B — Focus Management (Visible Outlines, Trapping, Tab Order, Restoration)

## Mechanism
New module extraction: `js/focus_management.js` exposing `window.focusManagement = { trapFocus, restoreFocus, announceFocus, setVisibleOutline }`. Injected by `js/background.js` before callers, mirrored in `debt_harness.js`. Call-time seam resolution (fail-open). Patches to `js/main.js`, `js/modals.js`, `js/sidebar.js`, `js/print_panel.js`, `js/controls.js` to use the seam.

## Decision-bearing difference
Focus management is the **only cluster that directly enables keyboard operability** for the core-flow accessibility gate. The predecessor track explicitly deferred Cluster B with a stated defer condition. SC-C3 (Keyboard Reorder, priority P0) maps to accessibility and remains at 3-4 — focus trapping and logical tab order in drag-reorder are prerequisites for SC-C3 to reach ≥3.9.

## Critical assumption
The defer condition from `accessibility_improvement_20261103` Phase 0 is met or can be met: "focus logic isn't scattered across 3 IIFEs in main.js" (consultant challenge). If focus logic IS scattered, a module extraction is required rather than in-place patches, increasing regression risk.

## Fastest falsifier
1. Automated: `npx mocha test/unit/accessibility/focus_management.test.js` (new tests for trap/restore/outline/announce).
2. Manual: Tab through every modal, sidebar, print panel, drag-reorder — verify visible focus outline, Tab cycles within modal, Escape closes, focus returns to trigger on close.
3. Gate: Core-flow accessibility gate (already PASS) must remain PASS after changes.

## Primary failure mode
Injection-order regression: if `js/focus_management.js` loads AFTER a caller that uses `window.focusManagement`, the seam is undefined and focus traps fail silently. The `refactor_surface_20261101` pattern (injection before caller, debt_harness mirror) mitigates this but must be followed exactly.

## Requirements covered
- **AC-1 (criterion ≥ 90)**: Raises SC-C3 (Keyboard Reorder) and all modal/sidebar/print-panel scenario cells mapped to accessibility (SC-A1, SC-A2, SC-B1, SC-C1, SC-C2, SC-C3, SC-G3).
- **AC-2 (core-flow gate PASS)**: Directly strengthens the gate's keyboard operability requirements.
- **AC-3 (no regressions)**: Module extraction follows proven pattern; callers fail-open.
- **AC-4 (guard disciplines)**: New module adds ONE top-level binding (`window.focusManagement`) → must update `js/background.js` injection list and `debt_harness.js` mirror; injected-scope collision guard will verify no redeclaration.

## Requirements NOT covered
- Contrast (Cluster A / SC-H3): color ratios unchanged.
- Residual names/states (Cluster C): live regions, `aria-expanded`, remaining icon-only buttons.
- Print-output contrast (print_fidelity criterion): not a focus concern.

## Exact DOM nodes/files to remediate
1. `js/main.js` — Focus logic audit: verify not scattered across 3 IIFEs. If scattered, extract to `js/focus_management.js`. Add `window.focusManagement` seam.
2. `js/modals.js` — All modal open/close: implement `trapFocus(modalElement)`, `restoreFocus(triggerElement)`, visible focus outline via `setVisibleOutline`.
3. `js/sidebar.js` — Section toggles, drag handles, collapsed expanders: logical tab order, `tabIndex` management, focus restoration after reorder.
4. `js/print_panel.js` — Print preview controls, page navigation, layer toggles: focus trapping in preview mode, Escape handling.
5. `js/controls.js` — Action buttons, tray heads, color pickers: visible focus outlines, `aria-activedescendant` for composite widgets.
6. `js/dnd.js` — Drag-reorder: keyboard reorder handlers (Arrow keys + modifiers), focus management during drag, grid-snap announcement.
7. New: `js/focus_management.js` — Module exporting `trapFocus`, `restoreFocus`, `announceFocus`, `setVisibleOutline`.
8. `js/background.js` — Add `js/focus_management.js` to injection list BEFORE callers.
9. `test/unit/encapsulation_debt/debt_harness.js` — Mirror injection order for tests.