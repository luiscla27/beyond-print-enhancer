# Candidate C — extend the files that already touch rotate / nudge

**Mechanism.** No new spec: add the reload cases to `rotation_picker.spec.js` (rotate) and to
`undo_stack_class_verification.spec.js` case 2 (nudge), both of which already drive those two gestures
in a real browser.

**Decision-bearing difference.** It reuses gesture plumbing that is already proven in this harness
(`rotation_picker.spec.js`'s handle-drag, `undo_stack_class_verification.spec.js`'s `roundTrip` +
`pointerGesture`) instead of writing a third copy of it.

**Critical assumption.** That a file may carry a second subject once the second subject is
"adjacent" — here, that `rotation_picker.spec.js` (a PR #20 corners-feature record) can also host a
persistence witness, and that a per-class undo file can also host a persistence witness.

**Fastest falsifier.** Read `rotation_picker.spec.js`'s own docstring: "One test per user-facing UI
iteration available from the merged PR" — a reload round trip is not an iteration of that PR. The file
would then assert two contracts whose GitHub-issue provenance differs.

**Primary failure mode.** The BEYOND-14 track already hit the cost and recorded it: its AC named
`byok_settings_persistence.spec.js` as the home for five persistence cases, that file's entire subject
is the BYOK credential, so the track created a SIBLING and wrote the deviation into the sibling's
header. Extending here repeats the objection those precedents resolved, and it also makes
`undo_stack_class_verification.spec.js` fail for a reason its own header disclaims ("per-class undo
verification").

**Requirements covered.** [BR-1]/[BR-2] claimed; nothing about attribution.

**Basis:** `rotation_picker.spec.js:1-17` (the "one test per UI iteration" contract) and
`undo_stack_class_verification.spec.js:1-27` ("undone round trip", six numbered steps, no reload step);
`byok_settings_persistence_types.spec.js:14-22` (the deviation recorded when the same temptation came
up before).

**Verdict:** REJECTED. Zero edits to those two files keeps their green runs meaningful, which is the
same argument the BEYOND-14 track recorded when it declined to fold its cases into the spec its AC
named.

**Recall condition:** if the new specs turn out to duplicate more than a helper — i.e. if a reload case
has to re-derive a gesture the existing file already performs — the shared part belongs in
`_helpers/`, not in a third copy; re-open this candidate as "move the helper", not "move the case".
