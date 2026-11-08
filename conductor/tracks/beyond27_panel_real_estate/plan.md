# plan — M-27: panel real-estate (BEYOND-27)

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Manager-level OSD deliberation run and sealed into `deliberation/` (candidates.md,
      candidate_d1..d6, evaluation_matrix.md, counterfactual_ledger.md). Six decision points,
      6/6 ADOPTED (D6 added 2026-11-08: this track's own evidence vehicle). The card's symptoms
      become BEYOND-27/AC-1..AC-4 (`spec.md` §6.1).

## Phase 1 — Manager Setup

- [x] 1.1 Track folder in this worktree: `conductor/tracks/beyond27_panel_real_estate/`
- [x] 1.2 `metadata.json`, `spec.md`, `plan.md` written
- [x] 1.3 Registered in the worktree's `conductor/tracks.md` (the previous session's edit had landed
      on the `beyond12_settings_export` row instead — reverted and re-applied to the right row)
- [x] 1.4 Builders spawned per the per-AC split (deliberation D5): B0 baseline, B1 AC-3, B2 AC-2,
      B3 AC-1, B4 AC-4 — each an external `reasonix run` with `--metrics`. MEASURED: the mechanism
      works (`probe_metrics.json`: 7063 tokens, 1 step, outcome success) but B1 stalled at step 3 in
      two consecutive runs (`B1_metrics.json.partial` 17138 tokens / `B1_retry_metrics.json.partial`
      16901 tokens, both GREEN) and never wrote a file. The four per-AC units were therefore landed
      in-context by the Manager — see `verification.md` §Deviations, which is the honest record of
      that substitution and of what it costs the "Managers never implement product code" rule.

## Phase 2 — Execution

- [x] 2.1 Pre-change baseline measured on a pristine worktree at `a47f87a` into
      `temp/fleet/baselines/` (`lint_before.log` exit 0; `mocha_before.log` 2235 passing / 7 pending
      / 31 failing; `smoke_before.log` 11/11). The pre-change panel geometry is reconstructed inside
      one page from the shipped band values (the e2e spec does this — a second browser session is a
      weaker instrument than the same layout), and the shipped values themselves are verifiable at
      `git show a47f87a:js/dom/layer_manager.js`.
- [x] 2.2 AC-3 (truncation affordance) landed in `js/dom/layer_manager.js`
- [x] 2.3 AC-2 (density) landed in `js/ui_theme.js` + `js/dom/layer_manager.js`
- [x] 2.4 AC-1 (resizable + persisted widths) landed as `js/panel_resize.js` + the two width
      custom properties + one boot step in `js/boot.js`
- [x] 2.5 Each completed unit appended one JSONL line to `temp/fleet/fleet_progress.jsonl`
- [x] 2.6 Manager monitors Builder token budgets from each run's `--metrics` file, per run, through
      `tools/budget_band.py` (a band is a measurement, not an eyeball)
- [x] 2.7 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff.
      The interrupt half was exercised for real (B1 was killed at step 3 and
      `prompts/handoff_B1_20261108T1111Z.md` written from its own metrics); the YELLOW/RED band
      half was REHEARSED on that same real metrics file (`--soft 20000` → YELLOW, exit 3;
      `--soft 15000 --hard 17000` → RED, exit 4) and is labelled a rehearsal in `verification.md`,
      because no run in this track actually crossed 80% of 150k.

## Phase 3 — Integration Readiness

- [x] 3.1 Always-on e2e spec `test/browser_e2e/panel_real_estate.spec.js` + 14 unit tests landed
- [x] 3.2 Guard suite green in the worktree: `npm run lint` (exit 0) + `npm test` (no failure beyond
      the measured 31-failure pre-existing baseline) + the panel e2e spec (6 passing)
- [x] 3.3 All BEYOND-27 ACs measured (command + count) in `verification.md`, not claimed
- [x] 3.4 Local commits only; worktree ready for collision-ordered integration (nothing pushed)

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
