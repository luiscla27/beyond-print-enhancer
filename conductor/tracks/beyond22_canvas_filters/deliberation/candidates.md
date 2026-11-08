# Deliberation — beyond22_canvas_filters (index)

`metadata.json` declares `"deliberation": "inherited_per_ac"`: the *Builder granularity* decision
(one Builder per AC) is the Orchestrator's deliberation B and is NOT re-opened here. What is
deliberated in this directory is the set of decisions this Manager actually had to make — the ones
the card does not settle — and each one was written down BEFORE the implementation was chosen, so a
later reader can argue with the choice instead of reconstructing it.

The card (BEYOND-22, track file `../orchestrator_backlog_sweep_20261101/TRACE.md:45`):

> BEYOND-22 Canvas Filters surface never shown open (greyscale/hue/defaults/reset/Apply/Undo)

Every sibling card in the same audit group uses the same vocabulary — *never shown*, *not witnessed*,
*never exercised*, *not demonstrated* — so this is a WITNESS gap, not a feature request. The Manager
still had to decide what a witness is worth in this tree, what "Undo" names, and where a measured
defect that blocks the witness gets fixed.

| id | decision | candidates | fate |
|----|----------|-----------|------|
| A | What closes a "never shown open" card | `candidate_a1_demonstration_only.md`, `candidate_a2_demonstration_plus_falsified_fix.md`, `candidate_a3_redesign_surface.md` | **A2 ADOPTED** |
| B | Which instrument counts as a witness | `candidate_b1_browser_e2e_store_pixels.md`, `candidate_b2_jsdom_unit.md`, `candidate_b3_screenshot_capture_only.md` | **B1 ADOPTED** (B3 folded in as the artifact half) |
| C | What "Undo" on this surface means | `candidate_c1_surface_revert_paths.md`, `candidate_c2_new_committed_undo_control.md`, `candidate_c3_layout_undo_stack_carries_filters.md` | **C1 ADOPTED** |
| D | Where the falsy-zero defect is fixed | `candidate_d1_call_site_snapshot.md`, `candidate_d2_storage_normalisation.md`, `candidate_d3_apply_global_filters.md` | **D1 ADOPTED** |

Ranking, per-candidate verdicts and the losing cells: `evaluation_matrix.md`.
What each rejection would have cost, and the condition that brings it back:
`counterfactual_ledger.md`.

## The measured state the decisions were taken against (2026-11-08, this worktree)

All numbers below are from a real Chromium boot of the unpacked extension on the demo sheet
(`temp/scratch/probe_filters.spec.js` → `temp/scratch/out/*.json|png`, and
`temp/scratch/probe_b22_defect.spec.js`); none is an inference from source.

- Panel: 248 × 700 at a 1280 × 720 viewport; its scrollport is `clientHeight 586` of
  `scrollHeight 1300`. The CANVAS FILTERS band sits at `top 1054` — **714 px below the scrollport's
  first frame**, so it is not on screen until the user scrolls the panel. Scrolled into view it
  measures `top 340 / bottom 699`, fully visible, `be-ctl-folded` false, `aria-expanded="true"`.
- Band contents: 5 slider rows (`Hue Shift 0-360`, `Contrast 0-200`, `Saturate 0-200`,
  `Greyscale 0-100`, `Sepia 0-100`), the hue slider deliberately `display:none`, a `🎨 Color Picker`
  button, four per-row `↺` buttons and `#be-reset-all-filters`. **8 visible buttons.**
- Fresh-profile store: `{contrast:100, greyscale:100, hue:0, saturate:100, sepia:0}`.
- Emitted chain at defaults: `hue-rotate(0deg) contrast(100%) saturate(100%) grayscale(100%) sepia(0%)`,
  with `--be-hue-filter: none`.
- Greyscale drive: `100 → grayscale(100%)`, `40 → grayscale(40%)`, `0 → none` (the identity rule in
  `js/filters.js` that protects the printed text layer).
- `Tint` picker: 600 swatches, 150 × 212, one greyscale range, one `Continue` (apply) control.
- **Measured defect (blocks the Undo witness):** with the sheet at `greyscale 0` (store 0, chain
  `none`), opening `Tint` and dismissing it *without choosing anything* leaves the panel label at
  `🌑 Greyscale: 100%`, the slider at `100` and the chain at `grayscale(100%)` — while the store still
  says `0`. Root cause: `currentFilters.greyscale || 100` in `js/controls.js` (lines 696, 729, 754,
  773) reads a legitimate **0 as "unset"**.

## Inadmissible single-answer decisions (recorded, not padded with straw rivals)

- **Where the witness lives.** `test/browser_e2e/canvas_filters_surface.spec.js`. The harness is the
  only one this tree has that boots the real extension (`_helpers.js`), and registering a second
  browser harness to prove a panel band works would be a second way to be wrong.
- **Do not fix the defect at all.** Not carried as a candidate: the card's "Undo" cannot be witnessed
  while dismissing the surface silently repaints the sheet, and the rendered state disagreeing with
  the persisted state is a data-integrity claim, not a taste question.
- **Where the band sits in the panel.** Measured above (714 px below the fold) and *deliberately not
  re-opened*: panel real-estate is BEYOND-27's subject and M-27's worktree. This track witnesses the
  position and records it; it does not move the band.
