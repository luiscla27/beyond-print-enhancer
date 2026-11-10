# candidate_a1 — demonstration only: write the witnesses, change no product code

**Mechanism:** add `test/browser_e2e/canvas_filters_surface.spec.js` with one case per affordance the
card names (open / greyscale / hue / defaults / reset / apply / undo), write the screenshots, record
`verification.md`, and land no change under `js/`.

**Why it is attractive:** zero collision surface. BEYOND-20/23/27 all edit or assert on
`js/controls.js`, and a Manager whose whole card is "never shown" can stay out of that file entirely.
It is also the cheapest possible answer to an audit line whose verb is *shown*.

**Where it fails, measured:** the Undo case cannot pass as written. With the sheet at `greyscale 0`,
opening `Tint` and dismissing it leaves `grayscale(100%)` on the root, the panel label at `100%` and
the picker's own slider at `100` (its label meanwhile reads `Greyscale: 0%`) while the store still
holds `0` — `temp/scratch/out/b22-after-dismiss.json`. A witness spec written against this tree either
records that as a FAIL (and the card stays open) or asserts the broken behaviour (and becomes a lie).

**Decision-bearing difference:** it treats "never shown" as a documentation gap. In this tree it is
partly a defect gap, and only measurement can tell you which.
