# candidate_d1 — fix the four reads at the picker's call site (js/controls.js)

**Mechanism:** declare one local helper next to `currentFilters` in `createControls`'s filters block —

```js
const filterValue = (value, fallback) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;
```

— and route the four snapshot/selection reads through it (`tempInitialHue/Saturate/Greyscale` at
declaration and inside `revertPickerChanges`, `selectedHue/Saturate/Greyscale`, and the picker's
greyscale slider value). `|| 100` / `|| 0` then only fire for a genuinely ABSENT value, which is the
case the fallback was written for.

**Why the call site:** the falsy-zero error is a READ error. The value the user set is correct in
`currentFilters`, in the store and in the emitted chain; the picker is the only reader that loses it.
Fixing a reader at the reader keeps the three writers (`saveFilter`, `applyGlobalFilters`, sliders)
untouched, so nothing else can change behaviour.

**Cost accepted knowingly:** four expressions must stay in step, and the rule is enforced by a unit case
plus the browser witness rather than by a type. The asymmetry "0 is a value, undefined is not" is
exactly the rule `js/filters.js:filterNumber` already states for the emit path ("`Number("")` is 0 and
`Number(null)` is 0 too, which is exactly how 'an empty setting reads as a neutral one' would slip
through") — this fix borrows that reasoning into the panel.

**Also fixed by the same helper (measured, same root):** `saturate 0` → the picker showed 100 and
`Continue` would persist 100 over a legitimate `saturate(0%)` sheet.
