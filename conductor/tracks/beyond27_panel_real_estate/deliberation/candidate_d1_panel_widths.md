# D1 — How do the two large side panels give real estate back?

Scope: BEYOND-27/AC-1. Premises P1, P2, P3, P7, P8.

## Candidate A — user-resizable docked widths, persisted (ADOPTED)

A seam between the sheet band and each docked panel is draggable; the same seam is a real
`role="separator"` control with `aria-valuenow`/`aria-valuemin`/`aria-valuemax` so arrow keys resize
it; double-click (and Enter on the separator) restores the default; the chosen width is persisted in
the existing `be.ui` preference record (read-through, `localStorage` fallback, per BEYOND-11's
precedent) and applied on boot before first paint of the panel.

Why it wins:

- It answers the card's complaint *and* the opposite complaint. "Too large" is not a fixed number:
  the same 248px is cramped at 1280px and generous at 1920px. A persisted user width is the only
  shape that does not trade one width complaint for the other.
- It composes with what already ships instead of replacing it: `#be-ctl-collapse` (P2) and the layer
  panel's minimize (P3) stay the *coarse* control, resize is the *fine* control.
- The failure mode is bounded: clamped, persisted, resettable, and the default is unchanged, so every
  existing spec that pins 248/250 keeps passing.

Cost / risk: one new preference key (schema growth in `be.ui`), a new interactive surface that needs
its own keyboard + a11y treatment, and the media queries at `js/ui_theme.js:1818-1848` must keep
precedence over a user width at narrow viewports (a user width must never be allowed to starve the
sheet below ~520px — the guard's whole reason for existing).

## Candidate B — narrower fixed defaults, no user control (REJECTED)

Change 248/250 to, say, 208/216.

Rejected because: it moves the complaint rather than fixing it (a wide-viewport user loses density
they wanted; a narrow-viewport user still has 40% chrome), it silently relayouts the sheet band for
every user who never asked, and P5's measurement shows the row is already at its floor — a narrower
panel re-creates the label-starvation defect that BEYOND-9's own record rejected (229px row, 66px
left for 83px of content).

## Candidate C — auto-fit width from content (REJECTED)

Measure the widest row and set the panel width from it.

Rejected because: it is unbounded in the one direction that hurts (a long section name widens the
panel for every layer), it makes width non-deterministic across content (every spec that pins panel
geometry becomes flaky), and it still gives the user no say. It also has an unmeasured precondition —
no content-fit measurement exists in this tree — so its risk is not even estimable up front.

## Candidate D — collapse-only, "it already ships" (REJECTED)

Point at `#be-ctl-collapse` and the layer panel's minimize and call the card closed.

Rejected because: collapse is all-or-nothing. It answers "hide this panel", not "this panel is too
large while I am using it", which is the state the card describes. P2/P3 are real and stay — they are
the coarse control D1-A composes with — but reciting them is not a fix.
