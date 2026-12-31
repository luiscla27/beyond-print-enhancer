# plan — M-20: success confirmation after Save (BEYOND-20)

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

Certified class + sealed AC set: `spec.md` §6, `deliberation/meta.json`.
Product ACs are `P-AC-1..7`; the Manager's own contract ACs are `AC-1..7`.

## Phase 0 — Deliberation (`deliberation/`)

- [x] 0.1 Re-derive the certified class from the sealed judge record (not from the issue title) — `deliberation/candidates.md` §"The class, re-derived"
- [x] 0.2 Write the adopted candidate (`candidate_a_state_tokened_confirmation.md`) and the rejected ones (`candidate_b_c_inadmissible.md`)
- [x] 0.3 Write `evaluation_matrix.md` — four admissibility tests (T1 STATE / T2 OUTCOME / T3 NO STALE STATE / T4 DURABILITY) + verdict per candidate
- [x] 0.4 Write `counterfactual_ledger.md` — every rejection with its recall condition (C1–C6)
- [x] 0.5 Write `delegation_disposition.md` — Builder-per-AC unit split + the measured route probe
- [x] 0.6 Seal the verdict in `deliberation/meta.json`

## Phase 1 — Manager Setup

- [x] 1.1 Track folder in this worktree: `conductor/tracks/beyond20_success_confirmation/`
- [x] 1.2 `metadata.json`, `spec.md`, `plan.md` written
- [x] 1.3 Registered in this worktree's `conductor/tracks.md` (beyond20 row present)
- [x] 1.4 Repair the beyond12 row that a previous M-20 session overwrote with beyond20 content (registry hygiene; `git diff conductor/tracks.md` shows the corruption)
- [x] 1.5 Spawn Builders per the per-AC unit split (`deliberation/delegation_disposition.md` §1)

## Phase 2 — Execution (Builder units)

- [x] 2.1 U1 / B-20-A — P-AC-1..P-AC-4: state-tokened in-dialog confirmation (`js/ai_settings.js`, `js/ui_theme.js`, `test/unit/byok_ai_settings.test.js`)
- [x] 2.2 U2 / B-20-B — P-AC-5: the download confirmation names its artifact (`js/persistence.js`, `test/unit/persistence.test.js`)
- [x] 2.3 Each completed unit appends one JSONL line to `temp/fleet/fleet_progress.jsonl`
- [x] 2.4 Manager polls each Builder's metrics file + `git status` (cadence: every 3 turns)
- [x] 2.5 YELLOW/RED interrupt + handoff: path defined and exercised on a simulated budget

## Phase 3 — Integration Readiness

- [x] 3.1 `npm run lint`
- [x] 3.2 Unit suite (`test/unit/byok_ai_settings.test.js`, `test/unit/persistence.test.js`, then the full unit corpus)
- [x] 3.3 Focused browser e2e (`test:e2e:byoksettings`, `test:e2e:savepanel`, plus the save-feedback specs the change could touch)
- [x] 3.4 Every AC measured (command + count) in `verification.md`
- [x] 3.5 Local commits only; worktree integration-ready (`git log`, `git status`)

## Phases 4-6

- [x] 4.1 Handled by the Orchestrator (fleet monitoring, collision-ordered integration, YouTrack filing) — recorded in `final_report.md` §"Handoff to the Orchestrator"
