# candidate_b3 — screenshot visual capture only

**Mechanism:** a `*_visual_capture.spec.js` in the style of `ornament_symmetry_visual_capture.spec.js`:
boot the extension, open the band, take frames (default / grey / hue / reset / picker), and write them
to `temp/visual_logs/`. A human or a vision reviewer looks at the frames and signs off.

**Why it is attractive:** "never shown" is literally answered by a photograph, and this tree already
has capture specs that a reviewer is used to reading. `ornament_symmetry_visual_capture.spec.js:829`
even carries a measured size table for `#be-reset-all-filters`, so the band is already partly covered
by a capture.

**Why it is inadmissible as THE witness:** a frame proves that *something* was on screen, not that the
state it claims is the state the product is in. The measured defect is invisible in the obvious frame:
a screenshot at `greyscale 0` before and after the dismiss looks like "the sheet is grey now", which is
indistinguishable from a user who chose grey. Only the three-way reading (chain / panel label+slider /
store) separates "the user chose this" from "the surface painted itself". A capture-only track would
have shipped the bug with a picture of it.

**Its role here:** ADOPTED as the artifact half, not the verdict. The spec writes PNGs per case
(`temp/visual_logs/beyond22_canvas_filters/`), so "shown open" has a picture AND a number, and the
number is what fails the build.
