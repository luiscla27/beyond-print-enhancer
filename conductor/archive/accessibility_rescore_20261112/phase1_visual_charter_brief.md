# Phase 1 Visual Charter — accessibility_rescore_20261112 (Cluster A: Contrast / SC-H3)

**Charter**: visual — review of the ACTUAL PIXELS (mandatory because Phase 1 touched theme
pixels). **You are always hard to please**: a criterion is MET only if you can see it satisfied in
the frame; a claim not backed by pixels is NOT MET.

## The image

`hc_phase1_charter_collage.png` (2572x5268) contains three stacked panels built from the
G-CONTRAST gate's own captures (`temp/visual_logs/beyond11_gcontrast/chrome_base.png`,
`chrome_hc.png`):

1. **Left panel** — "STANDARD MODE (base tokens)": the extension's chrome column as rendered in
   the DEFAULT mode the operator sees.
2. **Right panel** — "HIGH-CONTRAST MODE (.hc-mode on)": the same column with HC mode active.
3. **Bottom panel** — "3x ZOOM of the standard-mode chrome column": the left/top chrome column
   at 3x so the glyph inks on the six lifted surfaces are resolvable.

## What Phase 1 changed (the pixels under test)

Six standard-mode chrome surfaces previously painted ink from two sub-AA dim token families
(taupeFaint 2.31–4.19:1 as ink; emberDim 2.71:1 as ink). Phase 1 lifted them to the AA-clearing
ink tokens (taupe / ember), and added two hover rules. The six surfaces:

- `#be-ctl-collapse` — header collapse button glyph
- `#be-ctl-off` — header "off" toggle glyph
- `.be-ctl-fold-caret` — the fold caret triangle
- `.be-filters-container button` — filter-row button glyphs
- `.be-layer-panel-header button` — layer panel header button glyphs
- `.be-layer-controls button[data-state="locked"]` — locked-layer control glyph
- (plus the error-family pair: `.be-layer-controls button[data-state="off"|"hidden"]` and
  `.be-feedback-error .be-feedback-dismiss`, now ember instead of emberDim)

## Acceptance criteria (judge each in the frame pixels)

- **V-1 (legibility of the six lifted surfaces, standard mode)**: In the LEFT panel and the 3x
  ZOOM panel, the glyph ink on the six chrome surfaces above is clearly visible against its
  ground — no ghosted, washed-out, or near-invisible glyphs. A glyph that you could not read at
  normal viewing distance is a defect: mark NOT MET and name the surface.
- **V-2 (no ghosting / no artifact)**: The lifted surfaces show no rendering artifact introduced
  by the change — no double-painted glyph, no color bleed into adjacent chrome, no missing
  glyph. The change was ink-only (color values), so geometry must be intact.
- **V-3 (mode distinctness preserved)**: The RIGHT (HC) panel is visibly different from the LEFT
  (standard) panel — different ink/ground families, clearly higher contrast. HC mode must still
  do real work; if the two panels look like the same palette, mark NOT MET.
- **V-4 (geometry unchanged)**: Between the LEFT and RIGHT panels, the chrome layout is
  IDENTICAL — same columns, same rows, same control positions, no reflow, no clipping, no
  shifted elements. The phase was an ink lift only; any layout difference between the two panels
  is a regression: mark NOT MET and name the region.
- **V-5 (hover surfaces remain in their state family)**: Where the zoom resolves the off/hidden
  layer controls and the error-toast dismiss area, those controls remain readable as their state
  (error/off family ember inks, not a gold or neutral hover wash that erases the state reading).

## What you must NOT do

- No OCR / text extraction / label reading. Spatial and visual assertions only.
- No numeric contrast benchmarking (the G-CONTRAST gate owns ratios; you own pixels).
- Do not raise a criterion to MET because the phase's own documents claim it. Only the frame
  counts.

## Answer format (verbatim, one line per criterion, then stop)

CRITERION V-1: MET | NOT MET - <one-line pixel justification>
CRITERION V-2: MET | NOT MET - <one-line pixel justification>
CRITERION V-3: MET | NOT MET - <one-line pixel justification>
CRITERION V-4: MET | NOT MET - <one-line pixel justification>
CRITERION V-5: MET | NOT MET - <one-line pixel justification>

**Position:** agree | extend | alternative | reject
**Blocking fact:** <the single fact that would block phase close, or "none">
**Would change my position if:** <the artifact/measurement that would flip a NOT MET to MET>
