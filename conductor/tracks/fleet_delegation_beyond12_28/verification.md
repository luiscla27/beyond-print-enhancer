# verification — fleet_delegation_beyond12_28

Every line is a command + a count. Nothing here is an inference from reading code.

Verification vehicle: `bash conductor/tracks/fleet_delegation_beyond12_28/temp/verify_phase1.sh`
(reads only; exits non-zero on any failed check). Last run: **2026-11-07 — `pass: 87` / `fail: 0` /
`VERIFICATION PASSED`**.

## Phase 0 — Deliberation (sealed)

| Check | Command | Result |
|---|---|---|
| 6 candidate files present | `test -f deliberation/candidate_{a..f}_*.md` | 6/6 PASS |
| Index present | `test -f deliberation/candidates.md` | PASS |
| Matrix present + verdict | `test -f deliberation/evaluation_matrix.md` + `grep -q '6/6 ADOPTED'` | PASS |
| Ledger present | `test -f deliberation/counterfactual_ledger.md` | PASS |
| Declared required in metadata | `grep -q '"deliberation": "required"' metadata.json` | PASS |

## Phase 1 — Orchestrator setup

| Step | Check | Command | Result |
|---|---|---|---|
| 1.1 | 12 Manager folders present | `test -d conductor/tracks/<slug>` (per manager) | 12/12 PASS |
| 1.1 | 3 stubs per Manager (36 files) | `test -f .../metadata.json`, `spec.md`, `plan.md` | 36/36 PASS |
| 1.2 | 12 Manager rows registered | `grep -c '(Manager;' conductor/tracks.md` | **12** |
| 1.3 | 12 worktrees exist | `git worktree list \| grep -E 'beyond(1[2-9]\|2[0-7])' \| wc -l` | **12** |
| 1.4 | each worktree HEAD == base | `git -C <wt> rev-parse HEAD` vs `git rev-parse master_nov04` | 12/12 equal `4f42ce35c378de93aa761a23d3c478829d5f4387` |
| 1.5 | Orchestrator prompt exists | `test -f prompts/orchestrator_prompt.md` | PASS |
| — | Phase 1 checkboxes flipped | `sed -n '/^## Phase 1/,/^## Phase 2/p' plan.md \| grep -c '\[x\]'` | **5** |

### Worktrees (name → HEAD)

`dndbeyond-printenhance-beyond12 … beyond27` — 12 directories, every one at `4f42ce3 (detached HEAD)`,
i.e. exactly `master_nov04`. Worktrees were materialised by the prior session; this session verified them
rather than re-creating them (`git worktree add` on an existing path would have failed).

### Cross-document consistency (all PASS)

- `metadata.json`: `"managers": 12`; `[ORCH-1]` = "All 12 Manager tracks …"; `[ORCH-2]` = "12 git worktrees …"
- `plan.md`: 1.1 "Create 12 Manager tracks", 1.4 "shows 12 new entries", 2.1 "Spawn 12 Manager agents",
  5.4 "all 12 BEYOND acceptance criteria", 5.5 "for all 12", candidate A row "12 (one per BEYOND …)"
- `conductor/tracks.md`: fleet entry "12 distinct" and "12 BEYOND issues delivered"

## Defect found and corrected this session

The prior session's plan/metadata/tracks text carried a **count contradiction**: `metadata.json` said
`"managers": 11` (ORCH-1/ORCH-2 "11 …"), and `plan.md` said 11 in steps 1.1-1.4, 2.1, 5.4, 5.5 while its
own §1.3 code block listed **12** `git worktree add` lines and the §2 table listed 12 Manager rows
(M-12 … M-27) with BEYOND-28 folded into M-12.

Ground truth measured, not argued: BEYOND-12,13,14,15,20,21,22,23,24,25,26,27 = **12 distinct issues**
(BEYOND-28 is a duplicate of BEYOND-12 and has no worktree); `git worktree list` = **12** manager worktrees;
`grep -c '(Manager;' conductor/tracks.md` = **12** manager rows; `conductor/tracks/` = **12** manager folders.

Every "11" that described Manager/worktree count was corrected to **12** across `metadata.json`, `plan.md`
(steps 1.1-1.4, 2.1, 5.4, 5.5, disposition 1, candidate A row) and `conductor/tracks.md` (Issues, Target).
The pre-existing count of 11 was a copy/paste artifact of the earlier "dedup 12/28 ⇒ 11" reading, which
mis-dropped one of the twelve surviving issues. No artifact was deleted; the correction is recorded here.

## What is NOT verified (stated, not hidden)

- Phases 2-6: no Manager agent has been spawned, no `fleet_progress.jsonl` exists, no budget monitor runs,
  no YELLOW/RED interrupt has been tested, no BEYOND work has been implemented, no YouTrack issue is filed.
  ORCH-3..ORCH-8 remain OPEN.
- `ORCH-1`/`ORCH-2` are satisfied at the artifact level (tracks + worktrees, measured above), not at the
  "Managers running" level — that is Phase 2 and is ORCH-3/ORCH-4's subject.
- The worktrees are at `master_nov04` (detached). They carry no Manager track folder of their own yet; each
  Manager creates its own copy inside its worktree in Phase 2 (plan step 2.2).

## Blocker discovered for Phase 3 (measured, not inferred)

`fleet-orchestrator` / `fleet-manager` / `fleet-builder` (the three lanes Phase 3.3/3.4 read thresholds
from) are declared in `prompts/orchestrator_prompt.md:39` and in every Manager `spec.md:22` as "derived from
`vendor/lanes.yaml`", but **the lane file does not exist in this tree**:

- `test -f vendor/lanes.yaml` → absent; `test -f lanes.yaml` → absent (`no lanes.yaml`)
- `scripts/verify_lanes.py` hard-fails when neither resolves — that is the lanes gate that actually checks
  anything here (per the root `AGENTS.md` path corrections)
- the only budget numbers available are `scripts/input_budget_report.py`'s measured five-term floor
  (99,498 for the active session, per `temp/input_budget_armed.json`) and this project's own configured
  `soft = 150000` / `hard = 240000`

So Phase 3 cannot be executed without an operator decision on where the three fleet lanes' numbers come
from. Writing invented thresholds would repeat exactly the failure class deliberation C rejected
("untestable thresholds"), which is why this is recorded as a blocker instead of being filled in.

## Phase 2 go-ahead (why this session stopped at Phase 1)

Phase 2 spawns 12 external `reasonix` processes (`reasonix.exe` is present in this tree; not on PATH),
each of which spawns its own Builders — real processes, real token spend, hours of runtime, and a
`--permission-mode` choice that touches the product tree. That is not a reversible default, so this
session stopped at the Phase 1 boundary and committed it (`b0c70db`) rather than launching a fleet
unattended. Phase 2 also needs the lane decision above, because the Manager prompt it hands out cites
`fleet-manager`.


## Phase 5 — integration (12 Managers, batched) — MEASURED 2026-11-08

Every number below is a command + its output, not an inference. Baseline and post-integration runs
are the SAME command on the SAME machine, so the comparison is apples to apples:

```bash
npx mocha --recursive test/unit test/e2e test/manifest.test.js
```

| Point | Commit | passing | failing | exit |
|---|---|---|---|---|
| baseline (pre-integration) | `3270021` | 2288 | 29 | 29 |
| post-integration | `125d0b6` + the 4 resolution commits | **2348** | **29** | **29** |

The failing sets were diffed BY (suite, test) NAME in both directions, not by count:

- NEW failures (regressions): **none**
- Baseline failures no longer failing: **none** (nothing was accidentally "fixed" either)

The 29 are all pre-existing and unrelated to the fleet (BEYOND-18 activation-overlay contract, the
Border Asset Extension CSS set, `input-budget alignment`'s five-term floor, the inject-styles trio,
and the `vendored overlay layout` pins). They fail identically at the baseline commit.

Other gates on the integrated tree:

| Gate | Command | Result |
|---|---|---|
| lint + guards | `npm run lint` | PASS — 61 scripts judged, 0 violations; border-SVG guard 38 checks |
| lanes | `python scripts/verify_lanes.py` | OK — every lane id resolves (5 checked) |
| conflict markers | `git grep -nE '^(<<<<<<<\|=======$\|>>>>>>>) '` | 0 in the whole tracked tree |
| registry | `grep -c '(Manager;' conductor/tracks.md` | 12 Manager rows, all 12 BEYOND headings present once |
| worktree | `git status --porcelain` | empty (clean) |

### The four files that actually conflicted, and how each was resolved

1. **`test/browser_e2e/spec_inventory.json`** — conflicted three times (M-13, M-21, M-24). First two
   attempts were hand UNIONS (HEAD's set + that one manager's new rows) and they were WRONG in a way a
   green suite does not catch: each union only added one manager's delta to the set present at that
   moment, so five spec files contributed by OTHER already-merged managers were never added
   (`beyond20_save_confirmation_visual`, `beyond23_undo_history`, `canvas_filters_surface`,
   `panel_real_estate`, `upload_lifecycle_states`). The hand-resolved file said 95 specs / 473 tests.
   Fixed by REGENERATING from the merged tree, which is what the file's own `_comment` demands:
   `node scripts/gen_spec_inventory.js` → **100 spec files / 491 tests / 106 loaded js (6 loader-only)**.
   Set equality checked in both directions against the 100 `*.spec.js` files on disk: 0 missing,
   0 phantom. Commit `7e7a3e0`.
2. **`test/unit/dead_exports.test.js`** — conflicted twice (M-23, M-27); both sides bumped the pinned
   counts with their own explanatory blocks. Resolved as the UNION of all three tracks' additions
   (BEYOND-12 `window.UiPreferences` +1, BEYOND-23 `window.undoHistory` + `window.showUndoHistory` +2,
   BEYOND-27 `window.bootPanelResize` +1) → **176 direct / 175 module**, and those pins were then checked
   against the LIVE audit (`scripts/audit_dead_exports.js` summarize: 176 / 175 / 1 host property /
   0 dead / 0 unclassified), not against the comment arithmetic. Commits `2f6be59`, `b134949`.
3. **`test/unit/e2e_plumbing_guard.test.js`** — `ROSTER_AFTER` 46 → 47 for BEYOND-22's new
   `test:e2e:filters` alias, with the written one-spec-per-process reason the other per-file aliases
   carry. Re-counted live from `package.json`: 47 per-file aliases, exactly the pinned number.
4. **`conductor/tracks.md`** — never hand-edited; merged through `.git/info/attributes` `merge=union`.
   All 12 BEYOND headings present exactly once (parsed, not eyeballed).

Two of those resolutions also needed a test-side repair, both recorded rather than hidden:

- `dead_exports`' AC-5 assertion calls `loadSources()` once per seam row; that is ~1.8 s for 10 seams
  MEASURED, which crosses mocha's 2 s default inside the recursive run and reported a TIMEOUT rather
  than the unannotated-export failure the case exists to raise. An explicit 30 s budget was added to
  that ONE describe (`b13c4ed`); the other describe passes on the default, so the budget was not
  widened file-wide.
- `e2e_plumbing_guard`'s roster is an exact pin by design, so BEYOND-22's alias is registered WITH its
  reason — that is the guard working, not being bypassed.

### What Phase 5 does NOT claim

5.3 covers the unit/e2e suite, lint and lanes. It does **not** re-verify each BEYOND track's own
acceptance criteria — that is 5.4, and it is still open. The fleet's integration-readiness commits are
merged; their per-AC claims remain the Managers' own, to be re-measured against the integrated tree.

### The `tracks.md` union merge was NOT clean, and it is recorded because it teaches a rule

Claiming "merged by `.git/info/attributes` `merge=union`, so all 12 rows are present" turned out to be
only half true, and the half that was false is the interesting half:

- TRUE: all 12 BEYOND headings were present exactly once after the merges (parsed, not eyeballed).
- FALSE: the FIELD ROWS under them were corrupted. Union makes "both sides added a line" a keep-both,
  which is right for repeated *appends* (two tracks registering themselves) and wrong for a *row that
  is edited over time*. MEASURED on the merged file: 34 duplicated field rows, including
  - `conductor/tracks.md` inside the M-12 section carrying M-24's `**Status**` ("Manager track folder
    created in `conductor/tracks/beyond24_rotate_keyboard/`") and M-24's worktree path — a reader
    taking the first `**Status**` row got ANOTHER track's state;
  - `beyond14_extension_reload` with the whole identity block (`Owner`/`Issues`/`Track folder`/
    `Target`/`Execution protocol`) twice;
  - `beyond22_canvas_filters` with two `**Target**` and two `**Execution protocol**` rows, and an
    `**Issues**` row claiming BEYOND-28 folded into M-22 while the fleet row and M-12's own row say
    BEYOND-28 folds into M-12 — two mutually exclusive ownership records in the registry a worktree
    cleanup would key off.

Repair (in this session, by script, reversible from error): one row per field per track; the UNION's
foreign-track rows dropped rather than kept; `Status`/`Owner` kept the LAST (evolving state), identity
fields kept the FIRST; the M-22 `**Issues**` row disambiguated to say BEYOND-28 belongs to M-12; and an
`**Integration**` row added to each of the 12 recording its merge commit. Verified after the repair:
22 headings before and after (none lost, none added), 0 duplicated fields in all 12 Manager sections,
and the only removed lines are the 34 duplicates listed above.

Rule this teaches (worth carrying into the fleet-delegation playbook): **`merge=union` is only safe for
append-only registries.** A registry whose sections carry mutable state rows must be repaired by a
field-aware pass after a union merge, or the union will silently mix one track's current state into
another's section. Note also that `.git/info/attributes` is LOCAL and untracked: a clone does not
inherit it, so the merge behaviour differs per checkout. It has deliberately NOT been promoted to a
tracked `.gitattributes` — this session's own evidence is that its output needs a hand repair.
