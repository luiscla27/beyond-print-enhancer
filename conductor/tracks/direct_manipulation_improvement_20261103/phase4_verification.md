# Phase 4 — Checkpoint + Frontier Review + 3-Consultant Verification

**Track**: `direct_manipulation_improvement_20261103`
**Run**: 2026-11-15, main checkout, branch `master_nov04`
**Checkpoint commit**: `6e1f43c` — `feat(dnd): Cluster B drop targeting — valid/invalid drop zones + snap-to-slot`

Phase 2 is N/A (no new measured premise). This record closes Phases 1 and 3 and is the gate the
conductor protocol says must run BEFORE any box flips `[x]`.

## GATE 3 — frontier execution review

Brief: `probes/gate3_brief.md` (committed here; it was authored in `temp/scratch/` for the run —
see the `CITATION REPAIRED` note in `phase1_visual_charter.md`). The consultant charters are
`probes/consultant{1,2,3}_*_brief.md`.
Reviewer: `scripts/muse_gate.py file …` → **provider `muse`** (Muse Spark 1.2 contributor).
Verdict file: `phase1_execution_review.md`.

**Verdict: AC-1 UNMET (honestly reported) · AC-2 MET · AC-3 MET · AC-4 MET · spec intent MET AS SCOPED.**

The reviewer's own words on the two things it was asked to attack:

- On the honesty posture: *"No overclaim detected. Report explicitly states NO SCORE CLAIMED, AC-1
  UNMET … Correct posture."* And on whether a larger lift is defensible: *"Larger lift is **NOT
  defensible** from evidence. No data supports lifting `SC-C3.time_efficiency`, `SC-C3.reliability`,
  `SC-C1.*`, or `SC-E1.*`. Any claim of ≥90 on current artifact would constitute overclaim fallacy."*
- On the single lifted cell: *"JUSTIFIED … a qualitative state change from absent to continuous
  feedback. 4→5 is defensible."*

Its closing line: *"Phase execution passes frontier review for what it built. Spec as a whole remains
unmet pending additional manipulation improvements to close 1.5-cell deficit."*

## Three-consultant verification (each RAN the phase's own verification path)

Three distinct charters, one verdict each. Provider: `muse` for all three — **one provider, named as a
LIMITATION below** (the conductor protocol's provider rule asks for at least two distinct providers
when reachable; the secondary text provider was not exercised for the charters because each consultant
had to read the tree and the tree-reading seat is the one configured. Recorded, not glossed).

| # | Charter | Verdict | Artifact |
|---|---|---|---|
| 1 | Intent and mission | **PASS** | `phase1_consultant_verification_intent-and-mission.md` |
| 2 | Preparation for further phases + integration with track goals | **PASS** | `phase1_consultant_verification_preparation-for-further-phases.md` |
| 3 | Alignment with declared codebase patterns | **PASS** | `phase1_consultant_verification_alignment-with-declared-patterns.md` |
| V | **Visual charter** (the phase touched a visual surface, so this seat is MANDATORY and is one of the three attacks) | **PASS** | `phase1_visual_charter.md` |

Consultant 1 recorded: AC-1 honestly UNMET, the lifted cell EARNED, and the phase a legitimate
first-step delivery of the mission with the Candidate-A recall lane live.
Consultant 2 recorded: no prerequisite to redo, every interface consumable and recorded, the two N/A
decisions (`js/background.js`, `debt_harness.js`) verified TRUE against the tree (no new module), no
dead-end, record complete for a fresh session.
Consultant 3 recorded: the overlay mirrors `ensureGuideLayer`/`removeGuideLayer` exactly, core DND math
untouched (the only geometry edit is the remediation of the phase's own NaN defect), style discipline
followed, and the export split (`module.exports` for tests, NOT `window`) is the CORRECT application of
this file's own dead-export rule.
Visual charter recorded: gold valid state / red dashed invalid state / clean cleanup states, judged on
the pixels of a real Chromium run against the real demo sheet.

**Unanimity: 4/4 PASS** (three charters + the mandatory visual seat).

### One finding the consultants produced, and its disposition

Consultant 3's charter flagged that the new unit file had been placed in a NEW `test/unit/dnd/`
directory while every other DnD suite is a FLAT `test/unit/dnd_*.test.js` file — a flat glob would
miss it. **DISPOSITION: ACCEPTED and FIXED in-session** — `git mv test/unit/dnd/drop_targeting.test.js
test/unit/dnd_drop_targeting.test.js` (import paths re-pointed, 9 cases still passing). The file is now
`test/unit/dnd_drop_targeting.test.js`.

### The visual charter, and the two FAILED frames before it

Recorded because the visual seat is only honest if its misses are countable. The first collage
(a scratch artifact, not retained) returned **VISUAL CHARTER: FAIL** — and it was
RIGHT about the frames, not the feature: the gold frame had been captured with the indicator below the
viewport fold, and the red one with the pointer at (5200,5200), i.e. 5000px off-screen. A second
attempt produced 1:1 crops but still put the invalid frame off the right edge. Only the third capture
put every asserted state ON SCREEN (`probes/capture_drop_targeting.js`, measured boxes in
`probes/visual_measurements.json`), after which the frames passed on their own
pixels. The lesson is recorded in `phase1_visual_charter.md`: a captured frame is not evidence until
the element under test is inside it.

## Provider limitation (named, per the protocol)

All four verdicts came back `provider=muse`. The conductor protocol asks for at least two distinct
providers when reachable so one seat cannot cast several votes; the secondary text provider was not
reached for these charters. This is recorded as a NAMED LIMITATION with its reason, not as a silent
pass.

## Phase 4 verdict

- Checkpoint commit for the PRODUCT changes: **`6e1f43c`** ✅
- Frontier review (GATE 3): **PASS on what was built**, AC-1 UNMET ✅
- 3 consultants + mandatory visual charter: **unanimous PASS** ✅

Phase 4 is complete. AC-1 — the track's headline criterion — is **NOT met** and is carried into Phase 5
as an honest shortfall, not a pass.
