# candidate_d3 — fix it in js/filters.js `applyGlobalFilters`

**Mechanism:** leave the panel alone and make the emit path state the truth — e.g. drop the
`decorationIsIdentity` shortcut when a slider is explicitly `0`, or refuse to emit `none` for a
`greyscale: 0`.

**Why it is wrong, measured:** `applyGlobalFilters` never lost the zero. Driven to `greyscale 0` the
chain was `none` **on purpose** (`js/filters.js` `isIdentityDecoration`: contrast 100, saturate 100,
greyscale 0, sepia 0 is the identity chain) and that `none` is what protects the printed sheet's text
layer from rasterisation (the `print_sheet_rasterised_20260911` finding in the same file's comments).
The wrong `grayscale(100%)` after the dismiss comes from the panel having re-applied a snapshot of
`100` — the emit path received 100 and rendered 100 correctly.

**Cost if taken:** the identity rule is the *guard* for a real regression (an identity filter costs the
printed sheet its text layer). Weakening it to make a panel bug visible would trade a print defect for a
UI defect, and `test/unit/print_identity_filters.test.js` plus
`test/browser_e2e/print_filter_identity_probe.spec.js` both pin the current rule.

**Recall condition:** recall only if a measurement shows a genuine zero being swallowed ON THE EMIT PATH
(chain says `none` while every input, the store and the panel say 0 with a non-identity sibling). That
is not this defect, and the witness in `candidate_b1` distinguishes the two by reading the store.
