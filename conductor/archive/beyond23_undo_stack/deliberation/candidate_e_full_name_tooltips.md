# candidate_e_full_name_tooltips.md — the full name survives on every surface that clips

**Mechanism:** three small, independent placements of the SAME rule ("a clipped string always carries
its full text in `title` and, where it is a control, in `aria-label`"):

1. the panel's undo control already does it for its own label (`js/controls.js:1008-1009`) — the
   history surface (candidate B) therefore lists full labels rather than leaning on the tooltip alone;
2. every history row carries `title` = its own full label, so a row that a future CSS change clips
   still names itself;
3. **the toast message does NOT do it today** — `.be-feedback-msg` ellipsizes
   (`js/ui_theme.js:2018-2023`) and `js/modals.js:626-630` sets no `title`, so a long operation name
   in a toast is lost outright. `showFeedback` sets `title` on the message span.

**Decision-bearing difference:** the card's remedy is "full-name tooltips on truncated labels". Applied
only to the panel control, it would have left the toast surface — the surface the judge actually saw
with the ellipsized shape name ("Undo: Move shape…") — unchanged.

## Why it is not deferred to CSS

Widening the pill or the panel row is the tempting alternative and it is the wrong instrument:
`UNDO_LABEL_MAX = 24` was MEASURED against a 205px control (AC-V1 round 1), and `.be-feedback` is
`max-width: 70vw` with `white-space: nowrap` because a wrapping toast over the sheet is worse than a
clipped one. The width budget is already spent; the recoverable text has to ride an attribute.

## Cost accepted

Three `title` assignments and one `title` on a CSS-clipped span. Verified by
`test/unit/be23_undo_history.test.js` (the surface's rows) and
`test/unit/be23_toast_coalesce.test.js` (the toast span), so the rule is asserted where it can rot
rather than trusted to the comment above it.
