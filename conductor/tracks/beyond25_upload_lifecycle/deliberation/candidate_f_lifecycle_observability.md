# Candidate F — how a test (and a user) observes the lifecycle

A state machine nobody can read is a private variable. The card's finding is about *demonstration*,
so the observation surface is part of the deliverable, not an implementation detail.

## Measured constraints (commands run in this worktree, 2026-11-08)

| Probe | Command | Result |
|---|---|---|
| The repo already announces transient status text | `grep -rho "aria-live" js/ \| wc -l` / `grep -rho "\"role\", \"status\"" js/ \| wc -l` | **7** `aria-live` and **9** `role="status"` sites — an announced status line is the house pattern (`js/modals.js:83-84`, `js/activation_overlay.js:85-86`, `js/ai_arrange.js:982-983`) |
| The upload panel is ours to extend | `sed -n '632,682p' js/shape_picker.js` | the dashed `uploadContainer` (button + help text) is built inside `renderAssets("custom")` |
| The overlay **leaves the DOM** on OK/Cancel | `grep -n "!document.querySelector('.be-modal-overlay')" test/browser_e2e/custom_shapes_upload.spec.js` | every existing e2e case waits for the overlay to be *gone* — so the `placed` state, which happens as the modal closes, cannot be read off the DOM afterwards |
| The grid re-render wipes the panel | `grep -n "optionsContainer.innerHTML" js/shape_picker.js` | `js/shape_picker.js:566` (`optionsContainer.innerHTML = ""`) — the status node is destroyed on every `renderAssets`, so state must live OUTSIDE the DOM and be re-projected |

## Options

- **F1 — DOM `data-upload-state` on a `role="status"` / `aria-live="polite"` region inside the upload
  container, PLUS one annotated `window.ShapePicker.uploadLifecycle()` snapshot getter for the
  post-close `placed` state.** The DOM half is what a user (and the e2e) sees while the modal is
  open; the getter is the only way to witness `placed` after the overlay is gone, because the state
  outlives the node. *Adopted.*
- **F2 — DOM attribute only.** Complete for the three in-modal states and blind to `placed`
  (the overlay is removed in the same click) — the third state on the card would then be observed by
  inference from a shape count, which is the vehicle D rejected. Rejected.
- **F3 — Module variable only, no DOM.** Maximum convenience for the unit suite, zero user-visible
  demonstration — that is precisely the pre-change world the card complains about. Rejected.
- **F4 — Log the transitions to `console`/telemetry and assert on the log.** Observable to a harness,
  invisible to a user, and it adds a log surface with no reader in the product. Rejected.

## Verdict

**ADOPTED F1.** One `data-upload-state` attribute (the machine's projection, updated on every
transition and re-projected after each grid re-render) plus exactly one new namespace member
(`ShapePicker.uploadLifecycle`, a frozen snapshot getter). No new `window.*` global is published, so
the dead-export audit's direct-export count is unchanged; the new member is annotated at its
declaring site as a test seam naming its suite.

## Rejection cost

- F2: `placed` becomes an inference from a count, and the modal-closing edge is unmeasured.
- F3: the card's own finding — states that exist but are never exhibited — survives the fix.
- F4: a second, weaker observation channel whose only reader is the test that added it.
