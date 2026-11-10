# Candidate B — where the upload lifecycle state machine lives

## Measured constraints

| Probe | Command | Result |
|---|---|---|
| The upload pipeline already lives in the picker | `grep -n "uploadFromFile\|uploadShapeFromDisk\|_uploadInFlight" js/shape_picker.js` | all three in `js/shape_picker.js` (guard at `js/shape_picker.js:47`, pipeline at `:1031`, dialog at `:1077`) |
| The upload panel is built there too | `sed -n '632,682p' js/shape_picker.js` | the dashed container, the `Upload from disk` button and the C-1 caller are all inside `renderAssets` |
| A new module is not free | `grep -n "shape_picker.js" js/background.js test/unit/encapsulation_debt/debt_harness.js` | the injected file list and the debt harness pin the module order; a new file means editing both plus the dead-export tripod |
| Other fleet tracks share this worktree family | `conductor/tracks.md` (12 Manager tracks) | `js/background.js` is the one file almost every track would touch — the collision-ordered integration queue (`candidate_e_merge_strategy.md`) prices that at conflict, not at zero |

## Options

- **B1 — New module `js/upload_lifecycle.js`.** Cleanest unit seam (the machine needs no DOM),
  but it must be added to `js/background.js`'s injected list *in the right position*, mirrored
  in `test/unit/encapsulation_debt/debt_harness.js`, and it adds a `window.*` publication the
  dead-exports guard must audit. Zero behavioural gain over B2 for this card.
- **B2 — Module-scoped in `js/shape_picker.js`, beside the `_uploadInFlight` guard.** The state
  belongs to the surface that owns the dialog, the button and the grid refresh; the file is
  already eval'd in every relevant harness, so no file-list edit and no cross-track collision
  on `js/background.js`.
- **B3 — State on the DOM only** (`data-upload-state` mutated ad hoc by the handler, no machine).
  Cheapest, but "which transitions are legal" then lives in prose. The card needs
  *cancel-after-upload* to be a real, repeatable edge, and an ad-hoc attribute cannot reject
  `placed → processing`.

## Verdict

**ADOPTED B2.** One object literal (`uploadLifecycle`) + one transition function
(`setUploadLifecycleState`) + one snapshot getter, all module-scoped in `js/shape_picker.js`,
exposed to tests through the existing `ShapePicker` namespace. B1's extra file is refused as
integration risk with no measurable benefit; B3 is refused because the transition table is the
deliverable, not the attribute.

## Rejection cost

- With B1: an edit to `js/background.js` that every sibling BEYOND track also wants — the
  collision queue serializes on it for no user-visible gain.
- With B3: illegal transitions (place after cancel, double place) become silently representable,
  and the unit suite can only assert "the attribute says X now", not "X is reachable only from Y".
