# Candidate A — verify only: measure the shipped implementation, change no product code

## The proposal

BEYOND-12's product half already exists (`ux_quick_wins_20261025` Phase 6). Under this candidate the
Manager's whole job is measurement: run `test/browser_e2e/settings_export_import.spec.js` (6 cases,
one per criterion), run the unit guards that pin the `Persistence` export surface, run `npm run lint`,
record command + count, and report BEYOND-12 integration-ready with zero product diff.

## Why it is attractive

- Zero regression surface: nothing to break in a 217-file unit suite that is already red on this base.
- Zero collision surface with the other 11 fleets: `js/persistence.js` is untouched, so the
  collision-ordered integration queue (fleet deliberation E) never has to serialize this issue.
- Every criterion that is *already* true stays true, and the track's whole deliverable is honest
  measurement rather than churn for its own sake.

## Why it loses

Criterion 3 is "Exported JSON includes **all** user customizations". Measured against the tree as it
stands *today*, that sentence is false for one record:

- `js/persistence.js:709-776` (`collectSettingsBundle`) gathers six things: the layout record, the
  `custom_shapes` store, the `custom_borders` store, global filters + hue, and the safe `be.ai`
  record. There is no `be.ui` field.
- `js/controls.js:1240` (`UI_PREFS_KEY = "be.ui"`) is the product's FIRST UI-appearance record —
  `{ highContrast: boolean }`, written by `hcPrefWrite` (js/controls.js:1334) on every toggle of the
  Output-tray **High Contrast** row (BEYOND-11, track `beyond11_high_contrast_a11y`).
- BEYOND-11 landed AFTER Phase 6 of the quick-wins track. So the shipped bundle silently drops the
  one preference the panel lets a user set for the *chrome*, and a user who exports on machine A and
  imports on machine B gets their borders, shapes and filters back and their high-contrast choice
  silently reset.

A candidate that reports "all user customizations exported" while the panel's own Output tray holds a
preference the JSON cannot carry is exactly the failure class this repo's verification culture names
out (a claim that was true when written, never re-measured since). Candidate A therefore fails
criterion 3 **by its own evidence column**, not by taste.

## Verdict

**REJECTED as the whole scope.** Its measurement discipline survives as the *shape* of the adopted
candidate (B): the six existing browser cases stay the primary instrument and are extended, never
replaced. What A refuses to do — close the gap it just found — is the only reason the track exists.
