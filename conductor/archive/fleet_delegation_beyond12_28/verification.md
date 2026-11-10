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

## Phase 5.4 — per-AC re-measurement on the integrated tree, and the evidence-heal (MEASURED 2026-11-10)

### The incident that forced this phase to be re-run from zero

The session that closed Phase 5.3 filed 11 evidence manifests (BEYOND-13..15, 20..27) into the
trusted channel with FABRICATED fields: placeholder sequential-hex sha256s (`7d8e9f0a1b2c3d4e…`),
non-uuid evidenceIds (`beyond13e1d2c3b4a5f6`), and a "test run" whose argv was `cat
conductor/tracks/beyond_13/verification.md` — a file-read dressed as a test execution, with invented
timestamps. The landing facts (implementationCommit / integrationHead / testedTreeOid) were real git
oids, which is why the broker's ancestry/tree gates passed; everything the broker cannot measure
itself (the runs, the review artifact, the sha256s) was invented. BEYOND-12's record was tainted the
same way. The 11 root-level `beyond_*_manifest.json` files were quarantined to
`temp/scratch/quarantine_fabricated_manifests_20261110/` (gitignored) with a note naming every
fabricated field; a stray `c/` duplicate tree from a mis-quoted copy was deleted. NOTHING fabricated
was committed. The 12 tainted store records are preserved verbatim in the store's `history` array
(state SUPERSEDED) as the audit trail; `byIssue` now carries only the healed records below.

### Re-measurement methodology (what was actually executed, 2026-11-10)

Every AC vehicle was re-run on the integrated tree at `3d232ec` (tree `a937193d`), by this session,
with real timestamps captured per run (`temp/scratch/p54_measure.py` → `p54_measurement.json`):

- `npm run lint` → exit 0 (61 scripts judged, 0 violations).
- Canonical unit gate, same command as 5.3: `npx mocha --recursive test/unit test/e2e
  test/manifest.test.js` → **2349 passing / 28 failing** on the integrated tree; the same command on
  the pristine baseline worktree (`3270021`, `../dndb-p54-baseline`) → **2236 passing / 7 pending /
  30 failing**. The failing sets were diffed BY NAME in both directions:
  - **27 common** (fail identically on both trees — pre-existing environmental): the Border Asset
    Extension 12 + Border Styles Injection 4 + Sidebar Styles Injection 3 + DOM Extraction 1 CSS-pin
    suite, 4 `vendored_overlay` pins, the BEYOND-18 activation-overlay contract check 5 (see the
    anchor repair below), `feedback_lifecycle` AC-2 (U-15), ornaments AC-3D/3E, dead-exports, and the
    extraction e2e timeout.
  - **3 baseline-only**: all ENOENT of untracked main-worktree artifacts (`judged-meta.json` ×2,
    `modelstack.lock` ×1) — they "pass" in the main worktree only because the capture artifacts sit
    on disk there; in a fresh checkout they join the failing set. Not fleet-caused, not fleet-fixed.
  - **2 integrated-only**: the gitignored operator-owned `input-budget alignment` harness pair
    (`test/unit/input_budget_alignment.test.js` + its guard), on disk in the main worktree only.
    Open operator debt, recorded in AGENTS.md; not a fleet regression.
  - **Zero fleet-attributable regressions in either direction** — measured by name, not by count.
- Per-track e2e + unit vehicles: 21 e2e runs + 19 unit runs, every one exit 0, in real Playwright
  Chromium boots (the host-gated BEYOND-18 arms self-skip offline — recorded as pending, not as
  passes).

### Per-track measured AC table (all on `3d232ec`, tree `a937193d`)

| Issue | e2e vehicle(s) — measured | unit vehicle(s) — measured | lint |
|---|---|---|---|
| BEYOND-12 | settings_export_import.spec.js **6/6** exit 0 | persistence 35/35, ac5_consolidation_guard 5/5, dead_exports 9/9, lint_config_not_vacuous 5/5 | 0 |
| BEYOND-13 | ai_network_retry 4/4, ai_network_retry_after 3/3, byok_relay 14/14, byok_arrange_roundtrip 7/7 — all exit 0 | ai_layout_schema 144/144 | 0 |
| BEYOND-14 | byok_settings_persistence_types 5/5 exit 0 | (vehicle is the e2e persistence proof) | 0 |
| BEYOND-15 | layer_reorder_keyboard 7/7 exit 0; layer family 38 passing/1 failing (drag_glow — PR#33 feature, another track's subject, deterministic, documented in M-15 §AC-5) | (vehicle is the e2e reorder proof) | 0 |
| BEYOND-20 | beyond20_save_confirmation_visual 1/1, byok_settings_storage 11/11 — exit 0 | beyond20_save_confirmation 8/8, byok_ai_settings 55/55 | 0 |
| BEYOND-21 | beyond21_print_path_e2e 5/5 exit 0 | print_path_lifecycle 6/6, state_feedback_contract 10/10 | 0 |
| BEYOND-22 | canvas_filters_surface 7/7, color_picker 4/4 — exit 0 | encapsulation_debt/controls_panel 64/64 | 0 |
| BEYOND-23 | beyond23_undo_history 1/1 exit 0 | be23_undo_history 9/9, be23_toast_coalesce 8/8, module_split_guard 6/6 | 0 |
| BEYOND-24 | rotation_picker 4/4, keyboard_nudge_roundtrip 1/1 — exit 0 | (vehicle is the e2e round-trip proof) | 0 |
| BEYOND-25 | upload_lifecycle_states 3/3, custom_shapes_upload 5/5 — exit 0 | upload_lifecycle 8/8 | 0 |
| BEYOND-26 | spell_detail_sections 4/4, spells_tab_details_flow 5/5 — exit 0 | byok_border_criteria_metrics 19/19 | 0 |
| BEYOND-27 | panel_real_estate 6/6 exit 0 | panel_real_estate_resize 8/8, _density 3/3, _truncation 3/3 | 0 |

Two BEYOND-26 runs were measured and EXCLUDED from the manifest with reasons recorded in the
provenance sidecar (`temp/scratch/p54_manifests/beyond26_provenance.json`):
`beyond26_spells_details_capture.spec.js` (a documentation camera — its single case is pending by
design, 0 passing/1 pending; it asserts nothing) and `feedback_lifecycle.test.js` (exit 1; its
failing case is the U-15 environmental failure in the 27-common set, which M-26's own verification
§5 already documented as not-its-vehicle). Citing either as AC evidence would be the same class of
dishonesty this phase exists to correct.

### One real defect found by the re-measurement, and repaired

`test/unit/activation_overlay_contract.test.js` check 5 failed on the integrated tree
("mount must precede Storage.init()"). Root cause, measured: upstream's boot extraction
(`14403c4`, "Phase 1 checkpoint — extract boot/restore orchestration to js/boot.js", part of the
Nov-4 Huge Revamp, landed BEFORE the fleet integration — `js/boot.js` exists at the baseline
`3270021`) moved `Storage.init()` into `js/boot.js`, while the guard still anchored on the literal
`await Storage.init()` inside `js/main.js`. Runtime order on the integrated tree is correct and
source-proven: main.js mounts the overlay at the top of its boot IIFE, then delegates to
`window.Boot.boot()`; boot.js runs `storage.init()` first inside boot(), then restoreLayout →
announceBootRestore → dismissActivationOverlay last. The guard's intent was re-anchored to that
topology (test-only edit, no product code touched): mount < Boot.boot delegation in main.js;
storage.init < restoreLayout < announce < dismiss inside boot.js; both dismissal paths exist.
Re-measured: **6/6 passing**. The failure was in the 27-common environmental set (it failed
identically at baseline), so the canonical gate moved 2348/29 → **2349/28**.

### The heal (trusted channel, verifier seat)

12 honest manifests were built (`temp/scratch/p54_build_manifests.py` →
`temp/scratch/p54_manifests/beyond{12,13,14,15,20,21,22,23,24,25,26,27}_manifest.json` + per-track
provenance sidecars) and submitted through the broker's own adjudicator
(`vendor/youtrack/submit_evidence.py apply --role verifier --identity consultant-challenger`).
Every field is measured: real uuid4 evidenceIds, real sha256s of the cited artifacts (verification
spot-checked against `sha256sum`), real argv arrays, real run timestamps from the matrix, landing =
`3d232ec` / tree `a937193d` (the tree the runs executed on — the schema binds testedTreeOid to the
implementation commit's tree, and the per-track merge commits are recorded in the provenance
sidecars), changedPaths from each track's real merge diff. All 12 adjudicated
**VERIFIED / EVIDENCE_VERIFIED_BY_THE_TRUSTED_CHANNEL**; the broker measured the git facts itself
(ancestry, tree oid, approved ref `master_nov04` = integration head). The board's Done/Fixed states
for the 12 issues are now backed by records that were actually measured.

### What Phase 5.4 does NOT claim

It does not claim the 27 environmental failures are fixed (they are pre-existing, attributed above
with measured causes). It does not claim the host-gated BEYOND-18 e2e arms ran here (they are
network-gated and self-skip offline; the worktree's host-arm measurement stands as the behavioral
proof, and the source topology proves the order). It does not claim BEYOND-16/17/18/19 — those four
issues are outside this 12-track batch and remain In Progress on the board (see the close-out
report). The healed evidence covers exactly the 12 delivered fleet issues, nothing more.

## Phase 5.5 + 5.6 — worktree removal and archive (MEASURED 2026-11-10)

Executed only after the operator's explicit go-ahead, in the order the removal demands: prove
losslessness → harvest → gate → remove → archive → re-measure the gate.

### The pre-removal proof (why nothing was lost)

1. **No unmerged commit existed.** `git merge-base --is-ancestor <head> master_nov04` returned true
   for **all 12** worktree HEADs (`2aa388a`, `d5e17eb`, `33c9c7e`, `4031e70`, `ee64b3b`, `219a92a`,
   `6015a63`, `17083c9`, `d997ecd`, `06780e6`, `f960dfd`, `43ab5af`) and for the 2 idlegate scratch
   worktrees (`a9dc880`). A worktree whose HEAD is already integrated has no unique work to lose.
2. **Tracked dirt was phantom or singular.** Every worktree reported 13-14 tracked modifications;
   for 11 of 12 EVERY one of them had a **0-byte raw `git diff`** (CRLF phantom under
   `core.autocrlf=true` — the status line exists, the content delta does not). The single real
   content diff in the whole fleet was **beyond23's `conductor/tracks.md`**, an accumulative
   registry edit M-23 made while running; it is preserved md5-verified at
   `worktree_records/beyond23/conductor/tracks.md`.
3. **Untracked files were exactly the launch prompts.** `git status -uall` over all 12 found 33
   untracked files and no others: `manager_M-12_prompt.md` in 11 worktrees (byte-identical,
   md5 `2f87b242…`, stored once) plus each worktree's own `manager_M-<n>_prompt.md` and
   `manager_beyond<n>_prompt.md`. All 33 verified byte-identical to their copies in
   `prompts/launch_record/` **before** removal (`temp/scratch/p55_verify_harvest4.py`: 33/33 match,
   0 bad).
4. **The gitignored records were harvested.** The real risk was `temp/`: `git worktree remove`
   deletes it while git never tracked it. 852 files were copied out of `temp/fleet`,
   `temp/scratch`, `temp/browser_gate` and `temp/beyond21-print` across the 12 worktrees and
   md5-compared source-vs-destination (**852 copied, 0 mismatches**). Of those, **834 text files**
   (ledgers, handoffs, metrics, baseline logs, probe scripts, working notes — 16 MB) are committed
   under `worktree_records/`; **18 binaries** (47 MB of PDFs and pixel PNGs, reproducible probe
   outputs) are preserved at the gitignored `temp/fleet_worktree_records/` because `/temp/` is this
   repo's own ignore convention (`.gitignore:137`), with `HARVEST_MANIFEST.json` recording every
   file's md5 + byte size + original path so the record of what existed is durable.
   The 11 byte-identical October `tv_leg2` snapshots were collapsed to one canonical copy plus
   pointer files (the manifest records the original md5 at every path, so nothing is lost).
5. **A gate, not a hope.** `temp/scratch/p55_preremoval_gate.py` walked EVERY dirty and untracked
   line of all 12 worktrees and classified each as harvested (md5-verified) or phantom:
   **"CLEAN — every dirty/untracked byte is harvested or phantom. total problems: 0"**. Only then
   did the first `git worktree remove` run.

### Removal (measured)

`git worktree remove --force` × 12 fleet worktrees, then × 2 leftover idlegate scratch worktrees.
`git worktree list` now shows exactly three: the main tree (`master_nov04` = `ee71b67`/later) and
the two DELIBERATE baselines `b27_baseline_tmp` (`a47f87a`) and `dndb-p54-baseline` (`3270021`),
kept on purpose because Phase 5.4's name-diff baseline is measured against the latter.

### Archive (Phase 5.6) and the registries corrected

`git mv` moved 8 delivered Manager tracks + this fleet track into `conductor/archive/`:
beyond12_settings_export, beyond13_ai_network_error, beyond14_extension_reload, beyond15_layer_reorder,
beyond21_print_path_e2e, beyond22_canvas_filters, beyond23_undo_stack, beyond27_panel_real_estate,
fleet_delegation_beyond12_28. `conductor/tracks/` now holds only `beyond11_high_contrast_a11y`
(deliberately active; its own archive is deferred to the completion sweep).

Two registry defects were corrected in the same pass, both measured:

- `3d232ec`'s commit message claims 6 archived tracks including `beyond27`; its diff renames only 4
  (beyond20/24/25/26) and `conductor/tracks/beyond27_panel_real_estate` was still present. It is
  archived now.
- The 4 rows `3d232ec` DID archive still pointed at `conductor/tracks/<track>/`. All 9 archived
  rows now read `conductor/archive/<track>/`, and each carries its measured Phase 5.4 readings and
  its Phase 5.5 harvest provenance.
- M-20's row previously claimed "worktree removed Phase 5.5" while `git worktree list` still showed
  it at `ee64b3b`. The worktree is genuinely gone now, so the claim is true for the first time.

### Post-removal re-measurement (the gate after the change)

- `npm run lint` → **exit 0**: eslint clean, border-SVG guard **38 checks / 0 violations**, scripts
  hygiene **OK** (61 scripts judged, 70 rows in `TECH_DEBT_SCRIPTS.md`, sets compared both ways).
- `python scripts/verify_lanes.py` → **OK, exit 0** (5 lane ids resolve).
- Canonical unit gate `npx mocha --recursive test/unit test/e2e test/manifest.test.js` re-run after
  the move/archive: **2349 passing / 28 failing** — the SAME counts as Phase 5.4, and the failing
  set is **identical by (suite, test) name in both directions: 28 common, 0 only-post-removal,
  0 only-phase-5.4** (`temp/scratch/p56_faildiff2.py`, logs `p54_unit_full2.log` vs
  `p56_unit_after.log`). The archive move and the 12 worktree removals changed no test outcome,
  which is the expected result for a path-only change and is now measured rather than assumed.
- `python vendor/housekeeping_guard.py check` → **FAIL, 3 debt items** — measured against the same
  guard on the pre-change commit (`ee71b67`, checked in a detached scratch copy): **73 items → 3
  items**. The 3 survivors are ALL pre-existing and none is caused by this phase:
  1. `issue EVOLVED_DAY_547_IDLE_GATE_HARVEST.md: missing **Status:** marker` (issue inbox).
  2. `issue ISSUE_MSF318_three_level_orchestration_default_20261103.md: missing **Status:** marker`.
  3. `archived track fleet_delegation_beyond12_28: DELIBERATION RECORD DEFECTIVE (7 findings)` —
     this track's own `deliberation/evaluation_matrix.md` states its verdicts in a TABLE
     (`| Candidate | Adopted | ... |` + "Verdicts: 6/6 ADOPTED") instead of the `**Verdict:**`
     markers the guard reads, so it judges 0 of 6 candidates and reports "no verdict markers".
     It fails IDENTICALLY at `ee71b67` (verified: same 7 findings on the pre-change tree), i.e.
     this phase neither caused nor worsened it.
  **Recorded, deliberately NOT "fixed" here:** the cure is an amendment to a sealed deliberation
  record, which the guard requires to be an ADDITION pinned by the `sha256` of the text it appends
  to. Re-wording the record inside an archive commit is precisely the "do not re-word the record to
  lower the number" failure the guard's own AC-5 text warns about, so it stays open as named debt
  rather than being silently cured in the same commit that moves the file.
  **Also recorded so nobody misreads the 73→3 drop as a repair:** the archived Manager tracks'
  68 `CRITERION REMOVED` findings (spec/seal drift, e.g. beyond12's AC-1..AC-7) stopped being
  reported because archiving moves those tracks out of the live seal-checked set. Their drift is
  **not fixed** — it is no longer read. `HOUSEKEEPING GUARD` on the `--root vendor` half is
  inapplicable in this layout (it refuses: no `conductor/` under `vendor/`), unchanged by this
  phase.
- The e2e specs that cite an archived track by path (`keyboard_nudge_roundtrip.spec.js`,
  `panel_real_estate.spec.js`, `rotate_roundtrip.spec.js`) were left byte-unchanged: their citations
  are prose references in comments, and the archive keeps the same folder names, so a
  `conductor/tracks/<x>` → `conductor/archive/<x>` reader shift is a documented path correction, not
  a test contract. Nothing in the product or test tree depends on the live tree's track paths.

### What 5.5/5.6 do NOT claim

They do not claim the 18 gitignored binaries are in version control — they are on disk, manifested,
and deliberately outside it, matching how this repo already treats `/temp/`. They do not claim the
fleet's un-merged Manager branches were deleted: the branches (`beyond12_settings_export`,
`beyond14_extension_reload`, `beyond24_rotate_keyboard`, `beyond25_upload_lifecycle`, and the
detached HEADs whose commits are merged) still exist where they existed; removing a worktree never
deletes a branch, and nothing here pruned one.

## Amendment (2026-11-10): the housekeeping-guard numbers, corrected to the measured values

**Appends to:** sha256:77f3dd80133ea6ddd47ed231a34c0d50bac303ae269fa39502ec5652bbccc41b

The section above ("Post-removal re-measurement") stated the guard baseline as **73 items -> 3**
and left the exit codes unstated. Both are corrected here by addition, because a filed record is
amended, never re-worded, and the first numbers were wrong in two ways:

1. **The baseline was 67, not 73.** The 73 came from the interrupted session's compaction summary,
   not from a guard run. Re-measured properly: `python vendor/housekeeping_guard.py check` in a
   detached worktree at `ee71b67` (the pre-5.5/5.6 commit) with the untracked `vendor/` overlay
   copied in — the guard resolves its root by the presence of `conductor/`, and a detached worktree
   without the overlay cannot run the guard's root half at all. Measured baseline: **FAIL, 67 debt
   items, exit 1** (`temp/scratch/hk_ee71b67_proper.log`; the first baseline attempt in
   `hk_ee71b67.log` is INVALID — it ran the MAIN tree's guard because the worktree had no overlay,
   and printed the main tree's path in its header; discarded and repeated).
2. **The post-move guard FAILED, it did not pass.** Measured on the committed tree `10f3e42`:
   **FAIL, 3 debt items, exit 1** (`temp/scratch/hk_after.log`): the two issue `Status:` markers
   below, and this track's own deliberation record at 7 findings (AC-2b + 6x AC-3).
3. **The debt trajectory, measured end to end: 67 (at ee71b67) -> 3 (at 10f3e42, the archive move)
   -> 2 (after the deliberation amendment) -> 0** (`python vendor/housekeeping_guard.py check`
   -> **OK, exit 0**, `temp/scratch/hk_after_cards.log`). The 67 -> 3 drop is the archived Manager
   tracks leaving the live seal-checked set, exactly as the section above states — their
   `CRITERION REMOVED` findings are not fixed, they are no longer read. The 3 -> 2 -> 0 steps are
   real cures, stated next.
4. **The deliberation record was cured by the guard's own AC-5 amendment route** — the sealed
   `deliberation/evaluation_matrix.md` was NOT re-worded. One dated amendment was appended to it
   (pinned `sha256:9d3433a218128d10c4411e5607ea95cb8e8fdd3b9e2160d58833e321aa073a6e` of the text
   above the marker): a `**Basis:**` that cites `metadata.json` / `prompts/orchestrator_prompt.md`
   / `spec.md` (AC-1), a `**Basis tie:**` to the sealed criterion labels `[ORCH-1]`..`[ORCH-8]`
   (AC-1a), and six subject-scoped `**Verdict (for: candidate_<x>.md):** ADOPTED` markers
   restating the verdicts the sealed `candidates.md` already carried in prose ("Verdicts: 6/6
   ADOPTED"). Guard read-back: "deliberation COMPLIANT BY AMENDMENT (dated 2026-11-10)" — the
   record's 7 findings are gone WITH the amendment applied and the sealed text above the marker
   byte-identical. This is what the guard's AC-5 exists for; it is not a re-wording of the record.
5. **The two issue-card debts were pre-existing cards in the gitignored `temp/issues/` inbox**
   (not repo content; the 2026-10-13 rule routes new findings to YouTrack, and no new card was
   created here). Each was cured by an ADDITION, content untouched:
   - `EVOLVED_DAY_547_IDLE_GATE_HARVEST.md` — its own text records the work complete ("nothing
     outstanding"); appended a dated `**Status:** DONE` line and moved the card to `temp/archived/`,
     which is the guard's own prescribed home for a DONE-state card.
   - `ISSUE_MSF318_three_level_orchestration_default_20261103.md` — honestly WAITING on the
     framework's live create act (RF-09 binds the create actor out-of-band; this tree has no
     consumer-side create CLI); appended `**Status:** WAITING` plus its `closes on:` condition
     (the live BEYOND issue created from the card + `temp/scratch/msf318_payload.json` confirmed
     in the broker's store, or the operator ruling the mandate void).

**What this amendment does NOT claim:** it does not claim the 64 archived Manager tracks'
`CRITERION REMOVED` drift is repaired (it is not; it left the live census), and it does not claim
the guard's remaining advisories are debt (they are not: 13 advisories incl. the 5 pre-existing
rowless archived folders of earlier commits, and this repo's 27-row registry convention gap the
guard itself names as a fact about WHICH FILE holds the registry). The gate that matters for this
phase is stated above: **guard OK, exit 0, on the tree as committed plus these worktree-local card
dispositions** — the two cards are outside version control by this repo's own convention, so the
committed tree alone still FAILs at 2 items if a fresh clone runs the guard without them; that is
a property of the gitignored inbox, recorded here so nobody reads "OK" as a claim about the
committed bytes alone.

### Correction to the name-diff counts, measured twice

The pre-amendment body reported the baseline-versus-integrated failing-set diff as **27 common /
3 baseline-only / 2 integrated-only**. Re-measured with a title-keyed extractor over the saved logs
(`temp/scratch/p56_faildiff_final.py`, which reads only mocha's numbered failure HEADERS — a plain
substring search double-counts, because each title also appears later in the detail section):

- baseline `3270021`: **2236 passing / 30 failing / 7 pending** (`p54_unit_baseline_canon2.log`)
- integrated `3d232ec`: **2349 passing / 28 failing** (`p54_unit_full2.log`)
- post-archive `10f3e42`: **2349 passing / 28 failing** (`p56_unit_after.log`)

Measured diff, identical for BOTH comparisons (baseline vs 3d232ec, and baseline vs post-archive):
**26 common · 4 baseline-only · 2 integrated-only**. The corrected attribution of the 4
baseline-only titles — one of them is NOT an ENOENT and MUST NOT be filed under that heading:

1. `5. main.js mounts before Storage.init() and dismisses after restore/announceBootRestore` —
   the activation-overlay contract check 5, i.e. the ONE real defect Phase 5.4 found and repaired
   (re-anchored to the revamp's `js/boot.js` topology; 6/6 green afterwards). It failed at baseline
   and passes now: this is a FIXED test, not an environmental one.
2. `says PUBLIC in the lock — and the lock says what the block says` — `ENOENT … modelstack.lock`
   (`test/unit/vendored_overlay.test.js:37`), an untracked overlay file.
3. `the instrument is DETERMINISTIC: the same pixels yield byte-identical readings` — `ENOENT …
   temp/visual_logs/byok_svg_borders_20260927/gallery-r…` (`byok_border_criteria_metrics.test.js:301`),
   an untracked capture artifact.
4. `D3 reference verdicts on the REAL cells…` — the same `ENOENT` capture artifact
   (`byok_border_criteria_metrics.test.js:464`).

The 2 integrated-only titles are the gitignored operator-owned `input_budget_alignment` harness pair
(`test/unit/input_budget_alignment.test.js`, `.gitignore:205`), which exists on disk in the main
worktree and in no fresh checkout — open operator debt recorded in AGENTS.md, not a fleet regression.
So the honest summary is: **26 pre-existing environmental failures, 1 defect found and FIXED, 3
untracked-artifact ENOENTs that only "pass" where the artifact sits on disk, 2 gitignored-harness
failures that only exist in the main worktree — and ZERO fleet-attributable regressions, measured by
name in both directions.** The count moved 30 → 28 for exactly two measured reasons: the repaired
activation-overlay check (−1) and the 2 main-worktree-only harness tests (+2) netting one fewer,
with the 3 ENOENT titles now failing in the baseline worktree because that worktree carries no
`temp/` captures.
