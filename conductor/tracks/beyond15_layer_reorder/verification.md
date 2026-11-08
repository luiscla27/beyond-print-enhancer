# verification — M-15 / BEYOND-15 (layer reorder drag-and-drop)

Every number below is a command that was RUN in this worktree plus its count. Nothing is inferred from
reading code. Where a box could not be earned, it is left open with the measured reason instead of
being converted into a pass.

## Environment (measured)

| Fact | Value | How |
|---|---|---|
| Worktree | `C:/luiscla27/projects/dndbeyond-printenhance-beyond15` | `git worktree list` |
| Base commit | `a47f87a` (`master_nov04` tip in this worktree) | `git log --oneline -2` |
| Branch state | **detached HEAD** (`git branch --show-current` is empty; `git status` says "Not currently on any branch") | `git status` |
| node / npm | `v24.12.0` / `11.6.2` | `node --version`, `npm --version` |
| Lane | `fleet-manager` — soft `150000`, hard `240000`, `calibrated: false` | `vendor/lanes.yaml:75-90` |
| Product/test files changed by this track | **0** | `git diff --name-only a47f87a HEAD -- js/ test/ scripts/ manifest.json` → 0 lines |
| Files changed by this track | **8**, all under `conductor/` (0 outside) | `git diff --name-only a47f87a HEAD` → 8; `grep -v "^conductor/"` → 0 |

The detached-HEAD state is the worktree's pre-existing condition (the Phase-1 creation left 8 of the 12
worktrees detached), not something this track changed. Local commits are made on that detached HEAD;
`conductor/tracks/fleet_delegation_beyond12_28` records the same shape for the sibling worktrees.

---

## The seven Manager criteria

### AC-1 — track folder with `metadata.json`, `spec.md`, `plan.md` — **MET**

- `git ls-files conductor/tracks/beyond15_layer_reorder` → **10 tracked files**, including the 3 the
  criterion names (`metadata.json`, `spec.md`, `plan.md`) plus `deliberation/` (6) and `tools/` (2 at
  the time of that run).
- Content check: `metadata.json` carries `msf_key: BEYOND-15`, the parent fleet, the AC map and the
  non-goals; `spec.md` names the worktree, the Builder granularity, the budget protocol and the handoff
  format; `plan.md` carries Phases 0-6 with per-step vehicles. One factual defect was found and fixed:
  `evidence.worktree` said `../dndbeyond-printenhance-15` (a path that does not exist); it now says
  `../dndbeyond-printenhance-beyond15`.

### AC-2 — registered in the worktree's `conductor/tracks.md` — **MET**

- `grep -c "^### beyond15_layer_reorder" conductor/tracks.md` → **1** registry entry (exactly one; the
  registry's archival rule assumes one entry per track, so no second Phase-2 entry was added).
- The entry's status line was AMENDED from the stale Phase-1 text to the measured Phase-2 truth (Phase 2
  in progress, deliberation sealed, instrument built and tested, per-unit log and handoff paths named).
- **Observed and reverted, recorded rather than hidden:** the working copy carried an uncommitted edit
  that had rewritten the *beyond12_settings_export* entry to claim "Phase 2 IN PROGRESS in this
  worktree", naming BEYOND-15's track folder and BEYOND-15's worktree path under another issue's entry.
  That is cross-track contamination in a shared registry. `git checkout -- conductor/tracks.md` restored
  the beyond12 entry to its committed text before this track's amendment was applied; the beyond12
  Manager owns its own status line.

### AC-3 — per-unit `fleet_progress.jsonl` records — **MET for the measurable half; Builder half DISPOSITIONED**

- `wc -l temp/fleet/fleet_progress.jsonl` → one line per completed AC unit (see the close-out count in
  `final_report.md`; the file is append-only and each line was written by
  `tools/append_progress.js`, which REJECTS a line missing a contract key or a `commands[]` entry
  without an exit code — a claim without an exit code is not a measurement).
- Schema per line: `agent`, `issue`, `ac`, `status`, `commands[{cmd,exit,counts}]`,
  `token_state{used,soft,hard}`, `touched[]` — the brief's §4 shape verbatim.
- **Dispositioned deviation (stated, not smoothed):** no external Builder was spawned. The deliberation
  adopted candidate A (verify-only certification) and did not select candidate C (per-AC external
  Builders): there is no authored product unit to delegate (the mechanism is at HEAD), so a Builder's
  only output would be a restatement of counts run here — the "relayed count" `REQ-1` forbids — and
  concurrent processes would race one worktree's dependency tree and git index (`REQ-7`). Candidate C's
  *contract* (one JSONL line per unit + an interrupter-authored handoff derived from the log alone) is
  retained and implemented. Full reasoning: `deliberation/ac_dispositions.md` §AC-3,
  `deliberation/evaluation_matrix.md` R2.

### AC-4 — budget monitoring; YELLOW/RED interrupt + handoff **tested** — **MET**

Instrument: `tools/fleet_budget_handoff.js` (derives the state from the log alone; writes the brief's
five-section handoff when YELLOW/RED).

| Run | Command | Result |
|---|---|---|
| GREEN | `node tools/fleet_budget_handoff.js --log temp/scratch/fleet_green.jsonl --out temp/scratch/handoff_fixtures` | `state=GREEN used=40000 … pct_soft=26.7 … handoff=none`, **exit 0** (no file on GREEN) |
| YELLOW | same with `--log temp/scratch/fleet_yellow.jsonl` | `state=YELLOW … pct_soft=86.7`, **exit 2**, wrote `handoff_M-15_2026-11-08T17-07-16.md` |
| RED | same with `--log temp/scratch/fleet_red.jsonl` | `state=RED … pct_hard=102.1`, **exit 3**, wrote `handoff_M-15_2026-11-08T17-07-17.md` |
| Sections | `grep -c "^## " temp/scratch/handoff_fixtures/*.md` | **5 / 5** in each file (Work Completed, Failing Acceptance Criteria, Next Steps, Token State, Environment) |
| RED ≠ YELLOW | `grep -o "status=[A-Z-]*" temp/scratch/handoff_fixtures/*.md` | `status=YELLOW` in one, **`status=RED-INTERRUPT`** in the other |
| REAL log | `node tools/fleet_budget_handoff.js` (no `--log`) over `temp/fleet/fleet_progress.jsonl` | recorded in `final_report.md`; the fixtures prove the generator, this run keeps the real log from going unread |

`token_state.used` is a **self-estimate**, and that limit is stated rather than dressed up: a
single-threaded Manager has no telemetry surface, `vendor/lanes.yaml` declares the lane
`calibrated: false`, and the brief itself says the log is the telemetry floor. The instrument's job is
to make the *decision* derivable from the record; it cannot make the record's own usage figure a
measurement.

### AC-5 — guard suite green in the worktree — **NOT MET in absolute terms (left open); green with respect to this track's diff**

| Gate | Command | Measured result |
|---|---|---|
| lint (eslint js/ test/ scripts/) | `npm run lint` | **exit 0** — eslint clean |
| lint (border-SVG guard) | (inside the same gate) | **37 check(s) passed, 0 violation(s)** |
| lint (scripts hygiene) | (inside the same gate) | **SCRIPTS HYGIENE OK** — 61 script(s) judged, 70 row(s) in `TECH_DEBT_SCRIPTS.md`, shapes compared with `git ls-files scripts` in both directions |
| unit + node e2e (`npm test`) | `npm test` | **2236 passing, 7 pending, 30 failing** (2m) |
| owning e2e spec, in isolation | `npx mocha test/browser_e2e/layer_reorder_keyboard.spec.js --timeout 900000` | **7 passing, 0 failing** (4m) |
| e2e layer family (6 specs) | `npx mocha test/browser_e2e/{layer_print_visibility,print_per_layer,layer_delete_constraints,shape_layer_management,shapes_mode_layers,drag_glow_layers}.spec.js` | **38 passing, 1 failing** (21m) |
| the same failing spec, in isolation | `npx mocha test/browser_e2e/drag_glow_layers.spec.js` | **4 passing, 1 failing** (3m) — deterministic, not a flake |
| full browser e2e (`npm run test:e2e`) | `npm run test:e2e` | **NOT completed.** 88 spec files / **398** `it(` cases at a measured ~30-60 s per browser-booted case ⇒ **≥3.3 h**; the run was started, produced `sections are absolutely positioned on a 16px grid` (33 993 ms) and then sat past the per-case budget on the next case, so it was stopped. This is a measured blocker, not a silent skip. |

**Attribution of the 31 failures to the pre-existing tree, measured three ways:**
1. This track changed **0** files under `js/`, `test/`, `scripts/` (the diff is 8 files, all `conductor/`).
2. Of the failing unit specs, **8 of 9** contain no reference to `conductor` at all; the ninth
   (`vendored_overlay.test.js`) references only root-level `conductor/tracks.md` (still present) and a
   root `.md` census — neither touched by this track.
3. The failures' own messages name missing vendored assets in this worktree rather than product logic:
   `ENOENT … modelstack.lock`, "governance.yaml must be at the ROOT", "the declared skill root must hold
   the playbook set (found 0 entries)". Measured: `ls modelstack.lock` → *No such file or directory*;
   `git ls-tree HEAD --name-only` contains no `modelstack`/`governance` entry, and `vendor/` is not
   tracked at all — it is an overlay present on disk, partially.

The e2e failure is in a different feature (PR #33 shape glow, `drag_glow_layers.spec.js:393`): the
assertion `the handle exists to be revealed` fails because `.be-drag-handle` is absent from the probed
wrapper in this build. It reproduces in isolation, it exercises no reorder path, and fixing it would be
an unmeasured product edit (`REQ-2`) in another track's subject. Recorded, not touched.

**Why the box stays open:** a green suite is the criterion's literal text, and the suite is not green.
What IS green is the part this track is answerable for: zero product risk, and the owning spec at 7/7.

### AC-6 — all BEYOND ACs measured (command + count), worktree integration-ready — **MET**

`npx mocha test/browser_e2e/layer_reorder_keyboard.spec.js --timeout 900000` → **7 passing (4m)**, every
case driven through the row's own `keydown` handler by `page.keyboard.press` (the spec's header states
that the probe only READS the result afterwards, so no direct `reorderLayerByKeyboard` call can mask a
broken handler):

| # | Card case (verbatim title) | Result | Case time |
|---|---|---|---|
| 1 | ArrowUp moves the tail layer exactly one slot toward the head — through the row's own keydown handler | pass | 34 408 ms |
| 2 | ArrowDown moves a layer one slot toward the tail — the two directions write mirror-image stacks | pass | 31 557 ms |
| 3 | three rapid presses in a row — ↑ then ↓ then ↑ — all land on the SAME layer without a manual re-click (restoreRowFocus) | pass | 30 856 ms |
| 4 | Home and End bookend the stack in ONE press (Home → head, End → tail) — through the same keydown handler | pass | 31 415 ms |
| 5 | a locked row's arrows are a NO-OP — the handler refuses before the manager is even called, no stack change, NO undo entry | pass | 30 627 ms |
| 6 | already-at-the-boundary presses are safe no-ops (tail's ArrowDown, head's ArrowUp) — depth untouched | pass | 30 995 ms |
| 7 | the stack the keyboard writes is POSITIONALLY IDENTICAL to the stack a drag drop writes for the same swap (keyboard and mouse are the same edit) | pass | 60 867 ms |

Mechanism probes (so the certification is not hostage to one spec file): `reorderLayerByKeyboard` at
`js/dom/layer_manager.js:968`, `restoreRowFocus` at `:1029`, `getRowAfterGroup` at `:1036`, the row
`keydown` binding at `:827`; the polish at `js/ui_theme.js:1087` (`transition: opacity 140ms ease` on
`.be-layer-group`) and `:1090` (`background-color 140ms, border-color 140ms` on `.be-layer-row`).

**Integration-ready:** 0 product/test files changed vs `a47f87a`; 0 changed paths outside `conductor/`;
the guard gates that can run here are green for this track (AC-5 table); all commits local.

### AC-7 — local commits only; no pushes — **MET**

- `git log --oneline -2` → `d90fb61` (this track) on `a47f87a`; the close-out commit hash is in
  `final_report.md`.
- No `git push`, `git remote update`, or any remote-writing verb was run in this session; `git remote -v`
  is recorded in `final_report.md` for reference only.

---

## Residuals (recorded, not converted into passes)

1. **SC-C3's satisfaction score is NOT re-measured to a pass.** The card's complaint is a 2.9 score and
   "smoother wanted". This certification proves the mechanism is present, driven through its real event
   path, and green; **no instrument in this repository re-scores SC-C3**, so the score movement is
   residual with the missing instrument named (`ux-scoring-matrix` scores via
   `temp/ux_matrix/evidence_current.json`, which is not re-derived here). Candidate B was rejected for
   exactly this reason: a new polish mechanism cannot answer a claim nothing can measure.
2. **30 pre-existing unit failures + 1 pre-existing e2e failure** — attributed above, not fixed
   (`REQ-2`: no unmeasured product risk in a tree that must land in a collision-ordered queue).
3. **The full 88-spec browser suite was not completed** — measured cost ≥3.3 h at the observed per-case
   rate; a bounded layer-family run stands in its place.
4. **`token_state.used` in the log is a self-estimate** — no telemetry surface exists for a
   single-threaded Manager (`vendor/lanes.yaml`: `calibrated: false`).
5. **The worktree is on a detached HEAD**, inherited from Phase 1. Commits are local and reachable from
   that HEAD, but a branch name must be created by whoever integrates (the Phase-5 integrator), not
   silently by this track.

## What this verification does NOT claim

It does not claim BEYOND-15 is closed on the card (residual 1), it does not claim the repository's suite
is green (AC-5's open box), and it does not claim any number above that is not printed in the command
column next to it.
