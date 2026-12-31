# Plan — `repo_history_cleanup_20261231`

**Status:** PHASES 0–4 DONE, AWAITING OPERATOR GATE for Phase 5 — commits `529f67bc`,
`a5042f5a`, `64f7b29e`, `3db6e223` (all local; nothing pushed). Post-cleanup `npm test` re-run on
the clean tree: 2502 passing / the same 4 pre-existing failures as baseline (zero regressions);
`npm run lint` exit 0; guard exit 0 both halves.
This is a repository-hygiene track: no product code changes. Every phase names the paths it touches
and its verification commands. Phase 5 (history rewrite + force-push) is **operator-gated** and is not
run until the operator's explicit go is recorded in this file.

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

- [ ] Operator approval recorded here (date + verbatim go).
- [ ] **Prerequisite:** install `git-filter-repo` (`python -m pip install git-filter-repo`; MEASURED
      2026-12-31: not installed, `git filter-repo` → "not a git command") or provide the operator's
      preferred rewrite tool. Verify with `git filter-repo --version` before running.
- [ ] `git filter-repo --force --invert-paths --path temp/ --path tools/ --path prompts/
      --path test_z.js --path test_z2.js --path fleet_progress.jsonl --path test/absolute.html
      --path test/repro_issue.html
      --path conductor/archive/accessibility_rescore_20261112/orchestrator/
      --path scripts/relay_serving_identity.py --path scripts/idlegate_census_v2.py
      --path scripts/idlegate_events.py --path test/unit/idlegate_census.test.js` — run on a
      FRESH CLONE of `master_nov04` (filter-repo refuses a non-fresh clone by design), not in this
      worktree; then re-verify and push from that clone.
- [ ] Verify BEFORE push: `git log --all --name-only` on the rewritten clone shows none of the purged
      paths; the tag/rename history (docs moves) still resolves; `npm test` in the clone matches the
      baseline (2502 pass / the 4 pre-existing failures).
- [ ] Force-push the rewritten branch to `origin/master_nov04` (the operator's delivery act); remote ref updated.
- [ ] Operator decision recorded for the ~25 other local branches + remote branches: purge applies
      branch-agnostically via `--refs` only if the operator wants the whole repo rewritten; default
      here is `master_nov04` only.

**Verification (AC-7, AC-8):** on the rewritten clone, `git log --all --name-only | grep -E "^(temp/|tools/|prompts/|test_z\.js|test_z2\.js|fleet_progress\.jsonl|test/absolute\.html|test/repro_issue\.html|scripts/(relay_serving_identity|idlegate_))"` → no output; operator approval recorded above.

## Phase 6 — Verification + close-out

- [ ] Full suite re-run: `npm test`, `npm run lint`, `python vendor/housekeeping_guard.py check` (both halves: `check` and `check --root vendor`).
- [ ] Confirm AC-1…AC-8 all pass; flip this plan's boxes `[x]`.
- [ ] Flip the registry row in `conductor/tracks.md` to `[x]` with the close-out date; archive or keep-live per housekeeping convention.
- [ ] `CHANGELOG.md` entry naming what was purged, what was re-homed (with issue receipts), and the rewrite.

## Hard constraints (binding on every phase)

- Never `git push` except the single operator-approved force-push in Phase 5.
- Never delete `test/unit`, `test/browser_e2e`, `test/e2e`; only the enumerated cruft.
- Never hand-edit `vendor/`; guideline prose goes to the root `AGENTS.md` pointer + `README.md`.
- No `temp/issues/` MD cards; cross-project findings are filed with `python -m tools.file_issue.cli`.
- History rewrite is verified before any push; a blocked push is reported, never retried.
