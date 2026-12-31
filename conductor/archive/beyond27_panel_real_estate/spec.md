# spec — M-27: panel real-estate (BEYOND-27)

## 1. Purpose

This Manager owns end-to-end delivery of BEYOND-27 in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder agents
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`temp/fleet/fleet_progress.jsonl`.

Card (verbatim, `conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:50`):

> BEYOND-27 panel real-estate: two large side panels, crowded layer panel, title truncation

## 2. Worktree

- Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond27`
- Base ref: `master_nov04` (HEAD `a47f87a` at Manager start)
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC external Builder units, dispatched **sequentially into this one worktree** on disjoint files
(deliberation D5). The Manager authorizes splits for oversized ACs; the width AC (AC-1) is the only
unit that is split-shaped, and it stays whole because its seam handle and its preference key must
land together or the feature is inconsistent.

Every Builder is a real external `reasonix` process:

```
./reasonix.exe run --permission-mode auto --max-steps <N> --metrics <path>
```

`--metrics` is what makes the budget protocol measured rather than inferred: each run writes its own
token/cost summary, which is what the Manager records in `fleet_progress.jsonl`.

## 4. Token Budget Protocol

- Lane: `fleet-manager` (`vendor/lanes.yaml`: soft 150,000 / hard 240,000, `calibrated: false`)
- YELLOW: >= 80% of lane soft limit (120,000) -> interrupt Builders, generate handoff MD from
  `temp/fleet/fleet_progress.jsonl`
- RED: >= 100% of lane hard limit (240,000) -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builders every 3 turns (each Builder run is one turn; a run's `--metrics` file is the poll)

## 5. Handoff Format

Markdown at `prompts/handoff_M-27_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

### 6.1 BEYOND-27 product criteria (derived in `deliberation/candidates.md` §2)

The card names symptoms, so the Manager fixes them as four measurable criteria. Each is verified by a
command + a count, never by reading code.

- **BEYOND-27/AC-1 (two large side panels).** Each docked panel's width is settable by the user
  through a visible, keyboard-reachable seam control, clamped to a declared min/max, and the choice
  survives a page reload through the `be.ui` store. Measured: width delta >= 48px from the default in
  a real page, restored after `page.reload()`, both clamp ends enforced exactly.
- **BEYOND-27/AC-2 (crowded layer panel).** Per-layer-group vertical cost drops by >= 8px at the
  default density with zero loss of controls: all 4 row buttons + the 3-segment visibility strip +
  the count badge still present and reachable, count asserted.
- **BEYOND-27/AC-3 (title truncation).** Every clipped row label exposes its full text: for every
  row whose label reports `scrollWidth > clientWidth`, `title === label` and the accessible name
  contains the label; 0 clipped rows without a title.
- **BEYOND-27/AC-4 (evidence).** An always-on e2e spec asserts AC-1..AC-3 (N passing, 0 failing),
  lint clean, unit suite green against the measured pre-existing baseline.

### 6.2 Manager track criteria (this track's own delivery)

`AC-1`..`AC-7` in `metadata.json` — track folder, registry, Builder spawns + progress log, budget
monitoring with YELLOW/RED handoff, guard suite green, all BEYOND ACs measured, local commits only.
