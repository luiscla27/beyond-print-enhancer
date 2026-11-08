# final report — M-12 / BEYOND-12: settings export/import

**Track**: `beyond12_settings_export` · **Manager**: M-12 (fleet `fleet_delegation_beyond12_28`)
**Worktree**: `C:/luiscla27/projects/dndbeyond-printenhance-beyond12` · branch `beyond12_settings_export`
**Base**: `a47f87a` (= `master_nov04` + fleet scaffolding) · **Commits**: local only, never pushed
**Verdict**: delivered to integration-ready state. Two deviations below, both stated rather than
smoothed over; one Manager-process AC is PARTIAL as a result.

Full command+count evidence: `verification.md` (same folder). Deliberation: `deliberation/`.

## What the issue actually was

BEYOND-12's product code shipped in `ux_quick_wins_20261025` Phase 6: the tray has Export Settings and
Import Settings, `js/persistence.js` collects a bundle, validates it, and merges it through the
product's own storage seams, and six browser cases pin the behaviour. Checking the card's criterion
against that code found **one measurably false claim**:

> criterion 3 — "Exported JSON includes all user customizations"

The bundle carried **five** customizations (layout, custom shapes, custom borders, global filters +
hue, the safe BYOK record) and **not** the `be.ui` appearance record — the High Contrast choice shipped
by BEYOND-11. A user who exported on one machine and imported on another got their borders, shapes and
filters back and their contrast choice silently reset. That is the gap this track closed.

## What changed

`js/persistence.js` (+~90 lines) and `js/controls.js` (+~60 lines):

1. **`collectSettingsBundle`** gains a sixth collection, `uiPreferences`, read through
   `window.UiPreferences.raw()` — the product's OWN reader, not a second reader of `be.ui` (a copy
   would drift from the read-through rule that decides when "empty store" means "no choice").
2. **`hcPrefRawRead`** (new, `js/controls.js`) is deliberately **not** `hcPrefRead`: the runtime wants
   the RESOLVED answer (a user who never chose inherits `prefers-contrast: more`), while an EXPORT must
   record only what a store actually holds — otherwise "never chose" becomes a durable choice the
   moment the file is imported elsewhere. It answers `{highContrast:boolean}` or `null`.
3. **`validateSettingsBundle`** treats `uiPreferences` as OPTIONAL (a pre-change file still validates —
   asserted in a browser case, not assumed) and refuses a present-but-wrong-typed record **by name**
   (`ui_preferences_invalid`).
4. **`applySettingsBundle`** applies the appearance choice **only when the bundle records one**, and
   writes + paints through the toggle's own path (`window.UiPreferences.write` / `.apply`), so an
   import cannot create a state the toggle itself would never create.
5. `SETTINGS_BUNDLE_VERSION` stays **`"1.0"`**. The validator refuses any version ≠ current, so a bump
   would not "add a field" — it would turn every file a user already exported into `version_mismatch`
   and destroy the one artifact whose purpose is to survive a reinstall. An ADDITIVE member needs no
   bump; the rule for when a bump IS mandatory (a member's meaning changing) is written at the site.

Tests: +3 unit cases and 3 extended browser cases (sixth customization type; backward compatibility +
the mis-typed refusal; the appearance record surviving the round trip — store **and** paint asserted
after mutation).

## Measured results

| Instrument | Result |
|------------|--------|
| `npx mocha test/browser_e2e/settings_export_import.spec.js --timeout 900000` | **6/6 passing** (3m) |
| `npx mocha test/unit/persistence.test.js` | **34/34 passing** (+3 new) |
| `npx mocha test/unit/dead_exports.test.js` | **9/9 passing** (export-surface audit + re-rot guard) |
| `npm run lint` | **0 violations** (eslint clean · border-SVG 37/37 · scripts hygiene OK) |
| full suite vs base | base **2235 / 7 pending / 31 failing** → after **2239 / 7 / 30**; failing-set diff = **base-set minus one flaky 2000 ms timeout**, i.e. **0 new failures, +4 passing** |
| `tools/fleet_budget_watch.js --self-test` | **19/19 checks pass** |
| YELLOW / RED handoff generation | exit **2** / exit **3**, both handoffs written with all five §5 sections |

## Deviations (recorded, not claimed)

1. **No external Builder fleet was spawned.** Manager AC-3 ("Builders spawned per per-AC unit") is
   reported **PARTIAL**. The prior session's attempt at an external Manager process left
   `temp/fleet/manager_M-12.out` at **0 bytes** (only provider log lines in `.err`), and this session
   has no external-agent spawn path it can trust; the Manager therefore executed the per-AC units
   itself. The log half of AC-3 IS satisfied: `temp/fleet/fleet_progress.jsonl` carries **7 lines**,
   one per product AC, each with command + exit + counts. Consequence: no Builder budget ever reached
   YELLOW/RED for real, which is why the budget instrument is proven by its self-test and by
   simulated-log runs instead of by a live interrupt.
2. **`npm test` is not green on this branch — 30 failures, all pre-existing.** They are the base
   commit's failures (border CSS/style-tag injection ×12 + ×4, `Sidebar Styles Injection` ×3,
   `vendored overlay layout` ×5 including a `governance.yaml`-at-ROOT gate that cannot pass in a
   worktree without those vendored files, `D4 formulation gate` ×2, `BEYOND-18 — activation overlay
   contract`, `AC-2 — a successful boot restore says so (U-15)`, `AC-3 — ornament hierarchy`,
   `DOM Extraction Logic (Integration)`). Fixing them is not BEYOND-12's scope and would collide with
   the eleven sibling tracks; the honest claim is therefore **zero delta with a characterised
   baseline**, not "green".

One regression WAS introduced in-session and fixed in-session: `window.UiPreferences` made the export
audit count 173 direct assignments where `test/unit/dead_exports.test.js` held `172`. The count was
bumped *with* the annotation the file's style demands, and the audit reports the new row `live` with
real `js/` readers (`js/persistence.js`) — which is what keeps the re-rot guard meaningful rather than
merely satisfied.

## Notes for the Orchestrator

- **Integration order**: nothing in this diff touches `js/main.js`, `js/print_styles.js` or the manifest,
  so it should merge after the tracks that do. Its one cross-track surface is `eslint.config.js` (one
  added `files: ["conductor/**/*.js"]` block — node globals only; `no-console` stays `error` there
  because `test/unit/ac5_consolidation_guard.test.js` ratifies the exemption list as exactly
  `test/**` + `scripts/**`. The first attempt DID disable it, broke that gate, and was corrected; the
  track-local tool now writes through `process.stdout`/`stderr`) and
  `test/unit/dead_exports.test.js`'s export count — **any other track that adds a `window.*` seam must
  bump that count too**, and the two bumps compose additively.
- **Do not "fix" the version**: `SETTINGS_BUNDLE_VERSION` staying at `1.0` is a decision with a written
  rationale at the validator, not an oversight.
- **YouTrack**: no filing was made from this track. The gap this track closed was already in the card's
  own criterion 3; nothing new was found that belongs on another project's tracker.
- **`temp/` under the track folder** holds only the two simulated-log fixtures the handoff evidence was
  generated from (938 bytes); they are committed so the measurement is reproducible, not to accumulate
  scratch.
