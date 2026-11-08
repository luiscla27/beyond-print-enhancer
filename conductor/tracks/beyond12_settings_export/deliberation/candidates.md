# Deliberation index — beyond12_settings_export (M-12 / BEYOND-12 "settings export/import")

**Deliberation: REQUIRED for this track.** `metadata.json` recorded `inherited_per_ac` on the
assumption that a single-issue Manager has nothing to deliberate. That assumption was checked against
the tree and found FALSE: BEYOND-12's product code already exists (`js/persistence.js`
`collectSettingsBundle` / `validateSettingsBundle` / `handleExportSettings` /
`handleImportSettings` / `applySettingsBundle` + two tray rows in `js/controls.js`, shipped by track
`ux_quick_wins_20261025` Phase 6), so the contested question is not *how to build it* but **what
"all user customizations" means now that the tree has grown past the bundle's own field list**. That
is a design decision with more than one defensible answer, so it is deliberated here and the
`inherited_per_ac` claim in `metadata.json` is corrected by this folder.

## The card's criteria (quoted from the in-repo record; the YouTrack card itself is external)

The six criteria of `ux_quick_wins_20261025` Phase 6 / BEYOND-12 are quoted verbatim in
`test/browser_e2e/settings_export_import.spec.js:1-50`:

1. "Settings panel has an Export Settings button"
2. "Export button (downloads JSON with all customizations)"
3. "Exported JSON includes all user customizations"
4. "Import validates schema and merges safely"
5. "Settings panel has an Import Settings button / Import button (file picker → validate → merge)"
6. G-PERSIST (plan 6.5): "settings survive a round-trip"

Criteria 1-2 and 5 are UI facts, 3 and 4 are the bundle's content/merge contract, 6 is the round
trip. Criterion **3** is the one this deliberation is about, and it is the one the tree has moved
under.

## Candidates

| Candidate | Decision point | File | Verdict |
|-----------|----------------|------|---------|
| A | Scope: verify-only, change no product code | `candidate_a_verify_only.md` | REJECTED — leaves criterion 3 measurably false for the `be.ui` record |
| B | Scope: close the `be.ui` gap, additive + backward compatible | `candidate_b_close_be_ui_gap.md` | **ADOPTED** |
| C | Shape: extract export/import into a new module `js/settings_io.js` | `candidate_c_new_module.md` | REJECTED — a second home for one contract; the seam the card's own spec already relies on is `Persistence.*` |
| D | Schema: bump the bundle to `2.0` and refuse `1.0` | `candidate_d_version_bump.md` | REJECTED — a version bump does not merely add a field in this validator, it invalidates every file a user already exported |

## Evaluation matrix

See `evaluation_matrix.md` (8 criteria × 4 candidates, instruments named per column) and
`counterfactual_ledger.md` (the cost of each rejection, stated).

## Seal

Four candidates, four rivals recorded, three rejection costs stated, one adopted. The adopted verdict
is **B**: carry the `be.ui` appearance record in the settings bundle as an OPTIONAL, additive field at
bundle version `1.0`, read and written through the product's OWN `be.ui` seam rather than a second
reader of the same key.
