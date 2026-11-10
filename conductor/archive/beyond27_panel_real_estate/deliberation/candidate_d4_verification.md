# D4 — What verifies it?

Scope: BEYOND-27/AC-4. Premise P9 and the fleet's "command + count, never an inference" rule.

## Candidate A — an always-on e2e spec + unit tests for the pure logic (ADOPTED)

`test/browser_e2e/panel_real_estate.spec.js` boots the real extension page through the existing
helpers, then asserts the three ACs by *measuring the live DOM*: a resize through the seam changes
the panel's `getBoundingClientRect().width`, a reload restores it, clamps land exactly on their
bounds, group height is compared against a recorded baseline, and every clipped label carries its
full text. Pure logic (clamp math, preference coercion) gets unit tests that need no browser.

Why it wins:

- It runs by default. P9's existing `panel_measure.spec.js` skips unless `PANEL_MEASURE=1`, so it
  cannot fail in CI — a gate that cannot fail is not a gate.
- Geometry is measured where it is produced (the real page, real CSS, real font metrics), not
  recomputed from reading `ui_theme.js` strings.
- It splits along the natural seam: browser-measurable behaviour in the e2e spec, arithmetic in the
  unit tests, so a broken clamp fails fast without a 60s browser boot.

Cost / risk: browser specs are slow (tens of seconds) and picky (`TRACE.md` records two harness
traps: one spec file per process; re-injection breaks after `page.reload()`). The reload half of
AC-1 must therefore be the LAST assertion in its spec, or run in its own spec file.

## Candidate B — extend the env-gated `panel_measure.spec.js` (REJECTED)

Rejected because: it is a measurement *report*, not a gate — it skips by default, prints numbers and
asserts almost nothing. Extending it would leave BEYOND-27 green whether or not anything was fixed.

## Candidate C — unit only (REJECTED)

Rejected because: every criterion here is a property of rendered geometry (panel width, group
height, clipped text). jsdom does not lay out, so a unit test can only assert the strings the
implementation chose to write — the exact inference-not-measurement failure the track forbids.
