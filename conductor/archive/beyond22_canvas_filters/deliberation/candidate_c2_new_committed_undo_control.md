# candidate_c2 — add a "Undo last filter change" control to the band

**Mechanism:** keep a one-level snapshot of `currentFilters` inside the filters block and add
`#be-undo-filters` (labelled `↶ Undo`, tooltip "Undo the last filter change") that restores it in the
sliders, the labels, the emitted chain and the store — four `saveFilter` writes, mirroring Reset
Filters' write shape.

**Why it is attractive:** the card says `Undo`, and a control literally labelled Undo makes the
parenthetical map 1:1 onto the surface. It is also genuinely useful: today the only way back from a
committed filter is Reset Filters, which is all-or-nothing and (by design) excludes hue.

**Why it is not taken:**
1. It is a new product affordance. No card in this audit group asks for it, and the group's verb is
   *shown* / *witnessed* / *demonstrated* — this Manager's own deliberation A rejects the redesign
   reading (a3) for the same reason.
2. The name collides with a control the panel already owns: `OUTPUT → Undo` (js/controls.js
   `refreshUndoControl`, "Undo the last change"). Two controls labelled Undo, one undoing layout and one
   undoing filters, in the same floating panel, is a naming defect this track would be creating while
   claiming to fix discoverability.
3. Cost lands on other tracks' assertions: the band's contents are pinned by
   `test/unit/ui_symmetry.test.js` (tier heights, `#be-reset-all-filters` in two audited lists) and
   `test/unit/reducible_panel.test.js` (band order/labels), and a new button needs its own tier
   decision to stay compliant with the panel's own AC-3/AC-4 rules.

**Recall condition:** recall it the moment a card asks for filter history or per-filter undo — the
snapshot machinery sketched here is the cheap half, and by then the naming problem should be solved at
the panel level (e.g. the tray control becomes "Undo layout change") rather than inside this band.
