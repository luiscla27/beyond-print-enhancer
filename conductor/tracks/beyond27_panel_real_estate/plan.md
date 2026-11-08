# plan — M-27: panel real-estate (BEYOND-27)

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Manager-level OSD deliberation run and sealed into `deliberation/` (candidates.md,
      candidate_d1..d5, evaluation_matrix.md, counterfactual_ledger.md). Five decision points,
      5/5 ADOPTED. The card's symptoms become BEYOND-27/AC-1..AC-4 (`spec.md` §6.1).

## Phase 1 — Manager Setup

- [x] 1.1 Track folder in this worktree: `conductor/tracks/beyond27_panel_real_estate/`
- [x] 1.2 `metadata.json`, `spec.md`, `plan.md` written
- [x] 1.3 Registered in the worktree's `conductor/tracks.md`
- [ ] 1.4 Builders spawned per the per-AC split (deliberation D5): B0 baseline, B1 AC-3, B2 AC-2,
      B3 AC-1, B4 AC-4 — each an external `reasonix run` with `--metrics`

## Phase 2 — Execution

- [ ] 2.1 B0 measures the pre-change baseline (guard suite counts + panel geometry) into
      `temp/fleet/baselines/baseline_before.json`
- [ ] 2.2 B1 lands AC-3 (truncation affordance) in `js/dom/layer_manager.js`
- [ ] 2.3 B2 lands AC-2 (density) in `js/ui_theme.js`
- [ ] 2.4 B3 lands AC-1 (resizable + persisted widths) in `js/controls.js` / layer panel / theme
- [ ] 2.5 Each completed unit appends one JSONL line to `temp/fleet/fleet_progress.jsonl`
- [ ] 2.6 Manager monitors Builder token budgets from each run's `--metrics` file (poll per run)
- [ ] 2.7 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff

## Phase 3 — Integration Readiness

- [ ] 3.1 B4 lands the always-on e2e spec `test/browser_e2e/panel_real_estate.spec.js` + unit tests
- [ ] 3.2 Guard suite green in the worktree: `npm run lint` + unit + the panel e2e spec
- [ ] 3.3 All BEYOND-27 ACs measured (command + count) in `verification.md`, not claimed
- [ ] 3.4 Local commits only; worktree ready for collision-ordered integration

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
