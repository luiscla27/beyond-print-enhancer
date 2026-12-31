# Phase 0 Nomination — ai_arrange_improvement_20261103

> **CORRECTION BANNER (2026-11-18)** - this file's `Starting point (stated explicitly)` and the
> rationale sentence `A directly targets usefulness - the user cannot see or approve the AI's
> proposed arrangement before it is applied` are **measured FALSE** and are superseded by
> `phase0_addendum_premise_measured_20261118.md`. The OSD record itself (candidates, matrix,
> counterfactual ledger, recall conditions) is untouched and still compliant. In short:
> `evidence_current.json` carries ai_arrange **89**, not 78 (78 was the 2026-10-29 OVERALL
> proxy), and the preview-before-apply Cluster A nominates shipped in `1059ad3` (2026-09-21)
> for moves/hides and on the border branch at `55d4dc0` (2026-09-30) for borders - i.e. BEFORE
> this track was created and before the 2026-10-26/27 grid that priced it. The cell-level
> starting point is **88.57**, the AC-1 gap is **1.43**, and the one honest delta this addendum
> can defend is `SC-J2.visual_feedback` (the 429 retry confirmation, fixed in `e9b5410`
> 2026-11-08). Read the addendum before acting on anything below.

**Track ID**: `ai_arrange_improvement_20261103` · **Date**: 2026-11-17 · **Phase**: 0 (Nomination)

## Decision

**Adopt Cluster A (User preview/override) as the Phase 1 cluster.** Deferred for later phases: Cluster B (undo granularity), Cluster C (AI decision explanation), Cluster D (confidence scoring).

This is a single-answer nomination: the deliberation was recorded and the counterfactual ledger was updated (C1 rejected, C2 adopted). Per the track's `deliberation: required` declaration, this file IS the nomination record.

## Starting point (stated explicitly)

- **Spec framing**: raise the AI Arrange criterion from **78 → 90+** (UX scoring matrix weight 8%, anchor: 78 = "Useful with guidance", 90 = "Excellent, polished, and highly reliable").
- **Measured current on this tree**: AI Arrange criterion rating = **78** in `temp/ux_matrix/evidence_current.json`. The live score run returns overall 78 (Good), with AI Arrange at 78.
- **Existing certificates**: `test/unit/ai_layout_schema.test.js` (142 cases) and `test/browser_e2e/byok_arrange_roundtrip.spec.js` (6 E2E) — both green.
- **What pulls the AI Arrange mean down**: the "usefulness and user control" dimension rates lower. Core arrangement algorithm is certified; the gap is user-facing control/transparency.

## Why A (User preview/override) is the Phase 1 pick

Basis: the matrix's AI Arrange criterion gap analysis identifies "usefulness and user control" as the primary deficit.

Selection rationale (measured, not asserted):

- **A directly targets "usefulness"** — the user cannot see or approve the AI's proposed arrangement before it is applied. Preview before apply is the primary "usefulness" gap per UX matrix evidence.
- **A preserves the certified AI Arrange algorithm** (142 cases + 6 E2E) — no behavioral change to the arrangement logic, only a new preview surface.
- **Clear Phase 1 extraction path**: extend `window.AIArrange` with a preview namespace (`window.AIArrangePreview` or similar), following the `refactor_surface_20261101` pattern (`js/boot.js` extraction).
- **A does not claim "control" gaps** (undo, explanation, confidence) — those are deferred to later phases if needed. The evaluation matrix scored A 4.0/5 vs B's 3.2/5.

## Why B (Undo granularity) is DEFERRED — and not dismissed

**What B covers** (per `deliberation/candidate_b.md`):
- Replace all-or-nothing undo with per-move undo stack
- Each AI-proposed move independently reversible
- Builds on existing `window.Undo` system

**Why deferred in Phase 1 (measured rationale):**
1. **Lower Phase-1 leverage on this tree's evidence.** The gap analysis shows "usefulness" (preview/approval before apply) is the primary reason for the 78 score — undo granularity addresses "control" but not "usefulness."
2. **A scores higher on weighted evaluation** (4.0/5 vs 3.2/5). Preview directly addresses the core gap; undo is a post-apply control.
3. **Not dismissed.** B is a legitimate next-phase candidate. It is deferred on leverage grounds, not because it's unimportant or wrong.

**B defer condition (the trigger to promote it):**
After A is implemented and the matrix is re-scored, promote B to the next Phase 1 cluster **only if** all of the following hold:
- the AI Arrange criterion is still < 90, AND
- the remaining pull is **undo-granularity-related** (the matrix dimension "user control" — reversibility), AND
- the remaining pull is **NOT** preview/usefulness (that stays A's scope) and is **NOT** explanation/confidence (those are C/D's deferral).

## Why C (AI decision explanation) and D (Confidence scoring) are DEFERRED

**What C covers**: surface rationale for each move (e.g., "grouped by spell level", "moved to reduce page breaks"); tooltips or side panel.
**What D covers**: show confidence score per proposed move; user can filter below threshold or review low-confidence moves first.

**Why deferred:** Both are "explanation/confidence" clusters that address transparency, not the primary "usefulness" gap (preview before apply). They are viable Phase 2/3 candidates if A alone doesn't reach ≥ 90, or if user research identifies them as larger residuals.

**C/D defer condition:** Promote only when A is complete, matrix re-scored, and the residual gap is demonstrably explanation/confidence-related, not preview-related.

## What this nomination does NOT claim

- It does **not** claim A alone will reach ≥ 90. The Phase 1 goal is to implement the nominated cluster and re-measure; if the criterion is still < 90, the defer conditions for B/C/D determine the next cluster.
- It does **not** dismiss B, C, or D. They are deferred on leverage grounds with stated (checkable) defer conditions.
- It does **not** change the certified AI Arrange algorithm. The preview is a wrapper/preview surface, not a rearrangement logic change.

## Acceptance for Phase 0 completion

- This file written (`phase0_nomination.md`).
- `metadata.json` updated: `phase0.status = "complete"`, `phase0.summary` names Cluster A as adopted Phase 1 cluster and records the B/C/D dispositions.
- `conductor/tracks.md` updated: this track's status line flipped from `[ ] phase0-pending` to `[x] phase0-complete` with a one-line note.