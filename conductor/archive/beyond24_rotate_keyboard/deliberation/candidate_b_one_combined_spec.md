# Candidate B — ONE combined spec for rotate + keyboard nudge

**Mechanism.** A single `test/browser_e2e/rotate_nudge_roundtrip.spec.js` holding two cases: a rotate
round trip and a nudge round trip, sharing one `before` hook (one extension context) and one
`reloadAndReinject` helper.

**Decision-bearing difference.** It is the only candidate that puts both card halves in one file — so
one context launch (~30 s measured: `rotation_picker.spec.js` = 4 passing in 2m) serves both cases, and
"the card is one issue" maps 1:1 to "one file".

**Critical assumption.** That the two cases can share a context without contaminating each other's
saved layout: they cannot be fully isolated, because the extension's storage is the persistent
Chromium profile — case 1's saved layout IS case 2's boot state.

**Fastest falsifier.** Ask whether a RED in the file names one defect or two. Case 2 pre-fix goes RED,
case 1 GREEN: the file reports "1 failing" and the reader has to know which half broke. A per-subject
file answers that by its own name.

**Primary failure mode.** One RED masks the other: after a product fix lands on the rotate trigger, the
nudge half's continued GREEN is invisible in the headline count, and a future regression of nudge in
the same file is attributed to "the round-trip spec" with no bisector — the "two subjects in one file"
objection that the BEYOND-14 (`byok_settings_persistence_types.spec.js`) and BEYOND-15
(`layer_reorder_keyboard.spec.js`) siblings were each created to solve, and which both of those files
state in their own headers as the reason they exist.

**Requirements covered.** [BR-1] and [BR-2] are *claimed*; [BR-3] (a falsifier that distinguishes the
two) is weakened to a single bit.

**Basis:** the two sibling precedents, read in this worktree — `byok_settings_persistence_types.spec.js`
header ("folding restack cases into it would make one file assert two subjects") and
`layer_reorder_keyboard.spec.js` header (same rule, same words) — plus the measured 2m cost of one
`rotation_picker.spec.js` run, which is the entire saving this candidate buys.

**Verdict:** REJECTED. The saved context launch does not pay for a file whose failure cannot be
attributed.

**Recall condition:** if the harness's per-context launch became the dominant cost of the e2e suite
(measured, not assumed — e.g. one case = 28 s of which 25 s is boot), the split's price would change
and this candidate should be re-opened as a `--grep`-separable single file.

**Council disposition (round 1):** the specialist's extension names this exact rejection, with the same
two precedents; recorded as accepted, not overridden.
