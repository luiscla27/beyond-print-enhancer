# Candidate D: Section Persistence Orchestration Module

## Approach

Extract section-level persistence and layout orchestration from `js/main.js` into a new standalone module `js/section_persistence.js`, behind a `window.SectionPersistence` seam.

## Functions to Extract

From `js/main.js`:
- `extractAndWrapSections()` — lines ~420-650
- `injectClonesIntoSpellsView()` — lines ~1350-1550
- `tweakStyles()` — lines ~1550-1600
- `suppressResizeEvents()` — lines ~1600-1630
- `flagExtractableElements()` — lines ~1630-1700
- `handleElementExtraction(el)` — lines ~1700-1850
- `getMergeTargets()` — lines ~1100-1150
- `showTargetSelectionModal(targets)` — lines ~1150-1200
- `handleMergeSections(sourceContainer, targetInfo)` — lines ~1200-1350
- `injectAppendButton(container)` — lines ~1150-1180
- `createDraggableContainer(title, content, id)` — lines ~350-400
- `addInteractiveTidbitSection()` — lines ~650-700
- `removeSpecificSvgs(container)` — lines ~700-750
- `copySvgDefinitions(targetContainer)` — lines ~750-780
- `navToSection(name)` — lines ~330-380
- `extractElementRecorded(el)` — lines ~3050-3100
- `captureMutationNow(label, klass)` — lines ~2150-2180

## Seam Design

```javascript
// js/section_persistence.js
(function () {
  if (window.SectionPersistence) return;

  // ... implementation ...

  window.SectionPersistence = {
    extractAndWrapSections,
    injectClonesIntoSpellsView,
    tweakStyles,
    suppressResizeEvents,
    flagExtractableElements,
    handleElementExtraction,
    getMergeTargets,
    showTargetSelectionModal,
    handleMergeSections,
    injectAppendButton,
    createDraggableContainer,
    addInteractiveTidbitSection,
    removeSpecificSvgs,
    copySvgDefinitions,
    navToSection,
    extractElementRecorded,
    captureMutationNow,
  };
})();
```

In `js/main.js`: replace with:
```javascript
const SectionPersistence = window.SectionPersistence || {};
const { extractAndWrapSections, injectClonesIntoSpellsView, tweakStyles, suppressResizeEvents, flagExtractableElements, handleElementExtraction, getMergeTargets, showTargetSelectionModal, handleMergeSections, injectAppendButton, createDraggableContainer, addInteractiveTidbitSection, removeSpecificSvgs, copySvgDefinitions, navToSection, extractElementRecorded, captureMutationNow } = SectionPersistence;
```

## Admissibility Check (AC-1..AC-4)

- **AC-1 (extract dominant cluster)**: ⚠️ Large cluster (~1000+ lines) but heterogeneous — mixes extraction, spells injection, SVG cleanup, merging, navigation. Cohesion is "section lifecycle" but spans many concerns.
- **AC-2 (debt_harness.js + unit tests)**: ⚠️ Heavy DOM dependencies; `extractAndWrapSections` requires full sheet DOM; jsdom tests would need complex fixtures
- **AC-3 (guards green)**: ✅ Single `window.SectionPersistence` binding; hygiene/border-corpus unaffected
- **AC-4 (minimal js/ changes)**: ⚠️ Touches many functions; risk of breaking subtle interactions with `js/layout_scan.js`, `js/layout_apply.js`, `js/spells_ui.js`

## Dependencies

- Requires `window.SectionUtils` — from `js/section_utils.js`
- Requires `window.SectionCloning` — from `js/section_cloning.js`
- Requires `window.LayoutOps` — from `js/layout_ops.js`
- Requires `window.Filters` — from `js/filters.js`
- Requires `window.SpellsUi` — from `js/spells_ui.js`
- Requires `window.Modals`, `window.ShapePicker` — from `js/modals.js`, `js/shape_picker.js`
- Requires `window.Persistence`, `window.LayoutScan`, `window.LayoutApply` — loaded before main.js
- Requires `window.DomManager` — from `js/dom_manager.js`
- Requires `window.PeDom`, `window.Z`, `window.updateLayoutBounds`, `window.refreshLayers` — call-time

## Recall Condition

If section persistence proves too entangled with the layout scan/apply cycle (circular deps with `js/layout_scan.js` and `js/layout_apply.js`), recall and keep orchestration in main.js. Better split: extract extraction logic separately from spells injection.