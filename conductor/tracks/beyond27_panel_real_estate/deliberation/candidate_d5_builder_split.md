# D5 — How are these split across external Builders?

Scope: Manager duty (brief §3/§4) + `AC-3`/`AC-4` of this track. Parent verdict: orchestrator's
deliberation B — per-AC Builder units, Manager-authorized splits for oversized ACs.

## Candidate A — one Builder per AC, disjoint files, sequential dispatch (ADOPTED)

| Unit | AC | Primary files | Why it is its own unit |
|------|----|---------------|------------------------|
| B0 | premises | (read-only) + `temp/fleet/baselines/` | the baseline must be measured BEFORE the product changes, by a process that has no incentive to produce a flattering number |
| B1 | AC-3 | `js/dom/layer_manager.js` | smallest change, no layout impact: it can land first and prove the Builder chain end to end |
| B2 | AC-2 | `js/ui_theme.js` (density only) | CSS-only, must be measured against B0's baseline |
| B3 | AC-1 | `js/controls.js`, `js/dom/layer_manager.js` (panel width seam), `js/ui_theme.js` (seam CSS), storage key | the biggest unit; it is the only one that adds a new preference and a new interactive surface |
| B4 | AC-4 | `test/browser_e2e/panel_real_estate.spec.js`, `test/unit/*` | the gate is written after the product units so it asserts what shipped, not what was planned |

Sequential, not parallel: all units write into ONE worktree, and a second external session in the
same workspace serializes on the workspace-write lease anyway (measured in `TRACE.md`, "LEASE
CONTENTION"). Sequence also gives every unit a clean `git` baseline for its own diff.

Why it wins: each unit is resumable from `fleet_progress.jsonl` alone (the fleet's handoff contract),
each has a bounded failure domain, and the AC↔file mapping makes the collision-ordered integration
queue trivial for the Orchestrator.

Cost / risk: five full agent contexts (five cold starts of repo orientation) instead of one; wall
clock is the sum, not the max. Accepted: the fleet's whole reason for existing is that a stall or a
RED interrupt costs one unit, not the issue.

## Candidate B — one mega-Builder for all three ACs (REJECTED)

Rejected because: it is one failure domain for three independent properties, it produces one
unauditable diff over three files' worth of intent, and a YELLOW interrupt at 80% would leave
nothing half-landed and verifiable. It also cannot satisfy AC-3's "per completed unit" log contract
without inventing units after the fact.

## Candidate C — parallel Builders inside the same worktree (REJECTED)

Rejected because: concurrent writers in one worktree collide on `git` state and on the workspace
lease, and the repo's own record (TRACE.md "LEASE CONTENTION", measured twice) shows the contention
starves the very worker being monitored. Parallelism is available at the Orchestrator level across
12 worktrees; inside one worktree it buys wall clock and risks correctness.
