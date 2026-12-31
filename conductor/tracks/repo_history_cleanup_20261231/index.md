# Index — `repo_history_cleanup_20261231`

**Status:** OPEN — shell authored; execution gated on operator approval (plan gate).
**Created:** 2026-12-31 · **Type:** repository-hygiene · **Owner:** agent session (conductor shell)
**Track folder:** `conductor/tracks/repo_history_cleanup_20261231/`

## Overview

The repo's versioned history has accumulated content that does not belong in a PUBLIC extension
project's history: temporal scratch (`temp/scratch/*`), a fleet OAuth bridge (`tools/`), one-off
handoffs (`prompts/`), root-level throwaway probes (`test_z.js`, `test_z2.js`), and a set of
framework/fleet utilities that leaked into tracked `scripts/` (`relay_serving_identity.py`,
`idlegate_census_v2.py`, `input_budget_report.py`, `verify_lanes.py`, `utility_telemetry.py`,
`perf/model_call_telemetry.*`, …). Many are already `tracked-but-ignored` (58 files by
`git ls-files -ci --exclude-standard`) — they were committed before their ignore rules existed.

This track plans the cleanup: remove + gitignore the temporal folders, tighten the project
guidelines so this cannot recur, refactor `docs/` to content-appropriate names, re-home the
framework/fleet utilities to their owner projects (filing tracker issues, not deleting them here),
and — as the final operator-gated phase — rewrite the history with `git filter-repo` and force-push.

## Scope

- **In:** `./temp` (50 tracked scratch files), `./tools` (`agy_oauth_bridge.py`), `./prompts`
  (2 handoffs), the enumerated `test/` cruft and root probes, the enumerated framework/fleet
  utilities under `scripts/` + `tools/`, the `docs/` reorganization, the AGENTS.md guideline
  additions, and the history rewrite.
- **Out:** the real test suite (`test/unit`, `test/browser_e2e`, `test/e2e`) — the operator
  explicitly corrected the initial `./test` removal: keep the suite, remove only temporal test cruft.
- **Out:** `vendor/` (already 0 tracked files — nothing to remove there), `js/`, `assets/`,
  `icons/`, `demo/`, `conductor/` tracks, and any product code.

## Goals

1. **Remove temporal/vendored-class content from versioned history** — untrack + gitignore
   `temp/`, `tools/`, `prompts/` and the enumerated test cruft + root probes.
2. **Tighten the guidelines** — `tools/` holds only durable non-vendored project utilities;
   temporal tools/probes always live in `temp/`; framework/fleet utilities are filed on their owner's
   tracker, never copied here.
3. **Refactor `docs/`** with content-appropriate names (runbooks / reviews / records / governance).
4. **Re-home framework/fleet utilities** — file MSF / telegram-orchestrator tracker issues for the
   scripts that belong there, then untrack them here.
5. **Decide the root probes** — `test_z.js` / `test_z2.js` are temporal and must not be versioned.
6. **Rewrite history** (operator-gated) — purge the removed paths from all commits, then force-push.

## Reading order

1. `spec.md` — audit evidence, the four folder/cruft inventories, the classification candidates, and
   acceptance criteria AC-1…AC-8.
2. `plan.md` — phases 0–6 with checkboxes and verification commands.
3. `metadata.json` — structured metadata, phases, constraints, gate status.
