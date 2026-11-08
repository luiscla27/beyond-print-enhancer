# final_report — M-22: Canvas Filters surface (BEYOND-22)

**Verdict: integration-ready.** The card's six words — *greyscale / hue / defaults / reset / Apply /
Undo* — are each a measured browser case, and the one product defect the measurement falsified is
fixed, with a red run kept as its proof. Two commits carry the work; nothing was pushed.

## What the card asked for, and what is now true

| card word | criterion | measurement |
|-----------|-----------|-------------|
| shown open | CARD-AC-1 | band 359 px inside a 586 px scrollport, `aria-expanded="true"`, five labelled rows, 8 visible controls (5 `↺` + Color Picker + Reset Filters + fold head) |
| greyscale | CARD-AC-2 | chain `grayscale(100%)`→`grayscale(40%)`→`none` **and** full-page mean saturation 7.268→9.867→13.33; at 0 the identity chain keeps the printed text layer |
| hue | CARD-AC-3 | 600 swatches; two picked swatches set `hue-rotate(120deg)`/`-120deg` and `240deg`/`-240deg`, labels follow, mean RGB rotates with the chain |
| defaults | CARD-AC-4 | fresh profile store `{hue 0, contrast 100, saturate 100, greyscale 100, sepia 0}` in store, sliders, labels and chain |
| reset | CARD-AC-5 | `Reset Filters` writes the four decoration defaults and leaves `hue:120` alone — store, slider and chain agree |
| Apply | CARD-AC-6 | slider `change` → store; `input`-only move → store byte-identical; `Continue` → store; all still there after a reload |
| Undo | CARD-AC-7 | dismissing a Tint preview restores slider, label and chain exactly and writes nothing — **including at greyscale 0 / saturate 0**, the regime that used to break it |

Instrument: `test/browser_e2e/canvas_filters_surface.spec.js` (`npm run test:e2e:filters`), a real
Chromium page with the unpacked extension, the demo sheet, and the store read through the existing
isolated-world probe. **7 passing**, against **2 passing / 5 failing** before the fix.

## The defect the witness found

`js/controls.js` read a deliberate greyscale of 0 as "no setting" (`currentFilters.greyscale || 100`),
and the Tint picker's own slider and label were seeded once at **construction** rather than on open.
Measured consequence: with the sheet at greyscale 0 (store 0, chain `none`), opening the picker showed
its slider at 100 beside a label saying 0 %, and **dismissing** it — the product's own revert path —
left the panel at 100 %, the root at `grayscale(100%)` and the store at 0. The sheet changed, the UI
and the store disagreed. Fixed by `filterValue(value, fallback)` ("0 is a value, absent is not", the
same rule `js/filters.js` already states) plus the picker's snapshot, seeds, slider and label all
captured at the one moment the surface opens. Pinned by a jsdom case so the browser spec is not the
only thing standing between the product and a regression.

The fix also closes a latent persistence bug the same line caused: Continue seeded `selectedGreyscale`
at construction, so it would have **written** 100 over a stored 0.

## Guard results (exact)

```
npm run lint                     37 checks / 0 violations · SCRIPTS HYGIENE OK
npm test                         smoke 11/11 (68895 ms) · mocha 2236 passing / 31 failing
npx mocha …canvas_filters…       7 passing (exit 0)          [was 2/5 red]
npx mocha …controls_panel.test   64 passing (exit 0)         [63 before]
npx mocha …color_picker.spec     4 passing (exit 0)
```

All 31 `npm test` failures are **pre-existing at the base commit** — re-measured with `js/controls.js`
reverted to `a47f87a` and restored, identical counts both ways (59/30 on the nine unit files, 0/1 on
`test/e2e/extraction.test.js`), and none touches the filters surface, the band or the picker. They are
border assets, border/sidebar style injection, the vendored overlay, the activation-overlay contract
and a DOM-extraction timeout.

## Budget

YELLOW was not simulated — it was lived. The Manager's own session telemetry records
`est_tokens=150525` (`temp/fleet/manager_M-22.err:204`) against lane `fleet-manager` soft 150 000 /
hard 240 000, i.e. 100.4 % of soft / 62.7 % of hard ⇒ **YELLOW**. The protocol's YELLOW action was
executed: the handoff MD `prompts/handoff_M-22_20261108T1140Z.md` was generated **from the log**
(work completed / criteria still open / executable next steps / token state / environment), and its
Token State section rehearses the RED classification arithmetically. RED itself was not lived, and
this report does not claim it was.

`temp/fleet/fleet_progress.jsonl` carries one JSON line per unit (`wc -l` = 6) with the
`commands[{cmd,exit,counts}]` and `touched[]` the integration queue reads. Lanes remain
`calibrated: false`; this run is the first telemetry sample for the calibration that was scheduled
after the first fleet run.

## Commits (local only)

```
38877a0 test(beyond22): witness spec + falsy-zero rule-pin for the Canvas Filters surface
435f658 fix(beyond22): a greyscale/saturate of 0 is a value, not "unset"
<docs>  docs(beyond22): track docs — deliberation, verification, handoff, final report
```

No `git push` was run in this worktree; the base is `master_nov04` = `a47f87a` and the commits are
detached-HEAD local work, ready for the Orchestrator's collision-ordered integration
(`js/controls.js` collides with BEYOND-20/23/27; `package.json` with every track that adds a
`test:e2e:*` script — both are one-line additions).

## Integration steps for the Orchestrator

1. Integrate `js/controls.js` **after** BEYOND-20/23/27's edits to the same file; the hunk is
   additive (one helper + five read swaps + six lines in the picker's open branch).
2. Re-run `npm run test:e2e:filters` (expect 7 passing) and
   `npx mocha test/unit/encapsulation_debt/controls_panel.test.js` (expect 64 passing).
3. File the follow-ups below on YouTrack; none is this card's, and none is a regression from it.

## Follow-ups (measured, not fixed here)

- **`BEYOND-22-F1`** — a *committed* non-default filter value has no undo: `js/undo.js` stores
  `scanLayout()` snapshots, not the filter record. Owner: BEYOND-23 / M-23.
- **`BEYOND-22-F2`** — the CANVAS FILTERS band starts 714 px below the panel's first frame at
  1280 × 720 (it needs a scroll to be seen). Owner: BEYOND-27 / M-27 (panel real estate).
- **`BEYOND-22-F3`** — two `Storage.saveFilter` commits inside one tick can lose one key: the call is
  an unserialised read-modify-write over the `GLOBAL` record (`js/storage.js:236`), so the later put
  clobbers the earlier key. Found while de-flaking the witness (four commits in one tick produced
  `{contrast:40, greyscale:100, …, sepia:70}` instead of the four values just set). Owner: BEYOND-12 /
  M-12 — the record's write path. Real for a user who drags two sliders within the same tick.
- **`BEYOND-22-F4`** — the picker's 600 swatch previews are painted once at construction: with the
  sheet at greyscale 60 the first swatch still paints `hue-rotate(0deg) saturate(0%) grayscale(0%)`
  (`temp/b22_probe/probe_f4_swatches.spec.js`, 1 passing). Cosmetic preview staleness.
