# Candidate C — extract export/import into a new module `js/settings_io.js`

## The proposal

Move `collectSettingsBundle` / `validateSettingsBundle` / `handleExportSettings` /
`applySettingsBundle` out of the 1159-line `js/persistence.js` monolith into a dedicated
`js/settings_io.js` with its own `window.SettingsIO` export, register it in the production script list
(`js/background.js`) and in the shared test harness boot, and have `controls.js`'s two tray rows call
the new object.

## Why it is attractive

- `js/persistence.js` is large and mixes three contracts (layout files, settings bundles, backup
  restore). The repo has an established extraction precedent
  (`encapsulation_functionality_20260907` split `js/main.js` into `js/storage.js`,
  `js/persistence.js`, `js/layout_ops.js`, …) and a refactor track
  (`refactor_surface_20261101`) that keeps paying for itself.
- A module named after the feature is easier to find than a section of a monolith — the exact reason
  the earlier extraction happened.

## Why it loses here

1. **It moves the seam the card's own measurement relies on.** The browser spec drives
   `contentCall(ctx, "applySettingsBundleProbe")` and a unit guard pins `Persistence`'s export surface
   (`test/unit/persistence.test.js:444` lists `handleExportSettings` / `handleImportSettings`). A new
   module means an alias surface for compatibility — i.e. the two homes problem this candidate is
   supposed to remove, inverted.
2. **Load-order risk in a 50-spec browser harness.** Adding a script to the content-script list means
   touching `js/background.js` and `test/browser_e2e/_helpers/dom.js` boot order; a probe that boots
   before the new file is injected fails as a timeout, which reads as a product bug. That is real
   blast radius for a decision that is cosmetic.
3. **Cost/benefit is backwards for this track.** The extraction buys navigation comfort; it costs a
   multi-file, multi-harness change in a worktree whose guard suite is already 31 failures red on the
   base commit. A Manager that couples a one-field feature fix to a module rewrite cannot attribute a
   new red to either.
4. **It is not this issue's decision to make.** Extraction is a refactor-surface decision with its own
   track shape (candidates + gate). Doing it as a side effect of BEYOND-12 would be the exact
   "silently substituted approach" this repo's deliberation culture forbids.

## Verdict

**REJECTED for BEYOND-12.** Recorded as a legitimate FUTURE track (`settings_io` extraction) with the
precondition named: after the base suite is green, so the extraction's diff is attributable.
