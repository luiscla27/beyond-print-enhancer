# candidate_a_hc_token_set_block.md — a second full token set plus a `body.hc-mode` override block

**Mechanism:** add nine `hc*` values to `TOKENS` in `js/ui_theme.js` and emit a `body.hc-mode { … }`
block at the END of `THEME_CSS` (`js/ui_theme.js`) whose selector lists restate the sheet's own
`color:` declarations with HC values, flatten the four chrome grounds onto `groundPanel`, and lift the
gold hairlines. The mode is switched by a class on `<body>`, so a click can drive it and the print
path can read the same state.

**Decision-bearing difference:** the HC palette is applied by RESTATING the emitted component rules
rather than by re-declaring custom properties. This is not a style preference — it is forced by how
this sheet is built. `THEME_CSS` interpolates `${TOKENS.x}` at module-evaluation time, so the emitted
rules carry literal hexes, not `var(--be-*)` references. A block that only re-declared `--be-*` under
`body.hc-mode` would therefore change nothing on screen while looking correct in the source.

## Why it is admissible at all

Three hard constraints in `test/unit/ui_theme.test.js` decide the shape, and they are checked, not
assumed:

1. The suite pins the FIRST `:root` block exactly, so HC variables cannot be declared there.
2. The suite forbids any hex outside `TOKENS`, so a hand-written `#FFFFFF` inside the CSS string is a
   red test rather than a shortcut.
3. `TOKENS` is pinned key-for-key against `EXPECTED_TOKENS`, so adding `hc*` keys requires editing the
   test in the SAME commit — which is why plan step 1.6 exists.

## Cost accepted

The override block has to shadow the base sheet: 95 `color:` declarations across nine token families,
enumerated from the emitted CSS rather than from memory. That is a long block whose entries can drift
from the component rules they shadow.

**Mitigation (why the cost is affordable):** specificity is total here — `body.hc-mode <sel>` always
outranks the bare component selector — and the drift is measured rather than trusted:
`scripts/high_contrast_gcontrast.js` reads `getComputedStyle` for all 41 pairs in a real Chromium
with the class on. A base rule that later gains `!important` and outranks this block turns the gate
RED instead of silently shipping a sub-4.5:1 pair.

## Evidence it works

- Rendered proof: `temp/visual_logs/beyond11_gcontrast/report.json` — 41 pairs, minimum 6.41:1, 39 of
  41 clearing AAA.
- Design instrument that picked the values: `temp/be11_probe/hc_design.py`.
- Behavioural proof: `test/browser_e2e/high_contrast_accessibility.spec.js`.
