# Counterfactual ledger — beyond11_high_contrast_a11y

What each candidate would have cost, stated so the choice can be argued with later. Every entry names
the condition under which the rejected option comes BACK, so a rejection is a decision with a boundary
rather than a preference.

## candidate_a_hc_token_set_block.md — ADOPTED

If adopted: it is what shipped — a second token set plus a `body.hc-mode` override block in
`js/ui_theme.js`, shadowing 95 emitted `color:` declarations.

**Recall condition:** this is the adopted shape, so the thing to recall is its replacement, not
itself. It would be superseded the day `THEME_CSS` starts emitting `var(--be-*)` references instead of
interpolated literals: at that point re-declaring custom properties under `body.hc-mode` would change
what paints, and the 95-declaration block could collapse into eight variable declarations with no loss
of effect. Until the sheet is variable-based, that collapse would silently do nothing.

## candidate_b_prefers_contrast_media.md — NOT CARRIED

If adopted: the mode would exist for operating-system users only, the card's AC-1 would be unmet by
construction, and every AC-2/AC-5 number would be a statement about `page.emulateMedia({ contrast:
"more" })` rather than about the product — the exact vacuity the card was filed for.

**Recall condition:** recall this candidate if the product gains a real settings surface outside the
injected panel (an options page, or a toolbar popup), because the media query would then be the
cheapest honest default for a surface a user reaches before ever opening the panel. The second recall
trigger is a browser that exposes a user-toggleable high-contrast flag the page can READ rather than
emulate; today `prefers-contrast` is the only such channel and a click cannot set it.

## candidate_c_be_ui_record.md — ADOPTED

If adopted: two writes per toggle and a three-valued read (true / false / nothing on record) resolved
at call time through the `hintStore()` seam in `js/controls.js`.

**Recall condition:** the record's shape would be reconsidered if a second appearance preference lands
and the object form does not fit it — the point of recording an OBJECT was that the next preference is
a field. The alternative it displaces would come back if `chrome.storage` is REMOVED from the manifest
rather than merely unavailable: the call-time resolution exists to survive the second case, and a
permanent removal would make the store dead weight beside the host-origin key.

## candidate_d_rendered_contrast_gate.md — ADOPTED

If adopted: `scripts/high_contrast_gcontrast.js` dials a real Chromium, so the AC-5 verdict costs a
browser launch (~40 s) and depends on Playwright and pngjs being installed.

**Recall condition:** recall the cheaper token-table gate (`contrast_probe.py`) as the gate if this
repository ever loses its Playwright harness — a gate that cannot run is worse than a coarse one that
can, provided the downgrade is recorded as a downgrade. The opposite trigger also counts: if the
chrome ever starts painting text through `canvas` or images rather than DOM nodes, computed styles
stop describing the pixels and the gate must move to pixel statistics alone, which is why the crop
agreement check exists already.

## Deliberate non-goals (and why they are not silent omissions)

1. **Recolouring the D&D Beyond sheet's own text under HC.** The extension does not own that ink; the
   sheet's print output is already dark-on-white. HC's job is the chrome the extension paints, and the
   print path is measured on exactly that (see the AC-3 disposition in `plan.md`).
2. **A separate HC stylesheet file.** The house rule is that `js/ui_theme.js` is the single writer of
   the surface language; a second sheet would be a second writer, and the two would drift.
3. **Retiring the base `goldShadow` / `taupeFaint` values.** They are locked by
   `test/unit/ui_theme.test.js` and are legitimate as decoration. HC lifts them where they are TEXT
   (the token comments' own rule) instead of re-colouring the base theme, so the base theme's
   sub-AA pairs stay as they are — and the gate reports them as the BASE-mode reading instead of
   pretending they are gone.
