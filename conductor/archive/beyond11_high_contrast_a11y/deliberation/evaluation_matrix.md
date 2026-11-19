# Evaluation matrix — HC mode shape

**Basis:** the five acceptance criteria this matrix scores are the card's own, transcribed in `spec.md` under "Acceptance Criteria"; the constraints the tree imposes are the assertions in `test/unit/ui_theme.test.js`, the tray contract in `js/controls.js`, and the unregistered-gate finding recorded against `scripts/high_contrast_gcontrast.js`. Where a cell is decided by an instrument, the instrument is named in its column.

Scored against the constraints this tree imposes. 1 = worst, 5 = best. Candidate ids match the
`candidate_*.md` files in this directory: `a` = token set + class block, `b` = `prefers-contrast`
only, `c` = `be.ui` record, `d` = rendered-contrast gate.

**Basis tie:** the candidates are scored against criteria [AC-1] and [AC-2] of this track's sealed baseline (the five labels [AC-1] … [AC-5] sealed into `metadata.json` at close-out), because those are the two criteria a SHAPE can decide; [AC-3] … [AC-5] are decided by the print path and the gate, not by this choice.

| Criterion | Instrument | a token set + `.hc-mode` block | b `prefers-contrast` only | c `be.ui` record | d rendered-contrast gate |
|---|---|---|---|---|---|
| Satisfies AC-1 "toggle in settings panel" | `js/controls.js` tray contract (232px, one `buttons[]` entry) | **5** | 1 | 5 | – |
| Survives `test/unit/ui_theme.test.js` (first-`:root` exact set, no-new-hex) | the suite itself | **5** | 5 | – | – |
| Actually changes what paints (component rules interpolate literal hex) | `getComputedStyle` in the gate | **5** | **1** (would change nothing without restating the rules anyway) | – | – |
| Reachable by a keyboard/pointer user | the spec's click on `#be-btn-high-contrast` | **5** | 2 | – | – |
| Durable across reloads and permission changes | spec (one reload) + call-time resolution | 4 (block is long) | 2 | **5** | – |
| Can FAIL (not vacuous) | gate exit code on the pre-implementation tree | – | – | – | **5** |
| Cost (5 = cheapest) | 95 `color:` declarations to restate | 2 | 5 | 4 | 3 |
| Drift risk (5 = lowest) | base sheet vs override block | 2 | 5 | 3 | 5 |

**Adopted: a + c + d, with b folded in as the "no choice made yet" default.**

The two losing cells are recorded as known costs, not eliminated: `a` scores 2 on cost and drift
because the override block shadows 95 base declarations. The mitigation is that the GATE measures
every family through the browser, so a base rule that gains `!important` later and outranks the
override turns the gate red instead of silently shipping a sub-4.5:1 pair.

## Verdicts

### candidate_a_hc_token_set_block.md

**Verdict:** ADOPTED. It is the only shape that clears the three `test/unit/ui_theme.test.js`
constraints at once, and it is the only one that can be driven by a click, which AC-1 requires. Cost
accepted knowingly: the block shadows 95 emitted declarations, and that drift is measured by the gate
rather than trusted.

### candidate_b_prefers_contrast_media.md

**Verdict:** REJECTED as a whole, ADOPTED as the default only. It cannot satisfy AC-1 by construction,
and in this harness its AC-2/AC-5 numbers would describe the emulator's flag instead of a state a
user can enter. The OS preference survives as the seed value used when the user has never chosen.

### candidate_c_be_ui_record.md

**Verdict:** ADOPTED. The read-through rule (an empty store is not proof of no choice) is the deciding
detail: without it, every user who toggled while `chrome.storage` was unavailable would silently lose
the preference. The junk-drawer alternative is rejected for being unbounded.

### candidate_d_rendered_contrast_gate.md

**Verdict:** ADOPTED. It is the only admissible GATE because it can fail — measured, not asserted: it
fails with `MODE-IS-A-NO-OP` on the pre-implementation stylesheet. The token-table calculator is kept
as the design instrument, not promoted to a gate.
