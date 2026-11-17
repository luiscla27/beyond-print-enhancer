# Candidate A: Shape Orchestration Module

## Approach

Extract all shape-related orchestration from `js/main.js` into a new standalone module `js/shape_orchestration.js` (or `js/shapes.js` following the existing naming pattern), behind a `window.Shapes` seam.

## Functions to Extract

From `js/main.js`:
- `createShape(assetPath, restoreData, targetLayerId)` — lines ~1580-1750
- `applyShapeAsset(container, assetPath)` — lines ~1750-1850
- `calculateSnappedAngle(angle, step)` — line ~320
- `getAngleFromPoint(cx, cy, px, py)` — line ~330
- `addRotationHandle()` (nested inside createShape) — lines ~1660-1730
- `initZIndexManagement()` — lines ~1950-1980 (shape-specific Z logic)
- `createDraggableContainer(title, content, id)` — lines ~350-400 (used by shapes)

## Seam Design

```javascript
// js/shape_orchestration.js
(function () {
  if (window.Shapes) return;

  // ... implementation ...

  window.Shapes = {
    createShape,
    applyShapeAsset,
    calculateSnappedAngle,
    getAngleFromPoint,
    createDraggableContainer, // also used by sections
  };
})();
```

In `js/main.js`: replace local definitions with call-time resolution:
```javascript
const Shapes = window.Shapes || {};
const { createShape, applyShapeAsset, calculateSnappedAngle, getAngleFromPoint, createDraggableContainer } = Shapes;
```

## Admissibility Check (AC-1..AC-4)

- **AC-1 (extract dominant cluster)**: ✅ Shape orchestration is a clear, cohesive cluster (~200 lines) with a single responsibility
- **AC-2 (debt_harness.js + unit tests)**: ✅ Can add to `debt_harness.js` boot order; `test/unit/encapsulation_debt/shape_orchestration.test.js` can test `createShape` in isolation with jsdom
- **AC-3 (guards green)**: ✅ No new top-level bindings (single `window.Shapes`); dead-exports tripod will pass; scripts-hygiene arms 8/9 unaffected; border-corpus premise unchanged
- **AC-4 (minimal js/ changes)**: ✅ Only new file + `debt_harness.js` + test file; main.js changes are delegation only

## Dependencies

- Requires `window.PeDom` (from `js/dom_manager.js`) — already loaded before main.js
- Requires `window.Z` constants — defined in `js/controls.js` (loaded before main.js)
- Requires `window.AssetCatalog.ASSET_METADATA` — loaded before main.js
- Requires `window.initResizeLogic`, `window.refreshLayers`, `window.updateLayoutBounds` — call-time resolution

## Recall Condition

If the shape cluster proves too entangled with section logic (shared `createDraggableContainer`, shared Z-index management), recall and merge with Candidate C (UI orchestration).