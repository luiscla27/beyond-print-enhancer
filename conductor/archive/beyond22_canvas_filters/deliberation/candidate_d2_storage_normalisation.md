# candidate_d2 — normalise in js/storage.js `getFilters`

**Mechanism:** leave the picker's `|| 100` reads alone and make the store hand back values that survive
them — e.g. clamp/round the filter record and coerce `0` to a sentinel, or map a stored `greyscale: 0`
to `0.0001`-free "explicit zero" shape.

**Why it is wrong:** there is no value the store can hand back that makes `0 || 100` evaluate to `0`.
Zero is falsy in JavaScript; the only fixes at the store are lies (return a truthy stand-in, or change
what the number means). Both would push the defect into the persistence format, where the print path
(`js/filters.js`) and the settings export/import bundle (`collectSettingsBundle`, BEYOND-12's subject)
also read the same record — a change there is a data-format change for two other tracks.

**The one thing it gets right:** `getFilters` IS the place where defaults are declared
(`{hue:0, contrast:100, greyscale:100, saturate:100, sepia:0}`), so a reader looking for "what is a
default" should end up here. That is why `spec.md`'s defaults criterion reads the store rather than
mirroring the literals in the spec.

**Recall condition:** recall if the filter record ever gains a schema version and a migration — at that
point an explicit `{ greyscale: { value, explicit } }` shape would be worth the format change, because
the ambiguity would then be modelled rather than defaulted.
