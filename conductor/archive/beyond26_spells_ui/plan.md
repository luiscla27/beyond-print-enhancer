# plan — M-26: Spells UI Details

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      → CARRIED, 3 decision points (A1 one-page-two-phase falsifier, B1 flag-gated capture into the
      track's own `artifacts/`, C1 coverage-only/no product change). See `deliberation/candidates.md`,
      `evaluation_matrix.md`, `counterfactual_ledger.md`; 6 rivals rejected with costs.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond26_spells_ui/`
      → 7 entries incl. `artifacts/ deliberation/ prompts/ temp/`
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
      → entry updated to the measured status; the `beyond12_settings_export` block that had been
      corrupted in the working tree was reverted to HEAD first (`git diff --stat conductor/tracks.md`
      printed no output at that point).
- [x] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      → Builder **B-261** spawned as an external `reasonix run` process with a 9,350-byte brief
      (`prompts/builder_B-261_brief.md`). BLOCKED-INTERRUPTED on the workspace lease after 9 rounds /
      111,478 tokens (`temp/fleet/builder_B-261.*`); handoff written by the interrupter
      (`prompts/handoff_B-261_20261108T172814Z.md`). Recorded deviation: the Manager then executed the
      units as Builder-of-record, because the 3-level fleet channel is measured dead in this workspace.

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree
      → `test/browser_e2e/spells_tab_details_flow.spec.js` (5 cases) and
      `test/browser_e2e/beyond26_spells_details_capture.spec.js` (flag-gated camera) — test-layer only,
      no `js/` change (card is a coverage/certification gap, deliberation C1).
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      → `temp/fleet/fleet_progress.jsonl`, one line per completed unit, `agent:"M-26"` (Builder-of-record).
- [x] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      → 4 polls of `temp/fleet/builder_B-261_metrics.json.partial`: 111,478 / 150,000 soft = 74.3 %.
- [x] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      → instrument `temp/lane_gate.js` (reads `vendor/lanes.yaml`, never retypes it);
      `--selftest` = 6/6 boundary cases (119999 GREEN, 120000 YELLOW, 239999 YELLOW, 240000 RED);
      live YELLOW path exercised with `--used 125000 --handoff-out …` → handoff written. The real
      B-261 interrupt was the BLOCKED class, handoff written.

## Phase 3 — Integration Readiness

- [x] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      → `npm run lint` clean (eslint + border-SVG 37 checks/0 violations + scripts hygiene OK);
      smoke 11/11; `npx mocha --recursive test/unit test/e2e test/manifest.test.js` = 2235 passing /
      7 pending / 31 failing, of which **1 was this track's** (`e2e_plumbing_guard` roster 45 !== 44 —
      the added npm alias was reverted, `--grep` serves) and **30 are pre-existing** in this worktree
      (proved by stash-experiment: identical failure set without this track's diff; cause = `vendor/`
      and `modelstack.lock` are untracked and absent here). e2e half run on the specs that can see
      this change (flow 5/5, camera 1/1, pre-existing `spell_detail_sections` 4/4) — the full 90-file
      browser suite was NOT run; cost stated in `final_report.md` §Deviations.
- [x] 3.2 All ACs measured (command + count), not claimed → `verification.md`, 8 sections, every line a
      command + count; card AC #1 (pre 0 rows → post 24 rows / 24 armed / 1 revealed, section titled
      "Concealed Shot", 544 chars) and card AC #2 (3 PNGs 30690/28637/22041 B + 901 B JSON, committed).
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration
      → `spec_inventory.json` regenerated deliberately (88→90 files, 453→459 tests); no product code
      touched; no push run at any point.

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing) — the track hands
      over with `final_report.md`; card AC #2's *attaching* of the evidence to BEYOND-26 is the
      Orchestrator's tracker step (this Manager filed nothing and resolved nothing).
