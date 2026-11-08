# Counterfactual ledger — beyond22_canvas_filters

What each rejected candidate would have cost, stated so the choice can be argued with later. Every
entry names the condition under which the rejected option comes BACK, so a rejection is a decision with
a boundary rather than a preference. Numbers cited are the measured ones in `candidates.md`.

## candidate_a1_demonstration_only.md — NOT CARRIED

If adopted: the track would ship `test/browser_e2e/canvas_filters_surface.spec.js` with the undo case
either absent or asserting today's behaviour, and `js/controls.js` would be untouched — zero collision
with BEYOND-20/23/27.

**Cost:** the card would close over a measured corruption. With the sheet at `greyscale 0`, opening and
dismissing `Tint` paints `grayscale(100%)` on the root, moves the panel label to `100%` and leaves the
store at `0` — measured in `temp/scratch/out/b22-after-dismiss.json`. A user who opens the picker and
changes their mind gets a grey sheet and a lie about what is saved.

**Recall condition:** if the falsy-zero defect is reverted for any reason, a1 is the only honest scope
left — and the card must then stay OPEN with that measurement attached, not be closed.

## candidate_a2_demonstration_plus_falsified_fix.md — ADOPTED

If adopted: one new browser spec, one ~10-line helper in `js/controls.js` plus four routed reads, one
unit case, and a `js/controls.js` collision to declare to the fleet.

**Recall condition:** the thing to recall is the replacement, not this. It would be superseded the day
the band's own controls change (a3's redesign, or BEYOND-27's re-arrangement): then the witness spec is
the asset that must be re-run UNEDITED, because a spec edited to match a new surface proves nothing
about the old one.

## candidate_a3_redesign_surface.md — NOT CARRIED

If adopted: `CANVAS FILTERS` would move above LAYOUT/OUTPUT, and the band would gain `Apply` and `Undo`
buttons. Six card words would then all name visible controls.

**Cost:** two suites this track does not own assert the current order
(`test/unit/reducible_panel.test.js:187` — "CANVAS FILTERS is still last";
`test/unit/properties_panel_shell.test.js:123` — properties above filters), a deferred `Apply` changes
what a filter commit means while the live preview path stays intact, and `js/controls.js` becomes the
one file three Managers are editing at once.

**Recall condition:** if BEYOND-27 (panel real-estate, M-27) lands an order change, the order
assertions belong to that track and this candidate becomes cheap. The second trigger is a card that
asks for a deferred-apply interaction model; today neither the card nor the matrix asks for one.

## candidate_b1_browser_e2e_store_pixels.md — ADOPTED (verdict half)

If adopted: a ~40 s Chromium run per pass, and the track's guard suite gains a spec that boots the
unpacked extension.

**Recall condition:** recall b2-only if this repository ever loses its Playwright harness (a witness that
cannot run is worse than a coarse one that can, provided the downgrade is recorded as a downgrade). The
other trigger: if the panel ever renders its bands into a `<canvas>` or a shadow root the harness cannot
rect, `getBoundingClientRect` stops describing what a user sees and the witness must move to pixels
alone.

## candidate_b2_jsdom_unit.md — FOLDED IN (rule-pin, not verdict)

If adopted as the only instrument: fast and hermetic, but every rect is `0 × 0` and the stylesheet is
not applied, so "shown open" would be asserted as "the node exists".

**Recall condition:** it becomes the primary witness only if a browser is unavailable in CI. It stays
as the cheap rule-pin — the falsy-zero rule now fails `npm test` in milliseconds, long before anyone
launches Chromium.

## candidate_b3_screenshot_capture_only.md — FOLDED IN (artifact, not verdict)

If adopted: `temp/visual_logs/` gets frames and a reviewer signs off. The measured defect survives such
a review, because a grey sheet after a dismiss looks like a deliberate grey sheet.

**Recall condition:** if a vision-review gate ever becomes the acceptance instrument for this surface,
b1's three-way reading (chain / label+slider / store) must be fed INTO it as the ground truth, otherwise
the gate is judging a photograph of an unknown state.

## candidate_c1_surface_revert_paths.md — ADOPTED

If adopted: "Apply" = slider `change` + `Tint` `Continue`; "Undo" = `Tint` dismiss (`revertPickerChanges`)
and the per-row `↺`; and a committed non-default filter value has NO undo — recorded as `BEYOND-22-F1`.

**Recall condition:** the gap closes the day filter history arrives. If a later card asks for it, c2's
snapshot machinery is the cheap half — and the naming problem should be solved at the panel level (the
tray control would have to stop being called simply "Undo") before a second Undo appears in one panel.

## candidate_c2_new_committed_undo_control.md — NOT CARRIED

If adopted: one new button in the band (`↶ Undo`), one snapshot variable, four `saveFilter` writes on
restore — genuinely useful, since Reset Filters is all-or-nothing and excludes hue.

**Cost:** it is a new affordance in a card whose verb is *shown*; it puts two controls labelled "Undo"
in one floating panel (the OUTPUT tray already owns that word for layout); and the new button needs a
panel tier decision (`test/unit/ui_symmetry.test.js` audits every clickable in the band's family) which
is a design decision, not a witness.

**Recall condition:** recall it when a card asks for per-filter undo or filter history, or when the
panel's undo naming is settled (e.g. the tray control renamed "Undo layout change").

## candidate_c3_layout_undo_stack_carries_filters.md — NOT CARRIED

If adopted: `pushUndo` would also capture the filter record and `applyUndo` would restore it, so
`Ctrl+Z` covers a filter change.

**Cost:** every existing record gains a restore side-effect, so undoing a drag could revert a filter the
user changed afterwards; `pushUndo` has 22 call sites across five modules; and BEYOND-23 (M-23) is
measuring this exact stack this round.

**Recall condition:** recall if BEYOND-23 lands a record shape that already carries global preferences,
or if a card explicitly promises that Ctrl+Z undoes a filter change.

## candidate_d1_call_site_snapshot.md — ADOPTED

If adopted: one helper (`filterValue(value, fallback)`) and four routed reads inside the Tint block of
`js/controls.js`; the panel stops reading a legitimate `0` as "unset" for hue, saturate and greyscale.

**Recall condition:** if `js/filters.js` ever exports its `filterNumber` (the emit path's own
zero-preserving reader), the local helper should be replaced by that export — one spelling of the rule
is better than two, and the emit path already states the reasoning.

## candidate_d2_storage_normalisation.md — NOT CARRIED

If adopted: nothing would change. `0 || 100` is `100` whatever the store holds; the only store-side
"fixes" are lies about the value.

**Recall condition:** recall with a schema version. If the filter record gains migration machinery, an
explicit `{ value, explicit }` shape would model the ambiguity instead of defaulting it — and that is
BEYOND-12's territory (settings export/import reads the same record), not this track's.

## candidate_d3_apply_global_filters.md — NOT CARRIED

If adopted: the identity shortcut in `js/filters.js` would be weakened so that a `0` always emits a
filter. That would re-rasterise the printed sheet (the `print_sheet_rasterised_20260911` finding: an
identity chain cost the whole print 0 text-showing operators) to make a panel bug visible.

**Recall condition:** recall only on a measurement showing a genuine zero swallowed ON THE EMIT PATH.
The witness distinguishes the two by reading the store, so such a case would show store `0` + panel `0` +
chain `none` with a non-identity sibling present.
