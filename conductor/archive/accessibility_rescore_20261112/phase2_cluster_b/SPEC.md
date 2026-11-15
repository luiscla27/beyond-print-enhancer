# Cluster B — Focus Management Spec

**Track**: `accessibility_rescore_20261112`  
**Phase**: 2 (Cluster B)  
**Decision ID**: `d-accessibility_rescore-phase2-cluster-b`  
**Parent decision**: `d-accessibility_rescore-phase1-cluster-a`

---

## Goal

Implement **Focus Management** (Cluster B) to raise keyboard operability for the core-flow accessibility gate and lift the focus-bearing scenario cells mapped to the `accessibility` criterion on the UX scoring matrix.

**Target cells** (from `decision_projection.md`): SC-C3 (Keyboard Reorder, P0), SC-A1, SC-A2, SC-A3, SC-B1, SC-C1, SC-C2  
**Current scores**: SC-C3 = 3-4, others = 4 (post-Phase-1)  
**Honest mid-case**: subset reaching 5, criterion lands in **mid-to-high 70s**

---

## Scope

### In Scope
1. **Visible focus outlines** — all interactive elements must have visible focus indicators (`:focus-visible` with outline/outline-offset)
2. **Focus trapping** — modals, dialogs, print preview must trap focus within their boundaries
3. **Logical tab order** — sidebar toggles, drag-reorder handles, print panel controls
4. **Focus restoration** — after print/close/dialog dismissal, focus returns to trigger
5. **Keyboard reorder (SC-C3 P0)** — Arrow keys + modifiers for drag-reorder grid-snap

### Out of Scope
- Contrast ratios (Cluster A / SC-H3 — done)
- Live regions / icon-only labels / `aria-expanded` (Cluster C)
- Print-output fidelity (separate criterion)

---

## Implementation Pattern

**Module extraction** per `refactor_surface_20261101` pattern (Candidate B mechanism):

- New module: `js/focus_management.js`
- Exports: `window.focusManagement = { trapFocus, restoreFocus, announceFocus, setVisibleOutline }`
- Injected by `js/background.js` BEFORE callers
- Mirrored in `test/unit/encapsulation_debt/debt_harness.js`
- Call-time seam resolution (fail-open)

---

## Files to Modify

### New
| File | Purpose |
|------|---------|
| `js/focus_management.js` | Focus management module (trapFocus, restoreFocus, announceFocus, setVisibleOutline) |
| `test/unit/accessibility/focus_management.test.js` | Regression tests (trap/restore/outline/announce) |

### Modified (use seam)
| File | Changes |
|------|---------|
| `js/main.js` | Focus logic audit → if scattered across 3 IIFEs, extract; add `window.focusManagement` seam |
| `js/modals.js` | All modal open/close: `trapFocus(modalElement)`, `restoreFocus(triggerElement)`, `setVisibleOutline` |
| `js/dnd.js` | Drag-reorder: keyboard reorder handlers (Arrow keys + modifiers), focus management during drag, grid-snap announcement |
| `js/controls.js` | Action buttons, tray heads, color pickers: visible focus outlines, `aria-activedescendant` for composites |
| `js/background.js` | Add `js/focus_management.js` to injection list BEFORE callers |
| `test/unit/encapsulation_debt/debt_harness.js` | Mirror injection order for tests |

---

## Critical Assumption (from Candidate B)

> **Focus logic isn't scattered across 3 IIFEs in main.js** (defer condition from predecessor Phase 0).

If audit finds it IS scattered → module extraction required (higher regression risk). If not → in-place patches sufficient.

---

## Fastest Falsifiers

1. **Automated**: `npx mocha test/unit/accessibility/focus_management.test.js` (new)
2. **Manual**: Tab through every modal, sidebar, print panel, drag-reorder — verify visible focus outline, Tab cycles within modal, Escape closes, focus returns to trigger
3. **Gate**: Core-flow accessibility gate (already PASS) must remain PASS

---

## Primary Failure Mode

**Injection-order regression**: if `js/focus_management.js` loads AFTER a caller using `window.focusManagement`, the seam is undefined and focus traps fail silently. Mitigation: follow `refactor_surface_20261101` pattern exactly (injection before caller, debt_harness mirror).

---

## Acceptance Criteria (for Cluster B)

| AC | Criterion | Verification |
|----|-----------|--------------|
| **B-1** | All modals/dialogs trap focus (Tab cycles within, Escape closes, focus restores to trigger) | Manual + `focus_management.test.js` |
| **B-2** | All interactive elements have visible `:focus-visible` outlines (2px min, offset 1-2px) | Visual spot-check + automated DOM check |
| **B-3** | Drag-reorder (SC-C3) operable by keyboard: Arrow keys move items, modifiers for grid-snap, focus managed during drag | Manual keyboard test + new test case |
| **B-4** | Focus restoration after print preview close, modal close, sidebar toggle | Manual + `restoreFocus` test |
| **B-5** | Core-flow accessibility gate remains PASS | `npm run e2e` or gate script |
| **B-6** | No regressions: unit suite ≥ 2229 passing, 0 new failures, lint clean | `npx mocha --recursive test/unit`, `npm run lint` |
| **B-7** | All guard disciplines green (injected-scope, dead-exports, scripts hygiene, smoke) | Guard suite |

---

## Evidence Required

1. `focus_management.test.js` passing (trap/restore/outline/announce)
2. Manual keyboard audit checklist (all modals, drag-reorder, sidebar, print panel)
3. Core-flow accessibility gate PASS
4. Full unit suite + lint + guard disciplines green
5. UX matrix re-score showing criterion improvement (target: mid-to-high 70s)

---

## Rollback Boundary

If **any** of the following occur, Cluster B is CANCELLED and rolled back:
- Core-flow accessibility gate regression
- New unit test failures introduced
- Lint failures introduced
- Guard discipline failures
- Focus trapping broken on any modal (Escape doesn't close, focus doesn't restore)
- Visible focus outlines missing on any interactive element

Rollback: `git reset --hard <pre-cluster-b-commit>`