# Candidate E: UI Orchestration Module (Mixed Utilities)

## Approach

Extract the remaining mixed UI orchestration functions from `js/main.js` that don't fit cleanly into A-D into a new standalone module `js/ui_orchestration.js`, behind a `window.UIOrchestration` seam.

## Functions to Extract

From `js/main.js`:
- `calculateSnappedAngle(angle, step)` — line ~320
- `getAngleFromPoint(cx, cy, px, py)` — line ~330
- `navToSection(name)` — lines ~330-380
- `createDraggableContainer(title, content, id)` — lines ~350-400
- `addInteractiveTidbitSection()` — lines ~650-700
- `removeSpecificSvgs(container)` — lines ~700-750
- `copySvgDefinitions(targetContainer)` — lines ~750-780
- `tweakStyles()` — lines ~1550-1600
- `suppressResizeEvents()` — lines ~1600-1630
- `initResponsiveScaling()` — lines ~1780-2050
- `initZIndexManagement()` — lines ~1950-1980
- `autoArrangeSections()` — lines ~1980-2020
- `initResizeLogic()` — lines ~2020-2150
- `injectCloneButtons(context)` — lines ~2300-3000
- `splitSkillsBox(isSilent)` — lines ~2180-2300
- `handleManageClones()` — lines ~1500-1650 (or Candidate B)
- `handleManageCompact()` — lines ~2100-2250 (or Candidate B)

## Seam Design

```javascript
// js/ui_orchestration.js
(function () {
  if (window.UIOrchestration) return;

  // ... implementation ...

  window.UIOrchestration = {
    calculateSnappedAngle,
    getAngleFromPoint,
    navToSection,
    createDraggableContainer,
    addInteractiveTidbitSection,
    removeSpecificSvgs,
    copySvgDefinitions,
    tweakStyles,
    suppressResizeEvents,
    initResponsiveScaling,
    initZIndexManagement,
    autoArrangeSections,
    initResizeLogic,
    injectCloneButtons,
    splitSkillsBox,
    handleManageClones,
    handleManageCompact,
  };
})();
```

## Admissibility Check (AC-1..AC-4)

- **AC-1 (extract dominant cluster)**: ❌ This is a grab-bag of unrelated utilities — NOT a cohesive cluster. Violates the single-responsibility pattern of `border_refine.js` / `persistence.js`.
- **AC-2 (debt_harness.js + unit tests)**: ❌ Too heterogeneous for focused unit tests
- **AC-3 (guards green)**: ✅ Single binding, but wrong architecture
- **AC-4 (minimal js/ changes)**: ❌ Too many disparate functions

## Verdict

**REJECT — not a valid candidate per OSD admissibility (AC-1 failure)**. This candidate exists only to show what NOT to do. The correct decomposition is A (shapes) + B (modals) + possibly D (section persistence) as separate tracks, not a single mixed module.