# Counterfactual Ledger: refactor_main_js_monolith_20261117

## Rejected Candidates

**Recall condition (group):** any candidate rejected here returns to the matrix only if the
specific requirement it failed changes — C needs a genuinely cohesive boot/restore cluster to
appear, D needs the `js/layout_scan.js` / `js/layout_apply.js` cycle broken first, and E can
never be admissible. Each entry below states its own condition as well.

### Candidate C: Boot/Restore Plumbing
**Rejected because**: AC-1 (cohesive dominant cluster) failed — the candidate is a heterogeneous grab-bag of unrelated utilities (responsive scaling, Z-index, resize logic, clone buttons, spell triggers, extraction recording).
**Recall condition:** If a future refactor identifies a genuine "boot/restore" cohesive cluster (e.g., all boot-time init mutations grouped), this could be reconsidered as a separate track. Current state: `js/boot.js` already extracted the startup sequence; remaining functions are orchestration glue best left in main.js or extracted individually.

### Candidate D: Section Persistence Orchestration
**Rejected because**: Weighted utility score below threshold (2.75/5.0) — primarily due to high risk of circular dependencies with `js/layout_scan.js` / `js/layout_apply.js` cycle and lower testability in isolation.
**Recall condition:** If the layout scan/apply cycle is itself refactored to break the circular dependency (e.g., a shared `LayoutEngine` module), section persistence extraction could be revisited. Current state: better left as orchestration glue in main.js.

### Candidate E: UI Orchestration (Mixed Utilities)
**Rejected because**: AC-1 (admissibility gate) failed — not a cohesive cluster, explicitly a grab-bag.
**Recall condition:** Never — this candidate exists only to document what NOT to do. No future state makes a grab-bag admissible.

## Chosen Candidate: Candidate A — Shape Orchestration

**Adopted because**: Highest weighted score (4.65/5.0), clear single responsibility (shape lifecycle), follows established `border_refine.js` pattern exactly, high testability in jsdom, low risk of circular deps.

**Recall condition (for: candidate_a.md):** If shape orchestration proves too entangled with section logic (shared `createDraggableContainer`, shared Z-index management with sections), recall and merge shape+section into a single "UI Elements" track. Current assessment: shape logic is sufficiently isolated (own layer, own Z-index tier, own mutation classes).