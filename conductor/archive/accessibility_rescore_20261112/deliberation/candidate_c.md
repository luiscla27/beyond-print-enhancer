# Candidate C — Residual Names/States (Live Regions, ARIA Expanded/Controls, Icon-Only Buttons)

## Mechanism
In-place patches across `js/feedback.js`, `js/controls.js`, `js/sidebar.js`, `js/print_panel.js`, `js/main.js`, `js/border_refine.js` to add: live regions for dynamic updates (toasts, progress, layer announcements), `aria-expanded`/`aria-controls` for all collapsible sections, `aria-label`/`aria-labelledby` for remaining icon-only buttons, `role="status"`/`role="alert"` for status announcements.

## Decision-bearing difference
Cluster A (ARIA remediation) from predecessor track closed matrix row 3 ("Controls have accessible names and states") but **did not cover dynamic/live content**. The accessibility criterion maps 13 scenarios (SC-A1..SC-J2); live regions and expanded/controlled states affect SC-A1, SC-A2, SC-A3 (toast/progress on print), SC-B1 (sidebar toggles), SC-C1/SC-C2 (layer visibility announcements), SC-D1/SC-D2 (AI arrange progress), SC-G3 (keyboard undo feedback), SC-H3 (HC mode toggle announcement), SC-J2 (custom CSS injection feedback). These are **state-change announcements**, not static labels.

## Critical assumption
The toast/progress/layer announcement infrastructure exists (`js/feedback.js` for toasts, `window.showProgress`/`window.clearProgress` from BEYOND-19, `js/border_refine.js` for AI progress). Adding `aria-live` regions and `aria-expanded` attributes is additive and does not require new modules or behavioral changes.

## Fastest falsifier
1. Automated: `npx mocha test/unit/accessibility/live_regions.test.js` (new tests for toast/progress/layer announcements).
2. Screen reader: NVDA/JAWS/VoiceOver — trigger toast, AI arrange, layer toggle, HC mode toggle — verify immediate announcement with correct politeness (`assertive` for errors, `polite` for success/progress).
3. DOM inspection: Verify `aria-live="assertive"` on error toast container, `aria-live="polite"` on progress/status container, `aria-expanded`/`aria-controls` on every collapsible section header.

## Primary failure mode
Competing live regions: if `js/feedback.js` toast container AND `js/border_refine.js` progress container both use `aria-live="assertive"`, screen readers may announce both simultaneously or drop one. Must coordinate politeness levels and ensure single `aria-atomic="true"` container per politeness level.

## Requirements covered
- **AC-1 (criterion ≥ 90)**: Raises all 13 accessibility-mapped scenario cells by closing the "dynamic state announcement" gap. SC-C3 (Keyboard Reorder) gets layer announcement; SC-A1/SC-A2/SC-A3 get print-flow feedback; SC-D1/SC-D2 get AI progress; SC-G3 gets undo feedback.
- **AC-2 (core-flow gate PASS)**: Additive ARIA attributes; no behavioral change.
- **AC-3 (no regressions)**: In-place patches only; no new modules, no injection-order changes.
- **AC-4 (guard disciplines)**: No new top-level bindings → all guards unaffected.

## Requirements NOT covered
- Contrast (Cluster A / SC-H3): color ratios unchanged.
- Focus management (Cluster B): visible outlines, trapping, tab order, restoration.
- Keyboard drag-reorder handlers (SC-C3): only announces the reorder, doesn't implement the keyboard handlers.

## Exact DOM nodes/files to remediate
1. `js/feedback.js` — Toast container: add `role="status" aria-live="polite" aria-atomic="true"` for success/info; `role="alert" aria-live="assertive" aria-atomic="true"` for errors. Ensure single container per politeness.
2. `js/border_refine.js` — AI arrange progress: add `aria-live="polite"` progress region, `aria-busy="true"` during generation.
3. `js/sidebar.js` — Collapsible section headers: add `aria-expanded="true/false"` and `aria-controls="section-content-id"`.
4. `js/print_panel.js` — Layer toggles: add `aria-expanded`/`aria-controls`; layer visibility changes announced via live region.
5. `js/main.js` — HC mode toggle button: add `aria-pressed` + live region announcement on toggle.
6. `js/controls.js` — Remaining icon-only buttons (clone, extract, arrange, compact, shape picker): verify all have `aria-label` (Cluster A covered most; audit for gaps).
7. `js/modals.js` — Modal open/close: ensure `aria-modal="true"`, `aria-labelledby` pointing to modal title.
8. `js/dnd.js` — Drag-reorder: announce reorder via live region (complements Cluster B's keyboard handlers).
9. New test: `test/unit/accessibility/live_regions.test.js` — Verify all live regions, politeness, atomicity.