# Phase 4b — Severity Re-derivation (the measured ceiling)

**Track**: `accessibility_rescore_20261112` · **Date**: 2026-11-15
**Owner decision** (verbatim): *"Re-derive severity only, close at 85 — Re-derive severity to
0/0/0, record the derivation, and accept the 85.00 measured ceiling as the honest result — track
closes at 85 with AC-1 marked unmet-but-maximal."*

---

## 1. What was believed, and what is measured

Every record since 2026-11-06 (including this track's own `final_report.md` and the ceo-mission
brief) states AC-1 is blocked by a **−8 severity load: 1 major + 2 minor**.

That figure is **not a measurement**. It is a hand-written field in a **gitignored** file, and
nothing in the repository derives it:

| Instrument | What it actually does |
|---|---|
| `scripts/measure_zero_click.js:742` | `let severity = { critical: 0, major: 1, minor: 2 };` — a hardcoded DEFAULT |
| `scripts/measure_zero_click.js:746` | only **copies** `evidence_current.json`'s value forward |
| `vendor/.reasonix/skills/ux-scoring-matrix/run.py:80` | reads `severity_issues` as a plain number from the evidence JSON |
| `git ls-files temp/ux_matrix/` | **empty** — `temp/` is gitignored, so the number has no version history at all |

**Nothing re-derives severity from the tree.** The matrix defines penalty *weights*
(`matrix.json:228-232`) but never defines what makes a finding critical/major/minor, and no
instrument enumerates findings.

## 2. The derivation, class by class

### critical → 0

No record in the repository names a critical finding. `temp/ux_matrix/evidence_baseline_prefix.json`
(2026-10-29) counted 1; `evidence_baseline_corrected.json` (same day) reclassified the whole set as
major with a stated reason: *"none prevents printing or loses work — the data-safety gate never
failed, measured green"*. Zero since.

### major → 0

The majors were the three 2026-10-25 UX-gap filings. **All three are closed by archived tracks whose
mechanisms are present in this tree**, and their suites pass:

| Finding | Closing track | Status | Mechanism in tree | Proof |
|---|---|---|---|---|
| SC-C2 per-layer three-state | `conductor/archive/beyond09_layer_three_state` | **COMPLETE** | `js/dom/layer_manager.js` `LAYER_MODES` / `layerModeOf` / `setLayerMode` / `syncModeStrip` / `requestLayerPersist` | `test/unit/layer_mode_persist_request.test.js` passing |
| SC-D2 AI border refinement loop | `conductor/archive/beyond10_ai_border_refine_loop` | **COMPLETE** | `js/border_refine.js` + the properties-panel "Refine AI border" caller (`js/properties_panel.js:644-670`) | `test/unit/border_refine_loop.test.js` passing |
| SC-I2 export/import | `conductor/archive/beyond12_settings_export` | archived | `js/persistence.js` `collectSettingsBundle` / `validateSettingsBundle`, `js/controls.js` Export + Import Settings controls | `test/unit/persistence.test.js` passing; `test/browser_e2e/settings_export_import.spec.js` (6 cases) |

Combined focused run: **57 passing, 0 failing**.

**The timeline that proves the carry is stale:**

```
2026-10-29  evidence_baseline_corrected    3 major (SC-C2, SC-D2, SC-I2) + 2 minor
2026-11-01  beyond09 (SC-C2)               COMPLETE   <- major #1 closed
2026-11-01  beyond10 (SC-D2)               COMPLETE   <- major #2 closed
2026-11-06  evidence_complete              1 major + 2 minor   <- last refresh
2026-11-08  beyond12 (SC-I2)               export/import delivered  <- major #3 closed
2026-11-12  evidence_phase1_clusterA       1 major + 2 minor   <- NOT refreshed
2026-11-13  evidence_phase3                1 major + 2 minor   <- NOT refreshed
2026-11-15  this re-derivation             the load had not moved since 2026-11-06
```

The load was last touched **two days before** the last finding behind it was delivered.

### minor → 0, with the reason stated

The 2 minors are **named nowhere in the repository**. `grep -rn '"minor": 2' temp/ux_matrix/`
returns 22 hits for the *number* and **zero** for a finding behind it: no card, no track, no issue,
no evidence file identifies what the two minor findings are.

A finding with no record **cannot be cured** and **cannot honestly be carried** either. It is
therefore dropped from the count **with this reason recorded** rather than silently retained. If a
record is ever produced naming them, this derivation is void and the count must be recomputed.

## 3. The measured result

Evidence: `temp/ux_matrix/evidence_phase4_severity_rederived.json`
(the 12 accessibility cells are **carried verbatim** from `evidence_phase3.json` — no cell was lifted,
because no cell was cured by this re-derivation).

```
python vendor/.reasonix/skills/ux-scoring-matrix/run.py score \
  --evidence temp/ux_matrix/evidence_phase4_severity_rederived.json \
  --output temp/ux_matrix/result_phase4_severity_rederived.json
```

Result (exit 0):

```json
{ "criterion_ratings": { "accessibility": 85.0, ... },
  "gate_results": { "zero_click_preview_success_rate": 1.0,
                    "data_state_safety": true, "core_flow_accessibility": true },
  "severity_issues": { "critical": 0, "major": 0, "minor": 0 },
  "overall_score": 8.5 }
```

Arithmetic: cells `4,4,4,5,5,5,5,4,4,4,4,3` → sum **51/60** → mean 4.25 → ×20 = **85.00**; all three
gates pass (no cap); severity 0 → **accessibility 85.00**.

## 4. AC-1 is NOT met — and this is the measured ceiling, not a shortfall of effort

| Severity carried | Rating | Gap to 90 |
|---|---|---|
| −8 (the stale carry) | 77.00 | −13.00 |
| −4 (one class) | 81.00 | −9.00 |
| **0 (this re-derivation)** | **85.00** | **−5.00** |

**85.00 is the ceiling of the current cell grid.** 90 requires cell sum ≥ 54 — i.e. **3 of the 7
four-cells lifted to 5**. No cell is lifted here, because nothing was cured: the three clusters
already delivered, and this re-derivation touches no product code.

## 5. The honest residual, measured (for whoever picks this up)

| Candidate lift | Measured residual in the tree | Cell |
|---|---|---|
| `js/activation_overlay.js:86` | `aria-live="polite"`, **no `aria-atomic`** — the onboarding card is a non-atomic live region | SC-A1 (4) |
| `js/ai_arrange.js:983` | `role=status` + `aria-live=polite`, **no `aria-atomic`** | SC-D1 (4) |
| `js/ai_settings.js:597` + `:622` | key-state and error-switch regions, **no `aria-atomic`** | — |
| `js/shape_picker.js:934` | upload status region, **no `aria-atomic`** | — |
| `js/modals.js` (3 surfaces) | **atomic** — Cluster C cured these | SC-H1 (4) |

Cluster C's own report §1.1 counted **12 `aria-live` sites in 5 files with zero `aria-atomic`** and
cured **only** `js/modals.js`; its guard test pins `modals.js` alone
(`test/unit/accessibility/live_regions.test.js:136-143`). **Four non-atomic regions in four other
files remain** — a real, measured, in-scope accessibility defect this track did not close.

**SC-J2 must stay 3.** `grep` for custom-CSS-injection feedback → 0 hits. No cluster touches it, and
lifting it would be exactly the arithmetic-optimism `deliberation/decision_projection.md` was
re-based for.

## 6. Why this closes at 85 rather than chasing 90

The owner's decision, recorded above, accepts the measured ceiling. The alternative — lifting three
cells — needs product work (live-region atomicity in four files) that is a **new work item with its
own evidence**, not a re-score. Closing at the measured ceiling is honest; closing at 90 without those
cures would not be.

**AC-1 remains NOT MET. It is recorded as unmet-but-maximal (85.00), not as met, re-baselined or
superseded.** The sealed criterion text is untouched, so the guard's criteria lock reports no
CRITERION CHANGED debt.
