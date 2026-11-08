# Evaluation matrix — beyond22_canvas_filters

**Basis:** the seven card criteria sealed in `spec.md` (`CARD-AC-1` … `CARD-AC-7`), transcribed from the
BEYOND-22 line in `conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:45`, plus the
constraints this tree imposes on any answer (the panel suites, the print-identity guard, the fleet's
collision rule). 1 = worst, 5 = best. Where a cell is decided by an instrument, the instrument is named.

Candidate ids match the `candidate_*.md` files in this directory.

## Decision A — what closes a "never shown open" card

| Criterion | Instrument | a1 demonstration only | **a2 demo + falsified fix** | a3 redesign surface |
|---|---|---|---|---|
| Witnesses all six card words | the e2e spec | 3 (undo cannot be witnessed) | **5** | 5 |
| Can FAIL (not vacuous) | the spec's red run | 4 | **5** | 5 |
| Collision with BEYOND-20/23/27 | `git diff --stat js/controls.js` | **5** (none) | 3 (4 expressions) | 1 (order + new controls) |
| Keeps the card's own verb (*shown*) as the goal | card text | 5 | **5** | 2 (turns it into a redesign) |
| Leaves the tree honest if it stops today | `verification.md` | 2 (documents a lie) | **5** | 3 |
| Cost (5 = cheapest) | — | **5** | 3 | 1 |

**Adopted: a2.** a1's only advantage is that it touches nothing, but it can only be finished by
asserting the wrong behaviour; a3 is a different card (BEYOND-27's) wearing this one's title.

## Decision B — which instrument counts as a witness

| Criterion | Instrument | **b1 browser e2e** | b2 jsdom unit | b3 capture only |
|---|---|---|---|---|
| Says "a user can SEE it" | rects + PNG | **5** | 1 | 5 |
| Says "the store and the pixels agree" | `readGlobalFiltersProbe` + chain | **5** | 3 (stubs) | 1 |
| Can be red for the measured defect | the red run | **5** | 3 (would need style recompute) | 1 (a picture of a grey sheet is ambiguous) |
| Speed (5 = fastest) | — | 2 (~35 s / run) | **5** | 3 |
| Stable in this tree | `npm run test:e2e` | 4 | **5** | 4 |

**Adopted: b1 as the verdict, b3 as the artifact half, b2 as the cheap rule-pin.** They are not rivals
for one job: b1 answers "was the surface shown and is the state real", b2 answers "does the panel still
follow the rule" on every `npm test`, b3 answers "what did it look like".

## Decision C — what "Undo" means on this surface

| Criterion | Instrument | **c1 shipped revert paths** | c2 new Undo control | c3 prefs in the layout stack |
|---|---|---|---|---|
| Corresponds to something a user can do TODAY | product | **5** | 1 | 1 |
| Names the measured gap instead of hiding it | `final_report.md` | **5** | 4 | 2 |
| Collision with BEYOND-23 | `js/undo.js` | **5** (untouched) | 4 | 1 |
| Naming clarity in one panel | copy audit | 4 (two meanings, labelled) | 2 (two "Undo" controls) | 3 |
| Closes the card without inventing scope | card text | **5** | 3 | 2 |

**Adopted: c1.** c2 and c3 are both *features*, not witnesses; c3 additionally means "undoing a drag
reverts a filter", which is a regression dressed as coverage.

## Decision D — where the falsy-zero defect is fixed

| Criterion | Instrument | **d1 call site** | d2 storage | d3 emit path |
|---|---|---|---|---|
| Fixes the measured symptom | the e2e undo case | **5** | 1 (impossible: `0 \|\| 100`) | 1 (emit path was correct) |
| Keeps the print-identity guard intact | `print_identity_filters` + probe | **5** | **5** | 1 |
| Blast radius | `git diff --stat` | **4** (js/controls.js, 4 reads) | 3 (format for 3 consumers) | 2 (guard weakened) |
| Testable both ways | unit + browser | **5** | 3 | 3 |
| Cost (5 = cheapest) | — | **5** | 2 | 2 |

**Adopted: d1.** A read error is fixed where the read happens; d2 cannot even express the fix; d3 would
weaken a guard that exists to protect the printed text layer.

## The losing cells, kept as known costs

- **a2 costs collision** (3): `js/controls.js` is shared with BEYOND-20/23/27. Mitigation: the diff is
  four expressions in one block, named in `verification.md` for the collision-ordered integration.
- **b1 costs time** (2): the witness is the slowest gate in this track. Mitigation: it is registered as
  its own npm script and its cases are independent of each other, so a re-run after a fix is targeted.
- **c1 leaves a gap** (4 naming): a committed non-default filter value still has no undo. Mitigation: the
  gap is recorded as `BEYOND-22-F1` with the measured evidence, not asserted as covered.
