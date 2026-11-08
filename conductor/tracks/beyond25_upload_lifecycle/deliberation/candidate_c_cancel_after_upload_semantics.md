# Candidate C — what "cancel-after-upload" must mean

The card's third state is `cancel-after-upload`. Two shipped contracts already constrain it, so
the decision is not free.

## Measured constraints (read at `master_nov04`)

| Contract | Where | What it pins |
|---|---|---|
| Modal **Cancel** after a successful upload saves to the library but must **not** touch the sheet | `test/unit/custom_upload_flow.test.js:137` (*"Cancel after upload resolves null with zero sheet mutation (library-only)"*) and `test/browser_e2e/custom_shapes_upload.spec.js` (*"Cancel after upload leaves the sheet untouched (library-only save)"*) — both introduced by track `custom_upload_templates_ux_20260909`, C-1 | Cancel ≠ destructive |
| The upload persists immediately | `js/shape_picker.js:1049-1056` (`Storage.saveCustomShape` + push into `layout.customShapes`) | by the time the modal closes, the shape is in the library **and** in the layout mirror |
| The library has no delete for shapes | `grep -n "deleteCustom" js/storage.js` | only `deleteCustomBorder` (`js/storage.js:424`) — shape deletion does not exist yet |

## Options

- **C1 — Keep modal Cancel library-only; add a distinct *Cancel upload* affordance in the
  `uploaded` state.** It removes the just-uploaded shape from `custom_shapes` (new
  `Storage.deleteCustomShape`, mirroring `deleteCustomBorder`) **and** from the layout mirror,
  refreshes the grid, restores the pre-upload selection anchor, and lands the machine in
  `cancelled`. *Adopted.*
- **C2 — Make the existing modal Cancel delete the just-uploaded shape.** *Rejected*: it breaks
  two shipped tests and an intentional product contract (a user who cancels the *picker* may
  still want the asset in their library later), and it would delete data on the same gesture
  users press to back out of a browse.
- **C3 — Only cancel *during flight* (`processing → cancelled`), nothing after the upload
  lands.** *Rejected*: the third state then depends on winning a race with a sub-200 ms local
  `FileReader`; it is not deterministically demonstrable, which is precisely the review finding
  ("not demonstrated") this card exists to close.
- **C4 — Defer the shape save until placement** (upload → `uploaded` in memory; persist on OK).
  Architecturally cleanest ("cancel-after-upload" = throw the staged buffer away), but it
  reverses C-1 (`custom_upload_templates_ux_20260909`) whose whole point was library-on-upload,
  and it would make the picker's Custom grid show an unsaved row — a bigger, unmeasured change
  to a shipped UX contract than this card authorises.

## Verdict

**ADOPTED C1.** Both names on the card are honoured without weakening either shipped contract:
the picker's Cancel stays non-destructive (existing tests stay green), and *cancel-after-upload*
becomes a real, counted edge — library length **before** vs **after** the discard, asserted in
both the unit suite and e2e.

## Rejection cost

- C2: two red tests + data loss on a back-out gesture.
- C3: the card's third state stays undemonstrable — the finding survives the fix.
- C4: a UX-contract reversal (`library-on-upload`) taken on this card's authority alone, with the
  C-1 tests rewritten to match — exactly the "silently substitute a different approach" failure
  the working agreement forbids.
