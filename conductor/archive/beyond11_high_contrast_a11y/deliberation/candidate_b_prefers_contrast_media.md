# candidate_b_prefers_contrast_media.md — honour the operating system preference only

**Mechanism:** wrap every high-contrast rule in `@media (prefers-contrast: more)` and ship no toggle.
The mode exists exactly when the OS asks for it, in `js/ui_theme.js` alone, with no state store and no
control-panel row.

**Decision-bearing difference:** the mode's ONLY switch is an operating-system setting. There is no
in-product state to persist, so `js/controls.js` and `js/print_styles.js` need no change at all — and
consequently the product has no way to answer "is high contrast on?" at print time except by asking
the media query again, in a different module.

## The measured reason it loses

The card's AC-1 is a TOGGLE in the settings surface, and this candidate deliberately has none, so it
fails that acceptance criterion by construction rather than by degree.

The second reason is a measurement problem that would make AC-2 and AC-5 untrustworthy. In this
product's own harness the media feature can only be forced through
`page.emulateMedia({ contrast: "more" })`, so every contrast number the gate reported would be an
assertion about the emulator's flag rather than about a state a user can actually enter and leave.
A gate whose only way to pass is to set the condition it is measuring is the vacuity the card was
filed against.

## What survives from it

The OS preference is not discarded — it is demoted to the DEFAULT for a user who has never made a
choice. `js/controls.js` consults `prefersContrastMore()` only after both the `be.ui` record and the
host-origin fallback answer empty, so a user who asked their operating system for more contrast gets
it without touching the panel, and a user who later clicks the row overrides it.

That fold-in is recorded in the evaluation matrix (`deliberation/evaluation_matrix.md`) rather than
described here as a win: it keeps the good half of a candidate that is rejected as a whole.
