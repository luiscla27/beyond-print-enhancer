# Candidate B: Modal Orchestration Module

## Approach

Extract all modal orchestration functions from `js/main.js` into a new standalone module `js/modal_orchestration.js`, behind a `window.ModalOrchestration` seam.

## Functions to Extract

From `js/main.js`:
- `showFeedback(message, type)` — used everywhere for toasts
- `emptyState(title, opts)` — lines ~120-150 (persistent "nothing found" dialog)
- `askConfirm(opts)` — lines ~150-180 (in-app confirmation)
- `handleManageClones()` — lines ~1500-1650
- `handleManageCompact()` — lines ~2100-2250
- `showTargetSelectionModal(targets)` — lines ~1150-1200 (merge target selection)
- `getMergeTargets()` — lines ~1100-1150
- `injectAppendButton(container)` — lines ~1150-1180
- `handleMergeSections(sourceContainer, targetInfo)` — lines ~1200-1350
- `getOrCreateActionContainer(section)` — lines ~2250-2270

## Seam Design

```javascript
// js/modal_orchestration.js
(function () {
  if (window.ModalOrchestration) return;

  // ... implementation ...

  window.ModalOrchestration = {
    showFeedback,
    emptyState,
    askConfirm,
    handleManageClones,
    handleManageCompact,
    showTargetSelectionModal,
    getMergeTargets,
    injectAppendButton,
    handleMergeSections,
    getOrCreateActionContainer,
  };
})();
```

In `js/main.js`: replace local definitions with:
```javascript
const ModalOrchestration = window.ModalOrchestration || {};
const { showFeedback, emptyState, askConfirm, handleManageClones, handleManageCompact, showTargetSelectionModal, getMergeTargets, injectAppendButton, handleMergeSections, getOrCreateActionContainer } = ModalOrchestration;
```

## Admissibility Check (AC-1..AC-4)

- **AC-1 (extract dominant cluster)**: ✅ Modal orchestration is a clear cluster (~800 lines) with cohesive responsibility (user-facing dialogs and modals)
- **AC-2 (debt_harness.js + unit tests)**: ✅ Can add to `debt_harness.js`; `test/unit/encapsulation_debt/modal_orchestration.test.js` can test dialog flows in jsdom
- **AC-3 (guards green)**: ✅ Single `window.ModalOrchestration` binding; no new dead exports; hygiene/border-corpus unaffected
- **AC-4 (minimal js/ changes)**: ✅ Only new file + `debt_harness.js` + test file; main.js changes are delegation only

## Dependencies

- Requires `window.Modals` (from `js/modals.js`) — loaded before main.js
- Requires `window.destructiveGate` (from `js/recovery_ui.js`) — call-time resolution
- Requires `window.offerUndo` — call-time resolution
- Requires `window.Z` constants — from `js/controls.js`
- Requires `window.PeDom`, `window.updateLayoutBounds`, `window.refreshLayers`, `window.showFeedback` — call-time

## Recall Condition

If modal orchestration is too tightly coupled to `window.Modals` (the primitive) and extraction creates circular deps, recall and keep in main.js with only the primitives extracted.