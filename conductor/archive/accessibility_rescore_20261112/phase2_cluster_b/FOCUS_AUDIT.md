# Focus Logic Audit — js/main.js

**Date**: 2026-11-13  
**Purpose**: Determine if focus logic is scattered across 3 IIFEs (defer condition from predecessor Phase 0)

---

## IIFE Structure in js/main.js

The file `js/main.js` is wrapped in **one top-level IIFE** starting at line 5:

```javascript
(function () {
  // ... entire module contents
})();
```

There are **no nested IIFEs** containing focus logic. All functions are defined at the top level of this single IIFE.

---

## Focus-Related Code in main.js

| Line | Function/Context | Focus Operation |
|------|------------------|-----------------|
| 1424 | `handleManageClones()` → modal | Modal gets focus handling from `window.Modals` |
| 1658 | `handleManageClones()` → deselect | Comment about "strict focus" |
| 2508 | `handleManageCompact()` → modal | Modal gets focus handling from `window.Modals` |

**No direct focus management code in main.js** — all focus handling is delegated to:
- `window.Modals` (for modal focus trap/restore)
- `js/dnd.js` (for drag-handle focus-within via CSS)
- `js/controls.js` (for tray head focus on collapse)

---

## Focus Logic in Other Files

| File | Focus Operations |
|------|------------------|
| `js/modals.js` | Complete focus lifecycle: `focusableWithin`, `restoreFocus`, focus trap (Tab/Escape), initial focus |
| `js/dnd.js` | CSS `:focus-within` for drag handles, no JS focus management |
| `js/controls.js` | Line 88: `hdr.focus()` when collapsing group containing focused element |

---

## Conclusion

**DEFER CONDITION IS MET** — focus logic is **NOT scattered across 3 IIFEs in main.js**.

- main.js has **one IIFE** (the module wrapper)
- **Zero** focus management functions defined in main.js
- All focus handling lives in `js/modals.js`, `js/dnd.js` (CSS), `js/controls.js`

**Implication**: Module extraction (`js/focus_management.js`) is **NOT required** for the defer condition. In-place patches are sufficient.

However, Candidate B's mechanism *recommends* module extraction for cleaner architecture. We can choose:
1. **In-place** (follows defer condition literally, lower risk) — add focus outlines, improve existing patterns
2. **Module extraction** (Candidate B's mechanism, matches `refactor_surface_20261101` pattern) — creates `js/focus_management.js` with seam

**Recommendation**: Module extraction provides better separation and enables `announceFocus` for screen readers (Cluster C overlap). The injection pattern is proven. Let's do the module extraction.

---

## Decision

**Proceed with module extraction** per Candidate B mechanism:
- Create `js/focus_management.js`
- Extract/modularize focus utilities from `js/modals.js` (trapFocus, restoreFocus)
- Add `setVisibleOutline` and `announceFocus`
- Inject via `js/background.js` + `debt_harness.js`
- Patch callers to use seam