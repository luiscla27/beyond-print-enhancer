# spec — M-20: success confirmation after Save

## 1. Purpose

This Manager owns end-to-end delivery of BEYOND-20 in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder agents
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`fleet_progress.jsonl`.

## 2. Worktree

- Worktree: `../dndbeyond-printenhance-20`
- Base ref: `master_nov04`
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC Builder units, with Manager-authorized splits for oversized ACs (orchestrator deliberation B).

## 4. Token Budget Protocol

- Lane: `fleet-manager` (derived from `vendor/lanes.yaml`, annotated sources, calibrated after first measured run)
- YELLOW: >= 80% of lane soft limit -> interrupt Builders, generate handoff MD from `fleet_progress.jsonl`
- RED: >= 100% of lane hard limit -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builders every 3 turns

## 5. Handoff Format

Markdown at `prompts/handoff_M-20_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

Set by this Manager's spec + the BEYOND card's ACs. Every AC is verified by a command + a count.

