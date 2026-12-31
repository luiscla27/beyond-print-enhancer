# Final Report — accessibility_rescore_20261112

**Track ID**: `accessibility_rescore_20261112`
**Sealed**: 2026-11-13T06:07:04Z (housekeeping_guard seal)
**Status**: **CLOSED 2026-11-15 at the measured ceiling** — AC-1 NOT MET (unmet-but-maximal, accessibility **85.00**). See §"Closure (2026-11-15)" at the end for the severity re-derivation that moved the criterion 77.00 → 85.00 and the owner decision that closes the track here.

---

## Executive Summary

This track was created to raise the **Accessibility** criterion rating from **62 → 90+** on the UX scoring matrix (`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`), completing the broader accessibility re-score deferred from `accessibility_improvement_20261103` (AC-1).

**Phase 1 (Cluster A — Contrast / SC-H3) is DELIVERED and VERIFIED**:
- Accessibility criterion: **62 → 70.33** (measured, not projected)
- G-CONTRAST gate: **41/41 pairs ≥ 4.5:1 in BOTH standard and HC modes** (was 6 base pairs 2.31–4.19:1)
- HC mode non-regression: **41/41 ≥ 4.5:1**, worst 6.41:1, 39/41 AAA
- All guard disciplines: **GREEN** (injected-scope 5/5, dead-exports 9/9+0, scripts hygiene 26/26, lint clean, smoke 11/11)
- Full unit suite: **2361 passing / 28 failing** vs baseline 2297/29 — **ZERO Phase-1-attributable regressions** (name-diff proven)
- 3-consultant verification: **UNANIMOUS PASS** (alignment, intent, preparation, visual)

**AC-1 (≥ 90) is NOT met by Cluster A alone** — the measured 70.33 falls 19.67 points short. The decision projection's re-base proves Clusters B (Focus) and C (Names/States) **cannot reach 90 together** (A+B+C optimistic ceiling = 88.67 < 90 with the −8 severity load). A third work item clearing the 1-major + 2-minor severity load (or a matrix re-baseline) is required alongside Clusters B/C.

The track was sealed OPEN on 2026-11-13 and **CLOSED on 2026-11-15** after the severity re-derivation (§"Closure (2026-11-15)"). Clusters B and C were both delivered in between (criterion 70.33 → 77.0 → 85.00).

---

## Phase Summary

| Phase | Status | Summary |
|-------|--------|---------|
| **Phase 0** — OSD Cluster Nomination | **COMPLETE** | Cluster A (Contrast/SC-H3) nominated via OSD. Decision ID: `d-accessibility_rescore-phase1-cluster-a`. Clusters B/C retained with recall conditions. |
| **Phase 1** — Execute Cluster A | **COMPLETE** | In-place patches: `js/ui_theme.js` (6 base inks lifted, 2 hover cures), `js/properties_panel.js` (clip note takes error ink), `scripts/high_contrast_gcontrast.js` (base_ratio_floor 4.5, TIME-only jitter cure). New tests: `test/unit/accessibility/contrast.test.js` (12 cases), `test/browser_e2e/high_contrast_accessibility.spec.js` (AC-2 control inverted). |
| **Phase 2** — N/A | **NOT APPLICABLE** | Phase 2/3 of this track ARE Clusters B and C per deliberation. |
| **Phase 3** — Guard Continuity | **COMPLETE** | All four disciplines green. Full suite 2361/28 vs baseline 2297/29 — zero Phase-1-attributable regressions. |
| **Phase 4** — Checkpoint + 3-Consultant Verification | **COMPLETE** | Frontier review (`phase1_execution_review.md`). 3 consultants: **muse-spark-1.3-contributor alignment PASS**, **intent PASS**, **preparation PASS**, **visual PASS**. Two disclosed findings cured and pinned: F-P1-1 (vacuous `--mode` flags), F-P1-2 (gate jitter). |
| **Phase 5** — Seal | **SEALED** | Acceptance criteria locked with sha256 hashes. `final_report.md` written. Track stays OPEN. |

---

## Acceptance Criteria (Sealed)

| ID | Criterion | Status |
|----|-----------|--------|
| **AC-1** | Accessibility criterion rating ≥ 90 on UX scoring matrix | **NOT MET — unmet-but-maximal** (final measured **85.00**; 90 needs 3 cell lifts the track did not cure — see §"Closure (2026-11-15)") |
| **AC-2** | Core-flow accessibility gate continues to PASS | **MET** (5/5 HC e2e, all core flows operable without mouse) |
| **AC-3** | No regressions in full unit suite (≥ 2229 passing, 0 new failures) + `npm run lint` clean | **MET** (2361 passing, 0 new failures by name-diff, lint clean) |
| **AC-4** | Injected-scope collision guard, dead-exports tripod, scripts hygiene, lint, smoke all pass | **MET** (all 4 disciplines green) |

---

## Delivered Files (Phase 1)

**Product:**
- `js/ui_theme.js` — 6 base-mode ink lifts + 2 hover cures + token comments
- `js/properties_panel.js` — clip note takes `var(--be-ember)` not `--be-ember-dim`
- `scripts/high_contrast_gcontrast.js` — `base_ratio_floor: 4.5`, TIME-only scaffold (`transition/animation: none !important`), PAIRS updated

**Tests:**
- `test/unit/accessibility/contrast.test.js` — 12 cases (10 checkpoint + 2 finding pins)
- `test/browser_e2e/high_contrast_accessibility.spec.js` — AC-2 sensitivity control inverted

---

## Evidence Bundle

| Artifact | Location |
|----------|----------|
| G-CONTRAST green report (both modes) | `temp/visual_logs/beyond11_gcontrast/report.json` |
| RED baseline (pre-fix) | `temp/be12_baseline/gcontrast_red_report_20261112.json` |
| UX matrix evidence + result | `temp/ux_matrix/evidence_phase1_clusterA.json`, `result_phase1_clusterA.json` |
| Full suite baseline (clean HEAD) | `temp/scratch/base2_suite.txt` (2297/29) |
| Full suite post-cure | `temp/scratch/rescore_full_suite_after_fp12.txt` (2361/28) |
| Phase 1 execution review | `phase1_execution_review.md` |
| 3 consultant verifications | `phase1_consultant_verification_*.md` (4 files) |
| F-P1-1/F-P1-2 instruments | `temp/scratch/be12_phase4/*.js` (all exit 0) |
| HC e2e post-cure | `temp/scratch/be12_phase4/hc_e2e_after_findings.txt` (5/5) |

---

## Residual Gap Analysis (as written at seal, 2026-11-13 — SUPERSEDED by §"Closure (2026-11-15)")

| Cluster | Scope | Measured Impact | Can Reach 90? |
|---------|-------|-----------------|---------------|
| **A — Contrast / SC-H3** | **DELIVERED** | 62 → 70.33 (+8.33) | N/A (done) |
| **B — Focus Management** | Visible outlines, focus trapping, logical tab order, focus restoration | Projected +6–8 (SC-C3 keyboard reorder is P0) | **NO** — A+B+C optimistic ceiling = 88.67 |
| **C — Residual Names/States** | Live regions, icon-only button labels, `aria-expanded`/`aria-controls` | Projected +4–6 | **NO** — A+B+C < 90 |

**Conclusion (as written at seal)**: The −8 severity load (1 major + 2 minor) must be cleared by a **third work item** alongside Clusters B/C, or the matrix must be re-baselined. This is recorded in `deliberation/decision_projection.md` and `phase1_execution_review.md §3.5.1`.

> **CORRECTION 2026-11-15**: the −8 was a **stale carry**, not an open defect. All three findings
> behind the majors were closed by archived tracks, and the 2 minors are named nowhere in the
> repository. Re-derived to 0/0/0 the criterion is **85.00** — still below 90, because 85.00 is the
> ceiling of the cell grid. Full derivation: `phase4b_severity_rederivation.md`.

---

## Handoff for Next Session

**Steps 1-4 are DONE** (Clusters B and C delivered; criterion 70.33 → 77.0). Step 5 resolved and
step 6 executed on 2026-11-15: the severity load was re-derived to 0/0/0 (it was a stale carry) and
the criterion measured **85.00**. Remaining path to 90, if a future work item wants it:

1. **Read**: `phase4b_severity_rederivation.md` §5 (the measured residual) — NOT the projection's
   optimism, which was already re-based twice.
2. **Cure the 4 non-atomic live regions**: `js/activation_overlay.js:86`, `js/ai_arrange.js:983`,
   `js/ai_settings.js:597` + `:622`, `js/shape_picker.js:934` — Cluster C measured 12 sites with
   zero `aria-atomic` and cured only `js/modals.js`; its guard test pins `modals.js` alone
   (`test/unit/accessibility/live_regions.test.js:136-143`). These are the defensible SC-A1 /
   SC-D1 / SC-H1 lifts.
3. **Do NOT lift SC-J2** — `grep` for custom-CSS-injection feedback → 0 hits. It is an honest 3.
4. **Re-score** with `--evidence <updated evidence>`; 90 needs cell sum ≥ 54.

---

## Seal Attestation

This track is sealed with acceptance criteria locked at `2026-11-13T06:07:04Z`. The four criterion
texts are **untouched** — no re-wording, no `[SUPERSEDED]` — so the guard's criteria lock reports no
CRITERION CHANGED debt, and AC-1 remains **NOT MET** as written rather than re-baselined into a pass.

---

## Closure (2026-11-15) — closed at the measured ceiling, AC-1 unmet

**Owner decision** (verbatim):

> *"Re-derive severity only, close at 85 — Re-derive severity to 0/0/0, record the derivation, and
> accept the 85.00 measured ceiling as the honest result — track closes at 85 with AC-1 marked
> unmet-but-maximal."*

### What the severity re-derivation found

The **−8 severity load** (1 major + 2 minor) that every record since 2026-11-06 treated as the
blocker was **a stale carry, not a measured open defect**:

- **All three findings behind the majors are closed** by archived tracks whose mechanisms are in this
  tree and whose suites pass (57 focused cases): `beyond09_layer_three_state` (SC-C2), `beyond10_ai_border_refine_loop`
  (SC-D2), `beyond12_settings_export` (SC-I2).
- **The 2 minors are named nowhere in the repository** — 22 occurrences of the number `"minor": 2`,
  zero occurrences of a finding behind it. A finding with no record cannot be cured, so it was
  dropped **with that reason recorded** rather than silently retained.
- **Nothing re-derives severity from the tree**: `scripts/measure_zero_click.js:742` hardcodes it as
  a default, `:746` only copies it forward, `run.py:80` reads a plain number, and `temp/` is
  gitignored so the value has no version history at all.

### The measured result

| State | Severity | Cell sum | Accessibility |
|---|---|---|---|
| As carried (stale) | 1 major + 2 minor = −8 | 51/60 | **77.00** |
| Re-derived (this closure) | 0 / 0 / 0 | 51/60 (verbatim, no cell lifted) | **85.00** |
| AC-1 target | — | ≥ 54/60 needed | **≥ 90** |

Command (exit 0): `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence
temp/ux_matrix/evidence_phase4_severity_rederived.json --output
temp/ux_matrix/result_phase4_severity_rederived.json` → `accessibility: 85.0`, gates
`1.0 / true / true`, `severity_issues: 0/0/0`.

### Why it closes here rather than at 90

**85.00 is the ceiling of the current cell grid.** 90 requires cell sum ≥ 54 — i.e. **3 of the 7
four-cells lifted to 5** — and no cell is lifted by a re-derivation, because nothing was cured. The
defensible lift path is measured and recorded in `phase4b_severity_rederivation.md` §5 (the 4
remaining non-atomic live regions); it is a **new work item with its own evidence**, not a re-score.

**AC-1 is therefore recorded as NOT MET — unmet-but-maximal — not as met, re-baselined or
superseded.**

### Full record

- `phase4b_severity_rederivation.md` — the class-by-class derivation, the timeline proving the carry
  stale, and the measured residual.
- `temp/accessibility_rescore_mission/` — the ceo-mission chain record (`MISSION_REPORT.md`, T0-T4).
