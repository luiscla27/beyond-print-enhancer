# plan — M-12: settings export/import

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation RUN and recorded in `deliberation/` — `metadata.json` had claimed
      `inherited_per_ac` ("single-answer, nothing to deliberate"); checking that claim against the tree
      falsified it (BEYOND-12's product code already exists, so the live question is the SCOPE of "all
      user customizations", which has four defensible answers). Four candidates
      (`candidates.md` + `candidate_a..d`), `evaluation_matrix.md` (9 rows × 4 candidates) and
      `counterfactual_ledger.md` (three rejection costs). Adopted: **B — carry the `be.ui` appearance
      record as an OPTIONAL, additive bundle member at version `1.0`.**

## Phase 1 — Manager Setup

- [x] 1.1 This Manager's track folder exists in the worktree: `conductor/tracks/beyond12_settings_export/`
- [x] 1.2 `metadata.json`, `spec.md`, `plan.md` written (spec §6.1 now transcribes the card's six
      criteria from the in-repo quote and maps them to one instrument each)
- [x] 1.3 Registered in the worktree's `conductor/tracks.md` (Active section, `beyond12_settings_export`)
- [ ] 1.4 Spawn initial Builders — **DEVIATION, recorded not claimed**: no external `reasonix` Builder
      process was launched from this session (the prior attempt at an external Manager left
      `temp/fleet/manager_M-12.out` EMPTY and only provider log lines in `.err`). The Manager executed
      the per-AC units in the worktree itself. Consequence and disposition in
      `final_report.md` §Deviations; AC-3 of `metadata.json` is reported PARTIAL for that reason.

## Phase 2 — Execution

- [x] 2.1 The one open AC unit (AC-3's sixth customization type) implemented in the worktree:
      `js/persistence.js` (collector / validator / merge core) + `js/controls.js` (the
      `window.UiPreferences` seam) — see `verification.md` for the diffs and the command counts.
- [x] 2.2 `temp/fleet/fleet_progress.jsonl` appended, one JSONL line per completed unit
- [x] 2.3 Budget classification instrument built and RUN:
      `tools/fleet_budget_watch.js --self-test` → **19/19 checks PASS** (GREEN <80% soft,
      YELLOW ≥80% soft, RED ≥100% hard, UNKNOWN when `used` is absent — with negative controls:
      a GREEN-only log writes NO handoff).
- [x] 2.4 YELLOW/RED handoff generation RUN on a SIMULATED builder log (the fleet plan's Phase 3
      wording is "YELLOW tested on one fleet (simulated)"):
      YELLOW → `prompts/handoff_B-BEYOND-12_20261108T1200.md`, exit **2**;
      RED → `prompts/handoff_B-BEYOND-12_20261108T1205.md`, title `RED-INTERRUPT`, exit **3**.
      Both handoffs carry all five sections of the fleet's §5 format.

## Phase 3 — Integration Readiness

- [x] 3.1 Guard suite measured in the worktree: `npm run lint` → 0 violations; unit+e2e mocha suite →
      baseline vs. after (no NEW failure, characterised; see `verification.md` §3.1); the issue's own
      browser spec → **6/6 passing**.
- [x] 3.2 All ACs measured (command + count) — `verification.md`, one row per AC-1..AC-7
- [x] 3.3 Local commits only (no push); worktree ready for the collision-ordered integration queue

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
