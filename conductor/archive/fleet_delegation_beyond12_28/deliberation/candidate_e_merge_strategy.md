# Candidate E — Merge strategy: how do 11 worktrees land back on the trunk branch?

## Decision
How does the Orchestrator integrate the 11 Manager worktrees' commits at Phase 5?

## Options considered
1. **Sequential integration** (proposed): one worktree at a time, ordered by collision risk; each lands as its own commit set on `master_nov04` with the guard suite re-run after each landing
2. Batched PR: all 11 worktrees merged into one integration branch, one review, one landing
3. Single integration commit: one squash of all worktrees

## Arguments for option 1 (adopted)
- **Collision handling needs order.** Deliberation A and B both recorded that BEYOND-15/24 (and others) will touch `js/dom/layer_manager.js` / `js/controls.js`. Sequential landing with a re-run guard suite after each step isolates a breakage to the landing that caused it; a batched merge makes every failure a whodunit across 11 diffs.
- **The guard suite is cheap enough to re-run per landing here** (unit + lint + targeted e2e; the full-browser e2e set only on the final landing) — the repo's own close-out convention (npm run lint + unit + smoke) was run per-phase in BEYOND-11 without issue.
- **Per-issue revert granularity survives to the end.** Local commits only (global git policy: never push), so each issue's landing is a cleanly revertible local commit range.

## Arguments against (recorded, not hidden)
- Slowest wall-clock of the three options: 11 guard-suite runs instead of 1.
- If late worktrees rebase onto early landings, Managers may need to re-verify their own suites against the changed base — rework for the last arrivals.

## Mitigations
- Collision-ordered queue: worktrees are integrated in order of their declared "expected collision set" overlap (least-colliding first, shared-file issues last), so the expensive rebases happen at most once per late worktree and only against landings that actually conflict.
- Managers declare their touched-file set in their structured log at spawn (not at integration time), so the order is computable before Phase 5 starts.

## Rejection cost of the rivals
- Option 2 (batched): one review, but a single red guard run indicts 11 diffs at once; bisecting costs more than the per-landing runs saved. Rejected.
- Option 3 (single squash): destroys per-issue identity entirely — the registry, tracks.md rows and metadata per issue would describe commits that no longer exist individually. Rejected outright.

## Verdict
**ADOPTED — option 1 (sequential, collision-ordered, guard suite re-run per landing; per-issue local commit ranges, no pushes).**
