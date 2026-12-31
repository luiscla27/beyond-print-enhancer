# Spec — accessibility_rescore_20261112

**Track ID**: `accessibility_rescore_20261112` · **Created**: 2026-11-12 · **Owner**: agent session (to be assigned)

## Goal

Raise the **Accessibility** criterion rating from **62 → 90+** on the UX scoring matrix (vendor/.reasonix/skills/ux-scoring-matrix/matrix.json) by completing the broader accessibility re-score deferred from `accessibility_improvement_20261103` (AC-1). This encompasses contrast (SC-H3/BEYOND-11), focus management (Cluster B), and residual names/states polish, while keeping all guard disciplines green.

## Scope

- **In scope**: Accessibility remediation for the D&D Beyond Print Enhancer Chrome extension — color contrast (WCAG AA 4.5:1 text, 3:1 UI), focus management (visible outlines, focus trapping, logical tab order, focus restoration), screen-reader labels and live regions beyond Cluster A, keyboard operability. Work done as module extractions (new `window.*` seams) or in-place patches with guard discipline.
- **Out of scope**: Behavior changes to print logic, new product features, vendored runtime, other projects, Cluster A ARIA remediation (already complete).

## Predecessor Context

- **Predecessor track**: `accessibility_improvement_20261103` (sealed 2026-11-03, phase5-complete)
- **Predecessor AC-1**: **Deferred** — ARIA remediation (Cluster A) closed matrix row 3 ("Controls have accessible names and states") but did not move the accessibility-mapped scenario cells. SC-H3 remains 1.0 (contrast track territory); other mapped cells are 3-4.
- **Predecessor final_report.md**: Records the deferral explicitly and identifies the three remaining pillars: contrast (SC-H3), focus management (Cluster B), residual names/states.

## Design Decisions (to be finalized in Phase 0 via OSD)

- **D-1 — Cluster nomination**: Run Orthogonal Subspace Deliberation (OSD) to choose ONE defensible cluster for Phase 1. Candidates from gap analysis:
  - **Cluster A (Contrast / SC-H3)**: Print styles (`js/print_styles.js`), UI theme (`js/ui_theme.js`), sidebar controls meet WCAG AA (4.5:1 text, 3:1 UI). BEYOND-11 is the contrast track; this cluster may align with or subsume it.
  - **Cluster B (Focus Management)**: Visible focus outlines, focus trapping in modals, logical tab order in drag-reorder, focus restoration after print/close. Deferred from predecessor with stated defer condition.
  - **Cluster C (Residual Names/States)**: Screen-reader labels for remaining icon-only buttons, live regions for dynamic updates (toasts, progress, layer announcements), `aria-expanded`/`aria-controls` for collapsible sections.
- **D-2 — Pattern**: If extraction, follow `refactor_surface_20261101` pattern: one module per cluster, ONE top-level `window.*` binding, injected by `js/background.js` before caller, mirrored in `debt_harness.js`, call-time seam resolution (fail-open). If in-place, ensure `eslint` clean and no new top-level bindings.
- **D-3 — Test additions**: New accessibility regression tests in `test/unit/accessibility/` or extend existing component tests. Must exercise real DOM (JSDOM) and verify ARIA/focus/contrast programmatically.

## Audit Evidence

- UX scoring matrix: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` (criterion weight 6%, current 62, target 90+)
- Predecessor track: `accessibility_improvement_20261103` (final_report.md, metadata.json)
- BEYOND-11: High contrast accessibility mode (contrast track)
- Guard baseline: all four disciplines green on current tree
- Relevant test files: `test/unit/encapsulation_debt/controls_panel.test.js`, `test/unit/ui_theme.test.js`, `test/unit/accessibility/aria_labels.test.js`

## Acceptance Criteria

- **AC-1**: Accessibility criterion rating ≥ 90 on UX scoring matrix (`vendor/.reasonix/skills/ux-scoring-matrix/run.py score` with evidence JSON reflecting the improvement).
- **AC-2**: Core-flow accessibility gate continues to PASS — all core flows operable without mouse (no regression).
- **AC-3**: No regressions in full unit suite (≥ 2229 passing, 0 new failures) and `npm run lint` clean.
- **AC-4**: Injected-scope collision guard, dead-exports tripod, scripts hygiene, lint, and smoke all pass on delivered tree.

## Handoff Instructions for Fresh Session

1. **Read**: This spec + `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` + predecessor `final_report.md` + relevant test files listed in `metadata.json`.
2. **Run OSD**: Invoke `subspace-deliberation` skill to nominate the Phase 1 cluster (must declare `"deliberation": "required"` in metadata — already set).
3. **Execute Phase 1**: Extract/remediate the nominated cluster per conductor-protocol. Follow the `refactor_surface_20261101` pattern if new module; patch in place if simpler.
4. **Verify**: Run the full guard suite (Phase 3 checks) + accessibility-specific test additions.
5. **Score**: Run `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence <updated_evidence.json>` to confirm ≥ 90.
6. **Continue**: Phases 3-5 per conductor-protocol.