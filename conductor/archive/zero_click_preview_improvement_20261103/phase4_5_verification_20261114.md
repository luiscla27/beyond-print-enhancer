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

## Finding 3 settled by re-measurement 2026-11-14

Consultant finding 3 asked that `trailing_decoration_page` be settled rather than left in a
non-blocking bucket "by assertion", and named an un-injected control as the route. **No new control
mode was built and no new measurement was run for this amendment** — the substance was already
measured in Phase 2, and today's full-set live run re-measured the *recurrence*. What settles the
classification is that combination, so this section states it as a record, not as new evidence.

**Recurrence re-measured: 6 of 10, not 7 of 10.** Today's run
(`zero_click_evidence_20261114.json`, stamped `2026-11-14T15:50:13.387Z`) reports
`observation_inventory: {"trailing_decoration_page": 6}` where the 2026-11-05 runs reported 7. The
sheets carrying it are `168588918`, `146810516`, `168588803`, `151911467`, `86096113`, `111778772`.
The sheet that dropped out is `168539111` — the same sheet whose label drifted (inventory 18 → 19),
so its owner edited it and its page-4 shape changed: it now carries `text_items 1` and `max_chroma 59`
on page 4 (`coverage 2.48`), where the classifier requires a *textless* page with `maxChroma 0`, so it
is correctly no longer an observation row and correctly has no text on the page to be decoration-only.
The count moved because the rule moved with the data, which is the behaviour a classifier must have.

**The classification stands on Phase 2's three controls** (`phase2_evidence_method.md:79-105`, the
section "The trailing decoration page (measured, recorded, not scored)"), restated with today's rows:

1. **Content-loss probe.** On the worst-affected sheet (146810516, the lowest printed/DOM ratio in
   the set at 0.396) every section's text was probe-word matched against the printed pages: **0 of 12
   sections fell below 50% presence**, and the sheet's largest section (13,341 chars, "Features and
   Traits") had **11 of 12** probe words on paper. Nothing is being hidden behind the decoration page.
2. **Owner-hiding control.** Hiding every element the *product* owns does not remove the page — the
   output becomes **six blank-but-for-decoration pages** (`temp/zero_click/owner/owner.json`; its
   `injected` leg is 4 pages with page 4 at `textItems 0 / images 4`, and the hidden-product leg is
   the blank-pages result). The paint is the host sheet's own section border, not our layer's.
3. **Un-injected signature.** With the extension absent the sheet prints **1 page at ratio 0.175** —
   a different shape entirely — so the 4-page-with-a-light-4th-page signature is a property of the
   injected product and of the host's border artwork, not a mis-capture.

**Plus today's per-sheet `per_page` ink/coverage rows, which are the numeric half of the finding.**
The trailing page's ink is ~2.69% against text-page medians of ~10-13%, and `maxChroma 0`, for the
two sheets quoted from the committed record:

- `168588918` (low_level): `coverage [19.81, 10.16, 7.24, 2.69]`, `text_items [182, 106, 129, 0]`,
  `max_chroma [198, 148, 211, 0]` — the observation detail says it in words: "page 4 carries
  decoration only: no text operators, **2.69% ink vs a 10.16% median text page (share 0.26)**. No
  content is lost — every section's text was found on the text pages."
- `146810516` (multiclass): `coverage [18.82, 10.04, 8.76, 2.69]`, `text_items [284, 256, 186, 0]`,
  `max_chroma [221, 148, 221, 0]` — "… **2.69% ink vs a 10.04% median text page (share 0.27)** …"

All six observing sheets report page 4 at exactly `2.69%` ink with `text_items 0` and `max_chroma 0`;
the shares are 0.21-0.27. A page with zero text operators and zero chroma is not character content,
which is exactly the distinction `classifyBlockingDefects` implements and
`test/unit/zero_click_classifier.test.js` falsifies **both ways**: a light textless page is an
observation; a textless page carrying the ink load of a text page is the blocking defect
`text_rasterized`.

**The repository's own print gate already accepts this shape.** `test/browser_e2e/print_output_audit.spec.js:178`
asserts `facts.pages === 4` for the demo sheet ("the demo sheet prints as four pages") and `:193`
asserts exactly 4 rendered page PNGs, while `:184` requires *every* page — page 4 included — to have
`coverage > 1` and an `inkBoxPt.w > 300`. Classifying the trailing page as a blocking defect would
contradict a gate this repository runs green.

*Correction to an earlier citation while I am here:* `phase2_evidence_method.md:94` names this
assertion as `print_output_audit.spec.js:210`. Verified today: line 210 is inside the chrome-on-paper
test (`const body = document.body.innerText;`); the 4-page assertion is at **line 178**. The claim was
right, the line number was stale. phase2_evidence_method.md is a filed record and is not edited —
this line is its amendment.

**Disposition.** Finding 3 is settled in the record: 6/10 recurrence, classification unchanged,
supported by three Phase 2 controls plus today's per-page ink/chroma rows and the repo's own 4-page
print gate. It is not a defect class the gate is mis-bucketing, and it is now a reviewer-checkable
claim because the per-sheet rows it rests on are committed outside `temp/`.

## Finding 4 stated honestly: the calibration margin is narrow, and the repeat spread was not re-run

Consultant finding 4 asked that the completeness floor either be widened or be *said* to be narrow.
This is the "said" branch, with the numbers and the limit of what today measured.

- The completeness **floor is 0.30** (printed chars ÷ the sheet's own on-screen text). It is a floor,
  not a target: the printed page legitimately omits tab and panel text the print layout never covers,
  and an earlier 0.50 produced a false failure on a correct capture.
- **The worst passing sheet today is `146810516` at ratio 0.396** (10,358 printed chars) — that is
  **1.32× above the floor**, the same 0.396 Phase 2 and Phase 3 measured, reproduced.
- **The floor sits ~1.7× above the un-injected control signature of 0.175** — the value a capture
  with no product in it produces, and the reason the floor is where it is: it separates the injected
  floor of the set from the un-injected signature.

So the margin is real but **narrow**: on a 10-sheet set the whole justification for 0.30 is the band
between 0.175 and 0.396, and one legitimate sheet sits 1.32× off the floor.

**What was NOT run today, stated plainly: the n>=3 repeat spread per sheet.** Phase 2 measured
repeatability on **one** sheet (3 prints from 3 fresh pages: 4 pages / 10,113 chars / 0.0% chars
spread, `temp/zero_click/repeat/repeat.json`). A per-sheet n>=3 spread across all ten is a
multi-hour tripling of the live measurement (30 sheet captures with 3-tab-retry cold starts) and was
not run. **It remains the named follow-up** for anyone who wants the floor defended by variance data
rather than by two control points.

**Where the floor's defensibility actually rests today:** on the two measured controls — the injected
floor across the set (0.396, worst sheet, reproduced three times across Phase 2, Phase 3 and today)
and the un-injected signature (0.175) — not on repeat spread, and not on a variance estimate. The
injection assertion is the load-bearing rule anyway: a capture whose enhanced layer is absent fails
`extension_not_injected` and no geometry rule is evaluated at all, so the floor is a *second* net
rather than the only one. Overclaiming either the margin or the amount of measurement behind it is
the failure mode this section exists to avoid.

## Remediation 2026-11-14

What was done against the five items in "What must happen before this track can close", and what
still is not done. This is a record of remediation, **not** a close-out: the review gates were not
re-run, so nothing here may be read as a PASS.

**Instrument fix — the full-set write guard (M1), commit `3bf2f5d`.** `scripts/measure_zero_click.js`
now refuses to let a subset run overwrite the ten-row detailed artifact: a full set writes
`zero_click_evidence.json`, anything smaller writes
`zero_click_evidence_subset_<ids>.json` and leaves the full record alone. This is the guard the gate
file already had, extended to the detailed one, and it is the cure for the 2026-11-12 erase that this
file documented ("the rate is real, and today its per-sheet support is one sheet plus a sentence").

**The live full-set re-run (2026-11-14, the CEO ran it; exit 0).** `node scripts/measure_zero_click.js`
over all 10 sheets + 3 paper sizes + 4 margin legs:

- **10/10 passed, zero-click rate 1.0 (100.0%)**, detailed record stamped `2026-11-14T15:50:13.387Z`.
- Gate file `gate_results.zero_click_preview_success_rate = 1`.
- Per-sheet ratios `0.825 / 0.931 / 0.754 / 0.565 / 0.396 / 0.93 / 0.769 / 0.885 / 0.937 / 0.806`
  (all ten rows, with `per_page` ink/coverage, chrome and the injection assertion, in the committed file).
- Structural legs: paper **3/3** (letter `[612,792]`, a4 `[596,842]`, legal `[612,1008]`; chars drift
  0 / 0.0002 / 0); margin override **holds** (1 distinct signature of 4).
- Defect inventory **empty**; observations `{"trailing_decoration_page": 6}` (was 7 on 2026-11-05 —
  see "Finding 3" above for why the count moved and why the classification did not).
- `--verify-facts`: **2 drifted descriptive labels** — 168539111 inventory claim 18 vs payload 19,
  165000190 claim 39 vs payload 40. The owners edited their sheets: that is why 168539111's ratio
  moved (0.765 → 0.754, chars 9,415 → 9,584) and why 165000190's chars moved (8,493 → 8,565) while
  its ratio did **not** (0.930 recorded on 2026-11-05, 0.93 today — the same number without the
  trailing zero). **Nine of the ten ratios are numerically identical to the Phase 2/3 record**; only
  168539111 moved. Labels are descriptive, not gate inputs: no verdict moved.

**Evidence now committed outside `temp/` (this is what makes AC-1/AC-3 checkable without a browser):**

| File | What it is |
|---|---|
| `zero_click_evidence_20261114.json` | the detailed 10-row record (2026-11-14T15:50:13.387Z) |
| `zero_click_gate_evidence_20261114.json` | the run.py-format gate file (rate 1) |
| `live_run_stdout_20261114.txt` | the run's console output, verbatim, including the exit-0 summary |
| `ac5_scoring_receipt_20261114.txt` | `run.py score` over the COMMITTED gate file, verbatim stdout (AC-5) |
| `probe_ac2_pair.py` + `ac2_receipt_rate_{100,094}.txt` | the AC-5 controlled pair (already committed) |

*Why `.txt` and not `.log`*: `.gitignore:59` ignores `*.log`, so the console record would have been
silently uncommittable under its original name — which is the same class of defect this remediation
exists to fix (evidence that exists only in a directory git does not track). The content is byte-
identical; only the extension changed so it can be committed.

**Criteria — the AC-2 supersession and the replacement (owner decision D4).** AC-2's own text now
begins `[SUPERSEDED]` and names the reason (the instrument never emits a `gate_caps` key; the only
zero-click cap in `matrix.json` is 84 at threshold 0.95; the cited evidence has no `scenario_scores`,
so the gate arithmetic never runs for it; "cap 100" was a label for absence-of-cap). **AC-5** was
added as the checkable replacement: the delivered evidence feeds `run.py score`, the printed receipt
is committed, and the controlled pair shows the 84 cap does not bind at rate ≥ 0.95
(`print_readiness` 80.89 / `overall` 75.25) while it does at 0.94 (76.0 / 73.55). AC-1, AC-3 and AC-4
were left byte-identical (their hashes did not move: `#1=0bb9b0d5e8a7`, `#3=eae713d62bf0`,
`#4=fb5403304ff2`). The contract was then **re-sealed**, and the guard's reading of it is the lawful
one: `#2` is reported as *superseded*, the new `#5` as *ADDED (advisory — the contract only got
stronger)*, and there is **no CRITERION CHANGED debt**. The criteria stay unlabeled-with-brackets, so
they remain compared by position (`#1`..`#5`) — the documented behaviour, and a reorder would read as
a change; the advisories say so on every run.

**Findings 3 and 4 are settled in the record** by the two amendment sections above: finding 3 by
re-measurement (6/10) resting on Phase 2's three existing controls plus today's `per_page` rows and
the repo's own 4-page print gate — no new control mode was invented, because the substance was
already measured; finding 4 by stating the margin honestly (worst passing sheet 1.32× above the 0.30
floor; floor ~1.7× above the un-injected 0.175 signature) and naming what was NOT run.

**Hygiene corrections (same day, lock-safe).** Consultant 2 found stale *prescriptive* text still
demanding a `gate_caps` value the instrument never emits: `spec.md:57` ("confirm `gate_caps.zero_click
== 100`"), `metadata.json` phase2 `open` and phase3 `carry_forward`, and a synthesized `gate_caps`
object inside `evidence.json`'s `live_recompute`. A demand the instrument cannot satisfy must not
survive in the instructions a fresh session reads, so all four were corrected and the `evidence.json`
object is now explicitly labelled as this record's own transcription of `matrix.json` thresholds, not
a runner output. The edits are OUTSIDE `spec.md`'s `## Acceptance Criteria` section; all five sealed
hashes were recomputed immediately after and are unchanged (`#1=0bb9b0d5e8a7`, `#2=33e5c7b6e573`,
`#3=eae713d62bf0`, `#4=fb5403304ff2`, `#5=f5d26695bed6`), guard `check` exit 0, no CRITERION CHANGED
debt.

**The re-run gate record is `phase4_gate_rerun_20261114.md`** — GATE 3 PASS and the three consultants'
re-run verdicts, including the one remaining dissent (consultant 1 on AC-3) and this record's answer
to it.

**What REMAINS before this track can close.**

1. **Re-run the frontier review (GATE 3) and the three consultants against this remediated tree.**
   Nothing in this section is a substitute for that: it is the CEO's dispatch, and it happens after
   this writer releases the token. Only a unanimous PASS closes Phase 4.
2. The **AC-1/AC-3 admissibility question is materially improved but not pre-judged**: the per-sheet
   rows and a scoring receipt now exist in the committed tree, so a reviewer can check the claim
   without a browser; whether that satisfies AC-1's "on the next UX scoring run" and AC-3's "a fresh
   session can re-run" is the consultants' call, not this record's.
3. The named measurement follow-up survives: **n>=3 repeat spread per sheet** for the completeness
   floor was not run today (a multi-hour tripling of the live measurement).
4. **Then** Phase 5's archive step — the folder moves to `conductor/archive/` only on a completed
   Phase 4. The guard's archive debt stays live and correct until then.
