# plan — M-13: AI network error handling

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      — RUN: 6 candidates (G-L) written to `deliberation/`, 6/6 ADOPTED, counterfactual ledger recorded.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond13_ai_network_error/`
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md` (plus `verification.md` at close-out)
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
- [x] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      — RUN: `B13-U1` (B-AC-4 browser proof) and, from the YELLOW handoff, `B13-U2` (B-AC-2 countdown).

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree
      — 2 units: `test/browser_e2e/ai_network_retry.spec.js` (4 cases) + `test/browser_e2e/ai_network_retry_after.spec.js` (3 cases); `js/ai_layout.js` fixed twice by B13-U2 (429 retryable; real `Headers`).
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      — rows for `builder_B13-U1` / `B-AC-4`, `M-13` AC-1..AC-7 (the Manager records the Builder row from the Builder's measured report, since Builders are forbidden to run git/bash tooling).
- [x] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      — `tools/fleet_budget_probe.js`; B13-U1 finished at 163,852 (YELLOW, peak 152,332), B13-U2 under both lanes.
- [x] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      — handoffs generated for YELLOW (`handoff_B13-U1_*`), for the resume dispatch (`handoff_B13-U2_*`) and RED-INTERRUPT (`handoff_interrupt_probe_*`); the interrupt command path was proven by killing a live external session mid-run. The real B13-U1 crossing was measured AFTER its last step, so it was not itself interrupted — declared in `verification.md`.

## Phase 3 — Integration Readiness

- [x] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      — lint exit 0 (37 checks); unit 2233 passing / 29 failing against a pinned pre-existing baseline (identical 29 names); 4 owning e2e specs run one per process: 4 + 3 + 14 + 7 passing; gate collection check PASS (90/90 files, 460/460 tests).
- [x] 3.2 All ACs measured (command + count), not claimed — see `verification.md`.
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration
      — no `git push` was run and none will be.

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
