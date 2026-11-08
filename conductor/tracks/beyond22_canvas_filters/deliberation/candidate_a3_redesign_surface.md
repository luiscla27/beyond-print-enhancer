# candidate_a3 — redesign the surface: move the band above the fold, add explicit Apply/Undo

**Mechanism:** treat the audit line as a UI verdict. Raise the CANVAS FILTERS band above LAYOUT/OUTPUT
in the scroll body so it is visible without scrolling (measured: it currently starts 714 px below the
scrollport's first frame), and give the band first-class `Apply` and `Undo` buttons so the card's own
parenthetical maps 1:1 onto controls a judge can point at.

**Why it is the most satisfying reading of the card:** the six words in the parenthetical then all name
visible controls rather than a mix of controls (`greyscale`, `hue`, `reset`) and states (`defaults`,
`Apply`, `Undo`).

**Why it is not taken:**
1. Band ORDER is pinned by two suites that this track does not own —
   `test/unit/reducible_panel.test.js:187` asserts *"CANVAS FILTERS is still last"* and
   `test/unit/properties_panel_shell.test.js:123` asserts properties above filters. Reordering is a
   panel-family decision, and the family is BEYOND-27 (M-27's worktree). Two Managers moving the same
   band is the exact collision the fleet's collision-ordered integration exists to avoid.
2. An `Apply` button changes what a filter commit IS: today every `input` event applies and every
   `change` event persists (js/controls.js `createFilterSlider`). Introducing a deferred apply makes
   the live preview and the persisted state diverge by design, which is a product-behaviour change no
   card in this group asks for.
3. It cannot be finished inside this track's guard suite: eight of the nine assertions above would have
   to be re-pinned, and re-pinning another track's assertions from here is how a fleet loses an audit
   trail.

**Recall condition:** if BEYOND-27 lands a panel re-arrangement, re-open this candidate — at that point
the order assertions belong to that track and the band's position is free.
