# Phase 2 Evidence Method — zero_click_preview_improvement_20261103

**Track ID**: `zero_click_preview_improvement_20261103` · **Date**: 2026-11-05 · **Phase**: 2 (Measured Premise)

## What this phase delivers

The gate's rate is now **measured** from a 10-sheet representative set instead of inferred from an
SC-A2 proxy, and the artifact that measures it refuses to score captures it cannot prove came from
the product.

| Evidence | Rate | Consequence |
|---|---|---|
| `temp/ux_matrix/evidence_current.json` (SC-A2 proxy) | 0.886 | 85-94% band → cap **84** |
| `temp/ux_matrix/zero_click_gate_evidence.json` (measured, 10 sheets) | **1.0** | ≥95% band → cap **100** |

Produced by `node scripts/measure_zero_click.js`. Re-derivable by any fresh session with a browser and
network access to `dndbeyond.com`; no manual number entry anywhere in the path.

## Correction: the Phase 1 evidence was not a measurement

Phase 1 ("Phase 1 complete — built reproducible measurement artifact", commit `ceb33c0`) recorded
**rate 1.0 from 7 sheets** and fed a cap of 100. That evidence is **invalid**, and the reason matters
more than the number:

- Every one of its seven rows says `pages: 1` and `text_ops: 237-305` — including a level-20 rogue
  with 12 feats.
- MEASURED 2026-11-05 (`temp/zero_click/noprobe/noprobe.json`, same sheet, same session, both legs
  printed the same way):
  - **without** the extension injected: 1 page, 271 text items, 2,842,749 B
  - **with** the extension injected: 4 pages, 10,113 chars, 8,878,039 B
- The committed `temp/zero_click/demo.pdf` is 2,842,749 B and its evidence row reports 271 text
  operators. **The "measurement" is the un-injected capture.**

The old artifact booted a page, then navigated it to each sheet URL and printed after a fixed 3 s
wait (`git show ceb33c0:scripts/measure_zero_click.js:150-165`). A fresh navigation carries no
injection — the extension's print stylesheet was never in force — so it measured a browser tab with no
product in it and classified the result as a pass. A rate computed over 7 captures of the wrong
document is not a proxy for the right one; it is a different quantity.

**Disposition.** `conductor/tracks/zero_click_preview_improvement_20261103/phase1_extraction.md` keeps
its record and now carries a correction notice at the top. The Phase-1 claim that AC-1/AC-2 were "MET
(on demo sheet)" is withdrawn: the demo sheet's real rate was never measured in Phase 1.

## Method (what the artifact actually does)

1. **Injection is asserted.** `reinject()` runs the same production file list a toolbar click runs
   (`js/background.js`'s `files` array, via the harness), retried up to three times because the MV3
   service worker may still be starting on the first sheet of a cold context. The enhanced layer
   (`#print-layout-wrapper, #print-enhance-sections-layer, #print-enhance-shapes-layer`) must be
   present before printing; if it is not, the sheet fails with `extension_not_injected` and no other
   rule is evaluated — geometry of an un-injected tab describes the host, not the product.
2. **Completeness is measured.** Printed characters (pdf.js text items in the produced PDF) are
   compared with the sheet's own on-screen text. Threshold **0.30**, calibrated from measurement:
   the injected floor across the set is 0.396 and the un-injected signature is 0.175. The first
   version of this rule used 0.50 and produced a false failure on a correct capture
   (sheet 146810516, 10,358 chars / 26,161 DOM chars = 0.396) — the spread above the floor is tab and
   panel text the print layout legitimately never covers, which is why the threshold is a floor and
   not a target.
3. **Repeatability is measured.** Three prints of the same sheet from three fresh pages produced
   identical output (`temp/zero_click/repeat/repeat.json`): 4 pages, 10,113 chars, text items
   `[452, 418, 762, 183]`, 8,878,039 B — chars spread **0.0%**, and a 5 s extra settle wait changed
   nothing. The rate is therefore not timing noise.
4. **Page geometry is checked per page**: ink coverage floor (0.15%), ink box inside the page box
   (±0.5 pt tolerance, because the rasteriser reports pixel-derived edges), and a text-layer check
   whose rule is the one below.
5. **Chrome is measured as a CONTROL, not assumed.** The tool's five surfaces are asserted to be on
   screen first (`boot toast`, `first-run card`, `panel output tray`, `properties panel`,
   `page separator` — MEASURED present 5/5 on every sheet). If none is on screen the sheet reports
   `chrome_control_vacuous`: "the UI did not print" is worthless when the UI was never up.
6. **Paper size is checked against the request, not against a hardcoded Letter.** The product pins
   `@page { size: letter portrait }` (`js/print_styles.js:1766`), and the matrix asks for multiple
   paper sizes, so the honest question is what comes out per request. MEASURED: Letter 612×792,
   A4 596×842, Legal 612×1008 — all three carry the same content (chars drift 0.0000 / 0.0002 /
   0.0000) over the same 4 pages.
7. **Margins are measured, because the product makes a claim about them.** `js/controls.js` tells the
   user "Margins — you do not need to set these". Four dialog margins (0, 1in, 0.5in, 25mm) produce
   **one** signature — 1 distinct of 4 — so the claim holds.

## The trailing decoration page (measured, recorded, not scored)

Seven of the ten sheets print a final page with **no text operators** and **2.7% ink against a 7-20%
median text page** (share 0.24-0.27). What it is, measured rather than guessed:

- Its ink is a section border fragment: 4 image operators painting frame strips 1474×1423 /
  1474×3302 / 1002×1405 / 1002×3302 device pixels, occupying rows 0-341 pt of a 792 pt page, with no
  chroma (`maxChroma 0`) — not character content, which prints as text.
- **No content is lost.** On the worst-affected sheet (146810516, the lowest printed/DOM ratio at
  0.396) every section's text was probe-word matched against the printed pages: 0 of 12 sections fell
  below 50% presence, and the sheet's largest section (13,341 chars, "Features and Traits") had 11 of
  12 probe words on paper (`temp/zero_click/sections/146810516-sections.json`).
- It is not the product's paint: hiding every element the product owns does not remove it — the
  output becomes six blank-but-for-decoration pages (`temp/zero_click/owner/owner.json`).
- The repository's own print gate already accepts this shape:
  `test/browser_e2e/print_output_audit.spec.js:210` asserts `facts.pages === 4` for the demo sheet.

**Classification.** It is recorded per sheet as the observation `trailing_decoration_page` and counted
in `observation_inventory` — never in `defect_inventory`, so it cannot move the rate. The distinction
is implemented in one place (`classifyBlockingDefects`) and is falsified both ways in
`test/unit/zero_click_classifier.test.js`: a light textless page is an observation, a textless page
with the ink load of a text page is the blocking defect `text_rasterized`.

**Why it is not silently ignored.** A reviewer reading the evidence sees
`observation_inventory: {"trailing_decoration_page": 7}` and the per-sheet detail with the numbers
behind it. The alternative — scoring it as a defect — would report a 30% rate and a cap of 49 for a
product that loses no content, contradicting a print gate this repository already runs green.

## Representative set (10 sheets, 7 character types)

Every `facts` block was read from the character payload, and `node scripts/measure_zero_click.js
--verify-facts` re-checks all ten against `character-service.dndbeyond.com` (currently: all match).

| Type | Sheet | Payload facts |
|---|---|---|
| baseline | 151911403 | L6 Druid5/Fighter1, 36 items, 11 spells |
| low_level | 168588918 | L1 Druid1, 17 items, 0 spells |
| high_level | 168539111 | L20 Rogue20, 18 items, 0 spells, homebrew race |
| spell_heavy_caster | 144328058 | L18 Wizard18, 34 items, 58 spells |
| multiclass | 146810516 | L20 Fighter4/Warlock12/Bard4, 25 spells |
| inventory_heavy | 165000190 | L4 Barbarian4, 39 items (largest found) |
| custom_content | 168588803 | L6 Paladin6, homebrew RACE ("Dreamer") |
| custom_content | 151911467 | L4 Paladin4, custom sense declared |
| mid_level | 86096113 | L1 Wizard1, 14 items, 11 spells |
| multiclass_caster | 111778772 | L7 Wizard2/Warlock5, 29 spells |

Sourced by probing 2,200 candidate ids against the character service (137 parseable) and bucketing
them by the facts the labels claim — not by typing descriptions. Two "custom content" sheets are
included because homebrew is expressible two ways (a homebrew race definition, and a per-character
custom sense), and one row per way is more honest than one row claiming to cover both.

## Result

- Sheets: 10 / 10 pass. **Rate 1.0 → ≥95% band → cap 100.**
- Blocking defects: none.
- Observations: `trailing_decoration_page` ×7 (see above).
- Structural legs: paper sizes 3/3 pass; margin override holds (1 distinct signature of 4).

## Limits of this evidence (stated so the next session does not over-read it)

1. **`run.py` is not in this tree.** `vendor/.reasonix/skills/ux-scoring-matrix/` is absent (the
   vendored overlay is not materialised here), so the cap arithmetic could not be re-executed in this
   session. The mapping 0.886 → 84 and 1.0 → 100 is taken from `metadata.json`'s recorded thresholds,
   which a previous session verified by running `run.py`. **A session with the skill present must
   re-run `run.py score --evidence temp/ux_matrix/zero_click_gate_evidence.json` to confirm
   `gate_caps.zero_click == 100` before AC-2 is claimed closed.**
2. **The criteria ratings in the gate evidence are carried over unchanged** from
   `evidence_current.json` by the artifact, deliberately: this track measures the GATE. The
   ceiling-effect correction from Phase 0 still stands — `raw + penalties = 77.92` is below the old
   84 cap, so lifting the cap to 100 does not by itself raise the final score. It unblocks future
   criterion work instead.
3. **The measurement dials the live site.** A sheet can be edited or deleted by its owner; a run
   whose sheet 404s reports a `measurement_error` defect, which fails the sheet rather than silently
   shrinking the denominator.
4. **The rate is 10 sheets, not 8 representative users.** The matrix's `recommended_evidence` also
   names usability-study inputs; this artifact answers the sheet half only.

## Re-running it

```
node scripts/measure_zero_click.js                # all 10 sheets + 3 paper sizes + 4 margin legs
node scripts/measure_zero_click.js 151911403      # a subset (writes detailed but NOT the gate file)
node scripts/measure_zero_click.js --verify-facts # re-check the set's labels against the payloads
npx mocha test/unit/zero_click_classifier.test.js # the classifier's own falsification suite
```

The gate evidence file is only written on a full run: a subset rate is not the gate's rate, and the
artifact refuses to overwrite a complete measurement with a partial one.
