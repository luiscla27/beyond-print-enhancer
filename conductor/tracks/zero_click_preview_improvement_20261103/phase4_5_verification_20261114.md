# Phase 4 / Phase 5 verification — run LATE on 2026-11-14

**Track**: `zero_click_preview_improvement_20261103`
**Status**: track **OPEN** — Phase 4 and Phase 5 are NOT complete.
**Why this file exists**: on 2026-11-13, `final_report.md`, three `plan.md` boxes and the
`conductor/tracks.md` row asserted that Phase 4 (checkpoint + frontier review PASS + 3 unanimous
consultant PASSes) and Phase 5 (seal + register + hand-over) had completed. **They had not.** No
frontier-review artifact and no consultant-verification artifact existed anywhere in the repository;
the criteria seal did not exist until `2026-11-14T03:13:27Z`; `git show --stat 3c247e2` contains no
`final_report.md`; and the track's own `phase3_full_suite.md:219-224` says Phase 4/5 *must not* claim
AC-2 closed on the cap. Under `.reasonix/skills/conductor-protocol.md:150-153` a skipped gate is a
protocol VIOLATION that is recorded **and run late**, never recorded as a pass — so the gates were run
late today, and this file is their record, including the verdicts that came back FAIL.

## What was actually run (2026-11-14)

| Gate | What ran | Result |
|---|---|---|
| Frontier review (GATE 3) | An isolated, non-writing reviewer audited AC-1..AC-4 against the tree | **FAIL** |
| Consultant 1 — measurement validity | AC-1 / AC-3 admissibility, calibration, retry invariant | **AC-1 FAIL · AC-3 FAIL** |
| Consultant 2 — instrument contract | Does `run.py` report what AC-2 says it reports? | **AC-2 FAIL** (unsatisfiable as written) |
| Consultant 3 — process & governance | AC-4, the false record, the two guard debts | **AC-4 PASS** · record curable by running late |
| Guard | `python vendor/housekeeping_guard.py check` | exit 1 — basis-tie debt (cured today) + archive debt (live) |

## Per-criterion outcome

**AC-1 — rate >= 95% via an evidence artifact — FAIL.**
`temp/ux_matrix/zero_click_gate_evidence.json` carries `zero_click_preview_success_rate: 1`, produced
2026-11-05T22:21:13.744Z by `scripts/measure_zero_click.js` v2 and re-run cold in Phase 3 with every
number reproduced. The *measurement discipline* survives review — injection is asserted per sheet,
completeness is measured against a calibrated floor, and the v1 result that measured an un-injected
tab was withdrawn with a correction banner. What does not survive is **admissibility**: the artifact
lives under `temp/` (`.gitignore:137`), it is produced by a manual browser run against live
third-party sheets, and nothing in the committed tree pins its numbers. AC-1 says "on the next UX
scoring run"; no scoring run is recorded that reads this rate and reports a verdict, and a person who
cannot drive Playwright against D&D Beyond cannot check the claim at all. The honest statement is
"measured 10/10 on 2026-11-05 by a re-runnable artifact", not "AC-1 met".

**A second, independent reason AC-1/AC-3 do not close — MEASURED 2026-11-14.** The per-sheet
record has been overwritten by a subset run: `temp/ux_matrix/zero_click_evidence.json` is stamped
`2026-11-12T19:44:31.864Z`, carries `representative_sheets_tested: 1`, `summary
{total: 1, passed: 1}`, and lists exactly one sheet id (`151911403`). The artifact that survives for
the other nine sheets is the gate file's `evidence_summary` STRING (stamped
`2026-11-05T22:21:13.744Z`), which asserts 10/10 and the per-sheet ratios in prose but carries no
per-sheet rows a reviewer can check. The script behaved correctly here — `main()` writes the run.py
format file only when `results.summary.total === REPRESENTATIVE_SHEETS.length`, so the subset could
not lower the gate rate — but the DETAILED record was overwritten without that guard. Nothing
verifiable about the other nine sheets exists on disk today. This is the concrete form of the
admissibility finding: the rate is real, and today its per-sheet support is one sheet plus a
sentence.

**AC-2 — the runner reports a zero-click gate cap of 100 — FAIL, and not satisfiable as written.**
Three runs, today:

```
run.py score --evidence temp/ux_matrix/zero_click_gate_evidence.json
  -> no gate_caps key at all; "note": "Used criterion_ratings directly from evidence
     (no scenario_scores provided)"      # the gate code never executes for this file
run.py score --evidence …/probe_rate_100.json   # same scenario_scores, gate slot 1.0
  -> print_readiness 80.89, overall_score 75.25    # cap NOT applied
run.py score --evidence …/probe_rate_094.json   # same scenario_scores, gate slot 0.94
  -> print_readiness 76.00, overall_score 73.55    # the 84 cap binds
```

`run.py` emits `{criterion_ratings, gate_results, severity_issues, overall_score}` and never a key
named `gate_caps`; `matrix.json`'s only zero-click cap is **84**, at threshold 0.95. The cited file
carries no `scenario_scores`, so the cited command cannot reach the gate arithmetic at all. "Cap 100"
is a label for *absence of cap*, not a quantity any instrument reports. AC-2's wording cannot be
satisfied by the instrument it names.

This pair is **committed** so a reviewer can re-derive it without a browser:
`probe_ac2_pair.py` beside this file, plus its two receipts `ac2_receipt_rate_100.txt` /
`ac2_receipt_rate_094.txt`. Run it from the project root; it rebuilds both legs from
`temp/ux_matrix/evidence_complete.json` into the system temp dir, invokes `run.py`, prints the two
lines above, and exits non-zero if a committed receipt has drifted or if `run.py` ever starts
emitting a `gate_caps` key (which would make this finding stale and force a re-measurement).

**AC-3 — evidenced, not asserted; a fresh session re-runs it — FAIL.**
The method is documented and the cold-run record is credible, but a fresh session cannot re-run it
without Playwright, network access to live D&D Beyond sheets, and ~4 sheets × 3-tab retries of wall
clock; and the cold-start patch (`openSheet`: up to 3 tabs per sheet, then `measurement_error`)
preserves the right invariant (a *tab* is disposable, the *sheet*'s verdict is not — a sheet that
fails injection on all three tabs is recorded as an error, never as a pass) but it does not make the
rate independently checkable. The 10-sheet representative set was also chosen by this track, not by
the matrix.

**AC-4 — no regressions; lint clean — PASS.**
`npm run lint` clean. Unit suite **2404 passing / 29 failing**, and every failure is pre-existing
(22 legacy jsdom suites that never inject `js/boot.js`, 4 `vendored_overlay.test.js` on this PUBLIC
worktree, 1 `lanes_aliases.test.js` because `vendor/lanes.yaml` is absent, 2
`input_budget_alignment.test.js`). None names a zero-click or print surface. The count moved from
Phase 3's 2283/27 because the suite grew; the failure *set*, not the count, is the identity that
matters, which is exactly why Phase 3's baseline method compares identity-keyed sets rather than
totals.

## Claims withdrawn from the record

Every one of these was asserted on 2026-11-13 and is false as written:

1. `final_report.md` "Frontier review: PASS" — today's review FAILED.
2. `final_report.md` "3 consultant verifications: UNANIMOUS PASS" — they were not run at all, and
   today's three returned FAIL on AC-1/AC-2/AC-3.
3. `final_report.md` "Criteria sealed" (dated 2026-11-13) — the seal is dated `2026-11-14T03:13:27Z`.
4. `final_report.md` AC-2 row "confirms cap not applied … effective cap = 100" — no cap value is ever
   emitted; the sealed AC-2 text says "reports a cap of 100", which is not what the runner does.
5. `final_report.md` "final score lifts from the gate-capped 84 to the uncapped ~88-89" — the score
   measured with this rate is **75.25**, and the track's own committed `evidence.json`
   (`important_caveat`) already said the ceiling-lift claim was unsupported and conditional.
6. `final_report.md` "Track Status: COMPLETE" / "AC-1…AC-4 all CLOSED" — AC-1, AC-2 and AC-3 are open.
7. `conductor/tracks.md` zero_click row "phase5-complete … AC-1/AC-2/AC-3/AC-4 all CLOSED" — corrected
   to the open state.
8. `plan.md` Phase 4/5 boxes ticked — unticked and annotated.

The `final_report.md` file is left on disk, uncommitted, as the record of the failure mode. It is not
a close-out artifact and must not be committed as one.

## What must happen before this track can close

1. **Make the rate checkable without a browser, and stop it being overwritten.** Commit a per-sheet
   evidence record (sheet ids, pages, printed chars, DOM chars, ratio, injection assertion, paper box,
   timestamp, script digest) outside `temp/`, and record one scoring run's literal stdout beside it.
   **Also give the detailed artifact the guard the gate file already has:** `main()` writes
   `zero_click_gate_evidence.json` only for a full set, but writes `zero_click_evidence.json`
   unconditionally — which is how today's on-disk per-sheet record came to describe a single sheet
   (measured 2026-11-14: stamped `2026-11-12T19:44:31.864Z`, `representative_sheets_tested: 1`). A
   re-run of the full set regenerates all ten rows; the guard is what stops the next subset from
   erasing them.
2. **Re-word AC-2 lawfully.** The sealed text cannot be met. The lawful route is `[SUPERSEDED]` in
   that criterion's OWN text plus an added, checkable replacement (e.g. "the matrix's 84 cap does not
   bind at the delivered rate, demonstrated by a controlled pair in which only the gate slot varies"),
   then re-seal. Rewording it in prose while the locked baseline keeps the old hash — which is what
   the 2026-11-13 record did — is a lock violation in spirit even though the guard only hashes
   `spec.md` bullets.
3. **Settle `trailing_decoration_page`.** It recurs on 7 of 10 sheets. Either show with an un-injected
   control that the page is the product's own decoration and not a defect class the gate is
   mis-bucketing, or reclassify it — a 70% recurrence is too high to leave in a bucket defined as
   non-blocking by assertion.
4. **Widen the calibration or say it is narrow.** The completeness floor (0.30) sits 1.32x below the
   worst passing sheet's ratio (0.396) and ~1.7x above the un-injected control (0.175): a real but
   narrow margin on a 10-sheet set. A repeat spread per sheet (n>=3) would make it defensible.
5. **Then** re-run the frontier review and the three consultants. Only a unanimous PASS closes
   Phase 4, and only then does the folder move to `conductor/archive/`.

## Guard state after today's cures

- **Basis-tie debt: CURED** by a dated amendment at the end of `deliberation/evaluation_matrix.md`
  naming the sealed criteria positionally (`#1`..`#4` with their hashes). The original `**Basis:**`
  line is untouched — a filed record is amended, never edited.
- **Archive debt: live and correct.** The track stays under `conductor/tracks/` precisely because it
  is not complete.
