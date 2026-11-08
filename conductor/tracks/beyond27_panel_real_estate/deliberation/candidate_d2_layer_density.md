# D2 — How does the crowded layer panel get cheaper per layer?

Scope: BEYOND-27/AC-2. Premises P4, P5.

Measured structure of one layer group (P4): a `.be-layer-row` (label + count badge + 4 icon
buttons), then `.be-layer-mode-strip` on its OWN line (3 segments), then a wrapped chip list, with an
8px inline `marginBottom` on the group plus the strip's own 3px bottom margin.

## Candidate A — density tightening of the existing bands (ADOPTED)

Keep every band and every control exactly where it is; take the wasted vertical rhythm out:
group margin 8px → 4px, mode-strip bottom margin 3px → 2px, row vertical padding tightened, chip
list min-height aligned to its content. Nothing is hidden, nothing moves to a new line, nothing is
relocated into the row.

Why it wins:

- It is the only candidate that reduces cost **without** touching a control's reachability, so the
  AC can be stated as "cheaper AND nothing lost" instead of "cheaper, we hope".
- It respects a ratified decision: the strip is on its own line because of a *measurement* (P5), and
  re-litigating that measurement without new numbers is exactly the failure mode the repo's
  consultations warn about.
- The change is CSS-only, so it is reversible in one file and cannot desynchronize DOM and state.

Cost / risk: the win is real but modest (a few px per group, not a redesign), and it must be measured
against the pre-change baseline in the same run or it is unfalsifiable — hence the baseline unit (B0)
runs before it and the gate re-measures after.

## Candidate B — move the 3-state strip back into the row (REJECTED)

Rejected because: this was measured and rejected on 2026-10-26 at 229px of row width — 3×16px
segments left the label 66px for 83px of content, 3×28px left 0. Doing it again without new
measurements would be a regression dressed as a fix, and it would *increase* the truncation the
card also complains about (violating AC-3 while pursuing AC-2).

## Candidate C — hover/focus-only disclosure of the strip (REJECTED)

Rejected because: it hides a control from the default view. The repo has already measured this
failure class twice — `js/ui_theme.js:1805-1816` records that hiding rows with CSS "has no way back"
and that the phase-3 round measured exactly that. A hover-only control is also unreachable on touch
and invisible to the keyboard walk, so it fails the a11y treatment the rest of the panel holds.

## Candidate D — user-toggled compact density mode (DEFERRED, not rejected)

A persisted `be.ui.layerDensity` = comfortable|compact.

It is the best *product* answer for a power user with 20 layers, and it composes with D1-A's store.
Deferred for scope, not merit: it doubles the verification surface (two densities × everything AC-2
and AC-3 assert), and the card's complaint is answered by the default density. Recorded here so a
follow-up card can pick it up without re-deliberating; the cost of not doing it now is that a heavy
user still pays comfortable spacing after the fix.
