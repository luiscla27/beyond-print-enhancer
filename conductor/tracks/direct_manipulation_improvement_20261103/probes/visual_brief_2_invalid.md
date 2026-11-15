# Visual charter brief — Cluster B drop targeting, frame 2 of 3: INVALID POSITION

You are ONE of three phase-closing consultants. Your charter is the **visual** one: judge the ACTUAL
PIXELS of the attached frame. You are hard to please; a verdict changes ONLY when the stated criteria
are met in the pixels.

## What you are looking at

A 1:1 crop of the same real Chromium run of the unpacked extension against the real demo sheet, now
with the pointer dragged just PAST the right edge of the layout container, so the dragged ghost's
rect leaves the container bounds. Measured engine state at the moment of capture:

- indicator class `be-drop-zone-invalid`
- indicator fill `rgba(198, 74, 74, 0.15)` (RED at 15% opacity)
- indicator border **`2px dashed rgb(198, 74, 74)`** (RED, DASHED — this is the only dashed border in
  the feature)
- ghost border `rgb(198, 74, 74)` (RED)

The crop was taken with a 16px pad around the indicator's measured box, and the indicator's measured
box is 224x144 — but the crop is clipped by the viewport's right edge, so a slice of the overlay may
run off the crop's right side.

## Acceptance questions — BINARY verdict each, with the pixel evidence you actually see

- **F2-1**: Is a RED-framed rectangle visible in this crop? Say where.
- **F2-2**: Is that red frame visibly DASHED — i.e. broken into segments with gaps between them —
  rather than a continuous line? This is the discriminator against the valid (solid gold) state; if
  you cannot see dashes, say FAIL even if the color is right.
- **F2-3**: Is the RED clearly different in HUE from the gold state (compare against your memory of a
  gold/amber frame, and against any amber chrome in this crop)? Say yes/no and how they differ.
- **F2-4**: If this crop were shown beside the VALID frame, would a user be able to tell the two
  states apart without reading any text? Yes/no, and what makes them distinguishable or not.
- **F2-5**: Is there any reason a user could mistake this red state for a normal, idle section border
  rather than an invalid-drop signal? If yes, name it — that is a finding, not a pass.

Finish with: `VISUAL CHARTER FRAME 2 (INVALID): PASS` or `... : FAIL` plus the single most important
fix if it failed.
