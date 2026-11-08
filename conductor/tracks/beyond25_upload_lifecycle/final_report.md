# final report — M-25: upload lifecycle states (BEYOND-25)

**Track**: `beyond25_upload_lifecycle` · **Fleet**: `fleet_delegation_beyond12_28` · **Issue**: BEYOND-25
**Worktree**: `C:/luiscla27/projects/dndbeyond-printenhance-beyond25` · **Branch**: `beyond25_upload_lifecycle`
**Base**: `master_nov04` @ `a47f87a` · **Date**: 2026-11-08 · **Commits**: `fffb5e9`, `0aef802`, this one (all local — **no push**)

## 1. What the card said, and what is now true

> "upload lifecycle states not demonstrated (file-selection, placed, cancel-after-upload)"

The upload pipeline existed and worked, but it exhibited **no state**: the Upload button only went
`disabled = true` while working, success/error surfaced as toasts, and nothing named the step the flow
was in. A state that no user can see and no test can read is, for this card's purposes, not a state.

Delivered — a transition machine whose TABLE is the contract, projected into the shipped UI:

```
idle ─▶ selecting ─▶ processing ─▶ uploaded ─▶ placed
                              │            └───▶ cancelled  (cancel-after-upload)
                              └──▶ error / cancelled (compression declined)
```

| The card's state | How it is now exhibited | Evidence |
| --- | --- | --- |
| **file-selection** (`selecting`) | the panel's announced status line reads "Choosing a file…" from the Upload click until a file is chosen or the dialog is dismissed | e2e case 1 reads it **while the native file dialog is open** — 3/3 e2e passing |
| **placed** | recorded in the OK click before `closeModal`, then readable from the frozen `ShapePicker.uploadLifecycle()` snapshot; the status line survives as the picker reopens | unit case 3 (after the overlay is gone) + e2e case 2 (shape count +1, so it is not a label) |
| **cancel-after-upload** | a distinct "Cancel upload" affordance armed only in `uploaded`; it unwinds **both** records the upload wrote (library row via the new `Storage.deleteCustomShape`, and `layout.customShapes`) | unit case 4 measures library **and** mirror length before/after; e2e case 3 confirms the Custom cell disappears and nothing reaches the sheet |

Two design points that are load-bearing, both recorded in `deliberation/`:

* **`placed` needs a getter, not an attribute** (F1). It is reached in the same click that removes the
  modal overlay, so no DOM witness can exist afterwards; a DOM-only design (F2) would have closed the
  card while the third state stayed unobservable.
* **Cancel-after-upload is a separate act, not the picker's Cancel** (C1). Reusing the modal's Cancel
  would have reversed the shipped `custom_upload_templates_ux_20260909` C-1 contract ("cancel is
  library-only") and turned backing out of a picker into deleting a user's asset.

## 2. Acceptance criteria

| AC | Status | Evidence (command + count) |
| --- | --- | --- |
| AC-1 track folder | **MET** | `conductor/tracks/beyond25_upload_lifecycle/` — metadata.json, spec.md, plan.md, verification.md, final_report.md, `deliberation/` (9 files) |
| AC-2 registry | **MET** | `conductor/tracks.md` line 117, status flipped to `[x]` this session |
| AC-3 Builders per per-AC unit + JSONL per unit | **ADAPTED** | no Builder-spawn instrument exists in this tree (`grep -rln "spawnBuilder\|fleet_spawn" .` → 0 files; `reasonix.exe` absent) — units delivered in-session; 7 JSONL lines appended to `temp/fleet/fleet_progress.jsonl` |
| AC-4 Builder budget polling + YELLOW/RED handoff | **ADAPTED** | no subordinate process exists to poll or interrupt; the handoff's input contract IS populated (`token_state` on all 7 lines) so a future fleet can generate it from the log. **Not claimed as tested.** |
| AC-5 guard suite green | **MET, with a measured residue** | `npm run lint` exit 0 · lifecycle unit 8/8 · lifecycle e2e 3/3 · sibling upload e2e 5/5 · full roster 2244 passing / 7 pending / **30 failing, all pre-existing (0 regressions**, proven against a HEAD baseline worktree — `verification.md` §3) |
| AC-6 all BEYOND ACs measured | **MET** | every one of the card's three states has a command and a count behind it (`verification.md` §1/§2) |
| AC-7 local commits only | **MET** | 3 local commits on `beyond25_upload_lifecycle`; `git status` clean of this track's files; **no `git push` was run at any point** |

## 3. Files touched (for the collision-ordered integration queue)

| File | Kind | Why it is a collision risk |
| --- | --- | --- |
| `js/shape_picker.js` | product, +395/−6 | the picker's modal + upload flow — shared with any BEYOND track touching shape picking |
| `js/storage.js` | product, +26 | one new method (`deleteCustomShape`), additive beside `deleteCustomBorder` |
| `test/unit/upload_lifecycle.test.js` | new test | none |
| `test/browser_e2e/upload_lifecycle_states.spec.js` | new test | none (collected by the existing `test:e2e` glob) |
| `test/browser_e2e/_helpers/inject.js` | test harness, +41 | **shared harness** — one new probe name + one probe body, both appended |
| `conductor/tracks.md` | registry | one track block (line 117) |
| `conductor/tracks/beyond25_upload_lifecycle/**` | docs | track-owned |

Deliberately **not** touched: `js/background.js` (the injected `files` list that nearly every sibling
BEYOND track edits — the reason the machine lives in `js/shape_picker.js`, deliberation B2) and
`package.json` (no per-file npm alias was added, so the plumbing guard's roster stays at 44).

## 4. Limitations, stated rather than papered over

1. **The full `npm run test:e2e` recursive browser run (70+ spec files, hours) was not executed.** The
   two files that cover this change were, plus the sibling upload spec as the regression control.
2. **The roster is not green at 100%** and was not green before this branch: 30 failures, all on other
   tracks' surfaces (border/sidebar style injection, `main.js` mount order, boot-restore announcement,
   vendored overlay, DOM extraction, ornament hierarchy). A baseline worktree at `a47f87a` was run
   through the same command and the failure lists diffed: **30 of 30 present at baseline, 0 new.**
3. **AC-3/AC-4 are `adapted`.** They describe a subordinate fleet this environment cannot launch
   (no spawn instrument; the fleet's own Phase-2 stop gates that on an operator decision with real token
   spend). Claiming them would require inventing a Builder and a handoff test that never ran.

## 5. Residual risk

* The status region is projected on every grid re-render (`renderAssets`), so a future refactor of that
  render path must keep calling `syncUploadLifecycleDom()` — the unit suite rebuilds the panel twice and
  re-reads the attribute, which catches the common case but cannot catch a wholly new render path.
* `discardStagedUpload` unwinds the library row and the layout mirror. A third writer of
  `layout.customShapes` (the AI arrange flow) is not unwound by it; the staged upload id is the only
  thing it removes, so the blast radius is the shape the user just uploaded.
