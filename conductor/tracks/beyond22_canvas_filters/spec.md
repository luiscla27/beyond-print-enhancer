# spec — M-22: Canvas Filters surface (BEYOND-22)

## 1. Purpose

This Manager owns end-to-end delivery of BEYOND-22 in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder units
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`fleet_progress.jsonl`.

**The card** (verbatim, `conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:45`):

> BEYOND-22 Canvas Filters surface never shown open (greyscale/hue/defaults/reset/Apply/Undo)

Every card in the same audit group is phrased as a *witness* gap ("not witnessed", "not demonstrated",
"never exercised"), so the deliverable is EVIDENCE, plus repair of anything the evidence falsifies.
The deliberation that fixes this reading, the instrument and the two scope questions is sealed in
`deliberation/` (index: `deliberation/candidates.md`; verdicts: `evaluation_matrix.md`; costs of the
rejected options: `counterfactual_ledger.md`).

## 2. Worktree

- Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond22` (this tree)
- Base ref: `master_nov04` (`a47f87a`)
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC Builder units, with Manager-authorized splits for oversized ACs (orchestrator deliberation B —
inherited, not re-opened here). The per-AC unit map is in `plan.md` §"Per-AC unit map". A Builder unit
is a **commit**, not a session: each unit lands its own evidence (command + count) in `verification.md`
and one JSON line in `fleet_progress.jsonl`.

## 4. Token Budget Protocol

- Lane: `fleet-manager` / `fleet-builder` (derived from `vendor/lanes.yaml`)
- YELLOW: >= 80% of lane soft limit -> interrupt, generate handoff MD from `fleet_progress.jsonl`
- RED: >= 100% of lane hard limit -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builder units every 3 turns

## 5. Handoff Format

Markdown at `prompts/handoff_M-22_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

Two sets. `CARD-*` are the card's own six words turned into falsifiable statements; `AC-*` are this
Manager's delivery duties (from `metadata.json`). Every criterion is verified by a **command + a
count**, never by an inference from reading code.

### 6.1 Card criteria (what BEYOND-22 asks to be SHOWN)

Instruments: `W` = `test/browser_e2e/canvas_filters_surface.spec.js` (real Chromium, unpacked
extension, demo sheet, store read through the isolated-world probe `readGlobalFiltersProbe`);
`U` = a unit case under `test/unit/`.

| id | Criterion | Instrument |
|----|-----------|-----------|
| CARD-AC-1 | **Shown open.** The CANVAS FILTERS band is expanded (`aria-expanded="true"`, not `be-ctl-folded`), scrolled into the panel's own scrollport, its rect lies fully inside the viewport, all five slider rows carry a readable label, and the band's 8 controls are visible (non-zero rect). PNG artifact written per case. | W |
| CARD-AC-2 | **Greyscale.** Driving the greyscale slider 100 → 40 → 0 changes the emitted chain measured on `documentElement` (`grayscale(100%)` / `grayscale(40%)` / identity `none`) **and** changes the rendered sheet's colourfulness in the same direction (measured on cropped PNG pixels, both ways). | W |
| CARD-AC-3 | **Hue.** The `Tint` picker opens from the band with 600 swatches; choosing a swatch sets `--be-hue-filter: hue-rotate(Ndeg)` and the inverse `-Ndeg` on `documentElement` and updates the hue/saturate labels — measured for at least two different swatches. | W |
| CARD-AC-4 | **Defaults.** On a fresh profile the defaults are `hue 0 / contrast 100 / saturate 100 / greyscale 100 / sepia 0` in the STORE (`getFilters`), in the sliders, in the labels and in the emitted chain. | W |
| CARD-AC-5 | **Reset.** After moving and committing all four decoration sliders, `Reset Filters` restores those four to defaults in sliders, labels, chain and store; hue is excluded by design and measured UNCHANGED. | W |
| CARD-AC-6 | **Apply.** Both commit doors persist: a slider `change` and `Tint`'s `Continue` each write the store, and the committed values are still there after a page reload (measured, store + labels). | W |
| CARD-AC-7 | **Undo.** Abandoning a `Tint` preview writes nothing and restores the pre-open state EXACTLY — chain, panel label, panel slider — including in the falsy-zero regime (`greyscale 0`, `saturate 0`); the per-row `↺` restores that row's default. The rule "0 is a value, absent is not" is pinned by a unit case. | W + U |

**Known gap, recorded not claimed** (`deliberation/candidate_c1_surface_revert_paths.md`): a
*committed* non-default filter value has no undo — the layout undo stack (`js/undo.js`) stores
`scanLayout()` snapshots, not the `chrome.storage` filter record. Filed as `BEYOND-22-F1` in
`final_report.md` with the measurement.

### 6.2 Manager criteria (from `metadata.json`)

| id | Criterion |
|----|-----------|
| AC-1 | Manager track folder created in worktree with metadata.json, spec.md, plan.md |
| AC-2 | Manager track registered in worktree's `conductor/tracks.md` |
| AC-3 | Builders run per per-AC unit; `fleet_progress.jsonl` appended per completed unit |
| AC-4 | Builder token budgets monitored (poll every 3 turns); YELLOW/RED interrupt + handoff tested |
| AC-5 | Guard suite green in worktree: `npm run lint` + unit + e2e |
| AC-6 | All BEYOND ACs measured (command + count), worktree integration-ready |
| AC-7 | Local commits only; no pushes |

## 7. Non-goals

- Re-arranging the panel or moving the CANVAS FILTERS band above the fold (BEYOND-27 / M-27).
- A deferred-apply interaction model, or a second "Undo" control in the panel
  (`deliberation/candidate_a3_redesign_surface.md`, `candidate_c2_new_committed_undo_control.md`).
- Filter state inside the layout undo stack (BEYOND-23 / M-23).
- Changing the filter record's format (BEYOND-12 / M-12 reads the same record).
