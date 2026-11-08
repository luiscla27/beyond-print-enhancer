# verification — beyond24_rotate_keyboard (M-24)

Every line is a **command + a count**. Nothing here is inferred from reading code. Dates are
2026-11-08 and every command ran in this worktree
(`C:\luiscla27\projects\dndbeyond-printenhance-beyond24`, branch `beyond24_rotate_keyboard`).

## 1. The class BEYOND-24 was filed for — first, the gap measured

| # | Command | Result |
|---|---------|--------|
| V-1 | `grep -l "page.reload" test/browser_e2e/*.spec.js` | **6 specs** reload; `grep -n "rotation"` across those 6 → **0 matches** |
| V-2 | same 6 specs, `grep -nE "ArrowRight\|ArrowUp\|shiftKey"` | **0 matches** — no reload witness presses an arrow key |
| V-3 | `sed -n '1655,1760p' js/main.js \| grep -c "scheduleAutosave"` | **0** — the rotate commit point armed no persistence |
| V-4 | `sed -n '600,665p' js/dnd.js \| grep -c "scheduleAutosave"` | **1** (`nudgeActiveWrapper`) — the nudge path did arm it |

V-3 vs V-4 is the whole card: the same user-visible class (a persisted on-sheet transform) has two
writers, and only one of them asked for a save.

## 2. The witnesses, and the falsifier they produced

| # | Command | Result |
|---|---------|--------|
| V-5 | `npx mocha test/browser_e2e/keyboard_nudge_roundtrip.spec.js --timeout 900000` | **1 passing (46s)** — the nudge survives a real reload with **no** test-side save call |
| V-6 | `npx mocha test/browser_e2e/rotate_roundtrip.spec.js --timeout 900000` (pre-fix tree) | **0 passing, 1 failing**: `the rotated angle survived the reload [90° before, 0° after; the gesture's own autosave evidence: NONE]` |
| V-7 | `node --check` + `npx eslint` on both new specs | `SYNTAX OK`, `LINT OK` |

V-6 is the falsifier that licenses the product change, and it is **measured, not argued**: the
gesture committed 90°, the product raised **no** "Layout saved" toast, and the reload restored 0°.
The nudge witness (V-5) was GREEN in the same tree at the same time, which is what makes this a
per-class measurement rather than a broken harness.

Two failed attempts are on the record because they shaped the final spec (both from the scratch
diagnostics, since deleted):

* **attempt 1 — silent no-op.** Dragging the first `.be-shape-wrapper`'s handle did nothing: on the
  demo sheet that shape already carries `dataset.rotation = "45"`, the shape is 13 wrappers wide, and
  `document.elementFromPoint(handleCentre)` returned the shape **container** — the rotated bounding
  box covers its own handle. The case failed on its own vacuity guard, which is why that guard exists.
* **attempt 2 — handles above the fold.** At the default 720px viewport, 4 of 13 wrappers put their
  handle centre at negative `y` (measured `y = -18`, `-34`), where no pointer can reach. The final
  spec sets the 1440×900 viewport the undo precedent uses and picks the first candidate whose handle is
  **topmost at its own centre and inside the viewport** — 3 of 13 qualified.

## 3. The fix (the only product-code change) and its re-measurement

| # | Command | Result |
|---|---------|--------|
| V-8 | `npx mocha test/browser_e2e/rotate_roundtrip.spec.js --timeout 900000` (post-fix) | **1 passing (50s)** |
| V-9 | `npx eslint js/main.js` + `node --check js/main.js` | `LINT OK`, `SYNTAX OK` |

`js/main.js` rotate `onMouseUp`, after the no-op guard and **before** the undo guards:
`if (typeof window.scheduleAutosave === "function") window.scheduleAutosave();`.
It is deliberately outside `if (!rotateMut || typeof window.pushMutation !== "function") return;` —
whether the undo stack can record the gesture must not decide whether the user's angle is saved.

## 4. Guard suite — the touched area

| # | Command | Result |
|---|---------|--------|
| V-10 | `npx mocha test/browser_e2e/rotation_picker.spec.js test/browser_e2e/undo_stack_class_verification.spec.js test/browser_e2e/keyboard_nudge_roundtrip.spec.js --timeout 900000` | **17 passing, 0 failing (4m)** — rotation_picker 4, undo_stack_class_verification 12 (cases 1–12, including "2. keyboard nudge — round trip" and "5. rotate — round trip (REAL pointer input)"), keyboard_nudge_roundtrip 1 |

## 5. Guard suite — `npm run lint` and the unit leg, with a base-tree baseline

| # | Command | Result |
|---|---------|--------|
| V-11 | `npm run lint` (via `npm test`, which also runs the smoke probe) | lint clean |
| V-12 | `npx mocha --recursive test/unit test/e2e test/manifest.test.js` | **2235 passing, 7 pending, 31 failing (2m)** |
| V-13 | the SAME command with `js/main.js` stashed to its base version | **2236 passing, 7 pending, 30 failing (2m)** |
| V-14 | `npx mocha test/unit/dead_exports.test.js` (the one case that differs) | **9 passing (2s)** — its V-12 entry is `Timeout of 2000ms exceeded`, i.e. load, not an assertion |
| V-15 | `npx mocha test/e2e/extraction.test.js` on the base tree | **1 failing (10s)** — identical to the working tree, `Timeout of 10000ms exceeded` |

**The unit leg is RED on this branch for reasons that pre-date this card.** V-13 is the instrument:
30 of the 31 failures reproduce **without** this change, in 9 suites that touch neither rotation nor
nudging — `Border Asset Extension` (12), `vendored overlay layout` (5, `modelstack.lock` and
`governance.yaml` are not tracked in this branch: `git ls-files` → **0** entries, `readFileSync` →
`ENOENT`), `Border Styles Injection` (4), `Sidebar Styles Injection` (3), `D4 formulation gate` (2),
`DOM Extraction Logic` (1), `AC-3 — ornament hierarchy` (1), `AC-2 — a successful boot restore` (1).
The 31st (V-14) is the 2000 ms mocha default under full-suite load and passes alone.
**No failing case names a rotation, a nudge, or an autosave.**

## 6. The inventory the e2e gate reads

| # | Command | Result |
|---|---------|--------|
| V-16 | `node scripts/gen_spec_inventory.js` | `90 spec files, 455 tests collected, 96 .js loaded` — was `88 / 453 / 94`; the diff is the two new spec entries, the two counts, and `measured_at` |
| V-17 | `test/unit/e2e_plumbing_guard.test.js` (part of V-12/V-13) | passes in both runs — no per-file npm alias was added, roster unchanged |

## 7. Close-out

| # | Check | Result |
|---|-------|--------|
| V-18 | `git log --oneline` on this branch | local commits only; `git push` never run in this lane |
| V-19 | `temp/fleet/fleet_progress.jsonl` | one line per unit (`D-24-1`, `D-24-2`) with its own `commands[]` receipts |
| V-20 | `conductor/tracks.md` | the stale BEYOND-24 row (which claimed the worktree had been removed) replaced with the measured state |
