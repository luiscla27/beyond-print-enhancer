# plan — M-20: success confirmation after Save

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [ ] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)

## Phase 1 — Manager Setup

- [ ] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond20_success_confirmation/`
- [ ] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
- [ ] 1.3 Register this track in the worktree's `conductor/tracks.md`
- [ ] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)

## Phase 2 — Execution

- [ ] 2.1 Builders implement each AC in the worktree
- [ ] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
- [ ] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
- [ ] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff

## Phase 3 — Integration Readiness

- [ ] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
- [ ] 3.2 All ACs measured (command + count), not claimed
- [ ] 3.3 Local commits only; worktree ready for collision-ordered integration

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)

