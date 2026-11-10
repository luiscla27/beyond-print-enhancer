# candidate_a2 — demonstration first, fix only what the witness falsifies

**Mechanism:** the witness spec is written FIRST and run against the untouched tree. Every case that
passes is evidence and stays as-is. Every case that fails is a defect, proved by the failing assertion,
and only that defect is repaired — with the failing run kept as the RED proof
(`temp/b22_probe/spec_red.txt`) and the repaired run as the GREEN proof. No affordance is added to the
surface; no layout, palette or copy is touched.

**How it decides the scope:** the card names six affordances. Five are witnessed green on the
untouched tree (open, greyscale, hue, defaults, reset, apply — the apply path is the slider `change`
commit and `Tint`'s `Continue`). One is red: the undo/revert path in the falsy-zero regime. So exactly
one repair lands, at the one seam the red case names.

**Cost accepted knowingly:** the fix touches `js/controls.js`, the file BEYOND-20/23/27 also touch, so
this track carries a collision with three fleet siblings. That collision is bounded to four expressions
in one block (the Tint picker's snapshot/selection reads) and it is recorded in `verification.md` so
the collision-ordered integration can see it before it lands.

**Why the card permits it:** "never shown open (… Apply/Undo)" is a statement about what a user can be
shown. A witness that can only be written by asserting the wrong behaviour demonstrates nothing.
