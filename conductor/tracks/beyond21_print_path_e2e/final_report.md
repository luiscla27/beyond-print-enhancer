# final report — M-21: print path e2e (BEYOND-21)

**Track**: `beyond21_print_path_e2e` · **Issue**: BEYOND-21 (`BEYOND-CERT-PRINT-PATH-UNDEMONSTRATED-…`)
**Worktree**: `C:/luiscla27/projects/dndbeyond-printenhance-beyond21`, base `a47f87a` (off `master_nov04`)
**Status**: integration-ready · **Delivery**: local commits only, no push, no remote contacted

## 1. What the card said, and what was true

The card's finding was that the print path had never been exercised end to end. Measured in this
worktree before any change:

- `grep -l "be-btn-print" test/browser_e2e/*.spec.js` → **4 files**, of which the 3 that predate this
  track are all flag-gated (`PRINT_AUDIT=1`, `PRINT_SHOTS=1`, `REDUCIBLE_SHOTS=1`) → **none of them
  ran in the default corpus**. The path produced **no printed page in any gate**.
- The judge's two lifecycle absences resolved to one shipped half and one absent half: BEYOND-19's
  shared marker covers *"no loading/transition state"*, and `node temp/fleet/probe_repro_gap.js` showed
  `afterClick {completionNotice:false, marker:1}` → `afterAfterprint {completionNotice:false, marker:0}`
  for *"no completion feedback"*. `grep -c "Print session finished" js/controls.js` → **0**.

So the finding was real, and it was two defects wearing one card: **no instrument** and **no end of
the lifecycle**.

## 2. What was built

| Unit | Change | Vehicle |
|---|---|---|
| U-2 | `js/controls.js`: the print action now reports the END of the session — a neutral completion notice on the browser's own `afterprint` (listener registered unconditionally, not as a by-product of the progress marker), an error notice when `window.print()` throws, and a 120 s backstop that is **disarmed** on completion and **forbidden** from reporting completion (`ev.type === "afterprint"` gate) | `test/unit/print_path_lifecycle.test.js` (6 cases) |
| U-3 | `test/browser_e2e/beyond21_print_path_e2e.spec.js`: **ungated**, presses the shipped `#be-btn-print`, counts `window.print()` calls from the extension's own isolated world, proves the marker is mounted *at call time*, opens the print settings surface, enters Chromium's real print pipeline, delivers `afterprint` from the button's world and asserts the completion notice, then takes the PDF and reads it back through pdf.js | the spec itself |
| U-4 | `test/browser_e2e/spec_inventory.json` regenerated (88 → 89 spec files, 453 → 458 tests) because this track adds a spec — the gate fails on an inventory mismatch by design | `node scripts/gen_spec_inventory.js` |
| U-5 | `verification.md`, this report, `fleet_progress.jsonl` (7 lines) | commands below |

Deliberation is in `deliberation/`: 5 closure candidates (A gated audit → **B always-on e2e spec**
adopted, C in-extension preview, D brief correction, E button-state only) and 3 completion-copy
options (E1 "Printed successfully" **rejected** — `afterprint` fires for the print *preview* too, so
that copy would claim a job the page cannot observe; **E2** neutral copy adopted).

## 3. Evidence (command + count, red then green)

**RED — the same cases on the base tree** (`git checkout a47f87a -- js/controls.js`):

```
npx mocha test/unit/print_path_lifecycle.test.js          -> 1 passing, 5 failing
npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js -> 3 passing, 2 failing
```

The failures are exactly the completion half (`the END of the print session is announced, not just the
start — lane: []`). That is the card's defect class reproduced **by the project's own e2e
verification**, which is the card's own acceptance bar.

**GREEN — with the change:**

```
npm run lint                                              -> 37 checks / 0 violations, SCRIPTS HYGIENE OK
npm test                                                  -> 2241 passing / 7 pending / 30 failing
npm test on base js/controls.js                           -> 2237 passing / 7 pending / 34 failing
comm -13 base_fail.txt after_fail.txt                     -> empty  (0 new failures)
npx mocha test/unit/print_path_lifecycle.test.js           -> 6 passing
npx mocha test/unit/state_feedback_contract.test.js        -> 10 passing
npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js -> 5 passing (40 s)
npm run test:browser-gate:sharded                          -> 287 passing / 167 pending / 4 failing, collection ok, 2143 s
```

`verification.md` §AC-5 also records the **environment drift** seen by later runs in this session
(2242/5/32, 2243/5/31, base 1843/5/27): the browser gate creates `temp/` fixtures that flip
flag-gated cases from pending to running, so counts move for suites this change does not touch. The
print/controls cases never appear in an "after-only" failing set in any of the four runs.

What the e2e measured on the paper (console output of the passing run):

```
bytes=8878039 pages=4 textOps=3341 imageOps=91 pathOps=12527 chars=11979
p1..p4 box=612x792pt (US Letter portrait)
chrome absent from the paper, having been on screen: panel row, properties panel, layer manager
print media: panel display=none, sheet display=block, .be-progress display=none
```

## 4. Dispositions per AC

| AC | Disposition |
|---|---|
| AC-1 track folder | **MET** — 3 track files + 4 deliberation files |
| AC-2 registry | **MET** — `grep -c` → 2. Also repaired: an earlier uncommitted edit had written this track's status text into the **`beyond12`** block; reverted and re-applied to the right block |
| AC-3 Builders per unit + JSONL | **MET with a recorded deviation** — no external Builder process was dispatched (only launcher available is the shell; the fleet's own lease-contention rule forbids a second process in the same worktree), so the units ran here as the Builder. Implementer/verifier independence is **not** achieved; the paydown is the red/green pair above, which a self-verified change cannot fake. `wc -l fleet_progress.jsonl` → 7 |
| AC-4 budget polling / interrupt | **not_carried** — no subordinate sessions existed to poll or interrupt. Recorded as a gap, not a pass. `token_state.used` is `null` with a note: a Manager turn exposes no token meter, and a fabricated number would be worse than an admitted blank |
| AC-5 guard suite green | **MET as "no new failures", NOT claimed green** — this worktree's baseline is red (missing `vendor/`, `modelstack.lock`, border SVG assets): 30 unit failures and 4 browser failures, every one of which reproduces on the base tree (measured per file with `temp/fleet/baseline_gate_failures.sh`). This track removes 6 failures and adds none |
| AC-6 BEYOND ACs measured | **MET** — reproduction and closure both cited as command + count, red then green (§3) |
| AC-7 local commits, no push | **MET** — commits below; no `git push` was run in this session |

## 5. Commits (local only)

```
f069648  BEYOND-21 / print path: completion + error feedback on the print path
6a9751d  BEYOND-21 / print path: an always-on spec that presses PRINT and measures the paper
f318327  BEYOND-21 / print path: regenerate the e2e inventory for the new always-on spec
8105809  BEYOND-21 / print path: verification, close-out record, plan checkboxes, registry status
9587de0  BEYOND-21 / print path: disarm the backstop on completion, register the listener unconditionally (review pass)
<this>   BEYOND-21 / print path: report the review pass in the record
```

## 5b. The review pass, and what it changed

A review of the first four commits found two real defects in `js/controls.js`, both fixed in
`9587de0` and both now pinned by a case:

1. **The backstop handle was never stored**, so a finished session left a `setTimeout` armed that
   would call `done()` again 120 s later. It was invisible only because `clearProgress` is
   idempotent — the loud symptom was this track's own unit suite needing a `setTimeout` monkey-patch
   to let Node exit. The handle is now kept and cleared in `done()`, and the new case asserts the
   control's **own** timer (by id) is disarmed, not that "the window has no long timers" — in the full
   corpus other modules arm long timers, and the looser assertion would fail while the product was
   right.
2. **The `afterprint` listener lived inside `if (marker)`**, so a page whose progress API failed to
   load also lost the completion notice — marker lifetime and completion reporting had been fused.
   The listener is now registered unconditionally.

The review's other points were accepted as nits and recorded here rather than coded around: two fast
presses produce two notices (each press is its own dialog and its own session); `catch {}` logs nothing
(`window.print()` has no error channel, and the toast is the user-visible channel); and the spec
restores its `window.print` stub at the start of case 3 rather than in an `afterEach`.

## 6. Findings handed to the Orchestrator (not fixed here)

1. **Stale `test/browser_e2e/spec_pending.json`** (belongs to track `gate_coverage_20260912`):
   a flag-less real run reports **167** pending vs the committed **161**. Three files skip at runtime
   with no entry in the map — `beyond18_activation_overlay_repro` (2),
   `beyond18_activation_overlay_capture` (2 in-run), `affordance_drag_hover_shadows` (2 in-run).
   This track's spec contributes **0** (`grep -c "this.skip()"` → 0). Left untouched on purpose.
2. **Four pre-existing browser-gate failures** reproduce at base (Phase-0 and Phase-4 manual
   checkpoints, drag-glow "the handle exists to be revealed", affordance hover "a hovered active-layer
   section to check on paper"). They are other tracks' debt in this worktree, measured, not guessed.
3. **`metadata.json`/`spec.md` of the parent fleet name the worktree `../dndbeyond-printenhance-21`**;
   the tracked worktree for this Manager is `-beyond21`. Corrected in this track's `metadata.json`;
   the parent's copies are the Orchestrator's to fix.

## 7. Harness traps recorded (so the next agent does not pay for them twice)

1. `window.print` cannot be stubbed from the main world — the control runs in the extension's
   isolated world, so the counter must be installed via `chrome.scripting.executeScript` from the
   service worker (**MEASURED**: `typeof window.showProgress` → `"function"` there, `"undefined"` in
   the page).
2. No headless print dialog exists, so `afterprint` is delivered from the same isolated world; a spec
   that waits for a real dialog hangs.
3. Never leave `page.emulateMedia({media:"print"})` behind: a later `page.pdf()` then prints the
   SCREEN layout (**MEASURED** in the BEYOND-19 round: 213 vs 2128 text operators). The media case runs
   LAST and reads its on-screen baseline first.
4. Never batch two e2e spec files in one mocha process (`reinject()` breaks after `page.reload()`).
5. `test/unit/encapsulation_debt/debt_harness.js` `boot()` never closes its jsdom, so the control's
   120 s backstop timer keeps Node alive: the unit suite captures and clears `setTimeout` ids ≥ 60000
   in `beforeEach`/`afterEach`, otherwise a passing run hangs for two minutes.
6. Marker counts must be asserted as **deltas**: boot's own layout load raises the same shared
   `.be-progress` lane, so an absolute `=== 1` passes or fails on someone else's timing.
7. A red/green check that swaps the product file must restore the **working-tree copy**, never
   `git checkout HEAD -- <file>`: that wipes uncommitted work silently, and in this session it did
   (the review-pass edits to `js/controls.js` vanished mid-verification and were re-applied from the
   diff). The scripts that survive in `temp/fleet/` copy the WIP aside and put it back.
8. Fixture-creating instruments move later counts: after `npm run test:browser-gate:sharded` ran,
   flag-gated unit cases stopped skipping (`byok_border_corpus` skips only while its generator run
   directory is absent) and `npm test` went from 2241/7/30 to 2243/5/31 on unchanged product code.
   Compare like for like, and say which run the numbers came from.
