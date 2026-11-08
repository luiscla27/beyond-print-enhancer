# candidate_c3 — make the layout undo stack carry filter state

**Mechanism:** extend the undo record in `js/undo.js` so each push also captures the filter record, and
`applyUndo` restores both — the layout through the existing path and the filters through
`Storage.saveFilter` + `applyGlobalFilters`. Then `OUTPUT → Undo` covers a filter change, and the
card's `Apply/Undo` becomes true without a new control.

**Why it is attractive:** it uses the undo affordance the product already has, it needs no new UI, and
it makes the two half-undo systems agree.

**Why it is not taken:**
1. It changes the meaning of every existing undo record. `pushUndo` is called from 22 sites across
   `js/controls.js`, `js/dnd.js`, `js/layout_apply.js`, `js/dom/layer_manager.js` and others; making
   each of them also restore a global preference means undoing a *drag* would revert a filter the user
   changed afterwards. That is a worse behaviour than the gap it closes.
2. It walks straight into BEYOND-23 (undo stack depth/history, M-23's worktree), which is measuring and
   changing exactly this stack. Two Managers editing `js/undo.js` in the same integration round is the
   fleet's stated collision hazard, and this track has no mandate over that file.
3. The mutation-class vocabulary (`MUTATION_CLASSES`) is guarded by an extractor
   (`scripts/inventory_mutation_tags.py`) and a unit case that asserts the map matches the extractor's
   output; a new "filter" class would have to be declared and re-extracted to keep that guard honest —
   real work, in the wrong track.

**Recall condition:** recall if BEYOND-23 lands a record shape that already carries global prefs, or if
a card explicitly asks that Ctrl+Z undo a filter change. Until then the honest statement is: filters
are persisted preferences, not layout mutations, and the layout stack is not the place for them.
