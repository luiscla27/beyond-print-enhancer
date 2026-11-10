# candidate_d_toast_collapse.md — collapse one toast per ACTION CLASS instead of stacking

**Mechanism:** `showFeedback(msg, type, opts)` gains an optional `opts.toastClass`. When a LIVE toast
carrying the same class exists and is younger than `opts.coalesceMs` (default 2500), the new message
REPLACES that toast's text and increments a visible `×N` counter; no second node is created. The undo
and redo paths call it with `toastClass: "undo"` / `"redo"`.

**Decision-bearing difference:** the feedback lane stops being the place where a burst of actions is
marshalled into a stack of pills. The lane still exists (it is what keeps two DIFFERENT classes from
painting on top of each other — the defect `feedback_lifecycle_a11y_20260910` fixed); what changes is
that a burst of the SAME class no longer grows.

## Why this wins over the card's other arm

The card offers "toast stacking that avoids the sheet viewport OR collapses to one toast per action
class". The first arm is not implementable here and the measurement says so:

- the sheet is the whole viewport (`.be-feedback` is `position: fixed`, `js/ui_theme.js:1995-2008`,
  and the sheet canvas runs the full width), so ANY fixed anchor covers some of it. Moving the lane
  to a corner trades "covers the sheet's top" for "covers the sheet's corner" plus a second anchor to
  keep in step with the left panel's collapse state — a rewrite of `layoutFeedbackLane`'s locked
  recipe for no measured gain;
- there is also nowhere off-sheet to go: the extension owns no chrome outside the injected panel and
  the page, so "outside the sheet viewport" would mean "outside the window".

Collapsing is the arm that removes the actual complaint — "several stacked toasts cover the top of
the sheet they annotate" — because after it, a rapid Ctrl+Z burst occupies exactly ONE row of that
lane, with `×3` saying the rest happened.

## Fails safely

- `opts` is optional and every existing caller keeps today's behaviour (no class = never coalesced),
  so the 60+ `showFeedback(msg, type)` call sites are untouched.
- Coalescing keys on an explicit class, never on message text: two different operations that happen
  to share a verb cannot merge.
- The `FEEDBACK_CAP` eviction and the error-never-evicted rule are untouched — an error toast still
  leaves only by its own dwell or its dismiss control.
- The `title` on the message span (candidate E) means a long label in a toast is recoverable even when
  the pill ellipsizes it.
