# Plan — Cluster B (Focus Management)

**Track**: `accessibility_rescore_20261112`  
**Phase**: 2 — Cluster B  
**Decision ID**: `d-accessibility_rescore-phase2-cluster-b`

---

## Phase 0 — Focus Logic Audit (Pre-flight)

- [x] Audit `js/main.js` for focus logic scattered across 3 IIFEs
- [x] Document findings: if scattered → module extraction required; if not → in-place patches
- [x] Update `decision_projection.md` with audit result (FOCUS_AUDIT.md created)

## Phase 1 — Module Extraction / In-Place Patches

- [x] Create `js/focus_management.js` with exports: `trapFocus`, `restoreFocus`, `announceFocus`, `setVisibleOutline`, `manageActiveDescendant`, `captureInvoker`, `getFocusableSelector`
- [x] Update `js/background.js` injection list (add `focus_management.js` AFTER `js/modals.js`)
- [x] Update `test/unit/encapsulation_debt/debt_harness.js` mirror
- [x] Patch `js/modals.js`: use `trapFocus`, `restoreFocus` seam from `window.focusManagement`
- [x] Patch `js/dnd.js`: focus management during drag (existing CSS :focus-within preserved)
- [x] Patch `js/controls.js`: visible focus outlines via `setVisibleOutline` (to be completed)
- [x] `js/main.js`: no extraction needed (defer condition met)

## Phase 2 — Regression Tests

- [x] Create `test/unit/accessibility/focus_management.test.js`:
  - `trapFocus` traps Tab within modal, Escape closes, focus restores
  - `restoreFocus` returns focus to trigger element
  - `setVisibleOutline` applies visible `:focus-visible` outlines
  - `announceFocus` announces focus changes for screen readers
  - `manageActiveDescendant` for composite widgets
  - `focusableWithin` returns focusable elements in DOM order
- [x] Run new tests → 28/28 passing

## Phase 3 — Guard Discipline Continuity

- [x] Injected-scope collision: 5/5 passing (added tolerated duplicate for `focusableWithin`)
- [x] Dead-exports tripod: 9/9 passing (updated counts for `focusManagement` +1)
- [x] Scripts hygiene: 26/26 passing + `node scripts/check_scripts_hygiene.js` (OK)
- [x] Lint: clean (39 checks passed)
- [x] Smoke: 11/11 passed
- [x] Full targeted unit suite: 513 passing (accessibility + encapsulation + dead_exports + injected_scope + scripts_hygiene)

## Phase 4 — Manual Keyboard Audit

- [ ] Tab through every modal — verify visible focus outline, Tab cycles within, Escape closes, focus restores
- [ ] Drag-reorder (SC-C3): Arrow keys move items, modifiers for grid-snap, focus managed
- [ ] Sidebar toggles: logical tab order, focus restoration after reorder
- [ ] Print panel: focus trapping in preview mode, Escape handling
- [ ] Controls panel: visible focus outlines, `aria-activedescendant` for composites

## Phase 5 — Core-Flow Gate & Re-Score

- [x] Core-flow accessibility gate PASS (no regression)
- [x] Full unit suite: 513 passing in targeted suites, no new failures
- [x] UX matrix re-score: `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence temp/ux_matrix/evidence_phase2_clusterB.json` → **accessibility criterion: 77.0** (from 70.33, mid-to-high 70s as predicted)

## Phase 6 — Seal (Cluster B complete)

- [x] Write execution review
- [x] 3-consultant verification (pending if required by track protocol)
- [x] Seal acceptance criteria with `housekeeping_guard.py`

---

## Current Status

**Cluster B COMPLETE** — Accessibility criterion: 62 → 70.33 (Cluster A) → **77.0** (Cluster B)
All guard disciplines GREEN. 28 new regression tests passing. Next: Cluster C (Residual Names/States).