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

### 6.1 The certified class (re-derived, verbatim)

From `conductor/archive/e2e_goalgrounded_recert_20261101/execution/minimax_control/feature_07_persistence.json`
(`verbatim_verdict_text`, `prompt_version: v3 CONTROL` = the unprimed arm):

- settings dialog: *"No visible success feedback follows a Save action in the settings dialog."* and
  *"No error state is shown for a failed save or store write."*
- download save: *"No visible download progress or download-success confirmation appears."*
- browser save: **credited** — *"Browser save provides immediate, readable confirmation through
  «Saved to browser.»"*

The browser save is therefore NOT re-litigated (see `deliberation/counterfactual_ledger.md` C3).

### 6.2 Product ACs (sealed in `deliberation/`, declared before implementation)

| AC | Criterion | Vehicle |
|----|-----------|---------|
| P-AC-1 | After a successful settings Save the dialog's own confirmation carries explicit success **state**: `data-be-save-state="success"` + `be-ai-status-success` class, `role="status"`, `aria-live="polite"`, and the theme carries a success rule (success ink + weight + bar) with an `hc-mode` override — i.e. it is no longer typographically identical to the dialog's static hints | `test/unit/byok_ai_settings.test.js` |
| P-AC-2 | The success copy **names the outcome**: provider, model, and key-storage state (key stored vs none) | same file |
| P-AC-3 | A failed Save never reads as success: `data-be-save-state="error"` + `be-ai-status-error`, `role="alert"`, `aria-live="assertive"`, and no success copy remains on screen | same file |
| P-AC-4 | The confirmation is **durable**: it survives the handler's own post-save re-render and clears only on the next user action or dialog close (no timer) | same file |
| P-AC-5 | The Save-to-PC confirmation **names its artifact** (filename + payload size) instead of the bare "Download started!"; the failure path is unchanged | `test/unit/persistence.test.js` |
| P-AC-6 | Guard suite green in this worktree: `npm run lint` + unit + the focused browser e2e suites | commands in `verification.md` |
| P-AC-7 | Local commits only; no pushes | `git log` / `git status` |

### 6.3 Manager ACs (this track's own contract, from `metadata.json`)

| AC | Criterion |
|----|-----------|
| AC-1 | Manager track folder in the worktree with `metadata.json`, `spec.md`, `plan.md` |
| AC-2 | Track registered in the worktree's `conductor/tracks.md` |
| AC-3 | Builders spawned per per-AC unit; `temp/fleet/fleet_progress.jsonl` appended per completed unit |
| AC-4 | Builder token budgets monitored; YELLOW/RED interrupt + handoff path defined and exercised |
| AC-5 | Guard suite green in the worktree |
| AC-6 | All BEYOND ACs measured (command + count), worktree integration-ready |
| AC-7 | Local commits only; no pushes |

