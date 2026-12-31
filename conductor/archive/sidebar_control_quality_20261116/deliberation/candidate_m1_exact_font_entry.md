# Candidate M1 — Exact font-size entry paired with a live slider

**Drafted from**: `spec.md` alone (the six mapped cells, the Astra consultation record, the
predecessor's delivered seams). This file does not contrast itself with a rival — the comparison
lives in `evaluation_matrix.md`.

## The mechanism

The SC-B2 "Adjust Font Size" flow currently rates `click_interaction_count = 3` — the worst of the
six mapped cells — and its `accessibility` cell is 2. Astra's mechanism 1: keep an editable numeric
value beside the font-size slider, synchronize both, update the sheet during adjustment (live
preview), and remove any separate Apply step **if one exists**. Coalesce a drag into one undo
operation.

## Which mapped cell it reaches

- **SC-B2.click_interaction_count 3 → 4 (potentially 5)**: exact entry eliminates repeated slider
  corrections; live preview removes a confirm/preview cycle if the current flow has one.
- It does NOT touch B1/H1/I2 click cells, B1.visual (capped at 5), or B3.time (capped at 5).
- Alone it moves the criterion 83.33 → 85.00 (26/30). **Necessary but not sufficient.**

## Precondition (falsifiable — Phase 1 measures it before anything is built)

Astra's own caveat, adopted verbatim: *"if the current control already reaches that value in one
operation, this proposal has no demonstrated click advantage."* Phase 1's B2 baseline probe must
show repeated slider corrections and/or a separate Apply/confirm step today. If it does not, M1's
expected movement is 0 and this candidate is inadmissible for AC-1 (it may still ship as an
accessibility improvement for the B2 accessibility=2 cell — but that is NOT this criterion's mapped
cell and must not be credited to AC-1).

## Implementation surface (to be verified in Phase 1 — Astra never saw js/controls.js)

Font-control construction/bindings in `js/controls.js` (the Appearance group of the LAYOUT tray per
the predecessor's grouping), the existing font styling and settings handler, the undo coalescing
path. Expected shape: an `<input type="number">` or contenteditable value beside the existing
slider, two-way sync, one `change` commit to the settings handler, drag coalesced to one undo step.

## Regression risk

Excessive reflow during live adjustment; invalid intermediate numbers; changed units/ranges
breaking the 38-case properties_panel certificate or the 64-case controls_panel certificate; noisy
undo history. Mitigation: clamp/validate on entry, commit on `change` not on every keystroke,
undo-coalesce the drag, and extend the certificates rather than weaken them.

## Measurement (the only admissible evidence)

Replay the UNCHANGED SC-B2 scenario including an exact non-default size. Compare complete
interaction sequences, correction attempts, elapsed time, and the final rendered value, on
identical fixtures/settings/viewport/starting tray state. Report keyboard input and dragging
separately. If the current control already reaches the value in one operation, claim NOTHING for
AC-1.
