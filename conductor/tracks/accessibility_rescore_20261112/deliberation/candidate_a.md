# Candidate A — Contrast / SC-H3 (WCAG AA Color Contrast)

## Mechanism
In-place patches and token extensions across `js/ui_theme.js`, `js/print_styles.js`, and `js/controls.js` to ensure all text/glyph pairs meet WCAG AA 4.5:1 (3:1 for UI components). Leverages the existing `beyond11_high_contrast_a11y` track's nine `hc*` tokens and `body.hc-mode` override block as the contrast foundation, extending coverage to all accessibility-mapped scenarios (SC-A1..SC-J2).

## Decision-bearing difference
Targets the **single largest gap** in the accessibility criterion: SC-H3 is mapped at 1.0 (the lowest possible) across the accessibility-mapped scenario cells. BEYOND-11 delivered the HC mode infrastructure but the contrast ratios for *standard mode* (non-HC) remain unverified against WCAG AA. This cluster directly raises the scenario cells that drag the accessibility criterion to 62.

## Critical assumption
The `beyond11_high_contrast_a11y` track's token system (`hc-*` tokens + `body.hc-mode` override) is complete and correct for HC mode. Standard-mode contrast gaps are separable from HC-mode and can be fixed by extending the same token palette and print-style rules without breaking HC mode.

## Fastest falsifier
Run `node scripts/high_contrast_gcontrast.js` (G-CONTRAST gate) on the **standard-mode** stylesheet (without `.hc-mode` class). If < 41 pairs ≥ 4.5:1, the standard-mode contrast baseline fails. This gate already exists and measures 41 pairs; it currently only runs with `.hc-mode` toggled on.

## Primary failure mode
Token collision: extending the `hc-*` palette for standard-mode fixes could inadvertently shift HC-mode ratios below 4.5:1. The G-CONTRAST gate's "non-vacuous `.hc-mode` changed ≥20 pairs" rule would catch this, but only if run in both modes.

## Requirements covered
- **AC-1 (criterion ≥ 90)**: Directly addresses the lowest-mapped scenario (SC-H3 at 1.0) which disproportionately pulls the accessibility criterion down.
- **AC-2 (core-flow gate PASS)**: Contrast improvements are additive; no behavioral change to keyboard operability.
- **AC-3 (no regressions)**: In-place CSS token patches; no new modules, no injection-order changes.
- **AC-4 (guard disciplines)**: No new top-level bindings → injected-scope collision guard unaffected; dead-exports/scripts hygiene/lint/smoke unchanged.

## Requirements NOT covered
- Focus management (Cluster B): visible outlines, focus trapping, tab order, focus restoration.
- Residual names/states (Cluster C): live regions for toasts/progress, `aria-expanded`/`aria-controls`, remaining icon-only buttons.
- Keyboard drag-reorder (SC-C3): not a contrast concern.

## Exact files/nodes to remediate
1. `js/ui_theme.js` — Extend base palette tokens (not just `hc-*`) for standard-mode text/background pairs in sidebar, controls panel, print preview, modals.
2. `js/print_styles.js` — Ensure print-output contrast ratios meet 4.5:1 for all text/glyph pairs (body copy, headings, borders, layer labels).
3. `js/controls.js` — Button/chip/control contrast in standard mode (tray heads, action buttons, color pickers, template chips).
4. `js/main.js` — Modal overlay and dialog contrast.
5. `js/sidebar.js` — Section headers, toggle buttons, collapsed-state indicators.
6. `js/print_panel.js` — Print preview canvas, page separators, margin guides.