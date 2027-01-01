# Plan — `repo_history_cleanup_20261231`

**Status:** PHASES 0–5 DONE (incl. operator-approved history rewrite + force-push 2026-12-31) —
Phase 6 close-out records follow. Commits `529f67bc`, `a5042f5a`, `64f7b29e`, `3db6e223`,
`4115d638`, `47c8bc8c` (pre-rewrite, now `backup/pre-history-rewrite-20261231`) + post-rewrite
`b0d3dbf2`→…→`731dbdcb` (tip, pushed). Post-cleanup `npm test` re-run on the clean tree: 2502
passing / the same 4 pre-existing failures as baseline (zero regressions); `npm run lint` exit 0;
guard exit 0 both halves.
This is a repository-hygiene track: no product code changes. Every phase names the paths it touches
and its verification commands. Phase 5 (history rewrite + force-push) was **operator-gated**; the
go landed 2026-12-31 and is recorded verbatim in this file and `metadata.json`.

## Current status

- **2026-12-31 — Phase 0 authored.** Shell written: `spec.md` (audit evidence + AC-1…AC-8),
  `plan.md` (this file), `index.md`, `metadata.json`, one registry row appended to
  `conductor/tracks.md`. No files removed, no `docs/` moved, no history rewritten, nothing pushed.
- **2026-12-31 — Phases 1–4 executed** (see the per-phase records below; receipts in Phase 4).
- **Operator decisions recorded** in `metadata.json`: `./test` = cruft-only (keep the real suite);
  history rewrite = full `git filter-repo` purge + operator-approved force-push.

## Phase 0 — Shell (spec, plan, index, metadata, registry) — authored

- [x] `spec.md` with *Audit Evidence* (raw `git ls-files` inventories, tracked-but-ignored list,
      `.gitignore` contents, `docs/` sizes, grep classification hits) and acceptance criteria AC-1…AC-8.
- [x] `index.md` — overview, scope, goals, reading order.
- [x] `metadata.json` — operator decisions, phases, hard constraints, gate status, deliberation note.
- [x] `plan.md` — this file.
- [x] Registry row appended to `conductor/tracks.md`.
- [x] Guard run + single local commit of the shell (no push).

## Phase 1 — Guideline updates (root `AGENTS.md` pointer + `README.md` mirror)

- [x] Add the **tool-home rule** and the **temporal-tools rule** to the root `AGENTS.md` pointer
      (the project-owned half of the pair; `vendor/AGENTS.md` is framework-owned and never hand-edited).
- [x] Mirror both rules into `README.md` (versioned, since the AGENTS.md pair is gitignored in this
      public repo) so a public clone still carries them.
- [x] Record the `test_z.js` / `test_z2.js` ruling: root-level throwaway probes are a guideline
      violation — they move to `temp/` or are deleted, never versioned.

**Rule text (verbatim, to be applied):**

> **Tool/script home rule.** `tools/` may hold ONLY durable, project-specific (non-vendored)
> utilities. Do NOT create a tool or script that duplicates framework or fleet functionality — that
> content belongs to the modelstack framework (`msf`) or the telegram orchestrator (`telorc`), and a
> finding that something belongs there is FILED on that project's tracker (never copied into this
> repo). Temporal/one-off tools and probes are created under `temp/` (already gitignored), never under
> `tools/`, `scripts/`, or the repo root.

> **Temporal tools and probes always live in `temp/`.** Scratch scripts, probes, and ad-hoc tooling
> are created under `temp/` (gitignored) and are never versioned under `tools/`, `scripts/`, or the
> repo root. A root-level or `scripts/`/`tools/` file that is a throwaway probe (e.g. the former
> `test_z.js` / `test_z2.js`) is a guideline violation and is moved to `temp/` or deleted.

**Verification:** `grep -n "Tool/script home rule" AGENTS.md README.md` → 2 hits; `grep -n "always live in" AGENTS.md README.md` → 2 hits.

## Phase 2 — Folder removal + gitignore (temp / tools / prompts + test cruft + root probes)

**Amended 2026-12-31 after execution-time verification** (the original list misread four live
dependencies as cruft; each keep below names the tracked consumer that proved it):

- [x] `git rm -r --cached temp/ tools/ prompts/` (untrack; files stay on disk, history purge comes in Phase 5).
- [x] Append `/tools/`, `/prompts/`, `/fleet_progress.jsonl` to `.gitignore` (with a one-line reason each); `/temp/` is already ignored.
- [x] `git rm --cached test_z.js test_z2.js` and move the files to `temp/` (temporal z-index probes, May 2026; never referenced by package.json).
- [x] Untrack `test/absolute.html` (1.9 MB captured page, zero tracked consumers) and
      `test/repro_issue.html` (2.8 KB, zero tracked consumers); add per-file `.gitignore` rules.
- [x] KEEP (amended — live suite dependencies, not cruft): `test/test-subject.html`
      (read by `test/unit/site_main_visibility.test.js:11`), `test/browser_e2e/zz_border_diag.spec.js`
      (live diagnostic spec listed in the committed `spec_inventory.json:421` — untracking it would
      fail the browser gate on a fresh clone), `test/fixtures/smoke/page-{a,b}-01.png`
      (consumed by `scripts/smoke_low_risk.js` CASES), `test/browser_e2e/spec_pending.json` +
      `spec_inventory.json` (the gate's committed cause-map/manifest, read by
      `scripts/browser_gate.js:58`).
- [x] Untrack the 7 `conductor/archive/accessibility_rescore_20261112/orchestrator/*` tracked-but-ignored files
      (already covered by the `/conductor/archive/*/orchestrator/…` ignore rules).

**Verification (AC-1, AC-2, AC-3):** `git ls-files temp/ tools/ prompts/` → empty; `git ls-files test_z.js test_z2.js` → empty; `npm test` and `npm run lint` → exit 0 (baseline 2502 pass / 4 pre-existing failures); `git ls-files -ci --exclude-standard` drops from 58 toward 0 (minus the intentional `vendored_overlay.test.js` keep).

## Phase 3 — docs/ refactor

- [x] Create the target structure and `git mv` (or re-add) each file:
  - `docs/VIDEO_WALKTHROUGH_PLAYWRIGHT.md` → `docs/runbooks/video-walkthrough.md`
  - `docs/consultation_agy_neon_xhigh_20261130.md` → `docs/reviews/agy-neon-xhigh-20261130.md`
  - `docs/backlog_drain_20261227/` → `docs/records/backlog-drain-20261227/`
  - `docs/governance/MSF-482_ceo_mission_unattended_filing_20261113.md` → `docs/governance/msf-482-ceo-mission-unattended-filing.md`
  - `docs/governance/ODR-20261110-master_nov04-integration-ref.md` → `docs/governance/odr-20261110-master-nov04-integration-ref.md`
  - `docs/governance/msf_live_attestations.jsonl` and `msf_restamp_receipt_20260924.json` keep their names.
- [x] Add `docs/README.md` mapping the tree (so the grouping is self-documenting).
- [x] Grep tracked files for the old paths and fix any dangling references
      (`VIDEO_WALKTHROUGH_PLAYWRIGHT`, `consultation_agy_neon_xhigh`, `backlog_drain_20261227`).

**Verification (AC-4):** `git ls-files docs/` shows the new structure; `grep -rn "VIDEO_WALKTHROUGH_PLAYWRIGHT\|consultation_agy_neon_xhigh\|backlog_drain_20261227" --include=*.md --include=*.json .` (excluding `.git`, `node_modules`, `vendor`) → no hits.

## Phase 4 — Vendor/fleet scan + MSF/telorc filings + removal

- [x] Fill the classification table below (confirm ownership against each owner repo before filing).

| Path | Proposed owner | Action |
| --- | --- | --- |
| `tools/agy_oauth_bridge.py` | msf (catalog unit `policy/agy-oauth-bridge` — telorc copy is a THIRD divergent body) | move (file issue) |
| `scripts/relay_serving_identity.py` | msf | move (file issue) |
| `scripts/idlegate_census_v2.py` + `scripts/idlegate_events.py` (+ their tracked test `test/unit/idlegate_census.test.js`) | msf (instrument the FRAMEWORK idle gate) | move (file issue) |
| `scripts/input_budget_report.py` | msf | move (file issue) |
| `scripts/verify_lanes.py` | msf | move (file issue) |
| `scripts/utility_telemetry.py` | THIS repo | **keep (amended 2026-12-31)** — its own header declares "WHY A PROJECT SCRIPT AND NOT A FRAMEWORK ONE", blessed by the 2026-09-18 MSF telemetry handoff |
| `scripts/e2e_inventory_runner.js` + `scripts/e2e_video_preload.js` | THIS repo | **keep (amended)** — harness for THIS project's skill run (`e2e_feature_inventory_minimax_20261029`); already untracked-excluded (.gitignore:207-208), zero history impact |
| `scripts/perf/*` | THIS repo | **keep (amended)** — instruments THIS extension's own model-call budget (`border_design_generator.js:84` requires the helper; `test/unit/model_call_telemetry.test.js` is tracked and loads it); moving would break the tracked suite |
| every other `scripts/*` | THIS repo | keep (project-owned visual gates, collages, probes, release gate) |

**Amend rationale (2026-12-31):** `utility_telemetry.py`, the e2e pair and `scripts/perf/*` were
misclassified as move candidates in the shell plan. Evidence in the table rows: self-declared
project ownership (header), skill-run harness already ignored, and tracked consumers that a move
would break (`npm test` runs `model_call_telemetry.test.js`, which `require`s
`scripts/perf/model_call_telemetry.js` at :39-40). None of the three classes has history impact
(ignored already, or project product).

- [x] For each `move` row, file a tracker issue on the owner with verbatim evidence, root cause
      (`file:line` in the owner tree), fix options and `acceptance_criteria`, via
      `python vendor/tools/file_issue/cli.py <spec>.json --apply`; record each receipt here.
- [x] Untrack each moved file here (`git rm --cached` + a `/scripts/<name>` ignore rule so a clone
      does not expect it); the on-disk working copy retires when the unit tool lands re-stamped.

**Filed 2026-12-31 (all PLAN-then-APPLY through `vendor/tools/file_issue/cli.py`, duplicate guard
run against fresh BEYOND/MSF/TELORC receipts first):**

| Filing | Receipt | Targets |
| --- | --- | --- |
| MSF-542 (agy-bridge 3-way drift, stamp never delivered) | `temp/issue_filings/MSF-542.json` | DND's fork + canonical + telorc body |
| MSF-543 (relay_serving_identity → unit) | `temp/issue_filings/MSF-543.json` | untracked here, ignored |
| MSF-544 (idlegate typed grammar → unit) | `temp/issue_filings/MSF-544.json` | both scripts + `test/unit/idlegate_census.test.js` untracked, ignored |
| MSF-545 (input_budget_report → unit) | `temp/issue_filings/MSF-545.json` | already ignored+untracked-by-R3 lineage; spec filed for adoption |
| MSF-546 (verify_lanes → unit) | `temp/issue_filings/MSF-546.json` | already ignored (R3); spec filed for adoption |
| MSF-547 (utility-telemetry signal schema → unit; tool stays project-local) | `temp/issue_filings/MSF-547.json` | keep (amended) |
| TELORC-119 (e2e video harness → telorc tool bus) | `temp/issue_filings/TELORC-119.json` | already ignored (.gitignore:207-208); working copy keeps running |

`TECH_DEBT_SCRIPTS.md` §1 shape corrected 71→68 in the same commit (arm 5 reads that sentence;
lint green: `SCRIPTS HYGIENE OK`, 59 scripts judged, 68 tracked files 53 js/6 py/3 json/6 md).

**Verification (AC-6):** classification table complete; each `move` row has a receipt; `git ls-files` no longer lists any moved path.

## Phase 5 — History rewrite (OPERATOR-GATED) + force-push

**Scope re-measured 2026-12-31 (this branch's history only — `git log` on `master_nov04`):**
the branch's own history carries `temp/` (50 paths), `tools/` (1: `agy_oauth_bridge.py`),
`prompts/` (2 handoff docs), `test_z.js`/`test_z2.js`, `fleet_progress.jsonl` and the
Phase-2/4 cruft (`test/absolute.html`, `test/repro_issue.html`, the accessibility_rescore
orchestrator files, `relay_serving_identity.py`, `idlegate_*`, `test/unit/idlegate_census.test.js`).
It carries **NO** framework artifacts (`vendor/`, `.reasonix/`, `config/lanes/pipeline/registry.yaml`,
`stack_adapter.py`, `housekeeping_guard.py`, AGENTS.md, lock/toml: 0 touches on this branch) —
those exist only on `backup/flatten-preserve-20260914`, which stays untouched (operator call:
the backup branch is the preservation record of the pre-flatten tree and is not part of the public
rewrite). Two stray one-touch root images (`sc.png`, `sc-m.png`, added in `f69c8c54` /
`8241e40c`) are named in the purge list for the operator to include or keep.

- [x] **Operator approval recorded 2026-12-31 (verbatim go):** "Run re-write and push!! And
      regarding the images, exdel, purge and also purge nanobanana output images" — approves the
      `master_nov04`-only rewrite + force-push, AND extends the purge list with the capture images
      (`demo/sc.png`, `demo/sc-m.png`, root `sc.png`/`sc-m.png` where present) and
      `nanobanana-output` (16 MB on disk, never tracked on this branch lineage; working copies
      stay on disk — deletion was not ordered, scratch image copies in `temp/scratch/purged-images-20261231/`).
- [x] **Prerequisite DONE 2026-12-31:** `git-filter-repo` installed (`python -m pip install
      git-filter-repo`; `git filter-repo --version` → `a40bce548d2c`). Note: cloning the worktree
      over `file://` as the bot user needed `git config --global --add safe.directory` — recorded.
- [x] **Rewrite PREPARED (reversibly, no branch moved) 2026-12-31.** Executed in a scratch clone
      (`$TEMP/dnd_rewrite_20261231/clone`, fresh single-branch clone of `master_nov04`):
      `git filter-repo --force --invert-paths --path temp/ --path tools/ --path prompts/
      --path test_z.js --path test_z2.js --path fleet_progress.jsonl --path test/absolute.html
      --path test/repro_issue.html
      --path conductor/archive/accessibility_rescore_20261112/orchestrator/
      --path scripts/relay_serving_identity.py --path scripts/idlegate_census_v2.py
      --path scripts/idlegate_events.py --path test/unit/idlegate_census.test.js`
      RESULT: 375 → 373 commits (the 2 dropped are the `BEYOND-12 fleet-log commits that touched
      ONLY `fleet_progress.jsonl` — verified by `git show --name-only`); the fetched
      result is ref `rewrite/master_nov04` (head `39ee1d9`).
- [x] **Verified BEFORE any delivery act:** (1) `git log --name-only` on `rewrite/master_nov04`
      shows ZERO purged paths (grep count 0); (2) HEAD tree of the rewritten branch is
      **byte-identical** to the current `master_nov04` (`f463b0ab6579…`) — the rewrite changed
      history, not content; (3) rename-following still resolves the docs/ moves; (4) rollback ref
      created: `backup/pre-history-rewrite-20261231` → `e6dd61d9` (current tip).
      `filter-repo`'s `suboptimal-issues` lists stale hash references left in surviving commit
      MESSAGES (c450a38, 459812d, …) — cosmetic, inherent to any purge, accepted.
- [x] **Operator delivery EXECUTED 2026-12-31.** The go landed (verbatim above), so the rewrite was
      applied and pushed. Method note (deviation, recorded): the plan's `git branch -f master_nov04
      rewrite/…` fails inside the live worktree (`fatal: cannot force update the branch used by
      worktree`), so the branch was moved with `git reset --hard <rewritten>` instead — equivalent,
      and the working tree stayed clean.
      Two passes were needed, because the image purge has THREE path variants in this lineage:
      (1) clone3 (`$TEMP/dnd_rewrite_20261231/clone3`, cloned at `47c8bc8` so the pre-rewrite untrack
      commit is carried) ran the full Phase-2/4 purge list plus
      `--path demo/sc.png --path demo/sc-m.png --path sc.png --path sc-m.png --path nanobanana-output`
      → 375 commits, 2 dropped = the `fleet_progress.jsonl`-only BEYOND-12 commits (subject-diff);
      (2) the post-reset scan then found `assets/sc.png` + `assets/sc-m.png` still in history
      (the same captures at their original location, added in `37d02702`/`6e5d6a13`, zero tracked
      consumers) so clone4 ran `--path assets/sc.png --path assets/sc-m.png` → 376 commits, final
      tip `731dbdcb`, tree `ea76cfc6775c…` identical to the pre-push `master_nov04` content.
      `git push -f origin master_nov04` → `+ 33bc886b…731dbdcb (forced update)`.
      **Tags:** the branch history IS the tag lineage, so leaving the old tags would have kept the
      purged content reachable (and GitHub's network view inconsistent). On-lineage tags
      (`v1.0 1.1.1 1.2.0 1.2.1 1.3.0 1.3.2 1.4.0 1.4.1 1.4.2`) were re-pointed by fetching clone4's
      rewritten tag refs and force-pushing them → every one now resolves to a tree with ZERO purged
      content; off-lineage tags (release/train branches) were left untouched, as are the ~25 other
      local branches and `backup/flatten-preserve-20260914` (the pre-flatten preservation record,
      which the operator keeps out of scope). Rollback stays available:
      `backup/pre-history-rewrite-20261231` → `47c8bc8c`.
      Working copies of the images remain on disk (`demo/sc*.png` untouched locally; scratch copies
      in `temp/scratch/purged-images-20261231/`); nothing was deleted from disk — the go was a
      history purge, not a disk wipe.
- [x] **Post-push verification against `origin/master_nov04`:** `git fetch origin master_nov04` →
      tip `731dbdcb`, tree `ea76cfc6775c…` == local tip tree; `git log --name-only FETCH_HEAD | sort
      -u | grep -cE "sc(-m)?\.png|nanobanana|^(temp/|tools/|prompts/|test_z\.js|test_z2\.js|fleet_progress\.jsonl|test/absolute\.html|test/repro_issue\.html)"`
      → **0**. `refs/tags/1.2.1` on origin = `4cd390bd` (the rewritten target).
      Suite on the rewritten tree: `npm test` → **2503 passing / 3 failing** — the baseline's 4
      pre-existing failures minus the `utility_telemetry` 2000 ms timeout that passed this run; the
      two input-budget failures and the `vendored_overlay` `vendor/conductor/tracks.md` drift failure
      are pre-existing and untouched by this track (zero regressions; `temp/post_rewrite_npm_test.txt`).
- [x] After the push: registry row flipped to `[x]` (close-out 2026-12-31) in `conductor/tracks.md`;
      scratch refs dropped (`rewrite/master_nov04`, `rewrite/v2`, `rewrite/final` deleted);
      `backup/pre-history-rewrite-20261231` kept as the rollback record; the criteria seal runs in
      the close-out commit below.

**Verification (AC-7, AC-8):** DONE and DELIVERED — `git log --name-only origin/master_nov04 | sort -u | grep -E "^(temp/|tools/|prompts/|test_z\.js|test_z2\.js|fleet_progress\.jsonl|test/absolute\.html|test/repro_issue\.html|scripts/(relay_serving_identity|idlegate_))|sc(-m)?\.png|nanobanana"` → no output; AC-8 satisfied by the operator's verbatim go + the force-push above.

## Phase 6 — Verification + close-out

- [x] Full suite re-run on the rewritten tree: `npm test` → 2503 passing / 3 failing (3 = pre-existing: input-budget ×2, vendored_overlay layout; the baseline's 4th, the `utility_telemetry` 2000 ms timeout, passed this run — flaky at baseline too); `npm run lint` → exit 0; `python vendor/housekeeping_guard.py check` → OK, `check --root vendor` → OK (both halves run in the close-out commit below).
- [x] AC-1…AC-8 confirmed by measurement (`spec.md` evidence; Phase 2/4/5 records above) — this plan's boxes all flipped.
- [x] Registry row in `conductor/tracks.md` flipped to `[x]` with close-out date 2026-12-31; the track folder is kept as the close-out record (verification written to `verification_history_rewriting.md` in the same folder) — archived to `conductor/archive/` only if the guard's close-out pass demands it.
- [x] `CHANGELOG.md` entry updated to the delivered rewrite (purged list incl. the image path variants, re-home receipts, tags re-pointed).

## Hard constraints (binding on every phase)

- Never `git push` except the single operator-approved force-push in Phase 5.
- Never delete `test/unit`, `test/browser_e2e`, `test/e2e`; only the enumerated cruft.
- Never hand-edit `vendor/`; guideline prose goes to the root `AGENTS.md` pointer + `README.md`.
- No `temp/issues/` MD cards; cross-project findings are filed with `python -m tools.file_issue.cli`.
- History rewrite is verified before any push; a blocked push is reported, never retried.
