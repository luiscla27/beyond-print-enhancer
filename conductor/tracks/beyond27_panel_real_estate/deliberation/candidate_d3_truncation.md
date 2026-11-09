# D3 — How is title truncation fixed?

Scope: BEYOND-27/AC-3. Premise P6.

Measured: `.be-layer-row > span:first-child` is `overflow:hidden; text-overflow:ellipsis;
white-space:nowrap` (`js/ui_theme.js:1092-1098`) and the label element is created with
`label.textContent = layer.label;` and nothing else (`js/dom/layer_manager.js:558`), so a clipped
name is **unrecoverable from the row**: there is no title, no aria-label, and the only full-text
surfaces are the rename modal (double-click) and the per-row `aria-label`s of the icon buttons,
which name their own action rather than the label region.

## Candidate A — `title` + accessible name on the row label (ADOPTED)

The label element carries `title = layer.label` and an explicit `aria-label` equal to the label; the
same treatment is applied wherever the panel renders a layer name in a clipped box. The full name
therefore arrives on hover, on long-press, and in the accessibility tree — including for a row whose
text is currently clipped to three characters.

Why it wins:

- It is the *only* candidate that fixes the recoverability defect without changing layout, so it
  cannot trade against AC-2 (vertical cost) or P5 (row width floor).
- It is testable as a pure invariant: for every row where `scrollWidth > clientWidth`, assert
  `title === textContent`. That makes the fix falsifiable at any label length, instead of at one
  hard-coded fixture name.
- The repo already uses exactly this pattern for the controls' own truncated strings
  (`js/ui_theme.js:756`: "clips with an ellipsis, and the button carries the full text in its
  title"), so it is precedent, not a new convention.

Cost / risk: a native `title` tooltip is slow (≈1s) and not styleable — acceptable for a
recoverability affordance, and mitigated by the accessible name, which screen readers announce
immediately. A styled tooltip would be a larger surface with its own z-index/positioning debt.

## Candidate B — wrap the label to two lines (REJECTED)

Rejected because: it directly contradicts AC-2 and the card's own "crowded layer panel" complaint —
the measured cause of the row's fixed 32px height was a label that wrapped (`js/ui_theme.js:1064`,
"one FIXED row height kills the measured 32px vs 39.6px pair, which was a min-height + label-wrap
bug"). Wrapping reintroduces that bug and makes group height content-dependent, which also breaks
any geometry gate that pins it.

## Candidate C — "the rename modal is enough" (REJECTED)

Rejected because: it is not an affordance for reading, it is a *mutation* path. To learn a layer's
full name a user would have to open a destructive-looking modal on a row they may not even want to
edit, and a keyboard-only user reading with a screen reader gets no name at all today. Naming a
workaround is not fixing the defect.
