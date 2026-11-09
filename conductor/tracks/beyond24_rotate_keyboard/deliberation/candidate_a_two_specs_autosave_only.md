# Candidate A — two single-subject specs, real input, real reload, persistence driven ONLY by the gesture's own autosave trigger

**Mechanism.** One new spec per feature, each with its own subject and its own failure reason:

- `test/browser_e2e/rotate_roundtrip.spec.js` — unlock the shapes layer through the panel's own
  control, show the rotation handle through the real `.be-shape-rotate` button, drag the handle with a
  REAL pointer gesture (`page.mouse`), read the committed `dataset.rotation` + the container's
  `transform`, wait past `AUTOSAVE_DEBOUNCE_MS` (1000 ms) for whatever the gesture armed, then perform
  a REAL `page.reload()` + re-inject and assert the angle came back on the live node.
- `test/browser_e2e/keyboard_nudge_roundtrip.spec.js` — select a section through the product's own
  UI (hover → `.be-select-section-button`), press `ArrowRight` ×5 / `Shift+ArrowRight` ×1 /
  `ArrowDown` ×3 with the playwright CDP keyboard, assert the exact px deltas, wait past the
  debounce, reload + re-inject, assert `left`/`top` came back.

Neither spec calls `persistLayoutNow`, `saveBrowserProbe`, `handleSaveBrowser`, `scanLayout` or any
other write seam: the ONLY thing that can put the mutation in the record is the gesture's own autosave
trigger. Each spec's header names the sibling that already owns the undo half
(`undo_stack_class_verification.spec.js` cases 2 and 5) so no subject is asserted twice.

**Decision-bearing difference.** It is the only candidate where the reload is fed by the trigger under
suspicion rather than by a flush the test performs. That is what makes the file able to FAIL for the
defect the card names (a rotate that never arms autosave) instead of merely reading storage back after
the test itself saved.

**Critical assumption.** `AUTOSAVE_DEBOUNCE_MS = 1000` (`js/dnd.js:451`) is the product's own notion of
"the edit settled", and waiting longer than it is legitimate rather than a hidden sleep: the
alternative — polling the storage record — needs a read seam that does not exist for a full layout
record, and inventing one would put test-only surface into the product.

**Fastest falsifier.** Run `rotate_roundtrip.spec.js` against the unpatched tree. Because
`sed -n '1655,1760p' js/main.js | grep -c scheduleAutosave` = **0** while `js/dnd.js:654`
(`nudgeActiveWrapper`) calls it, the rotate case must go RED (angle lost) and the nudge case must stay
GREEN in the same run. If BOTH are green pre-fix, the witness is not touching the missing link and the
candidate is dead.

**Primary failure mode.** A 1 s debounce is a real millisecond budget on a loaded CI host: if the
autosave write is slower than the reload, a correct product reads as a lost edit. Mitigated by waiting
past the debounce AND for the product's own save evidence (the `be-layout-saved`/toast surface the
drag path raises) rather than by sleeping a fixed amount and hoping.

**Requirements covered.** [BR-1] (rotate round trip), [BR-2] (nudge round trip), [BR-3] (the falsifier
IS this candidate's own RED run), and it keeps [BR-4] honest — a witness that cannot fail cannot keep
a guard suite meaningful.

**Basis:** the six measurements below, all taken on this worktree before this candidate was written.

- `grep -l "page.reload" test/browser_e2e/*.spec.js` → 6 files, and `grep -n "rotation"` across those
  same 6 → **0 matches**; `grep -nE "ArrowRight|ArrowUp|shiftKey"` across them → **0 matches**.
- `rotation_picker.spec.js` (4 cases) asserts only `dataset.rotation % 15 === 0` after a *synthetic*
  mousemove; no reload, no undo, no storage.
- `undo_stack_class_verification.spec.js` case 2 (nudge) and case 5 (rotate) round-trip mutate → undo
  inside ONE session; neither reloads.
- `sed -n '1655,1760p' js/main.js | grep -c scheduleAutosave` → **0**.
- `sed -n '600,665p' js/dnd.js | grep -c scheduleAutosave` → **1**.

**Verdict:** ADOPTED. It is the only candidate whose GREEN means what the card says it means, and its
RED is a measurement of the product rather than of the test.

**Recall condition:** if the rotate witness turns out GREEN on a tree whose rotate commit provably
cannot arm autosave (i.e. the restore path re-saves for another reason), this candidate's premise is
falsified — the witness would be measuring the boot path, not the gesture — and the file must be
re-shaped around the gesture's own record, not the reload's.

**Council disposition (round 1):** the consultant REJECTED an earlier version of this candidate for
letting the witness call an explicit save seam; that objection is what this file now encodes (the
consumer of this record can check it: neither spec calls a save seam). The specialist EXTENDED it with
the two-spec split, also encoded here. Full exchange: `council_round_01.md`.
