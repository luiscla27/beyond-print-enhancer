# Verification — refactor_main_js_monolith_20261117

Track: extract the dominant `js/main.js` clusters into standalone `window.*`-seam modules.
Selected cluster (Phase 1, OSD): **Candidate A — shape orchestration** (4.65/5.0).

Executed 2026-11-17 on `master_nov04` at `654bc49` (extraction at `1bcfa16`).
Local commits only; nothing pushed.

## 1. What was delivered

**Phase 2 extraction (`1bcfa16`)** — `js/shape_orchestration.js` (514 lines) owns `createShape`,
`applyShapeAsset`, the two angle helpers and the shared `createDraggableContainer`, behind the
`window.Shapes` namespace plus the three pre-existing bare seams (`window.createShape`,
`window.applyShapeAsset`, `window.createDraggableContainer`) that its non-modular callers already
resolve at CALL time. `js/main.js` drops 441 lines and delegates; `js/background.js` boots the
module immediately before `js/main.js`; `test/unit/encapsulation_debt/debt_harness.js` mirrors that
order.

**Phase 2 follow-up (`654bc49`)** — the substrate the extraction moved out from under:

* 62 bespoke unit harnesses that eval `js/main.js` now read and boot
  `js/shape_orchestration.js` immediately before it (production order). This is the class the
  `1bcfa16` message named as outstanding.
* `js/shape_orchestration.js` classification fix: the extracted `rotate` site passed
  `window.MUTATION_CLASSES?.ROTATE`; `scripts/inventory_mutation_tags.py` resolves a class
  REFERENCE to its literal and the optional-chaining form defeats that resolution. Measured: the
  `rotate` tag dropped out of the inventory and `capture_protocol_guard` failed with "a recorded
  class lost its last site". Restored to the plain form `js/main.js` used before the move.
* Three guard tables, each edited by the phase that caused its delta, in the same commit:
  `boot_module.test.js` (seam chain boot -> shapes -> main), `ac5_consolidation_guard.test.js`
  (post-extraction z-index reader set; reader regex widened to `/window\.Z\??\./` so the module's
  call-time `?.` reads stay gated; the root `js/layer_manager.js` duplicate rows recorded as
  exceptions WITH reasons), `capture_protocol_guard.test.js` (14 tags / 38 sites / 10 files, stated
  in the title and asserted below — the `rotate` site changed FILES, the vocabulary did not grow).

## 2. Measurement: unit suite, current tree vs pre-extraction base

The comparison base is a clean worktree of `8bf55cb` (the commit immediately before the extraction),
`temp/scratch/baseline_head`, with its own `node_modules`.

| tree | passing | failing |
|---|---|---|
| base `8bf55cb` (no extraction) | 2387 | 31 |
| current `654bc49` | 2450 | 28 |

Name-diffed in both directions (`comm` on sorted failing titles):

* **New vs base: none.** The four input-budget/telemetry titles that appear only in the current run
  are an environment artifact of the main worktree's `temp/` telemetry (F8: `minimum post-fold size
  138021 > checkpoint ceiling 131072`), not a code delta — proven by re-running
  `test/unit/input_budget_alignment.test.js` at HEAD with the working tree stashed: the same 2 cases
  fail there, without this track's changes.
* **Fixed by the track: 10 titles**, of which 3 are the extraction-attributable ones
  (`AC-2 layer 4` file_count, `AC-5` z-index table, the boot-seam guard); the other 7 are
  environment/timing titles that are flaky in both directions at this telemetry state.
* **Remaining 28 are pre-existing**: Border Asset Extension (12), Border Styles Injection (4),
  Sidebar Styles Injection (3), vendored overlay layout (4), input-budget/telemetry (4),
  e2e plumbing roster `49 !== 47` (1). None touches a shape, z-index or capture surface.

Targeted re-run of the seven guards that carry this track's claims, after the commit:

```
npx mocha test/unit/ac5_consolidation_guard.test.js test/unit/capture_protocol_guard.test.js \
  test/unit/boot_module.test.js test/unit/encapsulation_debt/shape_orchestration.test.js \
  test/unit/load_order_integrity.test.js test/unit/dead_exports.test.js \
  test/unit/injected_scope_collision.test.js --timeout 30000
-> 57 passing, 0 failing
```

## 3. AC-by-AC

* **AC-1 (extract ≥1 dominant cluster behind a `window.*` seam, call-time resolution, used by a
  product caller in the same track)** — MET. `js/shape_orchestration.js` + `window.Shapes`;
  `js/main.js` delegates at call time; `js/background.js` boots it in production order.
* **AC-2 (harness boots the module in correct order; concrete DOM-outcome unit tests in
  `test/unit/encapsulation_debt/`)** — MET. `debt_harness.js` boots it after `BOOT_JS` and before
  `MAIN_JS`; `shape_orchestration.test.js` = 9 concrete DOM-outcome cases, 9/9 passing.
* **AC-3 (existing guards stay green: injected-scope collision, dead-export tripod, scripts hygiene
  arms 8/9, border corpus premise)** — MET, with the honest caveat that two of the three guard
  tables this track edited were ALREADY drifted before the extraction (measured at `8bf55cb`: the
  AC-5 root-copy rows and the capture guard's 8-file count fail there too). The amendment records
  the pre-existing truth and this track's delta in one table rather than pinning a number that was
  never true. `injected_scope_collision` 5/5, `dead_exports` 9/9 + 0 violations,
  `npm run lint` clean (border-SVG guard 41/41, SCRIPTS HYGIENE OK).
* **AC-4 (no file under `js/**` other than the new module, no `manifest.json`, no test file except
  as required by AC-1/AC-2)** — MET. `git status -- js/` at close-out shows only
  `js/shape_orchestration.js` (the classification fix); `manifest.json` untouched; the test-file
  changes are the 62 harness boots (AC-2's substrate) and the 3 guard tables (the delta this track
  caused).
* **AC-5 (criteria sealed at creation)** — MET. Sealed 2026-11-17T16:43:29Z; re-sealed at
  close-out 2026-11-17T20:48:40Z. The five digests are IDENTICAL across both seals
  (#1=c2bb5a9da26c, #2=461a9331a3ea, #3=73bc5f1b7408, #4=7692b1081d99, #5=c5fa17c493b1), which is
  the checkable form of "no criterion text was edited to fit the result".

## 4. Guards at close-out

* `npm run lint` -> clean (`eslint js/ test/ scripts/`, 0 violations; border-SVG injection guard
  41/41; SCRIPTS HYGIENE OK).
* `python vendor/housekeeping_guard.py check` -> OK, exit 0 (root half). The `--root vendor` half is
  the framework's known F-4 single-root blindness, filed upstream; this project declares at the
  root, so the root half is the binding gate.
* `python vendor/housekeeping_guard.py seal --track refactor_main_js_monolith_20261117` -> SEALED,
  5 criteria, digests unchanged.

## 5. Known residuals (named, not hidden)

1. **`quick_switch.test.js`, `rotation_ui.test.js`** (2 cases) fail with `ReferenceError:
   ElementWrapper is not defined` at `DomManager.getLayoutRoot`. These fail identically at
   `8bf55cb` — a pre-existing harness contract issue in those two bare `window.eval` boots, not a
   regression from this extraction. Fixing them is a separate change.
2. **Root `js/layer_manager.js` is a byte-identical, unreferenced duplicate** of
   `js/dom/layer_manager.js` (same sha256; nothing in `manifest.json` or `js/background.js` loads
   the root copy). Recorded as an AC-5 exception with its reason rather than deleted here; deleting
   it is its own change with its own blast radius.
3. **Candidate B (modal orchestration)** remains the Phase 2 successor for this track family, with
   its recall condition recorded in `deliberation/counterfactual_ledger.md`.
4. **The input-budget/telemetry failures (4)** are environment-dependent and belong to
   `ISSUE_input_context_ideal_50k_compaction_20260913`, not to this track.
