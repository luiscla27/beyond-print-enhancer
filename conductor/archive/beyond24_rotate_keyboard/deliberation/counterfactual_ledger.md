# Counterfactual ledger — beyond24_rotate_keyboard (BEYOND-24)

What each candidate would have cost, stated so the choice can be argued with later. Every entry names
the condition under which the rejected option comes BACK, so a rejection is a decision with a boundary
rather than a preference.

## candidate_a_two_specs_autosave_only.md — ADOPTED

If adopted: two new spec files, one extension-context boot per case (measured reference:
`rotation_picker.spec.js` = 4 passing in 2m), and a DELIBERATE regeneration of
`test/browser_e2e/spec_inventory.json` (88 → 90 spec files) with the reason stated in the commit —
`e2e_plumbing_guard.test.js` keeps the roster from growing silently, and no `npm run` alias is added
(an existing recursive glob collects both files).

**Recall condition:** the adopted shape is superseded if a rotate made with NO reload in between is
provably persisted by something other than the gesture's autosave (measured: the restore path
re-saving on boot). In that case the reload witness stops measuring the gesture and must be re-shaped
around the gesture's own record.

## candidate_b_one_combined_spec.md — REJECTED

If adopted: one file, one context launch, 1 failing case that names neither feature. The card would
close on a count (`1 failing → 0 failing`) with no bisector.

**Recall condition:** recall if a measured context launch ever dominates the suite's runtime (e.g. one
case = 28 s of which 25 s is boot). Then a single `--grep`-separable file becomes the cheaper honest
shape, and the split is re-opened as a cost decision rather than a correctness one.

## candidate_c_extend_existing_specs.md — REJECTED

If adopted: `rotation_picker.spec.js` asserts a persistence contract beside its own "one test per UI
iteration of PR #20" contract, and `undo_stack_class_verification.spec.js` asserts a reload contract
beside its "per-class undo round trip" contract. Both host files' headers would become false.

**Recall condition:** recall the HELPER half — not the case half — the day two specs need the same
reload+re-inject dance: that belongs in `_helpers/`, and extracting it from
`byok_settings_persistence_types.spec.js` (where the pattern currently lives inline) is the right
follow-up. Bringing the CASES back requires those host files to lose their single-subject claim first.

## candidate_d_unit_only_witness.md — REJECTED

If adopted: BEYOND-24 closes green while the product still drops a rotate made before any other
saving action, because the unit layer already passes on the tree that carries the hole
(`test/unit/rotation_persistence.test.js` is green today, and the card was filed anyway).

**Recall condition:** recall ONLY on a measured harness failure — a real `bootPage` timeout that
reproduces on a clean profile, which would make the browser witness unavailable on this host. It then
serves as a degraded witness, labeled as degraded in `verification.md`, and it does NOT close [BR-1]
or [BR-2].

## Deliberate non-goals (and why they are not silent omissions)

1. **Re-testing the undo half.** `undo_stack_class_verification.spec.js` cases 2 (nudge) and 5
   (rotate) already round-trip mutate → undo in a real browser. Copying them into the new files would
   make one subject assert twice and the second copy would be the one nobody trusts.
2. **The 15° snap itself.** `rotation_picker.spec.js` case 4 owns that contract
   (`dataset.rotation % 15 === 0`). The new rotate witness ASSERTS the multiple only as a precondition
   that its own gesture produced a real angle — not as a second snap test.
3. **A pixel/visual capture of the rotated shape.** This card is about a round trip through storage,
   not about how a rotation LOOKS; a capture artifact would add a judged-camera surface with no
   criterion attached. If a visual witness is ever wanted, it belongs to a capture track with its own
   ACs.
4. **Reopening `U-4` ("rotate requests no persist").** `test/unit/undo_stack_phase2b.test.js:1-9`
   records that fact at the undo layer; the fix below does not change the undo contract, it only arms
   the SAME debounced autosave that drag and nudge already arm, at the rotate gesture's own commit
   point.
