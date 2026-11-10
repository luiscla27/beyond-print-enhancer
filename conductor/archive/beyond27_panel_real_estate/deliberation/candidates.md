# Deliberation index — beyond27_panel_real_estate (Manager M-27)

Deliberation: **required** and **run by the Manager** (step 3 of the Manager brief).
The parent fleet inherited `per_ac_builder_granularity` from the orchestrator's deliberation B;
this record deliberates the four *product* decision points BEYOND-27 opens plus the Builder split,
because the card is one line of symptoms and every one of them has at least two defensible fixes.

## 0. Card and measured premises

Card (one line, `conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:50`):

> BEYOND-27 panel real-estate: two large side panels, crowded layer panel, title truncation

Premises measured in the tree before deliberating (file:line, not inference):

| # | Premise | Evidence |
|---|---------|----------|
| P1 | Two docked panels, fixed widths 248px (control) + 250px (layer) = 498px of chrome | `js/ui_theme.js:1805` (the narrow-viewport-guard comment states both widths verbatim) |
| P2 | The control panel already has a *minimize* control and folding trays | `js/controls.js:366-371` (`#be-ctl-collapse`), `js/controls.js:54-88` (`.be-ctl-fold`) |
| P3 | The layer panel already has a *minimize* control (header only, 32px) | `js/dom/layer_manager.js:365-366`, `js/ui_theme.js:2257-2263` |
| P4 | Each layer group spends FOUR vertical bands: row, 3-state mode strip, chip list, 8px group margin | `js/dom/layer_manager.js:540-543,545-655,657-684`, `js/ui_theme.js:1064-1100,1180-1200` |
| P5 | The row is already full: label + count badge + 4 icon buttons; adding anything beside the cluster cost the label its text | `js/dom/layer_manager.js:545-655`; measured 2026-10-26 record quoted at `js/ui_theme.js:1163-1176` (229px row; 3x16px segs left 66px for 83px of content) |
| P6 | Row labels are CSS-clipped with ellipsis and carry **no** `title` and **no** `aria-label` | `js/ui_theme.js:1092-1098` (clip), `js/dom/layer_manager.js:558` (`label.textContent = layer.label;` and nothing else) |
| P7 | Panel widths are not settable by the user anywhere: no resize seam, no width pref, no `be.ui` width key | `grep` over `js/`: width only in CSS literals + the media queries at `js/ui_theme.js:1818-1848` |
| P8 | `be.ui` is the established preference store (read-through, localStorage fallback) | `js/ui_theme.js`/`js/controls.js` BEYOND-11 high-contrast record; store key `be.ui` |
| P9 | Existing measurement vehicle is env-gated and SKIPS by default, so it is not a gate | `test/browser_e2e/panel_measure.spec.js:22` (`PANEL_MEASURE === "1"`, `this.skip()`) |

P1–P9 are what the candidates below are scored against. Anything a candidate needs that is not in
this table is marked as "unmeasured precondition" and must be measured by the unit before it lands.

## 1. Decision points, candidates, verdicts

| DP | Question | Candidates | Verdict |
|----|----------|-----------|---------|
| D1 | How do the two large side panels give real estate back? | A: user-resizable docked widths (seam handle + keyboard + double-click reset), clamped, persisted in `be.ui` · B: narrower fixed defaults, no control · C: auto-fit width from content · D: collapse-only (already ships) | **A ADOPTED** |
| D2 | How does the crowded layer panel get cheaper per layer? | A: density tightening of the existing bands (group margin, strip margin, row padding), BEYOND-9 strip kept on its own line · B: move the 3-state strip back into the row · C: hover/focus-only disclosure of the strip · D: user-toggled compact density mode | **A ADOPTED** (D deferred, B and C rejected) |
| D3 | How is title truncation fixed? | A: `title` + accessible name on the row label (full text always reachable) · B: wrap the label to two lines · C: the rename modal is enough | **A ADOPTED** |
| D4 | What verifies it? | A: a new always-on e2e spec that measures geometry in the real extension page + unit tests for the pure logic · B: extend the env-gated `panel_measure.spec.js` · C: unit only | **A ADOPTED** |
| D5 | How are these split across external Builders? | A: one unit per AC on disjoint files, dispatched sequentially into this one worktree · B: one mega-Builder for all three ACs · C: parallel Builders in the same worktree | **A ADOPTED** |
| D6 | How does the Manager discharge its OWN delivery criteria (metadata AC-1..AC-7)? | A: every delivery criterion names one command + count in `verification.md`, with `fleet_progress.jsonl` as the per-unit ledger and plan boxes flipped only on a run · B: a narrative `final_report.md` · C: let the e2e spec be the single gate | **A ADOPTED** |

Per-candidate detail and the rejection costs: `candidate_d1_panel_widths.md`,
`candidate_d2_layer_density.md`, `candidate_d3_truncation.md`, `candidate_d4_verification.md`,
`candidate_d5_builder_split.md`, `candidate_d6_manager_delivery.md`; scored matrix in
`evaluation_matrix.md`; rejection costs in `counterfactual_ledger.md`.

## 2. Derived acceptance criteria (what "panel real-estate" is delivered as)

The card states symptoms, so the Manager fixes them as four measurable criteria. Every one is
verified by a command + a count, never by reading code.

- **BEYOND-27/AC-1 (two large side panels).** Each docked panel's width is settable by the user
  through a visible, keyboard-reachable seam control, clamped to a declared min/max, and the choice
  survives a page reload through the `be.ui` store. Measured: width delta ≥ 48px from the default in
  a real page, restored after `page.reload()`, and both clamp ends enforced (an over-range request
  lands exactly on the clamp).
- **BEYOND-27/AC-2 (crowded layer panel).** Per-layer-group vertical cost drops by ≥ 8px at the
  default density with **zero** loss of controls: all 4 row buttons + the 3-segment visibility strip
  + the count badge still present and reachable, count asserted.
- **BEYOND-27/AC-3 (title truncation).** Every clipped row label exposes its full text: for every
  row whose label reports `scrollWidth > clientWidth`, `title === label` and the accessible name
  contains the label; 0 clipped rows without a title.
- **BEYOND-27/AC-4 (evidence).** An always-on e2e spec asserts AC-1..AC-3 (N passing, 0 failing),
  lint is clean, and the unit suite is green against the measured pre-existing baseline.

## 3. Seal

Six decision points, each deliberated with the rejected rivals and their costs recorded.
Verdicts: 6/6 ADOPTED (A in every case). D1–D5 sealed into `metadata.json`
(`acceptance_criteria.criteria` BEYOND-27/AC-1..AC-4) and `spec.md` §6.1; D6 seals the
evidence vehicle for this track's own delivery criteria (`metadata.json` AC-1..AC-7) and is
transcribed into `verification.md` §1 as one command + count per criterion.
