# Final Report — ai_arrange_improvement_20261103

**Track ID**: `ai_arrange_improvement_20261103`
**Status**: **CLOSURE PACKAGE — verdict `unmet-but-maximal`; AC-1 NOT CLAIMED MET.** Owner forks F2 and F3 are unruled, so this track is **NOT sealed, NOT archived, and no acceptance verdict is flipped**. Fork F1 was ruled by the owner on 2026-11-19 (`f15c860`) and is closed.
**Date**: 2026-11-19 (closure package session; measurements carried from 2026-11-18 unless marked otherwise)
**Owner decision required**: F2 and F3 — see §3. Until the owner rules them, this document is a **prepared** close-out, not an entered one.
**Precedent followed**: `conductor/tracks/sidebar_controls_improvement_20261103/final_report.md` (the 83.33 honest close-out: criteria text untouched, no re-wording, no met-claim, registry row kept live).

## 1. Verdict — AC-1 NOT CLAIMED MET, and this is a fork, not a failure

**AC-1 (`ai_arrange` ≥ 90 on the UX scoring matrix) is NOT CLAIMED MET.**

The reason is a fork and not a shortfall, and it is important to state it in that direction:

- **F3 — the measuring instrument's own spread crosses the threshold by itself.** Two independent blind scorers, identical grid-era input, no knowledge of the target or the threshold, produced **85.71** and **91.43** on 2026-11-18; the delta pass moved a further reading to **94.29**. That is a spread of 5.7 points straddling a threshold set at 90. The author-scored baseline (88.57) sits *inside* that band. On this grid a single-cell movement of **+2.86 cannot be resolved against a noise floor of ±5.7** — so **no cell-level argument, this session's or any future session's, can settle AC-1 here**, in either direction. The number's value therefore cannot carry a met-claim regardless of what the value happens to read.
- Consequence, stated plainly: this report does **not** say the criterion is met, and it does **not** say the criterion failed. It says the criterion **has no admissible instrument verdict** until the owner rules on what the number is evidence for (F2) and on how the instrument's spread is to be treated (F3).

The number itself is reported in §2 for the record, under the severity convention the owner ruled on 2026-11-19. **Reporting it is not a claim about it.**

## 2. What is delivered and measured

### 2.1 Mechanism inventory — shipped, pinned, and shipped *before the track was opened*

There is **no Phase 1 build owed**, and that is the track's central measured finding
(`phase0_addendum_premise_measured_20261118.md` §1–2, ruling record `HALT_premise_stale_20261117.md`).
The cluster the OSD nominated (preview/override before apply) is already in the product:

| Capability | Where | Shipping since |
|---|---|---|
| Pre-apply **move/hide** ghost preview + approval dialog (`showPreviewDialog` `js/ai_arrange.js:400`, `createGhostLayer` `js/ai_arrange.js:606`) | `js/ai_arrange.js` behind the `window.AiArrange` seam (`js/ai_arrange.js:1338`) | **`1059ad3`**, 2026-09-21 |
| Pre-apply **border** ghost preview (`renderBorderGhost` `js/ai_arrange.js:495`) | `js/ai_arrange.js` | **`55d4dc0`**, 2026-09-30 — an ancestor of the grid-era `ab340d8` (`git merge-base --is-ancestor 55d4dc0 ab340d8` = YES) |

The border ghost's shipping date is the reason a second candidate cell lift was **proposed and then
falsified** inside this track: the cell's 4 already priced the mechanism, so lifting it would have
re-scored an unchanged thing. It is recorded as a **withdrawn lift** in the grid file rather than
deleted, because the withdrawn rationale is itself the evidence that Cluster A shipped before the
track opened.

### 2.2 Certificate receipts (recorded 2026-11-18; re-verified where marked 2026-11-19)

| Receipt | Result |
|---|---|
| `test/unit/ai_layout_schema.test.js` | **144/144** (recorded 2026-11-18; **re-verified 2026-11-19** in this package session: `npx mocha test/unit/ai_layout_schema.test.js --timeout 20000` → 144 passing. The first attempt on mocha's 2000 ms default tripped one AC-2 hook on a cold start; the same case passes at 20 s, so this is a runner default, not a red cert) |
| `test/browser_e2e/byok_arrange_roundtrip.spec.js` | **7/7** (criterion text names 6 — the cert has carried 7 since before this track) |
| `test/browser_e2e/byok_border_roundtrip.spec.js` | **7/7** |
| `test/browser_e2e/ai_network_retry*.spec.js` (the `e9b5410` delta's receipts, real Chromium) | **7/7** |
| `ai_arrange` unit + 3 guards | **94/94** |
| Full unit suite | **2484 passing / 0 failing** (the `test/e2e/extraction.test.js` harness roster fix landed alongside this record) |
| `npm run lint` | **clean** — re-verified 2026-11-19 in this package session (eslint + border-SVG guard 41 checks / 0 violations + scripts hygiene OK) |
| `python vendor/housekeeping_guard.py check --root .` | **exit 0** — re-verified 2026-11-19 in this package session (verdict lines in §7) |

### 2.3 The honest numbers — 2026-11-18 re-derivation grid (`evidence_ai_arrange_rescore_20261118.json`)

Cells ×20 over the criterion's seven mapped pairs, scored by
`python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence <that file>`:

| Mapped cells | Values | Sum | ×20 |
|---|---|---|---|
| SC-D1.error_resistance, SC-D1.visual_feedback, SC-D1.reliability, SC-D2.reliability, SC-D2.visual_feedback, SC-J2.error_resistance, SC-J2.visual_feedback | 5, 5, 4, 4, 4, 5, **5** | 32/35 | **91.43** |

- **One cell is lifted**: `SC-J2.visual_feedback` 4 → 5, warranted by `e9b5410` (2026-11-08, the 429
  retry confirmation) and receipt-pinned by seven browser cases. All six other cells are carried
  **verbatim** from the grid-era source.
- Gates: `zero_click_preview_success_rate` 1.0 / `data_state_safety` true / `core_flow_accessibility`
  true — no cap applies.
- **Severity**: under the owner's ruling of 2026-11-19 (`{0,0,0}`, commit `f15c860`) the file's
  number is **91.43**. The retired `{0,1,2}` carry read **83.43** on the same cells; per the ruling's
  own provenance block that reading is now **historical, not an admissible alternative**.
- The pre-track honest baseline on the same grid, with `SC-J2.visual_feedback` back at its carried
  4, is **31/35 → 88.57**. The measured movement of the whole track is therefore **+2.86 on one
  cell** — a figure an order of magnitude below the instrument's own ±5.7 spread, which is F3.

## 3. Fork disposition table

| Fork | Question | State | Closed by (the one artifact) | Closed? |
|---|---|---|---|---|
| **F1** — severity convention | Does the matrix apply `{0,0,0}` or the stale `{0,1,2}` carry? | **CLOSED — owner ruled `{0,0,0}` on 2026-11-19**, commit `f15c860`: `temp/ux_matrix/evidence_current.json` carries `severity_issues {0,0,0}` + `severity_block_ruling_20261119`, and `scripts/measure_zero_click.js`'s hardcoded `{0,1,2}` default was replaced with a store-derived read that fails loudly if the store is unreadable. | The ruling commit itself (already filed). | ✅ **CLOSED** |
| **F2** — what the x20 number is *evidence for* | Does AC-1 mean "the automated composite grid clears 90", or "AI Arrange is ≥ 90-good for humans" (i.e. a usability-study claim)? | **OPEN — owner.** `temp/ux_matrix/score_run_20261029.json` records Muse's category-error finding accepted in full: an x20 derivation from automated e2e composites is *not* a usability study (the matrix's evidence standard is 8 users / 10 sheets; none exist). No instrument in this repo measures the second reading. | **One dated owner-ruling artifact in this track folder** (`owner_ruling_F2_<date>.md`) quoting the ruling verbatim and naming which reading governs. Nothing else converts this fork — not a consultation, not a consultant, not this report. | ❌ **OPEN** |
| **F3** — the instrument's own scorer spread | What verdict can a grid carry when independent blind scorers on identical input produce 85.71 / 91.43 / 94.29 around a 90 threshold? | **OPEN — owner.** Measured 2026-11-18 (`consultation_disposition_20261118.md` §"The independent re-score Muse demanded"): a 5.7-point spread with the author baseline inside it. A +2.86 single-cell delta cannot be resolved against it. | **One dated owner-ruling artifact in this track folder** (`owner_ruling_F3_<date>.md`) stating either (a) a required measurement standard that would make a number admissible (e.g. N independent scorers, a stated agreement rule, a minimum margin over the threshold), or (b) that for this criterion the instrument's spread is accepted as a known limitation and the automated number is the governing evidence. That artifact, not a new cell argument, is what makes a verdict enterable. | ❌ **OPEN** |

Related, and **not** a fork: **D2** (`HALT_premise_stale_20261117.md`) — clusters B/C/D have **no
mapped cell**. The criterion's seven cells are `error_resistance` / `visual_feedback` / `reliability`
on SC-D1 / SC-D2 / SC-J2; promoting any other cluster would be a **matrix change**, not a track
phase. This is part of why the verdict is *maximal* and not merely *unmet*.

**Why "maximal" is the honest word here** (and how it differs from the sidebar precedent): the
sidebar track closed unmet because its gap was a **mechanism gap** — click-removing clusters existed
and were never attempted. Here the mechanism gap is empty: the nominated cluster already ships, the
one defensible lift is taken, a second lift was proposed and **falsified** on `git merge-base`
evidence and withdrawn, the three cells still at 4 have no measured probe behind any lift, and the
remaining clusters map to no cell at all (D2). **No further build inside this track's scope can
produce a defensible movement.** What blocks the verdict is the **instrument** (F3) and the
**evidence standard** (F2) — both owner questions, neither an engineering task.

## 4. If the owner rules F2/F3 in favour of the number — the exact close-out steps

A future session that receives a written owner ruling **in favour of the automated number** must do
exactly this, in this order. The point of the list is that the close-out is one ruling away and does
not need re-derivation.

1. **File the ruling.** Write `owner_ruling_F2_F3_<YYYYMMDD>.md` in this track folder: the owner's
   words verbatim (both forks; the date; who ruled). No other artifact can substitute for it.
2. **Take a fresh instrument receipt over the filed grid** (never over a scratch `temp/` file):
   `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence conductor/tracks/ai_arrange_improvement_20261103/evidence_ai_arrange_rescore_20261118.json`
   — confirm the printed `ai_arrange` line reads **91.43** under the ruled `{0,0,0}` convention.
   **Do not assume it**; paste the command's own output into the close-out record. (Read the named
   criterion, never `overall_score` — this grid supplies one criterion's scenarios only.)
3. **Refresh the certificates on the delivering tree**: `ai_layout_schema` (unit), then
   `npm run test:e2e -- byok_arrange_roundtrip byok_border_roundtrip` (Chromium). Paste the counts.
4. **Tick Phase 5's "Run UX scoring matrix to confirm ≥ 90" box in `plan.md`**, and only with step
   2's receipt and step 1's ruling cited in the same breath. Tick other Phase 3/4 boxes only where
   their own receipts exist; leave everything else unticked rather than inferred.
5. **Set `metadata.json` `status`** to the closed met form and name the warrant in the string, e.g.
   `"closed-ac1-met-on-owner-ruling"` plus a `close_out` block citing the ruling file, the receipt
   command and the verdict date. Do **not** rewrite `spec.md`'s criteria text.
6. **Seal**: `python vendor/housekeeping_guard.py seal --track ai_arrange_improvement_20261103`
   (the metadata still carries `criteria_sealed: false`; `acceptance_criteria.sealed_utc`
   2026-11-17 is the earlier hash-pin record, not the seal).
7. **Update the registry**: rewrite this track's `conductor/tracks.md` row with the verdict, the
   ruling citation and the seal date.
8. **Archive**: `git mv conductor/tracks/ai_arrange_improvement_20261103 conductor/archive/ai_arrange_improvement_20261103`
   and move the row under `## Archived`. (The LIVE-DATA EXCEPTION that keeps other tracks live does
   **not** apply here: no live-store citation forward-references this folder's grids, and no
   follow-on work item remains open once the verdict is entered.)
9. **Re-run `python vendor/housekeeping_guard.py check --root .`** and confirm the track is counted
   under *archived*, not *actionable*, in the census it prints.

If the owner instead rules **against** the number (F2 = "this is not usability evidence"), steps 1,
5–9 are unchanged except that the verdict entered is **`closed-ac1-unmet-maximal`**, the Phase 5 box
stays unticked, and step 4 does not happen.

## 5. What this report does NOT do

Stated explicitly, because every one of these is a thing a closure document is tempted to do:

- It does **not seal** the criteria. `metadata.json` still reads `criteria_sealed: false`, and no
  `housekeeping_guard.py seal` was run.
- It does **not archive** the track. It stays under `conductor/tracks/`, open and unarchived; the
  housekeeping guard is expected to keep counting it in the actionable bucket — that is honest,
  because it *is* still open.
- It does **not lift a cell**, does **not** add a scenario and does **not** change any dimension
  value. The grid carries exactly one lift (`SC-J2.visual_feedback` 4→5, `e9b5410`), taken on
  2026-11-18, not here.
- It does **not re-score** anything. Every number in §2.3 is carried from
  `evidence_ai_arrange_rescore_20261118.json` and the runner output recorded in the 2026-11-18
  record. The only measurements taken in this session are `npm run lint` and
  `housekeeping_guard check` (§2.2, §7).
- It does **not touch `temp/ux_matrix/`.** `evidence_current.json` is left exactly as the owner's
  `{0,0,0}` ruling left it, and no archived record is edited.
- It does **not flip any acceptance verdict**, does **not** dispatch a builder, and does **not**
  convert F2 or F3 into an agent decision. A pending owner decision stays pending.
- It contains **no met-claim in any tense**, and no wording that could be read as "the number meets
  the criterion once the convention is applied".

## 6. Acceptance criteria — honest state

| Criterion | State | Evidence |
|---|---|---|
| **AC-1**: `ai_arrange` ≥ 90 on the UX scoring matrix | ⚠️ **NOT CLAIMED MET** (fork F3 — the instrument's own spread crosses the threshold; F2 open on what the number is evidence for) | `evidence_ai_arrange_rescore_20261118.json` (32/35 → 91.43 under the ruled `{0,0,0}`); `consultation_disposition_20261118.md` (85.71 / 91.43 / 94.29 blind-scorer spread) |
| **AC-2**: AI Arrange certificates stay green | ✅ **MET** (measured 2026-11-18; `ai_layout_schema` re-verified 144/144 on 2026-11-19) | `ai_layout_schema` 144/144, `byok_arrange_roundtrip` 7/7 — the criterion text's "142 / 6" is stale from before the track's first commit; the substantive requirement, that the certs stay green, holds |
| **AC-3**: no regressions in full unit suite (≥ 2229 passing, 0 new failures) and `npm run lint` clean | ✅ **MET** | full suite **2484 / 0** (2026-11-18); `npm run lint` clean, re-verified 2026-11-19 |
| **AC-4**: injected-scope collision guard, dead-exports tripod, scripts hygiene, lint, smoke all pass on the delivered tree | ✅ **MET** on the 2026-11-18 receipts (`ai_arrange` + 3 guards 94/94, smoke 11/11 in the full-suite record); re-verified 2026-11-19 to the extent the guard/lint halves reach (§7) | `conductor/tracks.md` row; §7 verdict lines |

## 7. Verification run in this package session (2026-11-19)

- `python vendor/housekeeping_guard.py check --root .` → **exit 0**. Verdict lines pasted in the
  session record; the census keeps this track in the actionable bucket by design (it is open), and
  **no new debt class** appears from this package.
- `npm run lint` → **clean**: eslint + `check_border_svg_injection.js` (41 checks, 0 violations) +
  `check_scripts_hygiene.js` (`SCRIPTS HYGIENE OK`, 61 scripts, 70 rows, shape set compared against
  `git ls-files scripts` in both directions).

## 8. Artifacts

- `spec.md` — **untouched** (criteria text is not re-worded; the lock reports no CRITERION CHANGED debt)
- `plan.md` — Phase 5 box **still unticked** by design; a dated `## Closure package 2026-11-19`
  section appended pointing here. No other box's state was changed.
- `metadata.json` — phase 5 carries "closure package prepared; seal withheld pending owner F2/F3"
- `final_report.md` — this document
- Carried measurement records: `evidence_ai_arrange_rescore_20261118.json`,
  `phase0_addendum_premise_measured_20261118.md`, `consultation_disposition_20261118.md`,
  `consultation_cumulative_20261118.md`, `HALT_premise_stale_20261117.md`, `phase0_nomination.md`
  (with its correction banner), `deliberation/` (amendment hash-pinned; guard reports COMPLIANT BY
  AMENDMENT)
- Owner-ruling record for the closed fork: commit **`f15c860`** (2026-11-19)
- Precedent: `conductor/tracks/sidebar_controls_improvement_20261103/final_report.md` (83.33)
