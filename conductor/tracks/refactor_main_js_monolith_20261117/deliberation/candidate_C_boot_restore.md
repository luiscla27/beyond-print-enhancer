# Candidate C: Boot/Restore Plumbing Module

## Approach

Extract the remaining boot/restore orchestration from `js/main.js` (the async IIFE at the bottom and related helpers) into a new standalone module `js/boot_restore.js`, complementing the existing `js/boot.js` which already handles the startup sequence.

## Functions to Extract

From `js/main.js`:
- The entire async IIFE at the bottom (lines ~3100-3324) — re-run gate, activation overlay mount, boot delegation
- `initResponsiveScaling()` — lines ~1780-2050 (already exposed on window)
- `initZIndexManagement()` — lines ~1950-1980
- `autoArrangeSections()` — lines ~1980-2020
- `initResizeLogic()` — lines ~2020-2150
- `injectCloneButtons(context)` — lines ~2300-3000
- `injectSpellDetailTriggers(layoutRoot)` — referenced but defined in `js/spells_ui.js`
- `extractElementRecorded(el)` — lines ~3050-3100
- `captureMutationNow(label, klass)` — lines ~2150-2180

## Seam Design

```javascript
// js/boot_restore.js
(function () {
  if (window.BootRestore) return;

  // ... implementation ...

  window.BootRestore = {
    initResponsiveScaling,
    initZIndexManagement,
    autoArrangeSections,
    initResizeLogic,
    injectCloneButtons,
    injectSpellDetailTriggers,
    extractElementRecorded,
    captureMutationNow,
    runReRunGate, // the async IIFE logic
  };
})();
```

In `js/main.js`: replace with:
```javascript
const BootRestore = window.BootRestore || {};
const { initResponsiveScaling, initZIndexManagement, autoArrangeSections, initResizeLogic, injectCloneButtons, injectSpellDetailTriggers, extractElementRecorded, captureMutationNow } = BootRestore;
```

## Admissibility Check (AC-1..AC-4)

- **AC-1 (extract dominant cluster)**: ⚠️ This is a heterogeneous cluster — responsive scaling, Z-index, resize logic, clone buttons, spell triggers, extraction recording. Not a single cohesive responsibility.
- **AC-2 (debt_harness.js + unit tests)**: ⚠️ Many of these functions have heavy DOM dependencies and side effects; unit testing in isolation is harder
- **AC-3 (guards green)**: ✅ Single `window.BootRestore` binding; hygiene/border-corpus unaffected
- **AC-4 (minimal js/ changes)**: ⚠️ Touches many disparate functions; risk of breaking subtle interactions

## Dependencies

- Requires `window.Boot` (from `js/boot.js`) — loaded before main.js
- Requires `window.Mutations` (undo stack) — from `js/undo.js`
- Requires `window.Persistence`, `window.LayoutScan`, `window.LayoutApply` — loaded before main.js
- Requires `window.DomManager` — loaded before main.js
- Requires `window.Modals`, `window.ModalOrchestration` (if B chosen)
- Requires `window.Z` — from `js/controls.js`

## Recall Condition

**STRONG RECOMMENDATION TO REJECT**: This candidate is a grab-bag of unrelated utilities. The existing `js/boot.js` already extracted the startup sequence. These remaining functions are better extracted individually or left in main.js as orchestration glue.