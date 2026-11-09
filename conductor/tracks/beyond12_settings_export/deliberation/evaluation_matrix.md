# Evaluation matrix — BEYOND-12 settings export/import scope

**Basis.** The six criteria are the card's own, transcribed verbatim in `candidates.md` §"The card's
criteria" from `test/browser_e2e/settings_export_import.spec.js:1-50` (the YouTrack card is external to
this repo; this is the in-repo quote of it). The constraints the tree imposes are named per row with
the instrument that decides them. Scores: 1 = worst, 5 = best. `–` = the candidate makes no claim on
that row.

| # | Criterion / constraint | Instrument (how it is decided) | A verify-only | B close `be.ui` gap | C new module | D version bump |
|---|---|---|---|---|---|---|
| 1 | Criterion 1+5: both tray controls present, reachable, stable ids | spec case 1 (`#be-btn-export-settings`, `#be-btn-import-settings`, `offsetParent`) | 5 (unchanged) | **5** (unchanged) | 3 (re-wires both rows to a new object) | 5 |
| 2 | Criterion 2: Export starts a real download of `ddb-printenhance-settings-*.json` | spec case 2 (`page.waitForEvent("download")`) | 5 | **5** | 3 (new script must be injected before boot) | 5 |
| 3 | Criterion 3: exported JSON includes **all** user customizations | spec case 3 + `collectSettingsBundle` field list vs. the product's own record inventory (`be.ai`, `be.ui`, 4 IndexedDB stores, GLOBAL record) | **2** (`be.ui` missing — the gap) | **5** (all records present) | 2 (a moved copy does not add the field) | 2 |
| 4 | Criterion 4: schema validated, refusals BY NAME | spec case 4 (9 bundles, 8 named refusals) + unit guard on the reason strings | 5 | **5** (+1 named refusal, `ui_preferences_invalid`) | 4 (reason strings move home) | **5** but refuses valid user files |
| 5 | Criterion 4: import MERGES, libraries never wiped | spec case 5 (survivor row + imported row) | 5 | **5** (unchanged; HC write uses the read-merge writer) | 3 | 5 |
| 6 | Criterion 6 / G-PERSIST: export → mutate → import restores | spec case 6 | 5 | **5** (+ appearance value added to the round trip) | 3 | 1 (a refused file cannot round-trip) |
| 7 | AC-4 hard boundary: the credential never enters/leaves a bundle | spec case 3(g) + case 4 credential case + the validator's regex guard | 5 | **5** (guard re-asserted, `be.ui` carries no secret) | 5 | 5 |
| 8 | Cost & blast radius (5 = cheapest) | files touched × harness entries × suite already red on base | **5** (0 files) | **4** (2 files + 2 spec cases) | 1 (`background.js` + `_helpers/dom.js` boot order + 2 test files) | 3 (validator + every fixture) |
| 9 | Backward compatibility with files already exported | does a `1.0` file still import? | 5 | **5** (optional member) | 5 | **1** (`version_mismatch` refuses the whole file) |

**Adopted: B.** The two rows where A ties B (1, 2) are unchanged by definition — B does not touch the
rows. The three rows where B beats every rival are 3 (the gap), 4 (one more named refusal) and 6 (the
round trip now includes the appearance value). D ties B on the mechanical rows and loses catastrophically
on 6 and 9; C loses on cost, boot-order risk and on criterion 3 itself.

**The losing cells are recorded as costs, not hidden.** B's only non-5 cells are 8 (it touches two
product files) and the general fact that it forfeits A's zero-diff property. That cost is accepted
knowingly: the alternative is shipping a "verified" verdict on criterion 3 that the tree falsifies.
