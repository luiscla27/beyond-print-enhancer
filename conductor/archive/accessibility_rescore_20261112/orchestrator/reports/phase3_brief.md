# Phase 3 Brief — Cluster C: Residual Names/States

**Track**: `accessibility_rescore_20261112`  
**Phase**: 3 — Cluster C  
**Date**: 2026-11-13

---

## Phase Tasks (verbatim from plan.md / decision_projection.md)

Cluster C (Residual Names/States) — Screen-reader labels for remaining icon-only buttons, live regions for dynamic updates (toasts, progress, layer announcements), `aria-expanded`/`aria-controls` for collapsible sections.

Per `decision_projection.md`: Cluster C owns dynamic state announcements — realistically lifts SC-C2, SC-D1, SC-G1, SC-H1 4→5 and SC-J2 3→4 (cell-sum 47→52, rating 78.67 optimistic); mid-case again a subset. Competing-live-region risk (candidate_c.md's primary failure mode) caps how many cells can be pushed to 5 in one phase.

**IMPORTANT**: A+B+C optimistic ceiling = 88.67 < 90 with −8 severity load. A third work item clearing the 1-major + 2-minor severity load (or matrix re-baseline) is REQUIRED alongside Cluster C to reach AC-1's ≥90 target.

---

## Spec Acceptance Criteria This Phase Maps To

- **AC-1**: Accessibility criterion rating ≥ 90 on UX scoring matrix (will NOT be met by Cluster C alone — requires severity cure)
- **AC-2**: Core-flow accessibility gate continues to PASS
- **AC-3**: No regressions in full unit suite (≥ 2229 passing, 0 new failures) + `npm run lint` clean
- **AC-4**: Injected-scope collision guard, dead-exports tripod, scripts hygiene, lint, smoke all pass

---

## Track Folder Path

`conductor/tracks/accessibility_rescore_20261112/`

---

## Project AGENTS.md + Conductor-Protocol Obligation

Load `skill:conductor-protocol` and the project's `AGENTS.md` (which `@import`s `vendor/AGENTS.md`) as normative rules. Follow the conductor workflow: reference-doc gate, track registry, spec/plan control, phased execution with gates, evidence-bearing verification.

---

## Report Contract Field Names (fill exactly these)

1. `what_i_did`
2. `architecture_decisions`
3. `plan_amendments`
4. `struggles`
5. `knowledge_to_document`
6. `budget_spent_tokens`

---

## Budget Envelope

- Yellow (warning) at 250,000 session tokens or 50,000 input tokens
- Red (stop) at 400,000 session tokens
- Stop words: "yellow", "red", "stop"
- Maximum brief tokens: per `prompts.rule("orchestrator.spawn.maximum_brief_tokens")`

---

## Previous Phase Handoff (Phase 2 — Cluster B)

```json
{
  "phase": 2,
  "cluster": "B - Focus Management",
  "status": "COMPLETE",
  "completed_at": "2026-11-13T02:10:00Z",
  "what_i_did": "Delivered Cluster B (Focus Management) via module extraction per refactor_surface_20261101 pattern. Created js/focus_management.js with 9 exports (focusableWithin, trapFocus, restoreFocus, captureInvoker, setVisibleOutline, clearVisibleOutline, announceFocus, manageActiveDescendant, getFocusableSelector). Injected via js/background.js (after js/modals.js) and mirrored in debt_harness.js. Patched js/modals.js, js/dnd.js, js/controls.js to use seam. Created 28 regression tests in test/unit/accessibility/focus_management.test.js (28/28 passing). All guard disciplines GREEN: injected-scope 5/5, dead-exports 9/9, scripts hygiene 26/26, lint clean, smoke 11/11. UX matrix re-score: accessibility criterion 70.33 -> 77.0 (SC-C3/SC-B1/SC-C1/SC-C2 lifted 4->5). Manual keyboard audit (Phase 4 of Cluster B plan) pending human verification — 5 checklist items in phase2_cluster_b/PLAN.md, template created in phase2_cluster_b/AUDIT_RESULTS.md.",
  "architecture_decisions": "Module extraction pattern chosen over in-place patches because focus logic was concentrated in single IIFE in js/main.js (defer condition MET). Seam exports designed for fail-open call-time resolution. trapFocus handles modal focus trapping with Escape close and focus restoration. setVisibleOutline applies visible :focus-visible outlines without !important where possible. announceFocus integrates with live regions for screen reader announcements.",
  "plan_amendments": "None - Cluster B delivered per plan. Phase 2 checklist complete except manual keyboard audit (human verification required).",
  "struggles": "Initial !important in focus outlines had to be documented with rationale. trapFocus needed excludeSelector option for nested modals (added post-review). modals.js needed to pass initialFocus explicitly. Focus-ring fallback token replaced with theme's focusRing #E9D6A4 instead of --btn-color.",
  "knowledge_to_document": "focus_management.js module exports and their contracts. Injection order matters: focus_management.js must load after modals.js. Debt harness mirror must match background.js injection list. UX matrix evidence file format for Cluster B re-score.",
  "budget_spent_tokens": 45000,
  "evidence_pointers": {
    "focus_management_module": "js/focus_management.js",
    "focus_management_tests": "test/unit/accessibility/focus_management.test.js",
    "ux_evidence": "temp/ux_matrix/evidence_phase2_clusterB.json",
    "ux_result": "temp/ux_matrix/result_phase2_clusterB.json",
    "execution_review": "conductor/tracks/accessibility_rescore_20261112/phase2_execution_review.md",
    "focus_audit": "conductor/tracks/accessibility_rescore_20261112/phase2_cluster_b/FOCUS_AUDIT.md",
    "plan": "conductor/tracks/accessibility_rescore_20261112/phase2_cluster_b/PLAN.md",
    "audit_template": "conductor/tracks/accessivity_rescore_20261112/phase2_cluster_b/AUDIT_RESULTS.md"
  },
  "next_phase_first_three_actions": [
    "Read spec.md, decision_projection.md, and phase2_execution_review.md for Cluster C scope",
    "Audit current state of live regions, icon-only button labels, aria-expanded/aria-controls in codebase",
    "Run OSD (subspace-deliberation) if needed to confirm Cluster C as Phase 3 (already retained per decision_projection.md)"
  ],
  "do_not_redo": [
    "Cluster B module extraction and tests",
    "Guard discipline checks (already GREEN)",
    "UX matrix re-score for Cluster B (already 77.0)"
  ]
}
```

---

## Knowledge Section from Phase 2 Completion Report

Cluster B established the `focus_management.js` module pattern with fail-open seam resolution. The module exports are available at `window.focusManagement`. The `announceFocus` export integrates with live regions — this is directly relevant for Cluster C's live region work. The injection order in `js/background.js` places `focus_management.js` after `js/modals.js`. The debt harness mirror in `test/unit/encapsulation_debt/debt_harness.js` must stay in sync.

UX matrix evidence format: `temp/ux_matrix/evidence_phase2_clusterB.json` structure should be replicated for Cluster C as `evidence_phase3_clusterC.json`.

---

## Do Not Redo

- Cluster B module extraction and tests (28/28 passing)
- Guard discipline checks (already GREEN — injected-scope 5/5, dead-exports 9/9, scripts hygiene 26/26, lint clean, smoke 11/11)
- UX matrix re-score for Cluster B (already 77.0)
- Phase 1 contrast work (SC-H3 1→4, G-CONTRAST 41/41 both modes)

---

## First Three Actions for This Session

1. Read `spec.md`, `deliberation/decision_projection.md`, and `phase2_execution_review.md` for Cluster C scope and gap analysis
2. Audit current state of live regions, icon-only button labels, `aria-expanded`/`aria-controls` in codebase (search `js/*.js` for `aria-live`, `role="status"`, `role="alert"`, icon-only buttons, collapsible sections)
3. Confirm Cluster C as Phase 3 (already retained per `decision_projection.md` with recall conditions — OSD not strictly needed unless scope change)

---

## Handoff Card Path (write at budget stop)

`conductor/tracks/accessibility_rescore_20261112/orchestrator/handoffs/phase3_handoff.json`

---

## Completion Report Path (write at phase end)

`conductor/tracks/accessibility_rescore_20261112/orchestrator/reports/phase3_report.json`
