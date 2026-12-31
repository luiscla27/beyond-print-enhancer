# spec — M-26: Spells UI Details

## 1. Purpose

This Manager owns end-to-end delivery of BEYOND-26 in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder agents
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`fleet_progress.jsonl`.

## 2. Worktree

- Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond26` (branch `beyond26_spells_ui`)
- Base ref: `master_nov04` (`a47f87a`)
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC Builder units, with Manager-authorized splits for oversized ACs (orchestrator deliberation B).

## 4. Token Budget Protocol

- Lane: `fleet-manager` (derived from `vendor/lanes.yaml`, annotated sources, calibrated after first measured run)
- YELLOW: >= 80% of lane soft limit -> interrupt Builders, generate handoff MD from `fleet_progress.jsonl`
- RED: >= 100% of lane hard limit -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builders every 3 turns

## 5. Handoff Format

Markdown at `prompts/handoff_M-26_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

Set by this Manager's spec + the BEYOND card's ACs. Every AC is verified by a command + a count.

## 7. Delivery Status (2026-11-08)

COMPLETE — integration-ready. Both card ACs are measured in `verification.md` and summarized in
`final_report.md`: the SPELLS tab / 24 rows / armed Details affordance are now demonstrated by
`test/browser_e2e/spells_tab_details_flow.spec.js` (5 passing), and closure evidence (three PNG
frames + `be26-measurements.json`) is committed in `artifacts/`. No product code was changed —
this card is a coverage/certification gap, not a missing feature (deliberation C1).

