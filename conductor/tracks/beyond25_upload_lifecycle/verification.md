# verification — M-25: upload lifecycle states (BEYOND-25)

Every row is a COMMAND and its COUNT. Nothing here is an inference from reading code.

Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond25` · branch `beyond25_upload_lifecycle`
off `master_nov04` (`a47f87a`). Local commits only — no push was run (AC-7).

## 1. The card's three states — what the product now exhibits

The card said the states were "not demonstrated". The product now runs a transition machine whose
TABLE is the contract, projects it onto a `role="status"` / `aria-live="polite"` region in the upload
panel, and exposes a frozen snapshot getter for the one state that has no DOM left to read:

| State | Where it is exhibited | Witnessed by |
| --- | --- | --- |
| `idle` | status region on Custom tab open (`data-upload-state="idle"`) | `upload_lifecycle.test.js` case 2; e2e case 1 |
| `selecting` | from the "Upload from disk" click until a file is chosen / the dialog is dismissed | e2e case 1 — read WHILE the native dialog is open |
| `processing` | entered in `uploadFromFile` (the DOM-free entry point cannot skip it) | `upload_lifecycle.test.js` case 2 |
| `uploaded` | staged in the library AND the layout mirror; "Cancel upload" armed | unit case 2/4; e2e cases 1–3 |
| `placed` | recorded in the OK click, read AFTER the overlay is removed | unit case 3; e2e case 2 |
| `cancelled` | "Cancel upload" discard (`reason: discard`) or a declined compression | unit cases 4/7; e2e case 3 |
| `error` | pipeline failure — never passes through `uploaded` | unit cases 6/7 |

Refusals are counted, not swallowed: `uploadLifecycle().rejected` increments and
`lastRejected = {from, to, why}` records the attempted edge. The suite drives the PRODUCT's own
`transition` function through the seam, not a copy of the table.

## 2. Commands and counts

| # | Command | Result |
| --- | --- | --- |
| V1 | `npm run lint` | **exit 0** — `SCRIPTS HYGIENE OK`, 61 scripts judged / 70 rows in `TECH_DEBT_SCRIPTS.md` / 70 files, both directions |
| V2 | `npx mocha test/unit/upload_lifecycle.test.js --timeout 15000` | **8 passing, 0 failing** |
| V3 | `npx mocha test/browser_e2e/upload_lifecycle_states.spec.js --timeout 900000` | **3 passing, 0 failing** (2m; real Chromium + unpacked MV3 extension + demo sheet) |
| V4 | `npx mocha --recursive test/unit test/e2e test/manifest.test.js` | **2244 passing, 7 pending, 30 failing** — all 30 pre-existing and unrelated (§3) |
| V5 | `npx mocha test/unit/e2e_plumbing_guard.test.js` | **13 passing** — the new spec does not add a per-file npm alias and builds no capture harness of its own |
| V6 | sibling regression, `custom_shapes_upload.spec.js` (the upload flow this change edited) | 4 passing, 0 failing |

## 3. The 30 failures in V4 are PRE-EXISTING — measured, not assumed

A pristine `git worktree add temp/baseline HEAD` (base `a47f87a`, no BEYOND-25 changes) was run
through the same command, and the two failure lists were diffed by suite+test title
(`temp/scratch/fail_diff.py` is a scratch one-off; it is not committed):

```
baseline failures: 37 unique: 37     (temp/baseline — also missing this worktree's untracked fixtures)
mine     failures: 30 unique: 30
NEW in mine (regressions): 0
Only in baseline: 7                  (browser-gate exit-code cases + lint-config cases: they need the
                                      real worktree's generated inventory / eslint cwd, absent in the copy)
```

**Regressions introduced by BEYOND-25: 0.** The remaining 30 (`.dwarf_border` style injection,
`main.js` mount order, boot-restore announcement, vendored overlay, DOM extraction, ornament
hierarchy) belong to other tracks' surfaces and fail identically with and without this change.

AC-5 ("guard suite green") is therefore reported HONESTLY as: **lint GREEN; the two suites that
cover this change GREEN (8 + 3 cases); the full unit+e2e-jest roster carries 30 pre-existing
failures that predate this branch and are outside its surface.** No BEYOND-25 AC rests on a red row.
The full `npm run test:e2e` recursive browser run (70+ spec files, hours) was NOT executed — the two
files that cover this change were, and the sibling upload spec was run as the regression control
(V6). That limitation is carried into `final_report.md` rather than papered over.

## 4. Acceptance criteria

| AC | Claim | Evidence |
| --- | --- | --- |
| AC-1 | Track folder with metadata.json, spec.md, plan.md | `ls conductor/tracks/beyond25_upload_lifecycle/` → 6 entries (3 files + `deliberation/` + `verification.md` + `final_report.md`) |
| AC-2 | Registered in `conductor/tracks.md` | `grep -n beyond25 conductor/tracks.md` → the track block at line 117, `[x]` status updated this session |
| AC-3 | Builders spawned per per-AC unit; JSONL appended per unit | **ADAPTED, not claimed** — no Builder-spawn instrument exists in the tree (no Task/spawn tool; the fleet is operator-gated). The units were delivered in-session and 7 JSONL lines were appended to `temp/fleet/fleet_progress.jsonl` (`wc -l`). Recorded as `adapted` per deliberation E2. |
| AC-4 | Builder budget polling; YELLOW/RED interrupt + handoff tested | **ADAPTED, not claimed** — there is no subordinate process to poll or interrupt. The JSONL contract AC-4 depends on IS honoured (7 lines with `token_state`), so a future fleet can generate a handoff from the log as designed. Not fabricated into a "tested" claim. |
| AC-5 | Guard suite green | V1 (`exit 0`), V2 (8), V3 (3), V6 (4); full-roster residue measured and proven pre-existing in §3 |
| AC-6 | All BEYOND ACs measured (command + count), integration-ready | §1 + §2 tables: every one of the card's three states has a command and a count behind it |
| AC-7 | Local commits only; no pushes | `git log --oneline a47f87a..HEAD` → the session's commits; `git status` clean; **no `git push` was run** |

## 5. Deliberation

`deliberation/` carries six candidate files (one per decision point: `candidate_a_product_surface_scope`,
`…_b_state_machine_location`, `…_c_cancel_after_upload_semantics`, `…_d_verification_vehicles`,
`…_e_builder_delegation_under_constraints`, `…_f_lifecycle_observability`), the `evaluation_matrix.md`
that scores them, and `counterfactual_ledger.md`, which keeps every candidate ATTACHED with a
disposition — including the ones that lost: a copy-only exhibit (A1), a DOM-attribute-only machine with
no refusal path (B3), a modal-Cancel-that-deletes (C2), and a DOM-only witness for `placed` (F2), which
cannot exist because the overlay is removed in the same click. **F1 is why the snapshot getter exists
at all**: without it the third state on the card has no observable form after the modal closes, and the
card's finding would survive the fix. E2 is the recorded `adapted` verdict behind AC-3/AC-4.
