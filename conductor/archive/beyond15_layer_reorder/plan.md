# plan — M-15: layer reorder drag-and-drop

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      — **DONE twice over:** the inherited candidate set is sealed in `deliberation/`
      (`candidate_a/b/c` + `evaluation_matrix.md` + `counterfactual_ledger.md`: A adopted, B not
      admitted, C not selected with its contract retained), and the per-AC half this plan actually asks
      for is `deliberation/ac_dispositions.md` (AC-1..AC-7, each with the option not taken and a
      falsifier). Not `not_carried`: this Manager nominated per-AC dispositions, not a single answer.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond15_layer_reorder/`
      — RUN: `git ls-files conductor/tracks/beyond15_layer_reorder` → 10 tracked files.
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
      — RUN: all three tracked at the base commit; one factual defect found and fixed this session
      (`metadata.json` `evidence.worktree` named `../dndbeyond-printenhance-15`, a path that does not
      exist; now `../dndbeyond-printenhance-beyond15`).
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
      — RUN: `grep -c "^### beyond15_layer_reorder" conductor/tracks.md` → 1 entry, status line
      AMENDED from the stale Phase-1 text to the measured Phase-2 truth. (An uncommitted edit that had
      rewritten the *beyond12* entry to point at this worktree was reverted first — see
      `final_report.md` §6.)
- [x] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      — **DISPOSITIONED, NOT SPAWNED.** The per-AC verdict is this Manager's own
      (`deliberation/ac_dispositions.md` §AC-3) and it is "no external Builder": candidate C was not
      selected (a subordinate's self-reported token figure is not a measurement; nested processes race
      one worktree's dependency tree and git index). The measurable half of AC-3 — one JSONL line per
      completed per-AC unit — is implemented and RUN (`temp/fleet/fleet_progress.jsonl`, 7 lines).

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree
      — **DISPOSITIONED:** candidate A (verify-only certification) means no AC asks for an authored
      product edit; the per-AC units were executed in-session and each is a command + count. Zero
      product/test files changed: `git diff --name-only a47f87a HEAD -- js/ test/ scripts/` → 0.
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      — RUN: `wc -l temp/fleet/fleet_progress.jsonl` → 7 lines / 7 AC units, each written through
      `tools/append_progress.js` (schema-validated; a `commands[]` entry without an exit code is
      rejected; a duplicate unit is refused).
- [x] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      — RUN as an instrument, not a promise: `tools/fleet_budget_handoff.js` derives the state from the
      log alone. Real-log run at close-out: `state=GREEN used=115000 … pct_soft=76.7 entries=7
      acs_done=6/7 handoff=none`.
- [x] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      — **TESTED** on three fixture logs: GREEN → exit 0 / no handoff; YELLOW (`pct_soft=86.7`) → exit
      2 + handoff with 5/5 sections; RED (`pct_hard=102.1`) → exit 3 + handoff marked
      `status=RED-INTERRUPT` (RED distinguished from YELLOW, not aliased to it).

## Phase 3 — Integration Readiness

- [ ] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      — **LEFT OPEN (measured, not inferred).** lint → exit 0 (37/37 border-SVG checks, SCRIPTS HYGIENE
      OK). unit (`npm test`) → 2236 passing / 7 pending / **30 failing**, all 30 pre-existing and
      attributed in `verification.md` §AC-5 (0 product files changed by this track; 8 of the 9 failing
      specs never read `conductor`; the messages name absent vendored assets). e2e → owning spec **7/7**;
      bounded layer family **38 passing / 1 failing** (the one failure, PR #33 glow
      `drag_glow_layers.spec.js:393`, reproduces in isolation → pre-existing); the full 88-spec /
      398-case sweep was attempted and **not completed** (≥3.3 h at the measured per-case rate), so the
      criterion's literal "green" is not earned.
- [x] 3.2 All ACs measured (command + count), not claimed
      — RUN: `verification.md` (AC-1..AC-7, card cases 7/7 with per-case timings, every count printed
      beside the command that produced it).
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration
      — RUN: commits local on the worktree's detached HEAD; no push verb executed (`git remote -v`
      recorded for reference only). Landing risk: **0 product files changed** — 8 files, all under
      `conductor/`.

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
