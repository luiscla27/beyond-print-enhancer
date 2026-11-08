# Candidate B — close the `be.ui` gap: carry the appearance record in the bundle, additively

## The proposal

Keep the existing bundle shape and every existing handler, and add ONE optional member:

```
bundle.uiPreferences = { highContrast: <boolean> }   // present only when a choice was recorded
```

- **Export** (`collectSettingsBundle`, js/persistence.js): a sixth gather step reads the product's own
  `be.ui` seam and stores the *stored* choice — not the resolved one. `null` (neither store has ever
  recorded a choice) omits the field entirely, so "never chose" and "chose off" stay distinguishable
  in the JSON, which is the same rule `hcPrefRead` already enforces in the runtime
  (js/controls.js:1229-1235: "an empty store is not proof of no choice").
- **Validate** (`validateSettingsBundle`): an optional-member gate in the file's existing style —
  `uiPreferences` must be an object when present, and `highContrast` must be a boolean when present,
  refused BY NAME (`ui_preferences_invalid`) otherwise. Absent stays valid.
- **Import** (`applySettingsBundle`): when the boolean is present, write through the product's own
  read-merge writer (`hcPrefWrite`) and paint through `hcApplyState`, so the toggle, the body class,
  the print path and the `be-hc-changed` listener all agree — the import cannot create a state the
  toggle would not create.
- **Bundle version stays `1.0`.** The validator refuses any version other than `1.0`
  (js/persistence.js:789). See candidate D for why a bump is worse than an optional field here.

## The seam question this candidate had to answer

`be.ui` is read and written by module-scope functions inside `js/controls.js`
(`hcPrefRead` / `hcPrefWrite` / `hcApplyState`, resolved through `hintStore()` at call time). A second
reader inside `js/persistence.js` would re-implement the read-through rule and drift from it — the
defect pattern the tree already names ("two independent lists that drift is the exact defect…",
js/controls.js:1792). So B exposes the EXISTING functions as one object seam on `window`
(`window.UiPreferences = { raw, write, apply }`), in the same style as the file's other seams
(`window.showHelpSurface`, `window.showPrintSettingsSurface`), and `persistence.js` resolves it at call
time like it resolves `window.AiSettings` and `window.__DDBStorage`. `raw` is the one new function: it
returns the *stored* record (`{highContrast: boolean}` / `{highContrast: null}`), because export needs
the stored value while the runtime needs the resolved one.

## What it costs

- One new function + one export object in `js/controls.js`; ~40 lines in `js/persistence.js`.
- The bundle gains a field, so the browser spec's case 3 and case 6 gain assertions (measurement, not
  new machinery).
- `js/persistence.js` is now in the integration queue's collision list for BEYOND-12 — accepted, and
  it is the file this issue owns.

## What it buys

Criterion 3 becomes true for every record the panel actually lets a user set:

| Record | Where it lives | In the bundle before | In the bundle under B |
|---|---|---|---|
| layout (sections, shapeLayers, clones, extractions) | `layouts` store | yes | yes |
| custom shapes | `custom_shapes` store | yes | yes |
| custom borders | `custom_borders` store | yes | yes |
| global filters + hue | GLOBAL layout record | yes | yes |
| BYOK safe record | `be.ai` | yes | yes |
| **appearance preference** | **`be.ui`** | **no** | **yes** |
| BYOK credential | `be.ai.key` | never (AC-4 hard rule) | never (unchanged, and the credential guard is re-asserted) |
| onboarding hint dismissed | `localStorage` hint key | no | no — "seen once", not a customization (recorded as a non-goal) |

## Verdict

**ADOPTED.** It is the only candidate that makes criterion 3 true without invalidating a single file
users have already exported, and it does so by reusing the product's own preference path instead of a
parallel copy of it.
