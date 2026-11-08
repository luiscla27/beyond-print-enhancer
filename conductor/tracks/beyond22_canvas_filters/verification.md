# verification — M-22: Canvas Filters surface (BEYOND-22)

Every line below is a **command and a count**, not an inference from reading code. Instruments:

- `W` — `npx mocha test/browser_e2e/canvas_filters_surface.spec.js --timeout 900000`
- `U` — `npx mocha test/unit/encapsulation_debt/controls_panel.test.js`
- `L` — `npm run lint`
- `T` — `npm test` (runtime smoke + `mocha --recursive test/unit test/e2e test/manifest.test.js`)
- `E` — `npx mocha test/browser_e2e/color_picker.spec.js --timeout 900000` (the browser spec that owns
  the same picker; the panel-wide browser suite is the Orchestrator's integration gate)

## 1. RED before the fix — the falsification proof

`W` was written against the **untouched product** and run first, so its failures are measurements of
the product, not of the spec's wishes:

```
npx mocha test/browser_e2e/canvas_filters_surface.spec.js --timeout 900000
exit=5 · 2 passing, 5 failing (49 s)
```

| case | measured failure | verdict |
|------|------------------|---------|
| CARD-AC-1 | `per-row reset controls: 5 !== 4` | spec defect — every row carries `↺`, the hidden hue row included; the spec assumed four |
| CARD-AC-3 | `Continue closes the picker: true !== false` | spec defect — "open" was inferred from the node existing, not from `display` |
| CARD-AC-5 | `arranged store before reset: {contrast:40, greyscale:100, hue:120, saturate:100, sepia:70}` | spec defect — two of the four arranged values never reached the store (see below) |
| CARD-AC-6 | `an input-only move must not write the store: {…, sepia:70}` — `70 !== 0` | spec defect — same root cause |
| CARD-AC-7 | `picker's own greyscale slider must show the sheet's 0, not a defaulted 100 — ranges ["100"], label "Greyscale: 0%"` | **product defect** |

The AC-5/AC-6 store readings looked like product data loss and were not: `Storage.saveFilter` is an
async read-modify-write over the `GLOBAL` record and the spec fired four commits inside one tick, so a
later put clobbered an earlier key. The spec now commits one row at a time and waits for the store to
show it (`waitForStore`), which is also the cadence a user has. The concurrent-commit race it exposed
is **real, measured and outside this card** — `BEYOND-22-F3` in `final_report.md`.

The one failure that survived being re-measured correctly is the product defect this track fixes:

```
# with the sheet at greyscale 0 — store {greyscale: 0}, chain `none`:
#   Tint picker OPENS:  its own slider reads 100, its own label reads "Greyscale: 0%"  (they disagree)
#   DISMISS (the product's own revert path, revertPickerChanges):
#       panel "🌑 Greyscale: 100%", slider 100, documentElement `grayscale(100%)`, store still 0
```

Root cause, measured first and read second: `currentFilters.greyscale || 100` (0 → 100) at the
picker's snapshot/seeds in `js/controls.js`, and the picker's own slider + label seeded once at
**construction** instead of on open.

## 2. GREEN after the fix

```
npx mocha test/browser_e2e/canvas_filters_surface.spec.js --timeout 900000
exit=0 · 7 passing (1 min)
  ✔ CARD-AC-4 fresh-profile defaults in store, sliders, labels and chain (478 ms)
  ✔ CARD-AC-1 shown open: expanded head, inside the scrollport, five rows, eight controls (478 ms)
  ✔ CARD-AC-2 greyscale moves chain AND rendered sheet; 0 is the identity that keeps the text layer (2542 ms)
  ✔ CARD-AC-3 600 swatches; two of them rotate chain, label and rendered channels (3162 ms)
  ✔ CARD-AC-5 Reset Filters restores the four decoration defaults, hue untouched (3279 ms)
  ✔ CARD-AC-6 both commit doors persist and survive a reload (13465 ms)
  ✔ CARD-AC-7 dismissing a Tint preview restores the pre-open state exactly, writes nothing (2697 ms)
```

```
npx mocha test/unit/encapsulation_debt/controls_panel.test.js
64 passing (4 s)      # 63 before; +1 = the falsy-zero rule-pin
  ✔ BEYOND-22: a greyscale of 0 survives the picker's snapshot, its dismiss AND its Continue
```

## 3. What each criterion measured

Pixel figures are channel means over cropped PNG regions of the rendered sheet, from the probe run
recorded in `deliberation/candidates.md` §"The measured state".

| id | command + count |
|----|-----------------|
| CARD-AC-1 | `W` CARD-AC-1 green: band 359 px tall inside the 586 px scrollport after `scrollIntoView` (scrollTop 714), `aria-expanded="true"`, five labelled rows (`Hue Shift/Contrast/Saturate/Greyscale/Sepia`), 8 visible buttons = 5 `↺` + `Color Picker` + `Reset Filters` + the fold head; PNG artifact per case |
| CARD-AC-2 | `W` CARD-AC-2 green: chain `grayscale(100%)` → `grayscale(40%)` → `none`; full-page mean saturation 7.268 → 9.867 → 13.33 (grey off ⇒ colour back), band crop 3.28 → 8.608, and at 0 the chain is the identity that keeps the printed text layer |
| CARD-AC-3 | `W` CARD-AC-3 green: 600 swatches (60 hues × 10 saturations), `--be-hue-filter`/`--be-inv-hue-filter` = `hue-rotate(120deg)`/`-120deg` then `240deg`/`-240deg`, labels follow, mean RGB rotates with the chain (238.74,224.76,224.95 → 222.52,230.28,221.05 → 226.01,227.35,237.20) |
| CARD-AC-4 | `W` CARD-AC-4 green: fresh profile store `{contrast:100, greyscale:100, hue:0, saturate:100, sepia:0}`, sliders `0/100/100/100/0`, labels matching, chain `hue-rotate(0deg) contrast(100%) saturate(100%) grayscale(100%) sepia(0%)` |
| CARD-AC-5 | `W` CARD-AC-5 green: after committing contrast 40 / saturate 0 / greyscale 0 / sepia 70 and hue 120, `Reset Filters` writes `{contrast:100, saturate:100, greyscale:100, sepia:0}` and leaves `hue:120` — measured unchanged in store, slider and chain |
| CARD-AC-6 | `W` CARD-AC-6 green: slider `change` → `contrast:140` in the store; an `input`-only move → store `deepStrictEqual` unchanged; `Continue` → `hue:300, saturate:160`; after `page.reload()` + re-inject the store is `deepStrictEqual` to what it was and the sliders read 140/160 |
| CARD-AC-7 | `W` CARD-AC-7 green at greyscale 0 / saturate 0: dismiss → slider, label and chain restored exactly, store `deepStrictEqual` unchanged; per-row `↺` → contrast 100 in store and UI. `U` rule-pin green |
| AC-1 | `ls conductor/tracks/beyond22_canvas_filters/` → `metadata.json`, `spec.md`, `plan.md`, `verification.md`, `deliberation/` (16 files), `prompts/` |
| AC-2 | `conductor/tracks.md` §`beyond22_canvas_filters` carries the worktree + status; the earlier mis-targeted edit to the **beyond12** entry (M-22's status pasted into M-12's section) is reverted — `git diff HEAD` on that hunk is empty |
| AC-3 | `temp/fleet/fleet_progress.jsonl`: `wc -l` = 6, one JSON line per completed unit (§5) |
| AC-4 | budget polled from the manager's own telemetry + a YELLOW-triggered handoff generated FROM the log: §5 and `prompts/handoff_M-22_20261108T1140Z.md` |
| AC-5 | `L` + `T` + `E` — §4 |
| AC-6 | §3 is the measurement, §4 is the guard, `final_report.md` is the integration handoff |
| AC-7 | `git log --oneline a47f87a..HEAD` lists local commits only; no `git push` was run in this worktree |

## 4. Guard suite

```
npm run lint
37 check(s) passed, 0 violation(s) (border-SVG injection guard, AC-9)
SCRIPTS HYGIENE OK [root=C:\luiscla27\projects\dndbeyond-printenhance-beyond22]
  61 script(s) judged · 70 row(s) in TECH_DEBT_SCRIPTS.md
```

```
npm test
scripts runtime smoke: total: 68895 ms — 11/11 passed     (no repo mutation reported)
mocha: 2236 passing (1m), 31 failing
```

The 31 failures are **pre-existing at the base commit**, proven by re-running the failing files with
`js/controls.js` reverted to `a47f87a` and with it restored — identical counts both ways:

```
git checkout a47f87a -- js/controls.js
npx mocha test/unit/{border_assets,vendored_overlay,border_styles,sidebar_styles,
  byok_border_criteria_metrics,ui_ornament,feedback_lifecycle,e2e_plumbing_guard,
  activation_overlay_contract}.test.js                 → 59 passing, 30 failing
npx mocha test/e2e/extraction.test.js                   →  0 passing,  1 failing (10 s timeout)
git checkout HEAD -- js/controls.js                     → same 59 / 30, same 0 / 1
```

None of the 31 touches the filters surface, the panel band or the picker (the failing suites are
border assets, border/sidebar style injection, the vendored overlay, the activation-overlay contract
and the DOM-extraction integration timeout).

```
npx mocha test/browser_e2e/color_picker.spec.js --timeout 900000
exit=0 · 4 passing (2m)
  ✔ control panel exposes the Color Picker button and filter controls
  ✔ Color Picker opens the 2D grid (swatches + greyscale + Continue)
  ✔ choosing a swatch previews the hue and Continue closes the picker
  ✔ Reset All Filters restores default filter values
```

## 5. Log + budget

`temp/fleet/fleet_progress.jsonl` — one JSON line per completed unit, schema
`{agent, issue, ac, status, commands[{cmd,exit,counts}], token_state{used,soft,hard}, touched[]}`;
`wc -l` = 6 after this track's units (B1…B6).

Budget, measured from the manager's own session telemetry (`temp/fleet/manager_M-22.err:204`):

```
2026/11/08 11:20:35 INFO agent: absolute context budget tightened the maintenance boundary
  est_tokens=150525 effective_fold=150000 effective_hard=240000 budget_soft=150000 budget_hard=240000
```

150 525 est-tokens = 100.4 % of soft, 62.7 % of hard ⇒ the Manager's own lane is **YELLOW**
(≥ 120 000, i.e. 80 % of soft). The protocol's YELLOW action was executed rather than simulated: the
handoff MD `prompts/handoff_M-22_20261108T1140Z.md` was generated **from the log** (work completed /
failing criteria / executable next steps / token state / environment). RED is classified in the same
handoff's rehearsal table (≥ 240 000 ⇒ `RED-INTERRUPT`, fleet paused) — it was not lived, and the
report says so.

## 6. Honest gaps

- `F1` — a **committed** non-default filter value has no undo: `js/undo.js` stores `scanLayout()`
  snapshots, not the `chrome.storage` filter record. Measured while writing CARD-AC-7's design
  (`deliberation/candidate_c3_layout_undo_stack_carries_filters.md`); BEYOND-23 / M-23 owns the stack.
- `F2` — the band starts 714 px below the panel's first frame at 1280 × 720: witnessed by CARD-AC-1,
  not moved (BEYOND-27 / M-27 owns panel real estate).
- `F3` — two `saveFilter` commits in the same tick can lose one key (read-modify-write over the
  `GLOBAL` record, `js/storage.js:236`): measured, filed, BEYOND-12 owns the record.
- `F4` — the picker's 600 swatch previews are painted once, at construction: measured with the sheet
  at greyscale 60, the first swatch still paints `hue-rotate(0deg) saturate(0%) grayscale(0%)`
  (`temp/b22_probe/probe_f4_swatches.spec.js`, 1 passing).
