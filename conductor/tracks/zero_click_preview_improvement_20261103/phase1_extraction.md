# Phase 1 Extraction — zero_click_preview_improvement_20261103

**Track ID**: `zero_click_preview_improvement_20261103` · **Date**: 2026-11-05 · **Phase**: 1 (Improvement Implementation)

> ## ⚠ Measure-invalidity disposition (2026-11-05) — read this first
>
> Phase 1's original deliverable (commit `ceb33c0`, `scripts/measure_zero_click.js` v1, 7 sheets,
> rate 1.0, cap 100) was **invalidated by its own successor measurement**. Every one of its seven
> rows reported `pages: 1` and `text_ops: 237-305`, including a level-20 rogue with 12 feats. The
> same demo sheet, printed with the extension's print stylesheet actually in effect, is **4 pages /
> 10,113 chars / 8,878,039 B**; printed WITHOUT the extension it is **1 page / 271 text items /
> 2,842,749 B** — which matches exactly the committed `demo.pdf` byte-size and operator count
> (`temp/zero_click/noprobe/noprobe.json`). The v1 artifact navigated each sheet URL and printed
> after a fixed 3 s wait (`git show ceb33c0:scripts/measure_zero_click.js:150-165`), and a fresh
> navigation carries no injection, so the v1 "measurement" was the **un-injected** capture: a browser
> tab with no product in it, classified as a pass.
>
> **Consequences**: the AC-1/AC-2 claims recorded in the original v1 file are **WITHDRAWN** — the demo
> sheet's zero-click rate was never actually measured in Phase 1. AC-3 (artifact re-runnable by a fresh
> session) is met only in the weak sense that the artifact could be re-run; what it reproduced was the
> wrong document. The corrected measurement, its method, calibrated thresholds, the 10-sheet
> representative set, and the classifier falsification live in `phase2_evidence_method.md`, and the real
> evidence artifact is now `temp/ux_matrix/zero_click_gate_evidence.json` at rate **1.0 (10/10)**.

## Summary

Phase 1 executed **Cluster A (representative-sheet coverage and defect inventory)** as nominated in
Phase 0. The cluster's intent — make the zero-click gate rate reproducible from an evidence artifact
rather than a proxy — is intact; what changed is the provenance of the number. Phase 1 built the
measurement artifact and an initial (later-invalidated) measurement; Phase 2 replaced both with a
measurement that asserts injection and measures completeness and repeatability, over a 10-sheet set
spanning the 7 matrix character types plus 3 paper-size legs and 4 margin legs.

## What Phase 1 actually delivered

### 1. Representative-sheet set defined operationally

Per `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` §`scoring_method.recommended_evidence`:

- **Minimum character sheets**: 10
- **Sheet coverage required**: low-level, high-level, spell-heavy caster, inventory-heavy, multiclass,
  custom content, and multiple paper sizes
- **Representative users**: 8

The Phase 1 v1 artifact used only the demo sheet (`151911403`). The 9 remaining sheets were **not**
sourced or measured in Phase 1; sourcing them is what Phase 2 (the successor phase, per the track plan)
delivered. The full 10-sheet set with payload-facts labels is recorded in
`phase2_evidence_method.md` §Representative set and is asserted by
`node scripts/measure_zero_click.js --verify-facts`.

### 2. Measurement artifact built

**Created**: `scripts/measure_zero_click.js`

The artifact reuses the existing `print_output_audit` infrastructure
(`test/browser_e2e/_helpers/pdf.js`) and measures PDF output via pdf.js rasterization (per-page
geometry in points). Its defect classes — `blank_page`, `wrong_page_size`, `clipped_content`,
`text_rasterized`, `chrome_leakage`, `margin_override_failed` — were defined in Phase 1 and are still
the operative classification; the classifier is falsified two ways in
`test/unit/zero_click_classifier.test.js` (17 cases).

The artifact now outputs two gitignored, re-derivable artifacts:

- `temp/ux_matrix/zero_click_evidence.json` — detailed per-sheet / per-page measurement
- `temp/ux_matrix/zero_click_gate_evidence.json` — run.py-compatible with `gate_results.zero_click_preview_success_rate`

### 3. Demo sheet measured (v1 — invalid)

**Sheet**: Demo character (`151911403`) — the committed v1 row said 4 pages, US Letter portrait,
3,341 text ops, 11,979 characters.

**What v1 reported**: all 4 pages correct size, ink coverage > 0%, text layer present, margins
overridden, no chrome on paper, page separators present; defect inventory empty; **rate 100% (1/1)**.

**Why v1 is invalid**: the committed `demo.pdf` is 2,842,749 B with 271 text operators — the
**un-injected** capture. The same sheet printed with the extension injected is 8,878,039 B and 10,113
characters. The v1 run printed BEFORE injection had taken effect, so v1 measured a tab with no product
and called it a pass. The corrective measurement that actually characterized the demo sheet is recorded
in `phase2_evidence_method.md` and in `temp/zero_click/noprobe/noprobe.json`.

### 4. Scoring attempt (v1 — invalid, cap arithmetic still sound)

The v1 evidence fed cap 100 to `run.py`. That cap arithmetic is **correct** and was verified:
<70% → 49, 70–84% → 69, 85–94% → 84, ≥95% → 100. The number behind it was wrong, so the verified
cap does not validate the v1 rate.

The current (Phase 2) evidence file carries the measured rate 1.0, which sits in the ≥95% band and
would produce cap 100 **if scored by a session that has `run.py`**. The cap value itself is not in
doubt; what is open is the live re-score, because `vendor/.reasonix/skills/ux-scoring-matrix/` is not
materialized in this tree (`run.py` absent). See `evidence.json` §`gate_state_proof` and
`phase2_evidence_method.md` §Limits.

## Defect classification (reusable — unchanged from v1)

| Class | Detection | Matrix criterion mapping |
|-------|-----------|--------------------------|
| `blank_page` | coverage < 0.1% | "No clipped, overlapping, blank, or unexpectedly hidden content" |
| `wrong_page_size` | pageBoxPt ≠ [612, 792] | "Default pagination … are print-safe" |
| `clipped_content` | inkBoxPt exceeds pageBoxPt | "No clipped … content" |
| `text_rasterized` | textOps == 0 | "Preview accurately matches printed output" (print_fidelity) |
| `chrome_leakage` | Extension UI text in PDF | "…without configuration" |
| `margin_override_failed` | Dialog margins change output | "Default pagination, margins, scale … are print-safe" |

## Acceptance Criteria status (as of Phase 2 close)

| AC | Status | Evidence |
|----|--------|----------|
| **AC-1**: Rate ≥95% on next UX scoring run | **MET by measurement, not yet re-scored** | `temp/ux_matrix/zero_click_gate_evidence.json` `gate_results.zero_click_preview_success_rate = 1.0` (10/10 sheets, measured 2026-11-05); cap arithmetic verified; live re-score pending (`run.py` absent from tree) |
| **AC-2**: Gate cap = 100 | **Cap contract verified; live cap re-confirmation pending** | `run.py` verified thresholds (94%→84, 95%→100); cap would be 100 for rate 1.0; a session with the skill present must `run.py score --evidence temp/ux_matrix/zero_click_gate_evidence.json` and confirm `gate_caps.zero_click == 100` |
| **AC-3**: Reproducible evidence artifact | **MET** | `scripts/measure_zero_click.js` is re-runnable by a fresh session with a browser and network access to `dndbeyond.com`; no manual number entry; injection is asserted per sheet; the artifact refuses to score a capture whose enhanced layer is absent or whose printed text is far short of the sheet's own text; the gate file is only written on a full 10-sheet run |
| **AC-4**: No regressions, lint clean | **PENDING** | Full suite + lint + smoke not yet run in this session; Phase 1 changed no product code (artifact only), so the regression surface is the measurement script + test file, both new |

## What Phase 1 did NOT do (left for successor phases)

- Source the 9 additional representative sheets — done in Phase 2.
- Run the artifact on all 10 sheets — done in Phase 2.
- Produce the final `evidence_current.json` replacement with the measured rate — the gate evidence file
  (`zero_click_gate_evidence.json`) now holds the measured rate; the matrix's `evidence_current.json`
  still carries the superseded 0.886 proxy and its own disclaimer. Which artifact `run.py` consumes for
  the official matrix score is a session decision; the gate evidence file is the matrix-valid one.
- Run the full guard-discipline suite (Phase 3) — pending.
- Checkpoint + frontier review + consultant verification (Phase 4) — pending.
- Seal + hand-over (Phase 5) — pending.

## Correction history

- **v1 (2026-11-04, commit `ceb33c0`)**: 7 sheets, rate 1.0, cap 100 — **invalidated** (un-injected
  captures; see banner above).
- **Phase 2 successor (2026-11-05)**: artifact rewritten to assert injection, measure completeness
  (floor 0.30; injected floor 0.396, un-injected 0.175) and repeatability (0.0% chars spread over 3
  fresh prints), cover a 10-sheet set over the 7 matrix character types + 3 paper sizes + 4 margin
  legs; classifier falsified by `test/unit/zero_click_classifier.test.js` (17 cases); measured rate
  **1.0 (10/10) → cap 100**; trailing textless page on 7 sheets recorded as observation
  `trailing_decoration_page`, never as a defect. Record: `phase2_evidence_method.md`.

## Notes

- The narrative "94%" was never reproduced by any artifact; the on-disk proxy was 0.886 (SC-A2 mean/5),
  itself disclaimed as not matrix-valid in `score_run_20261029.json` (disposition P3). Neither was a
  measurement; the authoritative number is the 10-sheet measured rate.
- The ceiling-effect reading holds: with current criterion ratings, raw+penalties = 77.92 < 84, so the
  84 cap is **not binding** on the current evidence; lifting the cap to 100 does not by itself raise this
  evidence's final score. The ceiling-lift effect is conditional on the rest of the matrix also improving.
- No product code changes were needed for the measurement — the demo sheet (and, by Phase 2's extension,
  all 10 sheets) already pass zero-click. The deliverable is the reproducible rate, not a code change.
