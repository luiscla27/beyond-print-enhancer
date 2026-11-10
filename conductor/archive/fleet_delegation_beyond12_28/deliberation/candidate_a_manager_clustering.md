# Candidate A — Manager clustering: one Manager per BEYOND issue

## Decision
How many Manager agents does the Orchestrator spawn?

## Options considered
1. **One Manager per BEYOND issue — 11 Managers** (proposed)
2. Clustered: ~7-8 Managers, each owning 1-2 related issues (e.g. BEYOND-22+24+25 as "canvas/surface", BEYOND-15+24 as "direct manipulation")
3. Super-clusters: 3 Managers, each owning 3-4 issues grouped by architectural area

## Arguments for option 1 (adopted)
- **Isolation matches the failure model.** The dominant risk in this fleet is a stalled/yellow subordinate, not inter-issue coupling. One Manager per issue means one failure domain per issue: a RED on BEYOND-23 cannot stall BEYOND-15.
- **Worktree mapping is 1:1.** The spec already assigns one worktree per Manager. With clusters, two issues share a worktree and their commits interleave — integration loses per-issue revert granularity.
- **BEYOND-11 precedent.** The only delivered card in this family ran as a single issue per track with its own verification. Per-issue ownership is the measured convention in this repo (metadata.json `parent` = single issue id).
- **Parallelism is the whole point.** The user's brief asks for the managers to "spam as many builders as possible". 11 Managers spawn Builders concurrently; clustered Managers serialize across their issues.

## Arguments against (recorded, not hidden)
- **11 worktrees + 11 external processes is heavier on machine resources** (each worktree is a full checkout; each external reasonix process holds its own session/context).
- **Related issues will duplicate exploratory work** (e.g. BEYOND-15 and BEYOND-24 both touch layer drag/keyboard paths in `js/dom/layer_manager.js`). Two Managers editing the same file in different worktrees is safe for git but may converge into integration conflicts at Phase 5.

## Mitigations for the arguments against
- Integration conflicts: the plan's Phase 5 integration step reviews per-worktree diffs; files touched by two Managers are flagged in the Manager's structured log ("expected collision set") so the Orchestrator integrates them sequentially, not blindly.
- Resource weight: worktrees are disposable (spec §3); Managers are spawned on demand and interrupted promptly on YELLOW, not left running idle.

## Rejection cost of the rivals
- Option 2 (clusters): saves ~3 processes but couples failure domains; a yellow on a clustered Manager stalls 2 issues at once. Rejected — the budget protocol's whole value is per-issue granularity.
- Option 3 (super-clusters): maximizes resource efficiency, minimizes parallelism and per-issue accountability. Rejected — it recreates the monolith this fleet exists to avoid.

## Verdict
**ADOPTED — option 1 (11 Managers, one per issue, BEYOND-28 folded into BEYOND-12).**
