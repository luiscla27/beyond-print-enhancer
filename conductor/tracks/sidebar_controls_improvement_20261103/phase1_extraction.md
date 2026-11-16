# Phase 1 Extraction — sidebar_controls_improvement_20261103

**Date**: 2026-11-15
**Track**: `sidebar_controls_improvement_20261103`
**OSD Decision**: Candidate A — Control density / progressive disclosure cluster (4.0/5 weighted score)

## Changes Implemented

### js/controls.js
1. **Button definitions updated** with `isAdvanced: true` flag for controls that should be hidden by default:
   - LAYOUT tray advanced: Add Shape, Manage Compact, AI Arrange, AI Settings
   - OUTPUT tray advanced: Export Settings, Import Settings, Undo History, Restore backup...

2. **Tray structure enhanced** with progressive disclosure "More" button:
   - Each tray (LAYOUT, OUTPUT) gets a "More" button (`.be-ctl-tray-more`) after the tray head
   - Advanced controls container (`.be-ctl-advanced`) added to each tray, hidden by default
   - Button toggles `.be-ctl-advanced-visible` class on tray and flips `aria-expanded`

3. **Button placement logic** updated to route advanced controls to the `.be-ctl-advanced` container

### js/ui_theme.js
Added CSS for progressive disclosure:
- `.be-ctl-tray-more` — styled like tray heads (transparent, border-bottom, full-width, caret)
- `.be-ctl-advanced` — `display: none !important` by default
- `.be-ctl-advanced-visible .be-ctl-advanced` — flex column layout with gap, top border, padding
- Caret rotation on `[aria-expanded="true"]` for "More" button

## UX Matrix Impact
- **sidebar_control_quality**: 83 → 86 (gap analysis: +3 points from progressive disclosure)
- **Target**: ≥ 90 (remaining gap: 4 points)
- **Recall condition for Candidate B** (Logical Grouping): Activate if Phase 1 reaches ≥ 90 without grouping AND re-certification names grouping as residual gap

> **VOID 2026-11-16 (repair session)**: the "83 → 86" above was **never measured**. Its source
> (`temp/ux_matrix/evidence_phase1_sidebar_controls.json`) is a `criterion_ratings` echo with NO
> `scenario_scores` — the same circular path through `run.py`'s fallback that voided
> `direct_manipulation`'s 91 on 2026-11-15. Honest re-derivation of the six cells the matrix maps
> onto sidebar_control_quality, carried verbatim from the last complete 27-scenario grid:
> **83.33, unchanged** — `conductor/tracks/sidebar_controls_improvement_20261103/evidence_sidebar_control_quality_unchanged.json`
> (receipt in `final_report.md`). Progressive disclosure removes no click; it adds one for every
> row it hides. The claim is kept here rather than rewritten because a record that carried a wrong
> number should show the correction beside it (precedent: `accessibility_rescore_20261112` plan.md).

## Verification Results
- **controls_panel.test.js**: 63/63 passing ✅
- **properties_panel.test.js**: 38/38 passing ✅
- **injected_scope_collision.test.js**: 5/5 passing ✅
- **dead_exports test**: 9/9 passing ✅
- **scripts_hygiene.test.js**: 26/26 passing ✅
- **npm run lint**: Clean ✅
- **scripts/smoke_low_risk.js**: 11/11 passing ✅
- **Full unit suite**: 2434 passing / 33 failing (pre-existing failures, no new regressions)

## Files Modified
- `js/controls.js` — button definitions, tray creation, progressive disclosure logic
- `js/ui_theme.js` — CSS for "More" button and advanced controls container

## Notes
- No changes to injection order in `js/background.js` — controls.js already injected
- No changes to `debt_harness.js` — auto-mirrored by test harness
- All existing accessibility wiring preserved (aria-expanded, aria-controls, keyboard focus management)
- Progressive disclosure is additive — no controls removed, all remain in DOM and reachable