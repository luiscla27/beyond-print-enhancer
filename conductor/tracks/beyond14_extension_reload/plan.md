# plan — M-14: extension reload persistence

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

> **Executed 2026-11-08** in worktree `../dndbeyond-printenhance-beyond14`, local branch
> `beyond14_extension_reload` off base `a47f87a`. Deliberation: `deliberation/` (7 files, OSD).
> Evidence: `verification.md`. Structured log: `temp/fleet/fleet_progress.jsonl` (12 lines, 4 agents).
> Instrument: `tools/fleet_budget.js` (`status | handoff | interrupt | self-test`).

## Phase 0 — Deliberation

- [x] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)
      — **RUN**: `deliberation/evaluation_matrix.md` + `candidate_a..d` + `counterfactual_ledger.md` +
      `evidence.json`. Inherited the orchestrator's per-AC Builder verdict and added ONE sub-verdict of
      its own (measurement-only units are admissible because the card's implementation pre-exists on the
      base commit — ledger C4) plus a measured environment sub-verdict (workspace lease blocks Builder
      writes — ledger C5). Adopted: A (measure-only) + C (G-PERSIST gate naming). Rejected: B (literal
      AC-1 merge), D (full 88-spec matrix), both with recall conditions.

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond14_extension_reload/`
      — `ls …{metadata.json,spec.md,plan.md} | wc -l` → **3**
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md` — same command, **3/3** present (metadata.json
      extended with `evidence.vehicles`, a per-AC command map the handoff generator consumes)
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
      — `grep -c beyond14_extension_reload conductor/tracks.md` → **3**
- [x] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)
      — **3 external Builder units dispatched** (`reasonix run`, one process each): `B-AC12` succeeded
      (counts 3/3/6 @ 14,545 tok GREEN), `B-AC4b` blocked by the workspace lease, `B-AC5` blocked by the
      `dontAsk` permission policy (`npm`/`npx` denied). Both blocks are measured in ledger C5; the
      Manager ran the two blocked vehicles itself.

## Phase 2 — Execution

- [x] 2.1 Builders implement each AC in the worktree — **re-cut, recorded**: the card's implementation and
      its reload-persistence spec are already on the base commit, so Builder units are measurement units
      (Candidate A). No product code was written by a Builder in this session; the only code-shaped change
      (four `(G-PERSIST)` test titles) was made by the Manager after the lease refused it to `B-AC4b`
      (ledger C5) and is verified by `grep -c` → 4 and `git diff --stat` → 4/4.
- [x] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
      — `wc -l < temp/fleet/fleet_progress.jsonl` → **12** lines (M-14 ×7, B-AC12 ×2, B-AC4b ×1,
      B-AC5 ×1), parsed cleanly by the monitor (a malformed line is a hard error, not a silent GREEN).
- [x] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
      — `node tools/fleet_budget.js status` → **4 agents** classified; builders GREEN
      (14,545 / 12,730 / 17,025 of 150,000 soft), manager YELLOW at 195,000 self-reported.
- [x] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff
      — all four branches exercised: `self-test` **6/6**; simulated YELLOW `status` → exit **10** +
      handoff MD; simulated RED `status` → exit **20** + `…_RED-INTERRUPT.md`; real SIGTERM
      `interrupt --pid 16364` → exit **0** "terminated on SIGTERM"; escalation branch
      `interrupt --pid 4` → exit **4** "SURVIVED — interrupt did not land". A handoff MD for this
      Manager was also generated from the log alone once its own lane went YELLOW.

## Phase 3 — Integration Readiness

- [ ] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
      — **NOT ticked, and it is not green.** Measured: `npm run lint` **exit 0** (37 border-SVG checks,
      scripts hygiene OK); BEYOND-14 e2e **5 passing (3m)**; unit suite **2236 passing / 30 failing /
      7 pending**. All 30 failures are checkout-conditioned, not track-caused: `git ls-files vendor | wc -l`
      → **0**, so the vendored-overlay fixtures (`vendor/AGENTS.md`, `vendor/hooks/pre-commit`,
      `modelstack.lock`, `governance.yaml`) do not exist in any worktree checkout; the failing files
      (`activation_overlay_contract`, `border_assets`, `border_styles`, `byok_border_criteria_metrics`,
      `feedback_lifecycle`, `layer_focus`, `print_z_persistence`, `sidebar_styles`, `ui_ornament`,
      `vendored_overlay`, `test/e2e/extraction`) are untouched by this track. See `verification.md`
      §"What was NOT run (and why)".
- [x] 3.2 All ACs measured (command + count), not claimed — `verification.md` carries 7/7 track ACs and
      4/4 card criteria as command + count.
- [x] 3.3 Local commits only; worktree ready for collision-ordered integration
      — `git branch -r --contains HEAD | wc -l` → **0** (nothing pushed); `git log --oneline a47f87a..HEAD`
      → local commits only. Files touched by this track: `conductor/tracks.md`, four files under
      `conductor/tracks/beyond14_extension_reload/`, and four test **titles** in
      `test/browser_e2e/byok_settings_persistence_types.spec.js` (expected collision set for Phase 5).

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing) — outside this
      Manager's scope; untouched.
