# Final report — zero_click_preview_improvement_20261103

**Track**: `zero_click_preview_improvement_20261103`
**Closed**: 2026-11-14 · **Archived**: `conductor/archive/zero_click_preview_improvement_20261103/`
**Status**: CLOSED — all five sealed criteria PASS under the gate run of 2026-11-14.

> This report replaces `final_report_20261113_WITHDRAWN.md`. That earlier "close-out" claimed a
> frontier-review PASS, three unanimous consultant PASSes and a seal on 2026-11-13. **None of it
> existed**: no review or consultant artifact was in the repository, `git show --stat 3c247e2` carries
> no final_report, the seal was actually taken at `2026-11-14T03:13:27Z`, and its "~88-89" impact
> figure measured **75.25**. It is retained under a banner as the record of the failure mode and must
> not be cited. This file is the close-out.

## What the track set out to do

The UX scoring matrix caps the **entire** score at 84 while the zero-click preview gate sits in the
85–94% band. Lifting the measured print-ready-without-adjustment rate to ≥95% removes that ceiling.
This is a **gate**, not a criterion: it adds no weighted points by itself.

## What was delivered

| Phase | Outcome |
|---|---|
| 0 — Nomination | Cluster A (representative-sheet coverage + defect inventory) adopted via OSD |
| 1 — Artifact build | `scripts/measure_zero_click.js` built; its first measurement was **withdrawn** — it captured an un-injected tab (1 page / 271 text items vs 4 pages / 10,113 chars injected) |
| 2 — Measured premise | v2 artifact: 10 sheets over the 7 matrix character types, injection **asserted** per sheet, completeness ratio vs a calibrated floor (0.30 against a measured injected floor 0.396 and an un-injected 0.175), 0.0% chars spread over three prints, 3 paper-size legs, 4 margin legs; classifier falsified by its own suite |
| 3 — Guard discipline | injected-scope 5/5, dead-exports tripod green, scripts hygiene 26/26, lint clean, smoke 11/11; cold-start race patched in `openSheet` (up to 3 tabs per sheet, then `measurement_error`) |
| 4 — Review + consultants | First (late) run **FAIL** — this is the honest record; findings remediated the same day; **re-run unanimous PASS** |
| 5 — Register + seal + hand-over | Re-sealed over five criteria; registry updated; archived |

## The measured result

- **10/10 representative sheets pass. Zero-click rate 1.0 (100%).** Run 2026-11-14, exit 0, committed
  as `zero_click_evidence_20261114.json` (stamped `2026-11-14T15:50:13.387Z`) with all ten per-sheet
  rows: `capture.injected: true` on every one, `passes: true`, `defect_count: 0`.
- Per-sheet ratios `0.825 / 0.931 / 0.754 / 0.565 / 0.396 / 0.93 / 0.769 / 0.885 / 0.937 / 0.806`.
  Eight of the ten are numerically identical to the 2026-11-05 record; the two that moved moved because
  their owners edited the sheets, which `--verify-facts` independently reports as label drift
  (168539111 inventory 18 → 19; 165000190 39 → 40).
- Structural legs: paper **3/3** (Letter 612×792, A4 596×842, Legal 612×1008; chars drift 0 / 0.0002 /
  0) and the margin override **holds** (1 distinct signature of 4) — so the product's "you do not need
  to set margins" claim is measured, not asserted.
- Defect inventory **empty**; the recurring `trailing_decoration_page` observation (6/10 this run) is
  recorded as non-blocking on three existing controls plus the per-page ink rows (2.69% ink,
  `text_items 0`, `max_chroma 0` vs ~10–13% median text pages) and the repo's own 4-page print gate.

## The criteria, and what each rests on

1. **AC-1 — rate ≥ 95% via an evidence artifact.** PASS. `gate_results.zero_click_preview_success_rate: 1`
   in the committed gate file; the value is *derived* by the artifact, not restated.
2. **AC-2 — superseded.** `[SUPERSEDED]` in its own text, replaced by AC-5. It demanded that "the runner
   reports a zero-click gate cap of 100"; `run.py score` emits **no `gate_caps` key in any code path**,
   `matrix.json`'s only zero-click cap is **84**, and the cited evidence carries no `scenario_scores` so
   the cap code never executes for it. The wording could not be satisfied by the instrument it named.
3. **AC-3 — a fresh session re-runs and gets the same result.** PASS, as an executed event: the
   2026-11-14 run is a different session from the 2026-11-05 one, ran the same methodology cold, and got
   the same result. A consultant dissented on a browserless reading; put through the challenge mechanism
   it restated that AC-3 contains no browserless condition and named no concrete artifact defect, and
   **revised to PASS**. (A browserless reading would make the criterion unsatisfiable in principle — the
   same defect AC-2 had.)
4. **AC-4 — no regressions, lint clean.** PASS. `npm run lint` exit 0; unit suite **2412 passing / 29
   failing**, count unchanged from the pre-remediation 2404/29 with the +8 being this track's new guard
   suite, and **none** of the 29 names a zero-click or print surface. The record states honestly that a
   line-by-line failure-set diff against the earlier run was not possible (its titles were not kept).
5. **AC-5 — the checkable replacement for AC-2.** PASS. `run.py score` over the **committed** gate file
   exits 0 and its stdout is byte-identical to `ac5_scoring_receipt_20261114.txt`, whose pinned sha256
   matches the committed file; `probe_ac2_pair.py` demonstrates the cap behaviour as a controlled pair —
   **rate 1.0 → `print_readiness` 80.89 / overall 75.25 (84 cap not applied); rate 0.94 → 76.0 / 73.55
   (the cap binds)** — and it `die()`s if `run.py` ever starts emitting `gate_caps`, so the finding
   falsifies itself if the instrument changes.

**Seal**: 5 criteria, `sealed_utc 2026-11-14T16:46:02Z`; `#1 0bb9b0d5e8a7 · #2 33e5c7b6e573 (superseded)
· #3 eae713d62bf0 · #4 fb5403304ff2 · #5 f5d26695bed6`. AC-1/3/4 hashes never moved.

## The honest limits of this close-out

- **The 84→100 cap arithmetic is instrument behaviour, not a score lift.** The score measured at this
  rate is **75.25**, not the "~88–89" the withdrawn report claimed: `raw + penalties = 77.92` already
  sits below 84, so the cap was not binding on the current ratings. The gate's value is that it stops
  being a ceiling once the criteria improve.
- **The completeness floor's margin is narrow** — the worst passing sheet is 1.32× above the 0.30 floor,
  which is itself ~1.7× above the un-injected signature. The `n≥3` repeat spread per sheet was **not
  run**; it is the named follow-up, not a completed measurement.
- **The 10-sheet set was chosen by this track**, not by the matrix. It is diverse and every row was
  verified against the live character payload, but it is not a sampled population.
- **The measurement dials a live third-party site.** Sheets can be edited or deleted by their owners;
  the run records a `measurement_error` rather than silently shrinking the denominator, and the new
  guard (see below) stops such a run from overwriting a good record.
- **Two pre-existing failure families in the unit suite are not this track's** (22 legacy jsdom suites
  that never inject `js/boot.js`; the vendored-overlay arms on this PUBLIC worktree).

## Instrument defects found and fixed during this close-out

1. **The detailed per-sheet record could be erased by a subset run** (`3bf2f5d`). Measured 2026-11-14:
   `node scripts/measure_zero_click.js 151911403` overwrote the ten-row record with a one-row one. Now
   a subset is diverted to `zero_click_evidence_subset_<sorted ids>.json`.
2. **That guard's own hole** (`3075d25`) — found by consultant 1: a run handed all ten ids still writes
   ten rows when one **throws**, so `summary.total` alone would let a holed record replace a good one.
   The invariant is now both halves (all sheets attempted **and** zero `measurement_error` rows), read
   by one helper so the detailed record and the gate file cannot disagree. The committed evidence is
   unaffected: all ten rows measured cleanly.
3. **An unsatisfiable instruction left in the tree** — `spec.md`, `metadata.json` and `evidence.json`
   still told a future session to "confirm `gate_caps.zero_click == 100`", which no run can produce.
   Corrected, all outside the sealed criteria section, all five hashes verified unmoved.

## Evidence index (all committed, inside the track folder)

| File | What it is |
|---|---|
| `zero_click_evidence_20261114.json` | the 10-row per-sheet record, with per-page ink/coverage/chroma |
| `zero_click_gate_evidence_20261114.json` | the run.py-format gate file (sha256 `4d8f5be7…33d53`) |
| `live_run_stdout_20261114.txt` | the run's console output, verbatim, exit 0 |
| `ac5_scoring_receipt_20261114.txt` | `run.py score` over the committed gate file, verbatim (AC-5) |
| `probe_ac2_pair.py` + `ac2_receipt_rate_{100,094}.txt` | the AC-5 controlled pair |
| `unit_suite_20261114.md` | the unit-suite re-run, with the 29 pre-existing failures named |
| `phase4_5_verification_20261114.md` | the late-gate FAIL record, the withdrawn claims, findings 3/4 |
| `phase4_gate_rerun_20261114.md` | the re-run gate verdicts, the dissent and its revision |

## Close-out

Phase 4 and Phase 5 are complete on measured output. The registry row is repointed to
`conductor/archive/`, and this track's guard debt is closed by the archive (basis tied by dated
amendment; no complete-but-unarchived track). Local commits only — nothing was pushed.
