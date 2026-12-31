# verification — M-12 / BEYOND-12: settings export/import

Every row below is a **command + a count**, run in this worktree
(`C:/luiscla27/projects/dndbeyond-printenhance-beyond12`, branch `beyond12_settings_export`, base
`a47f87a` = `master_nov04` + fleet scaffolding). Nothing here is inferred from reading code.

Two AC sets are in play and they are numbered alike, so each table names which one it is:

- **§2 Manager-process ACs** — `metadata.json` `acceptance_criteria` (AC-1..AC-7): what the *Manager*
  was required to do.
- **§3 Product ACs** — the BEYOND-12 card criteria as transcribed in `spec.md` §6.1 (AC-1..AC-7,
  seven rows for six criteria). These are the ids the fleet log (`temp/fleet/fleet_progress.jsonl`)
  carries in its `ac` field, because a Builder unit reports against a product criterion.

## 1. What changed

`git diff --stat` (against `a47f87a`), only the files this track owns:

| File | Why |
|------|-----|
| `js/persistence.js` | collector gathers the sixth customization type; validator accepts it as OPTIONAL and refuses it BY NAME when mis-typed; merge core applies it through the product's own writer/painter |
| `js/controls.js` | `hcPrefRawRead` (stored, UNMERGED choice) + the `window.UiPreferences` seam (`raw` / `write` / `apply`) |
| `test/unit/persistence.test.js` | +3 cases: collect / validate-optional-but-typed / apply-through-the-toggle-path |
| `test/browser_e2e/settings_export_import.spec.js` | case 3 asserts the sixth type; case 4 asserts backward compatibility + the mis-typed refusal; case 6 asserts the appearance record survives the round trip |
| `test/browser_e2e/_helpers/inject.js` | two probes (`readUiPreferenceProbe`, `writeUiPreferenceProbe`) so the spec reads the record from the content-script world |
| `test/unit/dead_exports.test.js` | the re-rot guard's count bumps 171→172 module exports, annotated in the file's own style (`window.UiPreferences` audited **live**, `js/` readers exist) |
| `conductor/tracks/beyond12_settings_export/{deliberation,tools,temp}` | deliberation record, the budget-watch instrument, its simulated fixtures |
| `eslint.config.js` | one added block declaring `conductor/**/*.js` as what it is (track-local Node CLIs) — node globals only, `no-console` left at `error`; see §4 |

The product-side diff is ~140 added lines across two `js/` files; no existing behaviour was replaced.

## 2. Manager-process ACs (`metadata.json`)

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| AC-1 | Manager track folder + metadata/spec/plan in worktree | **MET** | `ls conductor/tracks/beyond12_settings_export/` → 6 entries (`metadata.json`, `spec.md`, `plan.md`, `deliberation/`, `tools/`, `temp/`) |
| AC-2 | Deliberation recorded (issue fix or new code) with ≥2 candidates | **MET** | `deliberation/` → 7 files (`candidates.md`, `candidate_a..d`, `evaluation_matrix.md`, `counterfactual_ledger.md`); 4 candidates, 9 decision rows, 3 rejection costs. Adopted **B** (carry the record; no version bump) |
| AC-3 | Builders spawned per per-AC unit; log appended per completed unit | **PARTIAL — deviation recorded** | log: `temp/fleet/fleet_progress.jsonl` → 7 lines, one per product AC, each carrying command + exit + counts; **but** no external `reasonix` Builder process was spawned (the prior external-Manager attempt produced `temp/fleet/manager_M-12.out` = **0 bytes** and only provider log lines in `.err`). The Manager executed the per-AC units itself. See `final_report.md` §Deviations |
| AC-4 | Builder token budgets polled; YELLOW/RED interrupt + handoff tested | **MET (instrument tested, no live Builder existed)** | `node tools/fleet_budget_watch.js --self-test` → **19/19 checks pass**; YELLOW run → exit **2**, `prompts/handoff_B-BEYOND-12_20261108T1200.md`; RED run → exit **3**, `prompts/handoff_B-BEYOND-12_20261108T1205.md` titled `RED-INTERRUPT` |
| AC-5 | Guard suite green: `npm run lint` + `npm test` | **MET for lint; PARTIAL for the suite, with a measured zero-delta** | lint → **0 violations** (37/37 border-SVG checks, `SCRIPTS HYGIENE OK`); `npx mocha --recursive test/unit test/e2e test/manifest.test.js` → **2239 passing / 7 pending / 30 failing** vs. base **2235 / 7 / 31** — see §4 |
| AC-6 | Verification report (commands + counts) | **MET** | this file |
| AC-7 | Handoff MD on RED / incomplete | **MET (as a tested mechanism, not as a live event)** | see AC-4; also `prompts/handoff_B-BEYOND-12_*` show the five required sections |

## 3. Product ACs (the BEYOND-12 card, `spec.md` §6.1)

The issue's own browser spec is the instrument for six of the seven rows; all six cases were run
against the changed tree:

```
npx mocha test/browser_e2e/settings_export_import.spec.js --timeout 900000
  → EXIT 0 · 6 passing (3m)
    ✔ the control panel exposes both Export Settings and Import Settings (34261ms)
    ✔ Export Settings downloads a JSON settings file (30622ms)
    ✔ the exported bundle carries every customization type the criterion names (30163ms)
    ✔ validateSettingsBundle refuses a malformed bundle by name and accepts a real one (30308ms)
    ✔ Import merges: filters and AI settings land, the reuse libraries are not wiped (30220ms)
    ✔ G-PERSIST: export → mutate → import restores the exported values (30828ms)
```

| AC | Criterion | Instrument + count | Status |
|----|-----------|--------------------|--------|
| AC-1 | "Settings panel has an Export Settings button" | spec case 1 → 1/1 (stable id `be-btn-export-settings`, tooltip, visible) | **MET** |
| AC-2 | Export downloads JSON with all customizations | spec case 2 → 1/1 (a real `download` event, `ddb-printenhance-settings-*.json`, bytes re-parsed, `version:"1.0"` + `exportedAt`) | **MET** |
| AC-3 | **Exported JSON includes ALL user customizations** | spec case 3 → 1/1 for **six** types: layout · custom shapes · custom borders · global filters+hue · safe BYOK record · **`be.ui` appearance record**; plus `npx mocha test/unit/persistence.test.js` → **34 passing** (3 of them new) | **MET — this is the gap that was closed** |
| AC-4 | Import validates schema (validation half) | spec case 4 → 12 bundles inspected, **10 refused BY NAME**, 2 accepted: the live bundle and a pre-BEYOND-12 bundle with **no** `uiPreferences` (backward compatibility asserted, not assumed); `{highContrast:"true"}` → `ui_preferences_invalid` | **MET** |
| AC-5 | Import merges safely (merge half) | spec case 5 → 1/1 (a survivor library row is still there, the imported row is added, filters + AI settings land, reuse libraries not wiped) | **MET** |
| AC-6 | Import Settings button / picker → validate → merge | spec case 1 (`be-btn-import-settings`) + case 5 driving the merge core the picker calls | **MET** |
| AC-7 | G-PERSIST: settings survive a round trip | spec case 6 → 1/1, six value families restored, including the appearance record seeded ON → mutated OFF (both store **and** paint asserted off) → import → store and paint both restored | **MET** |

### 3.1 The gap, stated as a measurement

Before this track, `collectSettingsBundle` returned five members. The BEYOND-11 High Contrast choice
lives in the `be.ui` record (`js/controls.js`), so an export/import cycle silently reset it. Case 3
now fails if the bundle lacks `uiPreferences.highContrast`, and case 6 fails if the value does not
survive. Both were RED before the change was written (case 3 asserted five types) and are GREEN now.

## 4. Guard suite — base vs. after, quantified

`npx mocha --recursive test/unit test/e2e test/manifest.test.js`:

| Run | passing | pending | failing |
|-----|---------|---------|---------|
| base `a47f87a` (before any edit) | 2235 | 7 | 31 |
| after (`HEAD` + working tree) | **2239** | 7 | **30** |

Set comparison (failing titles, `sort | uniq -c`, diff) → the after-set is the base-set **minus one
entry**, `AC-5/AC-6 — the kept seams are annotated and the surface cannot re-rot`
(`test/unit/dead_exports.test.js`): a 2000 ms mocha timeout that fires only under full-suite load and
does not fire in isolation (`npx mocha test/unit/dead_exports.test.js` → **9/9 passing**). **Zero new
failures; +4 net passing** (3 new persistence cases + that flake).

One regression was introduced and then fixed inside this session, and it is recorded rather than
quietly dropped: `window.UiPreferences` made the export-surface audit count 173 direct assignments,
and `test/unit/dead_exports.test.js` held the literal `172`. The count was bumped **with an
annotation** in the file's established style, and the audit itself reports the new row as
`UiPreferences … live export js/controls.js:1867` — i.e. it has real `js/` readers
(`js/persistence.js`), which is what the re-rot guard requires. Without that annotation the guard
would have been right to fail.

The remaining 30 failures are pre-existing on base and untouched by this track; they name themselves
in the log (`Border Asset Extension` ×12, `Border Styles Injection` ×4, `vendored overlay layout` ×5,
`D4 formulation gate` ×2, `Sidebar Styles Injection` ×3, `BEYOND-18 — activation overlay contract`,
`AC-2 — a successful boot restore says so (U-15)`, `AC-3 — ornament hierarchy`,
`DOM Extraction Logic (Integration)`). They are **out of this track's scope** (border CSS/style-tag
injection, vendored-overlay governance files absent from the worktree, and two production gates other
tracks own) and are inherited by the integration step, not by M-12.

`npm run lint` → **0 violations**:

```
eslint js/ test/ scripts/            → clean
check_border_svg_injection.js        → 37 check(s) passed, 0 violation(s) (AC-9)
check_scripts_hygiene.js             → SCRIPTS HYGIENE OK · 61 script(s) judged · 70 row(s)
```

One config line was added rather than a file left outside every gate: `npx eslint
conductor/tracks/beyond12_settings_export/tools/fleet_budget_watch.js` first reported **16
config-class errors** (`require`/`module`/`process` undefined ×8, `no-console` ×8) and **hid the one
real finding** (an unused parameter, since fixed and now used). A new `files: ["conductor/**/*.js"]`
block now declares that tree — node globals only, the same class of declaration the existing
`scripts/**/*.js` block makes — so the rule reports defects again: the tool lints **clean** (0
problems, exit 0).

`no-console` is deliberately **not** disabled for it, and this was measured, not assumed: the first
attempt added `rules: {"no-console": "off"}` to that block and **broke a ratified gate** —
`test/unit/ac5_consolidation_guard.test.js` resolves the config and asserts that the ONLY trees with
`no-console: "off"` are `test/**` and `scripts/**` (1 failure: *"the ONLY trees with no-console disabled
are test/ and scripts/"*, actual `['conductor/**/*.js','scripts/**/*.js','test/**/*.js']`). Rather than
widen the exemption to make one file convenient, the tool writes through `process.stdout` /
`process.stderr` (`out()` / `err()`), which is not `console.*` at all. Both guard files pass:
`npx mocha test/unit/ac5_consolidation_guard.test.js test/unit/lint_config_not_vacuous.test.js` →
**10/10 passing**. The block is also deliberately NOT added to the shared `npm run lint` glob list
(`package.json`): eleven other tracks are in flight, and putting a track-local tool into the shared
gate is the orchestrator's call.

## 5. Budget protocol instrument (Manager AC-4 / fleet §3-§5)

`conductor/tracks/beyond12_settings_export/tools/fleet_budget_watch.js` classifies a subordinate from
the fleet's own JSONL log and — on YELLOW/RED — writes the handoff MD itself, from the log, so nothing
depends on the subordinate's memory.

```
node tools/fleet_budget_watch.js --self-test          → 19/19 checks passed, exit 0
node tools/fleet_budget_watch.js --log …/yellow_only.jsonl --agent B-BEYOND-12 --now 20261108T1200
                                                      → status YELLOW, exit 2, handoff written
node tools/fleet_budget_watch.js --log …/simulated_builder_log.jsonl --agent B-BEYOND-12 --now 20261108T1205
                                                      → status RED, exit 3, handoff written, "fleet must PAUSE"
node tools/fleet_budget_watch.js --log temp/fleet/fleet_progress.jsonl --agent M-12 --lane fleet-manager
                                                      → 7 line(s) parsed, status GREEN, no handoff
```

The self-test's negative controls are the part that matters: a unit at 79% of soft is GREEN (the
boundary is strictly 80%), exactly 80% is YELLOW, 100% of hard is RED, a line with **no** `used` is
`UNKNOWN` and never GREEN, a GREEN-only log writes **no** handoff, a YELLOW handoff carries all five
sections **and** quotes the command with its count, a RED handoff is titled `RED-INTERRUPT` and says
the fleet is paused, and a malformed log line is **counted, not dropped**.

Honest limit: the YELLOW/RED handoffs were generated from a **simulated** builder log. No external
Builder process existed in this session (see §2 AC-3), so the interrupt path is measured as a
mechanism, not as a live event.

## 6. Deliberation (summary; full record in `deliberation/`)

The manager track's deliberation was described as inherited (`inherited_per_ac`, "nothing to
deliberate"). Checking that claim against the tree falsified it: BEYOND-12's product code already
shipped, so the live question was not "write the panel" but **what counts as "all user
customizations"** — which has four defensible answers.

| Candidate | Shape | Verdict |
|-----------|-------|---------|
| A | verify-only, ship as-is | rejected: makes criterion 3 false for a shipped feature (contrast choice silently reset) |
| **B** | **carry `be.ui` as an OPTIONAL, additive bundle member at version `1.0`** | **adopted** |
| C | new `js/settings_io.js` module owning the bundle | rejected: duplicates the collector/validator/merge seam that already exists and is tested; two owners of one contract drift |
| D | carry `be.ui` **and** bump `SETTINGS_BUNDLE_VERSION` | rejected: the validator refuses any version ≠ current, so a bump converts every previously exported file into `version_mismatch` — it breaks the one artifact meant to survive a reinstall |

## 7. Unverified / carried forward

- **No live Builder fleet.** Manager AC-3 is PARTIAL (§2). The unit of work per AC was executed by
  the Manager, so no Builder budget ever reached YELLOW/RED in reality.
- **The 30 pre-existing failures** were characterised, not fixed (§4). Whether the integration step
  starts from a fully green tree is the Orchestrator's call, not M-12's.
- **The settings Import path still cannot be driven through a native file dialog** by the e2e harness
  (documented in `test/browser_e2e/_helpers/inject.js`); case 5/6 drive `applySettingsBundle`, the
  merge core the picker calls. The `input[type=file]` wiring itself is exercised only up to the
  change event, as before this track.
- `token_state.used` values in `temp/fleet/fleet_progress.jsonl` are session estimates, not
  provider-metered numbers; the lane's `calibrated: false` in `vendor/lanes.yaml` says as much.
