# Phase 0 Nomination — sidebar_controls_improvement_20261103

**Date**: 2026-11-15
**Track**: `sidebar_controls_improvement_20261103`
**OSD Invocation**: `subspace-deliberation` skill with four candidate clusters from UX matrix gap analysis

## Nominated Cluster (Phase 1)

**Candidate A — Control density / progressive disclosure cluster** ✅ ADOPTED
- **Weighted score**: 4.0/5
- **Mechanism**: Collapse advanced controls behind "More" or accordion sections; reduce initial cognitive load; show only primary actions by default
- **Primary gap addressed**: "panel density vs. scanability" (the core UX matrix gap for Sidebar Control Quality at 82)
- **Regression risk**: Low — additive UI pattern
- **Phase 1 extraction**: Extend `window.Controls` with progressive disclosure namespace

## Rejected Cluster

**Candidate B — Logical grouping cluster** ❌ REJECTED (for Phase 1)
- **Weighted score**: 3.2/5
- **Reason**: Doesn't address the core density/scanability gap; purely visual structure without reducing visible control count
- **Recall condition**: Adopt B instead only if (a) Progressive Disclosure Phase 1 implementation reaches ≥ 90 on UX scoring matrix without grouping, AND (b) a re-certification still names grouping as a residual gap

## Candidates Not Carried Forward (per negative rule)

- **Candidate C — Discoverability onboarding** — not carried as candidate; the acceptance criteria are mechanism-neutral regarding onboarding, and the survival path is the same as Candidate A
- **Candidate D — Responsive behavior** — not carried as candidate; responsive reflow is a separate axis that can be addressed independently; the gap analysis names density/scanability as primary

## Evidence Base

- **UX scoring matrix**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` (current 82, target 90+, weight 8%)
- **Gap analysis**: "panel density vs. scanability, slider precision, color picker affordance, filter reset clarity"
- **Existing certs**: controls_panel.test.js (63), properties_panel.test.js (38)
- **Deliberation artifacts**: `deliberation/candidate_a.md`, `deliberation/candidate_b.md`, `deliberation/evaluation_matrix.md`, `deliberation/counterfactual_ledger.md`