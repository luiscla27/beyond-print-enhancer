# Visual charter brief — Cluster B drop targeting, frame 3 of 3: CLEANUP STATES

You are ONE of three phase-closing consultants. Your charter is the **visual** one: judge the ACTUAL
PIXELS of the two attached crops. You are hard to please; a verdict changes ONLY when the stated
criteria are met in the pixels.

## What the two crops are

Both crops are the SAME 256x208 region of the real demo sheet in the same real Chromium run of the
unpacked extension, taken at the same scroll position:

- **Crop A** — 500ms AFTER the valid drag was released with `pointerup` at the position that had shown
  the gold valid indicator. The engine's `finalizeDrop()` wrote the wrapper's left/top to the snapped
  slot and `cleanupDrag()` removed the ghost and the indicator.
- **Crop B** — 300ms AFTER a `pointercancel` in an unrelated later gesture, and it also serves as the
  control: it is the region in a state where NO drop-targeting element should exist.

## Acceptance questions — BINARY verdict each, with the pixel evidence you actually see

- **F3-1**: In Crop A, is the sensor-free end state clean — i.e. NO gold-bordered rectangle, NO
  red-bordered rectangle, and NO floating dragged duplicate of the section? Say what you see.
- **F3-2**: In Crop A, does the section sit in a plausible resting slot (a normal page section that is
  part of the sheet's flow), rather than half-off its slot or visibly mid-animation with a doubled
  edge?
- **F3-3**: Comparing Crop A to the earlier VALID frame (which you may recall as a gold-framed overlay
  over a warm wash): has that gold treatment fully disappeared in Crop A? Yes/no.
- **F3-4**: In Crop B, is the region free of any gold or red drop-targeting frame? Yes/no.
- **F3-5**: Are Crop A and Crop B visually equivalent in the sense that matters here — no leftover
  highlight, no orphaned overlay, no residue that would tell a user a drag is still in progress?
  Name any residue you can see.

If an item is not satisfied, say FAIL and name the region. Do not accept "the code removes it" as
evidence — the pixels are the evidence.

Finish with: `VISUAL CHARTER FRAME 3 (CLEANUP): PASS` or `... : FAIL` plus the single most important
fix if it failed.
