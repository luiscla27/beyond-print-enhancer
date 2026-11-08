# final_report — M-15 / BEYOND-15 (layer reorder drag-and-drop)

**Track**: `conductor/tracks/beyond15_layer_reorder/` · **Parent fleet**: `fleet_delegation_beyond12_28`
· **Issue**: BEYOND-15 (BEYOND-28 is a duplicate, folded in) · **Worktree**:
`C:/luiscla27/projects/dndbeyond-printenhance-beyond15` · **Base**: `a47f87a` (`master_nov04`) ·
**Lane**: `fleet-manager` (soft 150000 / hard 240000, `calibrated: false`)

## 1. Verdict

**Delivered to integration-ready state with one open criterion.** Six of the seven Manager criteria are
MET by a command + count; **AC-5 (guard suite green) is left OPEN in absolute terms** because the
worktree's unit suite carries 30 pre-existing failures and the full 88-spec browser suite cannot be
completed inside a defensible wall-clock budget. Both facts are measured, attributed, and recorded as
residuals rather than converted into a pass.

The card's substance is certified, not authored: the keyboard reorder + polish mechanism is at HEAD and
its owning spec is **7/7 green through the real `keydown` path**. This track changed **0** product or
test files.

| AC | Criterion (verbatim from `metadata.json`) | Status |
|---|---|---|
| AC-1 | Manager track folder created in worktree with metadata.json, spec.md, plan.md | **MET** — 10 tracked track files incl. the 3 required |
| AC-2 | Manager track registered in worktree's `conductor/tracks.md` | **MET** — exactly 1 entry, status amended to measured truth |
| AC-3 | Builders spawned per per-AC unit; fleet_progress.jsonl appended per completed unit | **MET (JSONL half) / DISPOSITIONED (Builder half)** |
| AC-4 | Builder token budgets monitored (poll every 3 turns); YELLOW/RED interrupt + handoff tested | **MET** — GREEN/YELLOW/RED proven, 5/5-section handoffs, RED ≠ YELLOW |
| AC-5 | Guard suite green in worktree: npm run lint + unit + e2e | **OPEN** — lint green; unit 2236/7/30; owning spec 7/7; full e2e not completable here |
| AC-6 | All BEYOND ACs measured (command + count), worktree integration-ready | **MET** — 7/7 card cases; 0 product files changed |
| AC-7 | Local commits only; no pushes | **MET** — local commits on detached HEAD; no push verb run |

Full evidence, command by command: `verification.md`. Deliberation: `deliberation/` (6 files).

## 2. What was built (all local, all in this track folder)

| Path | Why it exists |
|---|---|
| `deliberation/ac_dispositions.md` | The per-AC OSD deliberation the plan asks for: for each criterion, the decision it forces, the option NOT taken, the chosen vehicle, and the falsifier that would flip it. |
| `tools/fleet_budget_handoff.js` | The budget protocol as an INSTRUMENT: reads `temp/fleet/fleet_progress.jsonl`, computes used/soft/hard, derives GREEN (<80% soft) / YELLOW (≥80% soft) / RED (≥100% hard), and on YELLOW/RED writes the brief's five-section handoff from the log alone. Exit 0/2/3. |
| `tools/append_progress.js` | The log's own guard: parses and schema-validates one record, rejects a `commands[]` entry with no exit code (a claim without an exit code is not a measurement), refuses a duplicate unit, appends exactly one line. |
| `verification.md` | Every criterion as a command + count, plus the attribution of the pre-existing failures and the five residuals. |

## 3. Deliberation disposition (inherited frame + per-AC verdicts)

The candidate set was already sealed when this execution session began (`candidate_a/b/c`,
`evaluation_matrix.md`, `counterfactual_ledger.md`). This session added the per-AC half
(`ac_dispositions.md`). The load-bearing decisions:

- **Candidate A (verify-only certification) ADOPTED** — the only candidate every count of which is run
  in this worktree, and the only one that adds no landing risk to a tree queued for the Phase-5
  collision-ordered integration.
- **Candidate B (authored polish) NOT ADMITTED** — its central claim ("smoother") has no instrument in
  this repository (`ux-scoring-matrix` re-scoring is not derived here), and the FLIP it presupposes is
  falsified by `rebuildPanel` (`js/dom/layer_manager.js:325-332`) replacing the row nodes it would have
  measured.
- **Candidate C (spawn external Builders per AC) NOT SELECTED, its contract retained** — a subordinate's
  self-reported token figure is not a measurement, and nested processes racing one worktree's dependency
  tree and git index is the one failure model the fleet's isolation exists to prevent. The retained
  contract is per-unit JSONL + an interrupter-authored handoff derivable from that log alone; both are
  implemented and tested above.

**AC-3's Builder half is therefore a stated deviation, not a silent omission.** There is no authored
product unit to delegate: the mechanism is already shipped, so a Builder's product would have been a
restatement of counts run here. The Orchestrator can override this — the deviation and its reasons are
recorded in one place (`deliberation/ac_dispositions.md` §AC-3, `evaluation_matrix.md` R2).

## 4. Measured highlights

- **Card cases**: `npx mocha test/browser_e2e/layer_reorder_keyboard.spec.js --timeout 900000` →
  **7 passing, 0 failing (4m)**, every press through the row's own handler (`js/dom/layer_manager.js:827`),
  probe read-only afterwards. Case list with per-case timings: `verification.md` §AC-6.
- **Guard gates**: `npm run lint` → **exit 0** (eslint clean; 37/37 border-SVG checks; SCRIPTS HYGIENE OK,
  61 scripts judged / 70 inventory rows). `npm test` → **2236 passing, 7 pending, 30 failing**.
- **Bounded e2e substitute for the un-completable full sweep**: the 6-spec layer family →
  **38 passing, 1 failing (21m)**; the single failure (`drag_glow_layers.spec.js:393`, PR #33 glow, no
  reorder path) reproduces in isolation (**4 passing, 1 failing**) and is pre-existing.
- **Integration-ready**: `git diff --name-only a47f87a HEAD -- js/ test/ scripts/ manifest.json` → **0
  files**. The whole diff is **8 files, all under `conductor/`**.
- **Budget instrument on the REAL log**:
  `node tools/fleet_budget_handoff.js` → `state=GREEN used=115000 soft=150000 hard=240000
  pct_soft=76.7 pct_hard=47.9 entries=7 acs_done=6/7 handoff=none` (exit 0). GREEN is correct: 76.7% of
  soft is below the 80% line, so no handoff is owed — and the open AC-5 is visible as `acs_done=6/7`.

## 5. Residuals, open items, and what the Orchestrator should do next

1. **AC-5 open box.** To close it, someone must run the full browser e2e where it can finish
   (`npm run test:e2e`: 88 specs / 398 `it(` cases, ≥3.3 h at the measured ~30-60 s per browser-booted
   case) and decide about the 30 pre-existing unit failures. **Do not fix them inside this track** — they
   are another track's subject (vendored overlay assets absent: `modelstack.lock`, root
   `governance.yaml`, an empty skills root; plus PR #33's `.be-drag-handle`).
2. **Card score residual.** SC-C3's 2.9 is not re-scored: no instrument here re-scores it. The
   certification proves mechanism + real event path + green owning spec; it does not claim the score
   moved.
3. **Detached HEAD (inherited).** The worktree was created detached at Phase 1 (8 of 12 are). This
   track's commits are local and reachable from that HEAD; the Phase-5 integrator should create the
   branch name when landing, not this track silently.
4. **`token_state.used` is a self-estimate** — a single-threaded Manager has no telemetry surface and the
   lane is `calibrated: false`. The instrument makes the *decision* derivable; it cannot make the usage
   figure a measurement.
5. **Next steps for the Orchestrator** (executable): (a) run `node
   conductor/tracks/beyond15_layer_reorder/tools/fleet_budget_handoff.js` against the log for a
   point-in-time state; (b) treat this track's landing as documentation-only (0 product files); (c) leave
   the 30 unit failures + 1 e2e failure to their owning tracks; (d) file any cross-project finding on the
   owner's tracker — none was raised by this session.

## 6. Cross-track finding raised in this worktree (reverted, reported)

The working copy carried an uncommitted edit that had rewritten the **beyond12_settings_export** registry
entry to claim "Phase 2 IN PROGRESS in this worktree" and to name BEYOND-15's track folder and worktree
path under BEYOND-12's entry. That is cross-track contamination in a shared registry file. It was
reverted to its committed text (`git checkout -- conductor/tracks.md`) before this track's own amendment
was applied; the beyond12 Manager owns its status line. No file outside this worktree was touched, and no
new MD file was created under any `temp/issues/` path.

Two further artifacts in this worktree were deliberately left alone, and are recorded here so nothing
looks lost: (a) three UNTRACKED files in the parent track's folder —
`prompts/manager_M-12_prompt.md`, `prompts/manager_M-15_prompt.md`,
`prompts/manager_beyond15_prompt.md` — are the Orchestrator's own artifacts, and this Manager's non-goal
is "does NOT modify the Orchestrator's track folder", so they were not added to a commit; (b) the parent
track's `prompts/orchestrator_prompt.md` and `reports/msf_youtrack_issue.md` carry uncommitted edits from
before this session and were likewise left untouched.

## 7. Environment and delivery state

- Worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond15`, **detached HEAD** at `a47f87a`
  (`master_nov04`); node `v24.12.0`, npm `11.6.2`.
- Remotes present but **never written**: `origin https://github.com/luiscla27/beyond-print-enhancer.git`
  (fetch + push URLs recorded for reference only; no push, no force, no remote-writing verb was run).
- Commits (local only): `d90fb61` — deliberation sealed + budget/handoff instrument; `7d7eebd` —
  `verification.md`, `final_report.md`, `tools/append_progress.js`, the `metadata.json` acceptance
  status, the `plan.md` flips and the registry status line. Both on the same detached HEAD; the third
  commit carries this hash into `metadata.json`. **No push.**
- Per-unit log: `temp/fleet/fleet_progress.jsonl` — **7 lines, one per AC unit** (AC-5 recorded as
  `partial`, which is why the instrument reads `acs_done=6/7`).

**Honest summary in one sentence:** BEYOND-15's reorder mechanism is present, driven through its real
keyboard path, green in its owning spec, and landable with zero product diff — while the repository's
suite is not green here for reasons this track did not cause and did not hide.
