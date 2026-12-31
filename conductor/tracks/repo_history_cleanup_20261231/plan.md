# Plan — `repo_history_cleanup_20261231`

**Status:** OPEN — shell authored; Phases 1–6 pending operator approval at the plan gate.
This is a repository-hygiene track: no product code changes. Every phase names the paths it touches
and its verification commands. Phase 5 (history rewrite + force-push) is **operator-gated** and is not
run until the operator's explicit go is recorded in this file.

## Current status

- **2026-12-31 — Phase 0 authored.** Shell written: `spec.md` (audit evidence + AC-1…AC-8),
  `plan.md` (this file), `index.md`, `metadata.json`, one registry row appended to
  `conductor/tracks.md`. No files removed, no `docs/` moved, no history rewritten, nothing pushed.
- **Operator decisions recorded** in `metadata.json`: `./test` = cruft-only (keep the real suite);
  history rewrite = full `git filter-repo` purge + operator-approved force-push.

## Phase 0 — Shell (spec, plan, index, metadata, registry) — authored

- [x] `spec.md` with *Audit Evidence* (raw `git ls-files` inventories, tracked-but-ignored list,
      `.gitignore` contents, `docs/` sizes, grep classification hits) and acceptance criteria AC-1…AC-8.
- [x] `index.md` — overview, scope, goals, reading order.
- [x] `metadata.json` — operator decisions, phases, hard constraints, gate status, deliberation note.
- [x] `plan.md` — this file.
- [x] Registry row appended to `conductor/tracks.md`.
- [ ] Guard run + single local commit of the shell (no push).

## Phase 1 — Guideline updates (root `AGENTS.md` pointer + `README.md` mirror)

- [ ] Add the **tool-home rule** and the **temporal-tools rule** to the root `AGENTS.md` pointer
      (the project-owned half of the pair; `vendor/AGENTS.md` is framework-owned and never hand-edited).
- [ ] Mirror both rules into `README.md` (versioned, since the AGENTS.md pair is gitignored in this
      public repo) so a public clone still carries them.
- [ ] Record the `test_z.js` / `test_z2.js` ruling: root-level throwaway probes are a guideline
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

- [ ] `git rm -r --cached temp/ tools/ prompts/` (untrack; files stay on disk, history purge comes in Phase 5).
- [ ] Append `/tools/`, `/prompts/`, `/fleet_progress.jsonl` to `.gitignore` (with a one-line reason each); `/temp/` is already ignored.
- [ ] `git rm --cached test_z.js test_z2.js` and move the files to `temp/` (temporal z-index probes, May 2026; never referenced by package.json).
- [ ] Untrack `test/absolute.html` (1.9 MB captured page, zero tracked consumers) and
      `test/repro_issue.html` (2.8 KB, zero tracked consumers); add per-file `.gitignore` rules.
- [ ] KEEP (amended — live suite dependencies, not cruft): `test/test-subject.html`
      (read by `test/unit/site_main_visibility.test.js:11`), `test/browser_e2e/zz_border_diag.spec.js`
      (live diagnostic spec listed in the committed `spec_inventory.json:421` — untracking it would
      fail the browser gate on a fresh clone), `test/fixtures/smoke/page-{a,b}-01.png`
      (consumed by `scripts/smoke_low_risk.js` CASES), `test/browser_e2e/spec_pending.json` +
      `spec_inventory.json` (the gate's committed cause-map/manifest, read by
      `scripts/browser_gate.js:58`).
- [ ] Untrack the 7 `conductor/archive/accessibility_rescore_20261112/orchestrator/*` tracked-but-ignored files
      (already covered by the `/conductor/archive/*/orchestrator/…` ignore rules).

**Verification (AC-1, AC-2, AC-3):** `git ls-files temp/ tools/ prompts/` → empty; `git ls-files test_z.js test_z2.js` → empty; `npm test` and `npm run lint` → exit 0 (baseline 2502 pass / 4 pre-existing failures); `git ls-files -ci --exclude-standard` drops from 58 toward 0 (minus the intentional `vendored_overlay.test.js` keep).

## Phase 3 — docs/ refactor

- [ ] Create the target structure and `git mv` (or re-add) each file:
  - `docs/VIDEO_WALKTHROUGH_PLAYWRIGHT.md` → `docs/runbooks/video-walkthrough.md`
  - `docs/consultation_agy_neon_xhigh_20261130.md` → `docs/reviews/agy-neon-xhigh-20261130.md`
  - `docs/backlog_drain_20261227/` → `docs/records/backlog-drain-20261227/`
  - `docs/governance/MSF-482_ceo_mission_unattended_filing_20261113.md` → `docs/governance/msf-482-ceo-mission-unattended-filing.md`
  - `docs/governance/ODR-20261110-master_nov04-integration-ref.md` → `docs/governance/odr-20261110-master-nov04-integration-ref.md`
  - `docs/governance/msf_live_attestations.jsonl` and `msf_restamp_receipt_20260924.json` keep their names.
- [ ] Add `docs/README.md` mapping the tree (so the grouping is self-documenting).
- [ ] Grep tracked files for the old paths and fix any dangling references
      (`VIDEO_WALKTHROUGH_PLAYWRIGHT`, `consultation_agy_neon_xhigh`, `backlog_drain_20261227`).

**Verification (AC-4):** `git ls-files docs/` shows the new structure; `grep -rn "VIDEO_WALKTHROUGH_PLAYWRIGHT\|consultation_agy_neon_xhigh\|backlog_drain_20261227" --include=*.md --include=*.json .` (excluding `.git`, `node_modules`, `vendor`) → no hits.

## Phase 4 — Vendor/fleet scan + MSF/telorc filings + removal

- [ ] Fill the classification table below (confirm ownership against each owner repo before filing).

| Path | Proposed owner | Action |
| --- | --- | --- |
| `tools/agy_oauth_bridge.py` | telegram_orchestrator | move (file issue) |
| `scripts/relay_serving_identity.py` | msf | move (file issue) |
| `scripts/idlegate_census_v2.py` | msf | move (file issue) |
| `scripts/idlegate_events.py` | msf | move (file issue) |
| `scripts/input_budget_report.py` | msf | move (file issue) |
| `scripts/verify_lanes.py` | msf | move (file issue) |
| `scripts/utility_telemetry.py` | msf | move (file issue) |
| `scripts/e2e_inventory_runner.js` | msf | move (file issue) |
| `scripts/e2e_video_preload.js` | msf | move (file issue) |
| `scripts/perf/model_call_telemetry.js` | msf | move (file issue) |
| `scripts/perf/model_call_telemetry.py` | msf | move (file issue) |
| `scripts/perf/validate_model_call_telemetry.js` | msf | move (file issue) |
| `scripts/perf/runtime_perf_report.js` | msf | move (file issue) |
| every other `scripts/*` | THIS repo | keep (project-owned visual gates, collages, probes, release gate) |

- [ ] For each `move` row, file a tracker issue on the owner with verbatim evidence, root cause
      (`file:line` in the owner tree), fix options and `acceptance_criteria`, via
      `python -m tools.file_issue.cli <spec>.json --apply`; record each receipt here.
- [ ] Untrack each moved file here (`git rm --cached`); add `/tools/` is already ignored; add shape
      rules only if a moved path's class can recur.

**Verification (AC-6):** classification table complete; each `move` row has a receipt; `git ls-files` no longer lists any moved path.

## Phase 5 — History rewrite (OPERATOR-GATED) + force-push

- [ ] Operator approval recorded here (date + verbatim go).
- [ ] `git filter-repo --invert-paths --path temp/ --path tools/ --path prompts/ --path test_z.js --path test_z2.js …` plus every Phase 2/4 purged path (and `--path-glob` for the cruft patterns).
- [ ] Verify BEFORE push: `git filter-repo --analyze` report, fresh `git clone` → `git ls-files` shows zero purged paths, `git log --all --name-only` shows none (AC-7).
- [ ] Force-push the rewritten branch to `origin/master_nov04` (the operator's delivery act); remote ref updated.

**Verification (AC-7, AC-8):** `git log --all --name-only | grep -E "^(temp/|tools/|prompts/|test_z\.js|test_z2\.js|scripts/(relay_serving_identity|idlegate_|input_budget_report|verify_lanes|utility_telemetry|e2e_inventory_runner|e2e_video_preload|perf/model_call_telemetry|perf/validate_model_call_telemetry|perf/runtime_perf_report))"` → no output; operator approval recorded.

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
