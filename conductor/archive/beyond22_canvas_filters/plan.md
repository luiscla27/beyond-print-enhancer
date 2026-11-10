# plan — M-22: Canvas Filters surface (BEYOND-22)

Verification vehicles are named per step. Every claim in `verification.md` is a **command + a count**,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

Instruments used below:

- `W` — `npx mocha test/browser_e2e/canvas_filters_surface.spec.js --timeout 900000`
- `U` — `npx mocha test/unit/encapsulation_debt/controls_panel.test.js` (the falsy-zero rule-pin lives
  in the "canvas filters band" section)
- `L` — `npm run lint`
- `T` — `npm test` (smoke + `mocha --recursive test/unit test/e2e test/manifest.test.js`)
- `E` — `npx mocha test/browser_e2e/color_picker.spec.js --timeout 900000` (targeted; the whole
  browser suite is the Orchestrator's integration gate — see `final_report.md` §Integration)

## Phase 0 — Deliberation

- [x] 0.1 Four decisions deliberated before implementation, candidates written first, verdicts +
      counterfactual ledger sealed: `deliberation/candidates.md`, ten `candidate_*.md`,
      `evaluation_matrix.md`, `counterfactual_ledger.md`
- [x] 0.2 Single-answer decisions recorded as inadmissible rather than padded with straw rivals
      (`deliberation/candidates.md` §"Inadmissible single-answer decisions")

## Phase 1 — Manager Setup

- [x] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/beyond22_canvas_filters/`
- [x] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
- [x] 1.3 Register this track in the worktree's `conductor/tracks.md`
- [x] 1.4 Seal the seven `CARD-*` criteria against measured pixels (probe run recorded in
      `deliberation/candidates.md` §"The measured state")

## Phase 2 — Per-AC unit map (execution)

Each unit is a commit; each appends one JSON line to `fleet_progress.jsonl`.

| unit | card / manager criteria | deliverable | instrument | status |
|------|------------------------|-------------|-----------|--------|
| B1 | CARD-AC-1 … CARD-AC-6 | `test/browser_e2e/canvas_filters_surface.spec.js` + `test:e2e:filters` npm script + PNG artifacts | W (`2 passing / 5 failing` red first) | [x] landed `38877a0` |
| B2 | CARD-AC-7 | falsy-zero fix in `js/controls.js` (one helper, five reads, the picker's own slider + label re-synced on open) | W (`7 passing`) | [x] landed `435f658` |
| B3 | CARD-AC-7 (rule-pin) | unit case in `test/unit/encapsulation_debt/controls_panel.test.js` | U (`64 passing`) | [x] landed with B1 |
| B4 | AC-3 | `fleet_progress.jsonl` lines (one per unit) | `wc -l` = 6 | [x] |
| B5 | AC-4 | budget poll + handoff protocol exercised (YELLOW lived on the Manager lane) | handoff MD + telemetry line | [x] |
| B6 | AC-5, AC-6 | guard suite + `verification.md` | L, T, E | [x] |

## Phase 3 — Integration readiness

- [x] 3.1 `W` green (7 cases), and RED before the fix — the red run kept as the falsification proof
- [x] 3.2 `U` green (rule-pin added, pre-existing cases unedited)
- [x] 3.3 `L` green
- [x] 3.4 `T` green apart from the **31 pre-existing failures**, each re-measured at base `a47f87a`
      with `js/controls.js` reverted and restored (`verification.md` §4)
- [x] 3.5 `E` — the spec that owns the same picker re-run green (4 passing); the whole browser suite is
      left to the Orchestrator's integration gate by design
- [x] 3.6 All ACs measured (command + count) in `verification.md`
- [x] 3.7 Local commits only; worktree ready for collision-ordered integration
      (`js/controls.js` collision with BEYOND-20/23/27 declared)

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)

## Open follow-ups (recorded, not silently dropped)

- `BEYOND-22-F1` — no undo for a *committed* non-default filter value (measured; see
  `deliberation/candidate_c1_surface_revert_paths.md`). BEYOND-23 / M-23 owns the stack.
- `BEYOND-22-F2` — the band starts 714 px below the panel scrollport's first frame at 1280 × 720
  (measured). Panel real-estate is BEYOND-27 / M-27; witnessed here, not moved.
- `BEYOND-22-F3` — two `Storage.saveFilter` commits in the same tick can lose one key: the call is a
  read-modify-write over the `GLOBAL` record (`js/storage.js:236`). Measured while de-flaking `W`
  (`verification.md` §1); BEYOND-12 / M-12 owns the record.
- `BEYOND-22-F4` — the picker's 600 swatch previews are painted once at construction; with the sheet
  at greyscale 60 the first swatch still paints `grayscale(0%)` (measured,
  `temp/b22_probe/probe_f4_swatches.spec.js`).
