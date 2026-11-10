# plan — M-25: upload lifecycle states

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      — **RUN**: six decision points were carried as candidate files (a–f) + `evaluation_matrix.md` +
      `counterfactual_ledger.md`. The card itself is a single issue, but the reading of it was not
      single-answer: A1 (close on evidence) vs A2 (visible machine), D2 (unit only) vs D1 (unit + e2e),
      F2 (DOM only) vs F1 (+ snapshot getter). Verdicts: `deliberation/counterfactual_ledger.md`.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond25_upload_lifecycle/`
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
- [ ] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      — **ADAPTED, NOT EXECUTED** (decision E2): no Builder-spawn instrument exists in this tree (no
      spawn/Task tool; `reasonix.exe` not on PATH; launching one is an operator decision the fleet's
      Phase-2 stop exists to gate). The per-AC units were delivered in-session and the JSONL contract
      was honoured, so a future fleet can resume from the log. Recorded as `adapted`, never claimed.

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree
      — implementation delivered in-session per AC (adapted form of the same units):
      AC-1/AC-2 track record, AC-5/AC-6 product + demonstration (`js/shape_picker.js`,
      `js/storage.js`, `test/unit/upload_lifecycle.test.js`,
      `test/browser_e2e/upload_lifecycle_states.spec.js`, the `uploadLifecycleProbe` in
      `test/browser_e2e/_helpers/inject.js`).
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      — 7 lines appended by M-25 (`wc -l temp/fleet/fleet_progress.jsonl`); one per completed unit,
      AC-3/AC-4 marked `adapted`.
- [ ] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      — **ADAPTED**: there is no subordinate process to poll (see 1.4). The Manager exercised the
      same instrument on its own budget (`python scripts/input_budget_report.py --check`).
- [ ] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      — **ADAPTED, NOT CLAIMED**: no subordinate ever existed to interrupt, so an "interrupt tested"
      claim would be fiction. What IS true: the handoff's input contract (`fleet_progress.jsonl` with
      `token_state`) is populated, so the generator described in `spec.md` §5 has its input.

## Phase 3 — Integration Readiness

- [x] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      — `npm run lint` exit 0; `test/unit/upload_lifecycle.test.js` 8/8; `test/browser_e2e/`
      `upload_lifecycle_states.spec.js` 3/3; sibling regression `custom_shapes_upload.spec.js` 5/5.
      The full unit+e2e-jest roster carries **30 pre-existing, unrelated failures** (proven
      pre-existing by a baseline-worktree diff: 0 new). Honest status in `verification.md` §3.
- [x] 3.2 All ACs measured (command + count), not claimed — `verification.md` §2/§4
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)

