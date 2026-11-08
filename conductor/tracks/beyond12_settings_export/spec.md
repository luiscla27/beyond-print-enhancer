# spec — M-12: settings export/import

## 1. Purpose

This Manager owns end-to-end delivery of BEYOND-12 in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder agents
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`fleet_progress.jsonl`.

## 2. Worktree

- Worktree: `../dndbeyond-printenhance-12`
- Base ref: `master_nov04`
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC Builder units, with Manager-authorized splits for oversized ACs (orchestrator deliberation B).

## 4. Token Budget Protocol

- Lane: `fleet-manager` (derived from `vendor/lanes.yaml`, annotated sources, calibrated after first measured run)
- YELLOW: >= 80% of lane soft limit -> interrupt Builders, generate handoff MD from `fleet_progress.jsonl`
- RED: >= 100% of lane hard limit -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builders every 3 turns

## 5. Handoff Format

Markdown at `prompts/handoff_M-12_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

Set by this Manager's spec + the BEYOND card's ACs. Every AC is verified by a command + a count.

### 6.1 The BEYOND-12 criteria, transcribed

The YouTrack card is external to this repo. Its six criteria are quoted VERBATIM in the in-repo
record — `test/browser_e2e/settings_export_import.spec.js:1-50` (track `ux_quick_wins_20261025`
Phase 6, AC-3) — and that quote is this track's baseline (deliberation `candidates.md`
§"The card's criteria"). One criterion is split in two here (the panel has TWO controls, and asserting
one control does not assert the other), giving seven rows for six criteria:

| AC | Criterion (verbatim where quoted) | Instrument |
|----|-----------------------------------|------------|
| AC-1 | "Settings panel has an Export Settings button" | browser case 1 (`#be-btn-export-settings`: present, stable id, tooltip, visible) |
| AC-2 | "Export button (downloads JSON with all customizations)" | browser case 2 (a real `download` event, `ddb-printenhance-settings-*.json`, bytes parse, schema version + `exportedAt`) |
| AC-3 | "Exported JSON includes all user customizations" | browser case 3 (six types: layout, custom shapes, custom borders, global filters+hue, safe BYOK record, **`be.ui` appearance record**) + `test/unit/persistence.test.js` (collect cases) |
| AC-4 | "Import validates schema and merges safely" — validation half | browser case 4 (12 bundles, 10 refused BY NAME, 2 accepted — the live bundle plus a pre-BEYOND-12 bundle with no appearance record) + unit validate case |
| AC-5 | "Import validates schema and merges safely" — merge half | browser case 5 (survivor row + imported row, filters/AI land, libraries not wiped) + unit apply case |
| AC-6 | "Settings panel has an Import Settings button / Import button (file picker → validate → merge)" | browser case 1 (`#be-btn-import-settings`) + case 5 driving the merge core the picker calls |
| AC-7 | G-PERSIST (plan 6.5): "settings survive a round-trip" | browser case 6 (export → mutate → import, six value families restored) |

### 6.2 Findings this Manager is accountable for

- **Gap closed (AC-3).** The shipped bundle predated the `be.ui` record (BEYOND-11), so it silently
  dropped the user's High Contrast choice. Deliberation B adds it as an OPTIONAL, additive member at
  bundle version `1.0` (deliberation D records why a version bump was rejected). Scope owner:
  `js/persistence.js` (collector / validator / merge) + `js/controls.js` (the `window.UiPreferences`
  seam).
- **Non-goal, recorded:** the onboarding-hint dismissal (`localStorage` hint key) is "seen once",
  not a customization; it is deliberately NOT in the bundle.

