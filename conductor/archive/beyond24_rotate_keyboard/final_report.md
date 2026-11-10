# final_report — beyond24_rotate_keyboard (M-24 / BEYOND-24)

**Card.** `BEYOND-24 | rotate + keyboard-nudge round trips unwitnessed | Minor` — `State=Triage`,
`Kind=Defect`, `Type=Task`, `msf_key` prefix `BEYOND-CERT-…-20261101-GOALGROUNDED-RECERT`.
**Closure rule it is held to:** the class must be re-produced by this project's own e2e verification
(the judge record is filing evidence, not closure evidence) plus attached closure artifacts.

**Status: integration-ready.** Two local commits, nothing pushed.
`1575301` evidence + product fix, `85ea9ed` track contract + deliberation + verification (and this
report in the commit that carries it). Worktree `../dndbeyond-printenhance-beyond24`, branch
`beyond24_rotate_keyboard`, off `master_nov04`.

---

## 1. What the card was really about

Two user-visible classes persist an on-sheet transform through the debounced autosave in
`js/dnd.js`, and **only one of them asked for a save** (measured, `grep -c scheduleAutosave`):

| | call sites | |
|---|---|---|
| nudge commit point (`js/dnd.js:600-665`, `nudgeActiveWrapper`) | **1** | saves |
| rotate commit point (`js/main.js:1655-1760`, the handle mouseup) | **0** | did not save |

And nothing witnessed either round trip through a reload: of the **6** specs that call
`page.reload()`, **0** mention `rotation` and **0** press an arrow key. So "does a rotate survive a
reload" and "does a nudge survive a reload" were both unwitnessed — the rotate one because it was
also untrue.

## 2. What was delivered

| File | What it is |
|---|---|
| `test/browser_e2e/rotate_roundtrip.spec.js` | REAL pointer gesture on the handle → the gesture's OWN debounced autosave → REAL `page.reload()` → angle and restored `transform` come back |
| `test/browser_e2e/keyboard_nudge_roundtrip.spec.js` | REAL `ArrowRight`/`Shift+ArrowRight`/`ArrowDown` on a section selected through the product's own control → own autosave → REAL reload → exact px come back |
| `js/main.js` (one line) | `window.scheduleAutosave()` at the rotate commit point |
| `test/browser_e2e/spec_inventory.json` | regenerated **deliberately**: 88 → 90 specs, 453 → 455 tests, 96 loaded js |
| `conductor/tracks/beyond24_rotate_keyboard/` | `spec.md` (contract), `plan.md` (phases), `verification.md` (V-1…V-20), `deliberation/` (4 candidates + matrix + ledger + real council round) |

**No save seam in either witness** — `persistLayoutNow`, `saveBrowserProbe`, `handleSaveBrowser`,
`scanLayout` appear **0** times in call form (BR-4). An explicit flush would have made both cases
GREEN on a product that never persists a rotate, which is precisely the false GREEN the council's
consultant seat rejected in round 1.

## 3. Acceptance criteria — measured

Manager criteria as sealed in `metadata.json`; product criteria [BR-1]…[BR-5] as written in `spec.md`.
Details and full command text: `verification.md`.

| AC | Verdict | Command → count |
|----|---------|-----------------|
| AC-1 track folder (metadata/spec/plan) | DONE | files present; `spec.md` rewritten to the card contract |
| AC-2 registered in `conductor/tracks.md` | DONE | stale BEYOND-24 row replaced with the measured state |
| AC-3 Builder units + `fleet_progress.jsonl` | DONE | `D-24-1` witnesses, `D-24-2` persist trigger; one JSONL line per unit |
| AC-4 budget monitoring, YELLOW/RED path | **NOT TRIGGERED** — recorded as such, not claimed as tested | every unit's `token_state.used` stayed under the 150,000 soft point; no handoff MD exists because no interrupt was due (the format is exercised by the written protocol + log fields, not by an interrupt that never happened) |
| AC-5 guard suite green | **PARTIAL — see §5** | lint clean; touched-area e2e **17 passing / 0 failing**; unit leg RED pre-existing (baseline measured) |
| AC-6 all ACs measured, integration-ready | DONE | `verification.md` V-1…V-20 |
| AC-7 local commits only | DONE | 2 commits, `git push` never run |
| BR-1 rotate round trip | **DONE** | `npx mocha test/browser_e2e/rotate_roundtrip.spec.js` → **1 passing (50s)** |
| BR-2 nudge round trip | **DONE** | `npx mocha test/browser_e2e/keyboard_nudge_roundtrip.spec.js` → **1 passing (46s)** |
| BR-3 the witness can fail for THIS defect | **DONE** | pre-fix: **0 passing, 1 failing** — *"90° before, 0° after; the gesture's own autosave evidence: NONE"*; nudge GREEN in the same tree |
| BR-4 no false GREEN | **DONE** | `grep -c` save-seam names → 2 per file (one header sentence), call form **0** |
| BR-5 guard + deliberate inventory | **PARTIAL — see §5** | inventory regenerated 90/455/96; roster still 44 |

## 4. The one product change, and why it was allowed

`js/main.js`, rotate `onMouseUp`, after the no-op guard, **outside** the undo guards:

```js
if (typeof window.scheduleAutosave === "function") window.scheduleAutosave();
```

It was allowed by exactly one thing: the witness reproducing the defect (BR-3) with no test-side
save. It is outside `if (!rotateMut || typeof window.pushMutation !== "function") return;` on
purpose — whether the undo stack can record a gesture must not decide whether the user's angle is
saved. Nothing else in `js/` was touched.

## 5. Guard suite — the honest number

`npm run lint` clean. Browser e2e for the touched area: **17 passing, 0 failing** (`rotation_picker`
4, `undo_stack_class_verification` 12, `keyboard_nudge_roundtrip` 1).

The **unit leg is RED on this branch, and it was RED before this card**: the same command measured
**2235 passing / 7 pending / 31 failing** with the change and **2236 / 7 / 30** with `js/main.js`
stashed to its base version. The 30 reproduce without the change, in 9 suites that touch neither
rotation nor nudging (`Border Asset Extension` 12, `vendored overlay` 5 — `modelstack.lock` and
`governance.yaml` are not tracked in this branch at all, `Border Styles Injection` 4,
`Sidebar Styles Injection` 3, `D4 formulation gate` 2, `DOM Extraction Logic` 1,
`AC-3 ornament hierarchy` 1, `AC-2 boot restore` 1). The 31st is `dead_exports.test.js` hitting the
2000 ms mocha default under full-suite load; alone it is **9 passing**, including the very case that
timed out. **No failing case names a rotation, a nudge, or an autosave.**

This is a finding for the Orchestrator/integration lane, not something to paper over in this track:
the unit gate cannot be reported green from this worktree, and the baseline diff above is the
instrument that shows this card did not make it worse.

## 6. Handoff notes for the integration lane

1. **Merge order:** the two new specs are independent of every other track's files; `spec_inventory.json`
   is the one shared artifact, so if another lane regenerates it too, the numbers to reconcile are
   **90 / 455 / 96** as of `2026-11-08`.
2. **The one-line product change is in `js/main.js`**, in `addRotationHandle`'s `onMouseUp`. A
   conflicting edit there should keep *both* the autosave arming and the undo push, with the arming
   outside the undo guards.
3. **Do not "fix" the witnesses by adding a save call.** That converts a real round trip into a
   storage echo; the council rejected it explicitly and `deliberation/counterfactual_ledger.md` says
   what it would have hidden.
4. **Two spec-side traps are documented in the spec headers** so the next person does not rediscover
   them: the demo sheet's rotated shapes cover their own handle (`elementFromPoint` returns the
   container, so a naive drag is a silent no-op), and at a 720 px viewport 4 of 13 handles sit above
   the fold. The case selects a handle that is topmost at its own centre, inside the viewport.
5. **YouTrack:** the card is Minor/Defect/Task with the closure rule §0. This report plus
   `verification.md` are the closure artifacts; the e2e run above is the project's own reproduction.
   Filing was NOT performed from this lane — the orchestrator owns the tracker.
6. **Pre-existing unit failures** (list in §5) should reach their owners as their own issues, not as
   part of BEYOND-24.

## 7. Budget / lane

`fleet-manager` lane (soft 150,000 / hard 240,000, YELLOW at 120,000, `calibrated: false`). No
interrupt was due; the `token_state` values in `temp/fleet/fleet_progress.jsonl` are the lane's own
estimates — **no per-session token instrument is exposed to a Manager lane**, which is why they are
marked as estimates here rather than presented as measurements.
