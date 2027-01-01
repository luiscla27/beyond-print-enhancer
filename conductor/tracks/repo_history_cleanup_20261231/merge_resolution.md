# Merge resolution — PR #45 (`repo-history-cleanup` ← `origin/master`)

**Why this file exists.** The rewrite delivered on `master_nov04` (PR #45 head), but `master` took a
separate squashed lineage (`#40`–`#44`) after merge base `30bd22ec` (2026-02-06), so GitHub reported
`mergeable: false / dirty`. The operator ruled (2026-12-31, verbatim: *"Your pr #45 has conflicts and
it can't be merge, solve them!!"*): resolve the conflicts so the PR is mergeable.

**Execution:** `git merge origin/master` on `repo-history-cleanup` → merge commit `25c17651`, pushed.

## Conflicts and how each was resolved

Five content conflicts, all resolved to the **cleanup side** (the branch's outcome is the goal state;
`master` carried none of the guideline/docs work):

- **`.gitignore`** (content): ours 313 lines vs theirs 281 — `diff <(theirs) <(ours) | grep -c '^<'` →
  **0**, i.e. `master` adds no rule ours lacks; ours is a strict superset (the
  `/tools/ /prompts/ /fleet_progress.jsonl /test/absolute.html /test/repro_issue.html`,
  the four re-homed-script rules, and the image/`nanobanana-output/` purge rules). Took ours.
- **`README.md`** (content): the only `master`-unique region is absent — ours adds the
  *Tool and script home rules* section (the versioned guideline carrier). Took ours.
- **`GEMINI.md`** (add/add): ours adds *Tool and Script Homes (2026-12-31)*; theirs-only lines → 0. Took ours.
- **`TECH_DEBT_SCRIPTS.md`** (add/add): ours carries the Phase 4 correction (shape 71 → **68 files**:
  53 `.js`, 6 `.py`, 3 `.json`, 6 `.md`) because three fleet instruments were untracked for re-homing;
  `master` still states the pre-relocation 71. Took ours (the 68 figure is what
  `npm run lint`'s hygiene arm now measures — see verification below).
- **`CHANGELOG.md`** (add/add): ours = theirs + this track's *Repo hygiene* entry. The 5 `master`-only
  lines are the **old** docs paths (`docs/VIDEO_WALKTHROUGH_PLAYWRIGHT.md`,
  `docs/backlog_drain_20261227/…`, `docs/consultation_agy_neon_xhigh_20261130.md`) that this track
  renamed; ours already carries the rewritten paths. Took ours — taking theirs would have
  reintroduced dangling references.

## Re-applied the untrack to what the merge brought in from `master`

A merge re-adds files `master` still tracks, so the cleanup was re-applied to the index with
`git rm --cached` (working copies untouched on disk):

- `fleet_progress.jsonl`, `prompts/handoff_B-BEYOND-12_20261108T1200.md` + `…T1205.md`,
  `tools/agy_oauth_bridge.py` (MSF-542), `test_z.js` + `test_z2.js` (moved to `temp/scratch/`),
  `test/absolute.html`, `test/repro_issue.html`
- `temp/scratch/…` — 50 `thornvine_*` probes/records that `master` still tracks
- `conductor/archive/accessibility_rescore_20261112/orchestrator/` — 7 tracked-but-ignored files
  (event JSONL + handoffs + ledger), moved to `temp/scratch/premerge-untracked-20261231/`
- the four re-homed instruments `master` still tracks: `scripts/relay_serving_identity.py` (MSF-543),
  `scripts/idlegate_census_v2.py` + `scripts/idlegate_events.py` + `test/unit/idlegate_census.test.js` (MSF-544)
- `demo/sc.png`, `demo/sc-m.png` (operator purge ruling)

**Note on scope:** this removes those paths *forward* on the PR's resulting tree. `master`'s own
history still contains them; erasing that would need the same `filter-repo` pass over `master`'s
133-commit lineage (the operator's call, unchanged from the PR comment).

## Verification (post-merge, 2026-12-31)

- `git ls-files | grep -cE "^(temp/|tools/|prompts/|test_z|fleet_progress)"` → **0**
- `git ls-files -i -c --exclude-standard` → **1** (the intentional
  `test/unit/vendored_overlay.test.js` layout pin; was 14 before the re-untrack)
- Net vs `origin/master`: **110 files, +2092 / −43208**; `js/` **identical** (40 tracked files both
  sides, zero delta) — the merge lands the cleanup without touching product code; `docs/` +26 (the
  refactor); `test/` −3, `scripts/` −3 (the re-homed instruments)
- `npm run lint` → **exit 0** (`SCRIPTS HYGIENE OK`, 59 scripts judged, shape 68)
- `npm test` → **2502 passing / 4 failing** = the same four pre-existing failures as the pre-track
  baseline (`input-budget alignment` ×2, `utility_telemetry` 2000 ms timeout, `vendored_overlay`
  missing `vendor/conductor/tracks.md`). Zero merge-induced regressions.
  Caveat recorded: the *first* post-merge run additionally showed
  `audit_dead_exports.js` / `check_dead_exports.js` → `repo mutation detected`, because this session
  moved `test_z.js`/`test_z2.js` while that run was in flight; the clean re-run
  (`temp/postmerge_npm_test2.txt`) shows the baseline set only.
- `python vendor/housekeeping_guard.py check` → **OK — no issues/tracks debt**
- PR API: **`mergeable: true` / `clean`**, head `25c17651` (`temp/scratch/verify_pr_45.py`).
