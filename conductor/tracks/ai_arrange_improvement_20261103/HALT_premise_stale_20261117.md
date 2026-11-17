# HALT — premise stale, no builder dispatched (ai_arrange_improvement_20261103)

**Date**: 2026-11-17 · **Halted by**: CEO chain (this session), BOOT/T2 boundary, BEFORE any builder spawn.
**Halt class**: `OWNER_DECISION_PENDING` (premise drift) — the Phase 0 nomination's measured starting
point no longer holds on the live tree. Per the ceo-mission contract, a blocking result naming the
gap is the honest answer; no builder was dispatched and no product byte was touched.

## What the nomination claimed (Phase 0, 2026-11-03)

- Spec/metadata: "raise the AI Arrange criterion from **78 → 90+**"; gap = "usefulness and user
  control"; Cluster A (user preview/override before apply) adopted 4.0/5 vs B 3.2/5; the rationale
  states "the user cannot see or approve the AI's proposed arrangement before it is applied."

## What the tree measures today (2026-11-17, this session)

1. **The criterion is already 89, not 78.** Live run:
   `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence temp/ux_matrix/evidence_current.json`
   → `criterion_ratings.ai_arrange = 89`. The track's own `evidence.json` says 89 too
   ("Current 89 is one point below the anchor") — the 78 in `spec.md`/`metadata.json` context is
   the 2026-10-29 pre-fleet figure and was never updated. AC-1's real gap is **1 point**, and the
   evidence file's own caveat applies: the x20 derivation is not a human usability study.
2. **The preview Cluster A nominates ALREADY EXISTS.** `js/ai_arrange.js:400`
   `showPreviewDialog(patch, summary, layout, targetId)` — dashed ghost outlines drawn BEFORE any
   state change (`createGhostLayer`, `renderBorderGhost`), Apply/Cancel buttons, and Cancel/Escape/
   ✕/backdrop all return `null` with zero DOM writes, zero saves, zero undo entries
   (`js/ai_arrange.js:385-474`). Landed at `1059ad3` "Huge Revamp (#41)" — the exact commit the
   track's `evidence.json` cites as the fleet certification point. The nomination was written
   against a stale premise: the "usefulness gap" it targets was closed three days before the
   track was created.
3. **The tree is dirty with another track's in-flight work** — `refactor_main_js_monolith_20261117`
   (`js/shape_orchestration.js` untracked, `js/main.js`/`js/background.js` modified, its own track
   folder under `conductor/tracks/`). A builder worktree branched from this dirty HEAD would
   inherit or collide with that work — precisely the overlapping-write-claim failure the user's
   worktree instruction exists to prevent.

## Why this halt is not "deliberation theater"

The OSD record itself is intact and compliant (candidates, matrix, ledger, recall conditions all
present and gate-clean). What failed is the PREMISE the deliberation scored: measured 2026-11-03,
stale 2026-11-17. The fleet's own 2026-11-10 quarantine (`fleet_delegation_beyond12_28` fabricated
manifests) and the sidebar AC-1 fabrication void are the same failure mode — asserting a gap the
tree does not have. The CEO chain exists to catch exactly this before a builder spends a token
budget implementing an already-shipped feature.

## Owner decisions required (cannot be delegated — ceo-mission "What is NOT delegated")

- **D1**: Re-scope AC-1. The honest target is 89 → 90 (1 point), and the matrix's own evidence
  caveat (automated x20 derivation, not a usability study) means the 1-point gap may not be a
  real product gap at all. Options: (a) re-open the UX-matrix evidence with fresh scenario grids
  and re-score; (b) accept 89 as the ceiling of the current grid (the accessibility track's
  "85.00 maximal case" precedent) and close AC-1 as unmet-but-maximal; (c) re-word AC-1.
- **D2**: What Phase 1 actually builds. Candidate residuals, all UNMEASURED on this tree (the
  nomination never audited them because it believed preview was absent):
  (a) per-move undo granularity (Cluster B — the nomination's own recall condition names it as the
  residual if preview alone doesn't reach 90; preview is now complete, so B's recall condition may
  be live);
  (b) AI decision explanation (Cluster C);
  (c) confidence scoring (Cluster D);
  (d) nothing — the criterion is at 89 and the honest finding is "no measured gap."
  Any choice needs a fresh measured audit of `js/ai_arrange.js`'s actual surface before a builder
  is dispatched.
- **D3**: Branch base. The dirty tree means a builder worktree must branch from a CLEAN commit
  (e.g. `8bf55cb` HEAD of `master_nov04` after the other track's work is committed or stashed),
  or wait for `refactor_main_js_monolith_20261117` to land. The CEO chain does not resolve another
  track's in-flight state.

## State of the record

- `phase0_nomination.md` — filed 2026-11-17 (this session), premise now measured stale above.
- `metadata.json` — phase0 complete; **not** advanced to phase1; no builder spawned; no token
  granted; writer-token ledger has zero open grants.
- `conductor/tracks.md` — status `[x] phase0-complete` stands; the HALT note belongs to the
  owner's disposition of D1-D3.

## What would re-open Phase 1

Owner answers D1-D3 (quoted on the owner channel), AND a fresh Phase 0 addendum re-measures the
actual residual gap on the live tree (which of B/C/D, if any, moves the criterion), AND the tree
is clean or the builder's worktree branches from a named clean commit. Until then: no builder,
no token, no writes. This is the halt taxonomy's `OWNER_DECISION_PENDING` plus the fleet's
cumulative-approach rule — the first "fix" attempt must name this halt and its measured premise
drift, not re-assert the 2026-11-03 gap analysis.
