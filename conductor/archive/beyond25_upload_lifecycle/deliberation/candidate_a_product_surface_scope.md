# Candidate A — what "upload lifecycle states" must mean for BEYOND-25

Card verbatim: *"upload lifecycle states not demonstrated (file-selection, placed,
cancel-after-upload)"*.

## Measured starting point (commands run in this worktree, 2026-11-08)

| Probe | Command | Result |
|---|---|---|
| Existing automated coverage of the three states | `grep -n "it(" test/browser_e2e/custom_shapes_upload.spec.js` | 5 `it(` rows, incl. *"choosing a local image keeps the picker open, preselects it, and OK places the shape"* and *"Cancel after upload leaves the sheet untouched (library-only save)"* |
| Existing unit coverage of the flow | `grep -n "it(" test/unit/custom_upload_flow.test.js` | 6 `it(` rows (upload keeps modal open / cancel / switch mode / cancelled compression / in-flight guard / identity by base64) |
| **Visible** lifecycle state in the UI | `sed -n '646,672p' js/shape_picker.js` | the Upload button is only `disabled = true` while working; **no status text, no progress state, no cancel affordance, no error state, no "placed" state** |
| User-visible strings emitted by the flow | same read | one toast on success (`Uploaded "x" — press Add Shape to place it.`) and one error toast; **nothing for `selecting`, nothing for `placed`, nothing for `cancelled`** |

So the *automation* exists, and what does **not** exist is the thing the card names: the
states are not *exhibited*. A state a user cannot see and a test cannot read is not a state.

## Options

- **A1 — Evidence-only closure.** Run the existing `custom_shapes_upload.spec.js`, quote
  `5/5 passing`, close the card. *Rejected*: the states would still be invisible in the UI, so
  the claim "demonstrated" would be an inference from a spec that proves *behaviour* (a shape
  was created) rather than *state* (the flow told the user which of file-selection /
  placed / cancel-after-upload it was in). It also fails the fleet rule that every claim is a
  command **and** a count **of the thing claimed**.
- **A2 — Visible, testable state machine in the Custom tab upload panel.** Add explicit states
  `idle → selecting → processing → uploaded → placed | cancelled | error`, rendered as an
  `aria-live` status line inside the existing dashed upload container, with the two lifecycle
  actions the card names: file-selection (a `selecting` state between the click and the change
  event) and cancel-after-upload (an explicit *Cancel upload* affordance in the `uploaded`
  state that discards the staged shape). *Adopted*.
- **A3 — Full upload manager** (queue, multi-file, % progress bar, per-item retry). *Rejected*:
  no measurement vehicle in this track's scope, the card asks for three states and not a queue,
  and a progress bar for a sub-200 ms local `FileReader` is theatre (a percentage that jumps
  0→100 is a worse affordance than an indeterminate "Uploading…").

## Verdict

**ADOPTED A2.** Scope is exactly the card's three states made visible and measurable, plus the
error state the same code path already produces (an error with no state is how the current
failure mode hides).

## Rejection cost

- Without A2 the card can only be closed by inference (A1), which is the exact failure the
  fleet brief forbids: *"Every claim in verification is a command + a count, never an inference."*
- Without A2 the audit finding recurs at the next sweep: the picker still shows a dead button
  during upload and nothing at all after a cancel.
