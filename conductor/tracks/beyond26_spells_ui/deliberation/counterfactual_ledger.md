# Counterfactual ledger — beyond26_spells_ui (M-26)

What this track loses if each ADOPTED verdict is rejected instead. Every row names a COST CLASS, not
a preference.

| Verdict | If rejected, the delivery loses… |
|---|---|
| A1 — one page instance, two measured phases (pre-injection vs post-injection) | **The falsifier.** The card's defect is “never demonstrated”, and a demonstration that cannot fail is not a demonstration: today's `spell_detail_sections.spec.js` is 4/4 green (MEASURED 2026-11-08, 2 m) while every Details button it clicks is `display:none` until row hover — the judge's absence is compatible with that green run. Only the before/after pair (rows and a tab that are NOT there before the product's own `navToSection("Spells")` boot step, and ARE there after) falsifies it inside this repo. |
| B1 — flag-gated capture into the track folder, tracked | **The evidence path.** `vendor/` is gitignored (MEASURED: `git ls-files vendor` = 0), so the BEYOND-18 capture location produces closure pixels that a clean clone cannot see — exactly the BEYOND-7 class this project already files issues against. Putting the PNGs beside the track record is what makes card AC #2 satisfiable by a clone-only reader. |
| C1 — coverage only, no product change | **Scope integrity.** Making the hover-revealed Details button permanently visible is a real UX proposal (crowding/discoverability, BEYOND-27 territory), not a verification of BEYOND-26. Adopting it here would ship an unreviewed interaction change under a coverage card and lose the observation of the hover-only reveal. |

## Cross-candidate interaction worth recording

A1 and B1 are one instrument, not two: the same run that measures the before/after pair is the run
that produces the closure pixels, so the artifact set can never describe a different tree than the
one the assertions passed on. Rejecting either alone breaks the other's guarantee — A1 without B1
gives unfalsifiable evidence, B1 without A1 gives pixels of an interaction whose key step (the tab
open) was never measured.

## Accepted residual risk (recorded, not hidden)

- The demonstration depends on the live host sheet (`https://www.dndbeyond.com/characters/151911403`)
  and on the host's network, like every browser-e2e spec in this repo. A host markup change makes
  the spec red; it does not make it silently vacuous (the pre-injection arm asserts the tab and rows
  exist on the host, so a host change is named, not swallowed).
- The Details fetch path may resolve to the product's own error card (not-in-list / fetch-error)
  instead of rendered spell text. The spec therefore asserts the **named** outcome — the section
  title equals the clicked row's spell name and the body is either real spell text or the product's
  own named failure copy — never “something appeared”.
