# Phase 1 Text Charter A — intent-and-mission (consultant 1)

**Track**: `accessibility_rescore_20261112` · **Phase**: 1 — Cluster A (Contrast / SC-H3)
**Charter**: INTENT AND MISSION — did the phase do what the ORIGINAL requirement and the track's
mission required, not merely what its own tests assert? You restate the requirement in your own
words, then name the artifact that satisfies it. You RUN the verification path; you do not read
the phase's summary and agree with it.

## The original requirement (verbatim from spec.md)

> Raise the **Accessibility** criterion rating from **62 → 90+** on the UX scoring matrix by
> completing the broader accessibility re-score deferred from `accessibility_improvement_20261103`
> (AC-1). This encompasses contrast (SC-H3/BEYOND-11), focus management (Cluster B), and residual
> names/states polish, while keeping all guard disciplines green.

The Phase 0 OSD decision (`conductor/tracks/accessibility_rescore_20261112/deliberation/`)
admitted ONE cluster for Phase 1: **Cluster A — Contrast / SC-H3**, as **in-place patches**
(decision `d-accessibility_rescore-phase1-cluster-a`). Clusters B (focus) and C (names/states)
were explicitly retained for later phases. So the phase's OWN mission is narrower than the
spec's AC-1 — the question you must adjudicate is whether Phase 1 delivered what Cluster A was
chartered to deliver, and whether the gap to AC-1 (90+) is honestly recorded rather than hidden.

## The spec's acceptance criteria (from spec.md)

- **AC-1**: Accessibility criterion ≥ 90 on UX scoring matrix.
- **AC-2**: Core-flow accessibility gate continues to PASS — all core flows operable without
  mouse (no regression).
- **AC-3**: No regressions in full unit suite (≥ 2229 passing, 0 new failures) and `npm run lint`
  clean.
- **AC-4**: Injected-scope collision guard, dead-exports tripod, scripts hygiene, lint, and smoke
  all pass on the delivered tree.

## What the phase claims (read the evidence yourself — do not trust this list)

- `conductor/tracks/accessibility_rescore_20261112/phase1_execution_review.md` — the GATE 3
  frontier review document (sections 1-3 written by the executor; section "Reviewer's verdict"
  is the part YOU are, in part, being asked to supply from the intent side).
- Product diff: `js/ui_theme.js` (six base-mode ink lifts + two new hover rules),
  `js/properties_panel.js` (clip note ember ink), `scripts/high_contrast_gcontrast.js`
  (new base_ratio_floor 4.5), `test/unit/accessibility/contrast.test.js` (NEW, 12 cases),
  `test/browser_e2e/high_contrast_accessibility.spec.js` (AC-2 control inverted).

## Your end-to-end exercise (run these; report exit codes)

```
cd C:\luiscla27\projects\dndbeyond-printenhance
node scripts/high_contrast_gcontrast.js            # HC + standard mode, the phase's own gate
node temp/scratch/be12_phase4/per_mode_report.js   # the SAME artifact read per mode (see below)
npx mocha test/unit/accessibility/contrast.test.js  # the 12-case invariant (10 + 2 finding pins)
```

> **YOU HAVE NO SHELL ON THIS HOST (measured 2026-11-12).** The named-substitution this gate
> mandates for that case is in force: the executor's CAPTURED RUNS are in
> `temp/scratch/gate_evidence/evidence_bundle.md` — every command above appears there with its
> exit code and verbatim output, plus the full product diff, the new test file verbatim, both
> suite summaries and the UX matrix result. Read the bundle as the runs. What the substitution
> does NOT establish: you cannot re-run anything, so a claim the bundle does not carry output
> for is unverified by you — name it as such rather than assuming it.

> **CONTRADICTION YOU MUST ADJUDICATE (raised by the executor, F-P1-1).** The Phase 0 decision
> projection's integration acceptance #1/#2 are written as `high_contrast_gcontrast.js
> --mode=standard` and `--mode=hc`. The gate parses NO `--mode` flag (`process.argv` is read only
> for `--stylesheet`/`--quiet`/`--headed`, lines 236-241; the `for (const mode of ["base","hc"])`
> loop at line 438 always measures both modes). The proof is STRUCTURAL, not a text comparison:
> `node temp/scratch/be12_phase4/noop_proof.js` runs the gate bare, `--mode=standard` and
> `--mode=hc` and shows all three produce the same mode coverage, pair counts, per-mode floor
> counts, `.hc-mode` change count, stylesheet sha and verdict — because stdout itself is NOT
> reproducible (F-P1-2: `hero-print-row`'s ground alternates `#F2D79A` 11.48:1 ↔ `#F1D598` 11.29:1
> across runs of unchanged bytes). So those two acceptance lines are vacuous as commands;
> `per_mode_report.js` is
> the runnable form of what they were supposed to prove (it reads the gate's own `report.json`
> per mode and re-hashes the delivered stylesheet). Judge: is the SUBSTANCE of acceptance #1/#2
> met by that artifact, and is declaring an unrunnable command in a decision record a defect you
> would fail the phase on? Say which, with the numbers.

Read these artifacts and check the numbers are internally consistent (the protocol's
CONTRADICTION duty — if the phase's own record disagrees with its own artifacts, that is a
finding you MUST report):
- `temp/visual_logs/beyond11_gcontrast/report.json` (green both modes)
- `temp/be12_baseline/gcontrast_red_report_20261112.json` (the RED baseline the fix falsified)
- `temp/ux_matrix/evidence_phase1_clusterA.json` + `temp/ux_matrix/result_phase1_clusterA.json`
  (the claimed 62 → 70.33)
- `temp/scratch/rescore_full_suite_after_fp12.txt` (post-F-P1-2-cure tree, 2361/28) vs
  `temp/scratch/base2_suite.txt` (clean HEAD, 2297/29)
  (the failing-set name-diff behind the "0 new failures" claim)

## The questions you must answer

1. Restate the mission Phase 1 was actually chartered for (Cluster A only) in your own words.
2. Name the artifact(s) that satisfy it, with the measured numbers you observed.
3. AC-1 as written (≥ 90) is NOT met by this phase (measured 70.33). The phase's review doc
   calls this a spec-scope gap, not an execution failure. Do you agree, and on what evidence?
   Is the recording honest, or does any artifact over-claim?
4. Was the phase's own charter violated anywhere (the locked invariants: in-place patches only,
   no new module, no new top-level bindings, gate run in BOTH modes)?

## Answer contract (verbatim markers)

**Position:** agree | extend | alternative | reject
**Blocking fact:** <the single fact that blocks phase close, or "none">
**Would change my position if:** <the artifact/measurement that would flip your verdict>

Then your verdict on the charter: **PASS** or **FAIL**, with the per-AC evidence you exercised.
