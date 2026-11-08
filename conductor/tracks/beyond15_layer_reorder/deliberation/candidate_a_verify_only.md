# Candidate A — VERIFY-ONLY CERTIFICATION: measure the shipped AC-6 mechanism, change no product code

*(Drafted in isolation, before reading candidates B and C.)*

**Mechanism:** The card's substance (`ux_quick_wins_20261025` Phase 5, AC-6 / BEYOND-15) is already in
this worktree's tree: `js/dom/layer_manager.js` carries the keyboard alternative
(`reorderLayerByKeyboard`, the row `keydown` delegation at :827, `getRowAfterGroup` midpoint geometry
at :1036) and `js/ui_theme.js` carries the polish (`.be-layer-group` 140ms opacity ramp,
`.be-layer-row` 140ms background/border settle). So the delivery is a CERTIFICATION pass: run the
owning e2e spec (`test/browser_e2e/layer_reorder_keyboard.spec.js`), the unit composite and lint in
THIS worktree, record every count verbatim, and add no product edit. A residual the run exposes is
written up as a follow-up with its measurement, never silently fixed.

**Decision-bearing difference:** it treats "delivered" as *measured and reproducible*, not as *newly
authored* — the acceptance question is "is the smoother reorder true here, proven by a command", not
"can more polish be written".

**Critical assumption:** the shipped mechanism is genuinely in the tree at HEAD (not merely described
in `CHANGELOG.md`) and its own spec is honest — i.e. it drives the real `keydown` path rather than
calling `reorderLayerByKeyboard` directly. Both are checkable by reading the spec's own cases and by
the probe surface it names.

**Fastest falsifier:** the owning browser e2e spec — `test/browser_e2e/layer_reorder_keyboard.spec.js`
under mocha; a red case, or a spec whose cases bypass the row handler, falsifies "the mechanism is
delivered".

**Primary failure mode:** the certification passes while the CARD's actual complaint (SC-C3 scored
2.9, "smoother wanted") is untouched — a green suite that answers "does it reorder" and never "is it
smoother". The honest price: the residual must be recorded as residual, not converted into a pass.

**Requirements covered:** REQ-1 (every claim is a command + a count), REQ-2 (zero product risk — the
tree stays integration-ready), REQ-4 (local-only), REQ-6 (environment truth), REQ-7 (no writes outside
this worktree).

**Requirements NOT covered:** REQ-3 in the strong reading (it proves the smoothness mechanisms exist
and are measured; it does not move a UX score, and no instrument in this repo re-scores one), REQ-5
(budget observability is orthogonal to a verify-only pass — the JSONL contract and the YELLOW/RED
derivation have to be built whoever implements).
