# Candidate D — a unit-level witness (jsdom + fake-indexeddb), no browser

**Mechanism.** Add cases to `test/unit/rotation_persistence.test.js` and
`test/unit/undo_stack_phase2b.test.js` that assert the scan → `saveLayout` → `applyLayout` round trip
inside jsdom (the stack `test/unit/undo_stack_phase2b.test.js` already boots via
`encapsulation_debt/debt_harness.js`).

**Decision-bearing difference.** It is the cheap one: unit cases run in seconds and need no demo sheet,
no extension context and no network, so the whole card could close without a browser at all.

**Critical assumption.** That jsdom can witness what the card is about. It cannot: there are no real
pointer coordinates (`getBoundingClientRect` returns zeros), no real keyboard focus model, no extension
storage world, and `page.reload()` has no analogue — the reload would be simulated by re-running
`applyLayout` on the same document, which is exactly the "shim" a witness must not be.

**Fastest falsifier.** Run the unit suite on a tree where `nudgeActiveWrapper` never calls
`scheduleAutosave()`. Measured today: `test/unit/undo_stack_phase2a.test.js` and friends stay GREEN,
because they push the record directly and never ask whether a persist was armed
(`grep -c scheduleAutosave` in the rotate block = 0 — the tree already has that hole and the unit
suite is green). A witness that cannot go RED on the known-broken tree is not a witness.

**Primary failure mode.** Fake GREEN: the case asserts the record shape, the reviewer reads "rotation
persistence test passes" and BEYOND-24 closes with the rotate gesture still never persisted.
`test/unit/rotation_persistence.test.js` already exists and already passes — and the card was filed
anyway, which is the measurement that this candidate was tried and did not close the class.

**Requirements covered.** [BR-1]/[BR-2] claimed in the weakest sense; the card's own rule ("must be
re-produced by this project's e2e verification") is not met.

**Basis:** `test/unit/rotation_persistence.test.js` (exists, green, and the class was still filed);
`test/unit/undo_stack_phase2b.test.js:1-9` ("rotate requests NO persist" is documented there as a
spec-level fact, not a defect — the unit layer cannot see the difference); `js/dnd.js:451-520` (the
persist path the unit layer never runs).

**Verdict:** REJECTED. This is the cheapest candidate and the only one that is already answered by the
tree: the unit layer is green and the card exists. Closing it with more unit cases would be a
documented false-GREEN, which is the failure class this fleet's verification discipline exists to
prevent.

**Recall condition:** if the browser harness becomes unrunnable on the host (measured: a real
`bootPage` timeout that reproduces on a clean profile), a unit witness is the honest fallback — and it
must be LABELLED as a degraded witness in the track's verification, never as closure of [BR-1]/[BR-2].
