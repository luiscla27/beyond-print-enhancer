# candidate_d_rendered_contrast_gate.md — measure contrast in a real browser, not in the token table

**Mechanism:** `scripts/high_contrast_gcontrast.js` boots Chromium through Playwright, injects the
product's OWN emitted stylesheet by `require`-ing `js/ui_theme.js` and taking its `css` export (not a
copy), builds the chrome's class contract, toggles the real `body.hc-mode` class, and reads
`getComputedStyle` for 41 declared text/glyph pairs — resolving each ground by walking and compositing
the ancestor background chain. Each visible pair is then cropped out of a real screenshot and the
PIXELS must agree with the computed colour (pngjs). It writes
`temp/visual_logs/beyond11_gcontrast/report.json` and exits non-zero on failure.

**Decision-bearing difference:** the gate watches the browser instead of the palette. A rule that
exists in a string and a colour that paints are different facts, and only the first is visible to a
calculator over `TOKENS`.

## Why not a Node-side WCAG calculator

The orchestrator's `conductor/tracks/orchestrator_backlog_sweep_20261101/scripts/contrast_probe.py`
already computes ratios over the token table, and it is the instrument that picked the HC values. It
is nevertheless inadmissible as the GATE: an inherited colour, a hover wash, or an `!important` in a
later layer would be invisible to it, so it can pass while the page shows something else. It is kept
and cited as the DESIGN instrument, which is a different job.

## Why not assert on the stylesheet text

Asserting that a rule appears in `THEME_CSS` proves that a string contains a substring. That is the
BEYOND-10 / G-DETECT failure mode the card's own AC-5 vocabulary was written against.

## Anti-vacuity rule, stated in code

The gate refuses to pass on an empty measurement: it declares a minimum pair count, a minimum visible
pair count, and it requires `.hc-mode` to CHANGE at least 20 pairs (`MODE-IS-A-NO-OP`). That last
clause is the one that makes the gate falsifiable, and it was measured: run against the
pre-implementation stylesheet it fails with `MODE-IS-A-NO-OP — .hc-mode changed 0 pairs`
(`temp/be11_probe/gate_red.txt`), and against the shipped sheet it passes with 39 of 41 pairs changed
(`temp/be11_probe/gate_green.txt`). A gate that has never failed is not evidence.
