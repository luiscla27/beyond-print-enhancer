# Phase 1 Probes — sidebar_control_quality_20261116

**Track**: `sidebar_control_quality_20261116`  
**Phase**: Measurement (NOT build)  
**Date**: 2026-11-16 to 2026-11-17  
**Objective**: Probe the five flows' actual click paths against the unchanged scenario definitions; establish which of Astra's preconditions hold.

## Probe Results Summary

| Probe | Target Mechanism | Result | Implication |
|-------|------------------|--------|-------------|
| SC-B2 "Adjust Font Size" | M1 exact font entry | **DEAD** (G=1, A=0 on per-section px slider) | M1 demoted per recall condition |
| SC-I2 "Large Character Sheet" | M2 bulk visibility | **UNRESOLVED** (no scenario script) | M2 void; M3 becomes committed substitute |
| SC-B1 "Toggle Section Visibility" | M3 direct toggle | **SUPPORTED BUT UNCREDITABLE** (N_B1=5) | Numerical precondition met; crediting requires rejected mapping |
| SC-H1 "Print Preview Matches Output" | M4 reserve | Not probed (reserve mechanism) | M4 remains deferred |
| SC-B3 "Change Paper Size/Margins" | None (capped at 5) | Not probed (no headroom) | N/A |

---

## SC-B2 Probe: Adjust Font Size

**Probe script**: `node temp/scratch/probe_b2_font_entry.js` (jsdom)  
**Target**: `js/properties_panel.js:378-398`  
**Surface measured**: Per-section `input[type=range]` font-size slider

### Measured Properties

| Property | Value | File:Line |
|----------|-------|-----------|
| Element | `input[type=range]` | js/properties_panel.js:378-398 |
| min | 8 | |
| max | 30 | |
| step | **MISSING** (no `step` attribute) | |
| onchange | **MISSING** | |
| onblur | **MISSING** | |
| onkeydown | **MISSING** | |
| oninput | **PRESENT** → `SectionUtils.applyFontSize` | js/section_utils.js:192-207 |
| Apply button | **ABSENT** (only `be-prop-border-button`) | |
| Value persistence | Round-trips via `scanLayout` | js/layout_scan.js:325-345 |

### Click Count (G/A/R)

| Metric | Value | Notes |
|--------|-------|-------|
| Gestures (G) | 1 | One drag reaches target |
| Apply corrections (A) | 0 | No Apply button; live `oninput` |
| Rework (R) | 0 | No corrections needed |
| N_total | 2 | |

### Keyboard Path

- 4 × `ArrowRight` to go 10px → 14px
- No number input anywhere for font size
- This is an accessibility argument (B2.accessibility=2), not a click-count argument

### M1 Precondition Check

**Astra's precondition**: "repeated slider corrections and/or a separate Apply step"  
**Measured**: FALSE — G=1, A=0 on the only surface that exists  
**Recall condition fired**: M1 DEMOTED from committed set; contributes nothing to AC-1

---

## SC-I2 Probe: Large Character Sheet (100+ sections)

**Probe script**: `node temp/scratch/probe_i2_section_ops.js`  
**Target scenario**: SC-I2 "Large Character Sheet (100+ sections)"

### Corpus Search Results

| Source | SC-I2 definition | Steps? |
|--------|------------------|--------|
| `matrix.json` (rubric) | "Large Character Sheet (100+ sections)" | **NO** — names only |
| `temp/e2e_test_matrix.md` | "Settings Sync Across Profiles" (different flow) | Has steps, but WRONG scenario |
| `conductor/tracks/*/evidence_*.json` | Citations/scores only | **NO** task definition |

### Measured Whole-Layer Alternative

| Operation | Code path | Result |
|-----------|-----------|--------|
| Whole-layer print exclusion | `js/dom/layer_manager.js:631` → `:1935-1941` → `:1741` | 1 click, `false→true`, 0 of 3 sections changed |

### M2 Precondition Check

**Astra's precondition**: "the unchanged scenario contains repeated per-section visibility operations"  
**Measured**: UNRESOLVABLE — no task definition exists for the rubric's SC-I2  
**Recall condition fired**: M2 VOID for AC-1; M3 promoted to committed substitute

---

## SC-B1 Probe: Toggle Section Visibility

**Target**: How many interactions to hide ONE section from print?

### Inventory of Surfaces

| Surface | File:Line | Controls found | Per-section visibility? |
|---------|-----------|----------------|------------------------|
| On-sheet rail | `js/main.js:2656-2668` | Clone / Toggle Compact / Change Border / More Options / Select | **NO** |
| On-sheet ⋮ menu | `js/main.js:2842-2854` | Same three as rail | **NO** |
| Properties panel | — | Font Size / X / Y / Compact / Auto-scale / Border | **NO** |
| Layer chip | `js/dom/layer_manager.js:1373-1403` | Click = select+focus only | **NO** |
| Chip context menu | `js/dom/layer_manager.js:2053+` | Delete only | **NO** |
| Layer row | — | "Skip when printing" / "Hide on sheet" | **PER-LAYER**, not per-section |

### `data-print-hidden` Writer Chain

| Component | File:Line | Role |
|-----------|-----------|------|
| `js/layout_apply.js:279-283` | **Sole writer** of `data-print-hidden` | Applies `record.printHidden` |
| `js/ai_arrange.js:318` | **Sole shipped producer** | `record.printHidden = true` in `mergePatchIntoLayout` |

### Shortest Shipped Per-Section Hide Path

| Step | Action | Executed? |
|------|--------|-----------|
| 1 | LAYOUT "More" fold | Yes (jsdom) |
| 2 | AI Arrange row | Yes (jsdom) |
| 3 | Type instruction | Anchored (needs provider key + network) |
| 4 | Ask | Anchored |
| 5 | Preview Accept | Anchored |

**N_B1 = 5** (actions 1-2 executed, 3-5 anchored from handler chain)

### M3 Precondition Check

**Astra's precondition (substitute)**: M2 fails → M3 completes [retracted figure] with M1  
**Numerical precondition**: N_B1=5 (met)  
**Crediting barrier**: Requires asserting rubric SC-B1 ↔ corpus SC-C1 mapping — rejected by council as post-hoc cherry-picking under AC-5  
**Status**: SUPPORTED-BUT-UNCREDITABLE

---

## SC-H1 & SC-B3 Context (Reserve Mechanism M4)

| Cell | Current | Headroom | Notes |
|------|---------|----------|-------|
| SC-H1.click | [retracted] | [retracted] | M4 targets this; deferred to reserve |
| SC-B3.time | [retracted] | [retracted] | M6 rejected; zero headroom |

---

## Honest Baseline Grid (reproduced from predecessor)

File: `conductor/tracks/sidebar_control_quality_20261116/evidence_before.json` (copy of predecessor's tracked grid)

*(grid contents QUARANTINED — see `SUPERSEDED_ARITHMETIC.md`; the file it came from was deleted at close-out and no grid is filed in this track)*

**`run.py` score**: **[retracted figure]** ([retracted figure])

---

## Provenance Asymmetry (Critical Finding)

| Artifact | Tracked? | Path |
|----------|----------|------|
| Baseline grid (cell values) | **YES** | `conductor/tracks/sidebar_controls_improvement_20261103/evidence_sidebar_control_quality_unchanged.json` |
| Upstream source of grid | **NO** (gitignored) | `temp/ux_matrix/evidence_phase2_clusterB.json` |
| Rubric (matrix.json) | Framework-owned (vendored) | `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` |
| Step corpus | **NO** (gitignored) | `temp/e2e_test_matrix.md` |

**Conclusion**: The six cell VALUES are in-tree reviewable and `run.py` reproduces [retracted figure], but the scenario DEFINITIONS behind them are not tracked anywhere. The [retracted figure] is an **uncertified calculation from recorded cells**, not a measured baseline from executed unchanged scenarios.

---

## Raw Probe Artifacts (pinned in mission folder)

- `temp/mission/scq_20261116/probe_receipts/probe_b2_font_entry_raw.json`
- `temp/mission/scq_20261116/probe_receipts/probe_b2_persistence_read_path.json`
- `temp/mission/scq_20261116/probe_receipts/probe_i2_docs_archive_search.txt`
- `temp/mission/scq_20261116/probe_receipts/probe_i2_m3_raw.json`
- `temp/mission/scq_20261116/probe_receipts/probe_i2_scenario_script_search*.txt`
- `temp/mission/scq_20261116/probe_receipts/probe_m3_*.json`

---

## Mechanism Dispositions (from sealed deliberation `deliberation/counterfactual_ledger.md`)

| Mechanism | Status | Reason |
|-----------|--------|--------|
| M1 exact font entry | **DEMOTED** | Recall condition: B2 probe shows G=1/A=0 (value reachable in one operation) |
| M2 bulk visibility | **VOID** | Precondition unmeasurable: no large-sheet task in any corpus |
| M3 direct section toggle | **SUPPORTED-BUT-UNCREDITABLE** | N_B1=5 met; crediting requires rubric↔corpus mapping council rejected |
| M4 persistent feedback | **DEFERRED** (reserve) | Recall conditions in ledger |
| M5/M6/keyboard/drag/double-click/color-picker | **NOT CARRIED** | Recall conditions in ledger |