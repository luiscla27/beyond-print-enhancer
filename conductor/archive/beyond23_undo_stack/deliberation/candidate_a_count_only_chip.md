# candidate_a_count_only_chip.md — the depth as a count chip on the existing Undo control

**Mechanism:** append a small count badge inside `#be-btn-undo` (`<span class="be-ctl-count">3</span>`)
rendered by `refreshUndoControl` from `window.undoDepth()`, and put "3 steps available" into the
control's `title`/`aria-label`. No new surface, no new control, one function touched.

**Decision-bearing difference:** the depth appears ONLY where the undo control already is. Nothing new
is reachable, so the panel's row count and its measured 232px width are untouched.

## Why it is not sufficient on its own

The card names three defects and this candidate closes exactly one of them, partially:

1. **Clipping is not addressed at all.** The control's visible label stays clamped at
   `UNDO_LABEL_MAX = 24` (`js/undo.js:188`), so `Undo: Move shape "Thornvine…"` is still clipped on
   the panel. A count of 3 says *how many*, never *what* — the user who lost the subject of their
   last change still cannot recover it without hovering a 1-line tooltip.
2. **"Visible after reload" is answered only as a bare `0`.** A `0` badge is indistinguishable from
   "the count failed to render", and it says nothing about WHY the history is empty (session scope)
   or where the older states went (Restore backup). The card's own remedy list pairs the count with
   a *history* affordance, and the judge's finding was "no undo depth **or post-reload undo
   interaction** is shown".

## What survives from it

The count is adopted as the AT-A-GLANCE half of candidate B: the chip lives on the control (so the
depth is visible without opening anything), and the surface carries the full labels and the honest
empty state. The rejected part is the claim that a count alone closes the issue.
