# spec — SC-H3 High-contrast accessibility mode (BEYOND-11)

## Card (verbatim from the tracker, project BEYOND)

**BEYOND-11 — [UX Gap] SC-H3: High contrast accessibility mode missing — no dedicated spec,
feature not implemented**

UX Gap from e2e test matrix (approved scores 2026-10-25). Scenario SC-H3 (UC-15: Accessibility -
High Contrast). Composite UX Score 1.5 (critical — feature absent).

Evidence from matrix & specs (the card's own claims):
- No dedicated E2E spec for high contrast
- Grep for `highContrast|high-contrast` in `js/` returns 0 hits
- WCAG 2.1 AA contrast minimum (4.5:1) not verified
- Feature does not exist in codebase

Gap classification: Feature entirely absent. Priority P2 (Medium) — accessibility compliance gap.
Quick win: NO — requires CSS variable system, toggle, and full contrast audit.

## Acceptance Criteria

- [AC-1] High contrast mode toggle in settings panel — the `#be-btn-high-contrast` row in the OUTPUT tray toggles `body.hc-mode`; measured reachable and clickable in the AC-1 spec (226x32px row inside the 226px tray content box)
- [AC-2] All UI elements meet WCAG 2.1 AA (4.5:1) in high contrast mode — G-CONTRAST measures 41 text/glyph pairs in a real Chromium with `.hc-mode` on: minimum 6.41:1, zero pairs below 4.5:1
- [AC-3] Print output maintains high contrast when enabled — under `emulateMedia({ media: "print" })` the HC rules survive the media switch, the sheet ground simplifies to `rgb(255, 255, 255)` and the printed chrome stays hidden
- [AC-4] New E2E spec high_contrast_accessibility.spec.js created — `test/browser_e2e/high_contrast_accessibility.spec.js`, 5 tests, 5 passing in its own mocha process
- [AC-5] Gate G-CONTRAST passes with measured 4.5:1 minimum ratio — `node scripts/high_contrast_gcontrast.js` exits 0 on the shipped sheet and non-zero on the pre-implementation sheet (`MODE-IS-A-NO-OP`), so the gate can fail

### The card's five acceptance criteria (its own words)

All five are MET, measured — the numbers are in `verification.md`, the vehicles are named here.

| AC | Card text | Measured vehicle |
|----|-----------|------------------|
| AC-1 | High contrast mode toggle in settings panel | `test/browser_e2e/high_contrast_accessibility.spec.js` — row `#be-btn-high-contrast` in the OUTPUT tray is reachable and toggles `body.hc-mode` |
| AC-2 | All UI elements meet WCAG 2.1 AA (4.5:1) in high contrast mode | `scripts/high_contrast_gcontrast.js` (G-CONTRAST) — every measured text/glyph pair ≥ 4.5:1 with `.hc-mode` on, read from rendered Chromium computed styles |
| AC-3 | Print output maintains high contrast when enabled | same spec, `page.emulateMedia({ media: "print" })` reading: the HC print rules survive the media switch and the printed ground simplifies |
| AC-4 | New E2E spec `high_contrast_accessibility.spec.js` created | the file itself, run in its own mocha process |
| AC-5 | Gate G-CONTRAST passes with measured 4.5:1 minimum ratio | the gate script's exit code + `temp/visual_logs/beyond11_gcontrast/report.json` |

### What the matrix scenario actually asks for (the AAA tension)

`temp/e2e_test_matrix_scored.md:373-385` (SC-H3) says: "Verify: borders darken, text contrast
**≥ 7:1**, backgrounds simplify" and its own acceptance line says "WCAG AA contrast minimum met".

**Disposition (binding for this track):** the gate FLOORS at 4.5:1, because that is the card's own
AC-2/AC-5 number and AA is what "WCAG AA contrast minimum met" means. Every pair additionally
reports its 7:1 status, and a pair that cannot reach AAA is named with its number. The matrix is not
re-scored.

Two readings of the matrix text need recording rather than assuming:

- **"borders darken"** is written for a LIGHT theme. This product's chrome is leather-black
  (`groundPanel #191410`); the WCAG-equivalent of "darken" on a dark ground is "gain contrast", so
  the HC block raises the hairlines from `hairGold #4A3E2B` (≈1.6:1, decorative) to `hcGoldShadow
  #D3AE67` (8.04:1). Direction preserved (non-text contrast increases), pigment inverted.
- **"backgrounds simplify"** is taken literally and implemented as a FLATTENING: every chrome ground
  (tray `#221C16`, well `#120D0A`, modal `#1E1813`) collapses onto the single panel ground
  `#191410`, so HC has one surface family instead of four.

## Measured premises (re-measured on this tree, HEAD `3d77ab7`)

| # | Premise | Measurement |
|---|---------|-------------|
| 1 | The feature is genuinely absent | `grep -rin "high.contrast\|highcontrast" js/` → **0** hits; `grep -rin "hc-mode\|hcMode" js/` → **0** |
| 2 | The card's "requires CSS variable system" is **STALE** | `js/ui_theme.js` already emits 27 `--be-*` vars on `:root` + component skin rules as one `<style id="ddb-print-ui-theme">`; the work is a token SET plus a TOGGLE |
| 3 | The base theme is NOT already AA | `conductor/tracks/orchestrator_backlog_sweep_20261101/scripts/contrast_probe.py`: **8 of 32** text/ground pairs < 4.5:1 — `goldShadow` 2.52–2.89, `taupeFaint` 3.66–4.19; `js/ui_theme.js`'s own comments already forbid those two as text |
| 4 | `G-CONTRAST` existed nowhere | 0 files across `js/ test/ scripts/ conductor/ docs/ vendor/` (same class as BEYOND-10's G-DETECT) |
| 5 | There is no extension options page | `manifest.json` has no `options_page` / `options_ui` / `default_popup`; settings = the injected panel's trays (`trayDefs = { layout, output }`), 232px wide |
| 6 | Storage precedent | `be.ai` (`js/ai_settings.js`) is the only content-script record; `hintStore()` is the call-time resolution + `localStorage` fallback pattern; no `be.ui` record existed |
| 7 | The matrix tension | see above — 4.5:1 floor, 7:1 reported |

## Scope

- `js/ui_theme.js` — HC token set in `TOKENS`, a `.hc-mode` (body class) override block at the end of
  `THEME_CSS` before the final `@media print` reinforcement, HC vars declared under `body.hc-mode`.
- `js/controls.js` — the OUTPUT tray toggle row `#be-btn-high-contrast`, `body.hc-mode` application,
  and the `be.ui` preference record (call-time store resolution + `localStorage` fallback).
- `js/print_styles.js` — the print-time half of AC-3 in `updatePrintStyles()`.
- `test/unit/ui_theme.test.js` — `EXPECTED_TOKENS` extended in the same commit (the test pins
  `TOKENS` key-for-key).
- `test/browser_e2e/high_contrast_accessibility.spec.js` — new (AC-4).
- `scripts/high_contrast_gcontrast.js` — new G-CONTRAST gate (AC-5) + `TECH_DEBT_SCRIPTS.md` row +
  executable bit.

Out of scope: recolouring the D&D Beyond sheet's own ink (the extension does not own that text; see
the AC-3 disposition in `plan.md`), a `prefers-contrast` media-query-only path (the class toggle is
required so the OUTPUT tray row can drive it), and any `vendor/` change.
