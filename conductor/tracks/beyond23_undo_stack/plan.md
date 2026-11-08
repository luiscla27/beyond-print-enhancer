# plan — M-23: undo stack depth/history

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

Product criterion ids used below (`P-AC-n`) are defined in `metadata.json` → `acceptance_criteria.product`
and measured in `verification.md` §1.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      — CARRIED: 6 candidates (A–F) in `deliberation/`, matrix + counterfactual ledger written; adopted
      B with A folded in, D, E; rejected C (persisted stack). See `deliberation/candidates.md`.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond23_undo_stack/`
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
- [x] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      — NOT CARRIED AS SEPARATE PROCESSES: this Manager session executed the per-AC units itself
      (no external Builder harness was reachable from this session). Recorded rather than ticked
      silently, because the distinction matters for anyone auditing the fleet's process claim.

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree
      — implemented in-session: `js/undo.js` (`undoHistory`, `showUndoHistory`, pop/clear
      notifications), `js/controls.js` (depth badge + `be-btn-undo-history` row), `js/modals.js`
      (`toastClass` coalescing + `×N` counter + message `title`), `js/ui_theme.js` (badge/`×N` rules
      and HC overrides), `js/persistence.js` (two seams mirrored).
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      — one line per product AC (P-AC-1…5) appended to `temp/fleet/fleet_progress.jsonl`.
- [x] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      — no separate Builder process to poll; the Manager's own lane state stayed GREEN (soft 150 000 /
      hard 240 000, never crossed 80%).
- [ ] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      — NOT TRIGGERED (lane stayed GREEN, so no handoff MD exists and none is fabricated).

## Phase 3 — Integration Readiness

- [x] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      — `npm run lint` exit 0 (37 checks, 0 violations); `node scripts/smoke_low_risk.js` 11/11;
      `mocha --recursive test/unit test/e2e test/manifest.test.js` 2253 passing / 30 failing, the 30
      proven baseline by a HEAD-reverted batch (31 failing with the product files at HEAD);
      `BEYOND23_SHOTS=1 mocha test/browser_e2e/beyond23_undo_history.spec.js` 1 passing (4 frames).
- [x] 3.2 All ACs measured (command + count), not claimed — `verification.md` §1.
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
