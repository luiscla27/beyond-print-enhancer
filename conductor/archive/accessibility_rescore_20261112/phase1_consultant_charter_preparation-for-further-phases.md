# Phase 1 Text Charter B — preparation-for-further-phases + integration (consultant 2)

**Track**: `accessibility_rescore_20261112` · **Phase**: 1 — Cluster A (Contrast / SC-H3)
**Charter**: PREPARATION FOR THE FURTHER PHASES, AND INTEGRATION WITH THE TRACK GOALS — can the
NEXT phase START from what this phase left? No hidden prerequisite consumed without being
recorded, no interface the next phase cannot consume, no step the next phase would have to
silently redo, no lane that dead-ends short of the track's stated goal. You RUN the path; you do
not read the summary and agree.

## The track's goal and the phase ladder

Goal (spec.md): accessibility criterion 62 → **90+** on the UX scoring matrix, all guard
disciplines green, no regressions. The OSD decision projection
(`conductor/tracks/accessibility_rescore_20261112/deliberation/decision_projection.md`) split
the work into three clusters:

- **Cluster A — Contrast / SC-H3** (THIS phase, delivered)
- **Cluster B — Focus management** (Phase 2 candidate; recall condition recorded in the OSD)
- **Cluster C — Residual names/states** (Phase 3 candidate)

Measured now: criterion 62 → **70.33** (SC-H3 1.0 → 4.3 composite; the other 11 mapped cells
unchanged). The remaining 19.67 points are owned by Clusters B and C.

## What Phase 1 left behind (verify each is consumable)

1. `js/ui_theme.js` — lifted six base-mode ink uses off the two dim families; the dim tokens
   (taupeFaint, emberDim) are retained as DECORATIVE-ONLY (hairlines/seams) with rewritten
   comments. Cluster B/C work will touch the same file (focus outlines are gold-family;
   names/states may touch more chrome) — check the file is left in a state a next patch can
   build on without re-litigating the dim tokens.
2. `scripts/high_contrast_gcontrast.js` — the gate now floors STANDARD mode at 4.5:1
   (`base_ratio_floor: 4.5`) in addition to HC mode. Cluster B introduces focus-ring pixels and
   possibly new states — does the gate's PAIRS table have a seam for new pairs, or will the next
   phase have to restructure the gate? Run it both modes and read the script.
3. `test/unit/accessibility/contrast.test.js` — NEW invariant suite, 12 cases (10 at the Phase 1
   checkpoint + 2 Phase-4 cases pinning F-P1-1/F-P1-2). The next phase
   adds focus/names tests; check the harness seams (JSDOM injection) are reusable, not
   one-off.
4. `test/browser_e2e/high_contrast_accessibility.spec.js` — AC-2's sensitivity control was
   INVERTED (base mode now clears AA on its own AND the mode must still move ink, 20/41 pairs).
   Is that inversion a stable control for the next phase, or a test that will break when
   Cluster B lands?
5. The honest gap note: the decision projection predicted interim ≥ 75; measured 70.33. The
   projection's arithmetic is recorded as optimistic. Does `deliberation/decision_projection.md`
   still give Cluster B/C a reachable path to 90, or does the projection need re-basing before
   Phase 2 starts? Read it and judge.

## Your end-to-end exercise (run these; report exit codes)

```
cd C:\luiscla27\projects\dndbeyond-printenhance
node temp/scratch/be12_phase4/per_mode_report.js   # per-mode read of the gate's own artifact
npx mocha test/unit/accessibility/contrast.test.js
node --check js/ui_theme.js && node --check scripts/high_contrast_gcontrast.js
```

> **YOU HAVE NO SHELL ON THIS HOST (measured 2026-11-12).** The named substitution this gate
> mandates applies: `temp/scratch/gate_evidence/evidence_bundle.md` carries the executor's
> CAPTURED RUN of every command above — command, exit code, verbatim output — plus the full
> product diff, the new test file verbatim, both suite summaries, the HC e2e transcript and the
> UX matrix result. Read the bundle as the runs, NAME the substitution in your answer, and state
> what it does not establish (you cannot re-run anything; a claim the bundle carries no output
> for is unverified by you).


> Note for Phase 2/3 (F-P1-1 + F-P1-2, disclosed): the Phase 0 decision projection declared
> `high_contrast_gcontrast.js --mode=standard` / `--mode=hc` as integration acceptance, but the
> gate implements no `--mode` flag — proven structurally by
> `temp/scratch/be12_phase4/noop_proof.js` (exit 0). F-P1-2 adds that the gate's stdout is not
> byte-reproducible across runs of the same bytes (`hero-print-row` ground `#F2D79A` 11.48:1 ↔
> `#F1D598` 11.29:1), so any Phase 2/3 acceptance that compares text output is unsound from birth.
> If Phase 2/3 write their acceptance the same way, the same vacuity recurs — judge whether this
> track's records leave the next phase a runnable contract.

Then READ (do not skim — the next phase's consumability is in the details):
- `js/ui_theme.js` (the six lifted rules + the two new hover rules + the dim-token comments)
- `scripts/high_contrast_gcontrast.js` (the PAIRS table structure and the base floor assertion)
- `test/unit/accessibility/contrast.test.js` (the harness seams)
- `conductor/tracks/accessibility_rescore_20261112/deliberation/decision_projection.md`
  (the Cluster B/C path and its recall conditions)

## The questions you must answer

1. Can Cluster B (focus management) START from this tree without redoing any Phase 1 step?
   Name any hidden prerequisite Phase 1 consumed but did not record.
2. Is there any interface Phase 1 produced that the next phase CANNOT consume (a gate whose
   PAIRS table cannot admit focus pairs, a test harness that cannot extend, a comment that
   lies about the tokens it documents)?
3. Does the path from 70.33 to 90+ still exist per the decision projection, and is the
   projection's optimism honestly recorded?
4. Integration: does the phase's own record (plan.md checkboxes, metadata.json phase statuses,
   the execution review) internally agree — or does a box assert something its own cited
   artifact contradicts (the CONTRADICTION duty)?

## Answer contract (verbatim markers)

**Position:** agree | extend | alternative | reject
**Blocking fact:** <the single fact that blocks phase close, or "none">
**Would change my position if:** <the artifact/measurement that would flip your verdict>

Then your verdict on the charter: **PASS** or **FAIL**, with the evidence you exercised.
