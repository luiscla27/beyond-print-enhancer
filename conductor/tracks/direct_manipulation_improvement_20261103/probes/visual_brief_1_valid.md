# Visual charter brief — Cluster B drop targeting, frame 1 of 3: VALID TARGET

You are ONE of three phase-closing consultants. Your charter is the **visual** one: judge the ACTUAL
PIXELS of the attached frame. You are hard to please; a verdict changes ONLY when the stated criteria
are met in the pixels.

## What you are looking at

A 1:1 crop of a 1280x720 viewport, taken from a real Chromium run of the unpacked extension against
the real demo character sheet. A section is being DRAGGED: a pointer sequence of
`pointerdown` -> `pointermove` (past the 4px commit threshold) -> `pointermove` onto a neighbouring
section has just fired, and the screenshot was taken 300ms later. No mouse button state is visible in
a screenshot — the drag is held.

Two different elements are in this crop by construction:

1. **The drag ghost** — a clone of the dragged section that follows the pointer. Its border is set to
   GOLD `rgb(198, 161, 91)` with a gold glow while the drop position is valid.
2. **The drop-zone indicator** — `#be-drop-zone-indicator`, an overlay pinned to the candidate target
   section's rect: GOLD fill at 15% opacity (`rgba(198, 161, 91, 0.15)`) with a **2px SOLID**
   `rgb(198,161,91)` border, and a drop shadow.

In this frame the engine measured the indicator's box as 256x208 at the crop's origin (the crop was
taken with a 16px pad around that exact box), and the ghost's border reported
`rgb(198, 161, 91)`.

## Acceptance questions — BINARY verdict each, with the pixel evidence you actually see

- **F1-1**: Is a GOLD-BORDERED rectangle visible in this crop? Describe where (e.g. "a continuous
  gold hairline/frame around the section occupying the left two-thirds").
- **F1-2**: Is the border SOLID (continuous) rather than dashed?
- **F1-3**: Is there a gold-tinted FILL inside that border (a warm wash over the section) that is
  distinguishable from the surrounding page background? Yes/no and where.
- **F1-4**: Can you see the shadow that lifts the overlay off the page (a soft dark edge below the
  overlay)? Yes/no.
- **F1-5**: Does this read as "you may drop here" rather than "nothing is happening"? If you think a
  user would read it differently, say what they would read instead.

If an item is not visible, say FAIL and name the region you inspected. Do not soften a verdict
because the mechanism "must" produce it — the pixels are the evidence. Do not raise a score for a
state that is not visible.

Finish with: `VISUAL CHARTER FRAME 1 (VALID): PASS` or `... : FAIL` plus the single most important
fix if it failed.
