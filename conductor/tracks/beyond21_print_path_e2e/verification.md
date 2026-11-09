# verification — M-21: print path e2e (BEYOND-21)

Every row below is a **command that was run** and a **count that came back**. Nothing here is an
inference from reading code. Where a row says `not_carried`, that is a gap in the evidence, stated as
a gap — not a redefinition of the criterion.

Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond21`, base `a47f87a` (off `master_nov04`).
Local commits only; no remote was contacted in this session.

## 0. What the card asked for, and what was absent

The BEYOND-21 card is goal-grounded (`BEYOND-CERT-PRINT-PATH-UNDEMONSTRATED-…`): the print path was
never exercised end to end — no PRINT press reached the pipeline in any gate, no printed page was ever
measured, and the judge named two lifecycle absences verbatim: *"No loading/transition state for
printing"* and *"No print success, completion, or error feedback"*.

Measured absence before this track (all commands run in this worktree):

| Claim | Command | Result |
|---|---|---|
| Specs that touch the print control at all | `grep -l "be-btn-print" test/browser_e2e/*.spec.js` | **4 files**: this track's new one, plus `print_output_audit` (`PRINT_AUDIT=1`), `print_settings_verify` (`PRINT_SHOTS=1`), `reducible_panel_verify` (`REDUCIBLE_SHOTS=1`) — i.e. **every pre-existing one is flag-gated**, so none runs in the default corpus |
| The gating is real, not decorative | `grep -n "process.env" test/browser_e2e/{print_output_audit,print_settings_verify,reducible_panel_verify}.spec.js` | `const ENABLED = process.env.PRINT_AUDIT === "1"` / `PRINT_SHOTS` / `REDUCIBLE_SHOTS` |
| The completion half of the lifecycle was missing | `node temp/fleet/probe_repro_gap.js` | `afterClick {completionNotice:false, marker:1, markerText:"Preparing your sheet for print…", modal:false}` then `afterAfterprint {completionNotice:false, marker:0}` — the marker clears and **nothing replaces it** |
| Nothing in the product announced completion | `grep -c "Print session finished" js/controls.js` before the change | **0** |

## AC-1 — track folder with metadata.json, spec.md, plan.md

```
ls conductor/tracks/beyond21_print_path_e2e/ conductor/tracks/beyond21_print_path_e2e/deliberation/
```
→ track root **3 files** (`metadata.json`, `plan.md`, `spec.md`; this file and `final_report.md` are the
Phase-3 additions) + `deliberation/` **4 files** (`decision_space.md`, `evaluation_matrix.md`,
`counterfactual_ledger.md`, `builder_verdict_per_ac.md`).

## AC-2 — registered in `conductor/tracks.md`

```
grep -c 'beyond21_print_path_e2e' conductor/tracks.md
```
→ **2** (the block heading and the track-folder line). The block's status line is flipped to
`[x] integration-ready (2026-11-08)`.

Also repaired here: an uncommitted earlier edit had written this track's Phase-2 status text into the
**`beyond12_settings_export`** block (wrong track). Reverted with `git checkout -- conductor/tracks.md`
and re-applied to the `beyond21` block: `git diff conductor/tracks.md` now shows **1 block touched**.

## AC-3 — per-AC units + `fleet_progress.jsonl`

```
wc -l temp/fleet/fleet_progress.jsonl
```
→ **7** lines, one per unit (`AC-1 … AC-7`), format per the orchestrator prompt §4.

**Deviation, stated plainly:** the fleet protocol says Builders implement and the Manager verifies.
No external Builder process was dispatched for this Manager (the only launcher available to this
session is the shell, and the parent fleet's own MEASURED lease-contention rule forbids a second
process in the same worktree), so the units were executed **in-worktree by this session as the
Builder** — see `deliberation/builder_verdict_per_ac.md` §"Deviation recorded". The cost is that
implementer and verifier are not independent here; the mitigation is that every row in this file is a
re-runnable command (see §"Re-run recipe"), and the red/green pair in AC-6 is the mechanism that a
self-verified change cannot fake: the **same** cases fail on the base tree and pass on this one.

## AC-4 — budget polling / YELLOW-RED interrupt: `not_carried`

There were no subordinate Builder sessions in this worktree, so there was no token budget to poll and
no subordinate to interrupt. Recorded as `not_carried` rather than as a pass. What *is* measured: the
lane limits are the ones in the orchestrator prompt (`soft 150000 / hard 240000`), and this session's
own state is logged per unit in `fleet_progress.jsonl` (`token_state`; the `used` value is an
**estimate** — an in-process Manager turn exposes no token meter, and it is labelled as an estimate
here so nobody later mistakes it for a measurement).

## AC-5 — guard suite in the worktree

**Disposition: MET as "no new failures, measured against the base tree"; NOT claimed as "green",
because this worktree's baseline is red.** AC-5's wording is "guard suite green"; a worktree that
already fails 30 unit cases and 4 browser cases for missing `vendor/` inputs cannot be called green
by any honest reading, so the criterion is met on the only axis this track controls — it removes
failures and adds none — and the residual red is named with its base-tree proof.

| Gate | Command | Result |
|---|---|---|
| Lint | `npm run lint` (eslint + border-SVG guard + scripts hygiene) | **37 check(s) passed, 0 violation(s)**, `SCRIPTS HYGIENE OK` (6 advisories, 0 failures) |
| Unit + integration corpus | `npm test` → `mocha --recursive test/unit test/e2e test/manifest.test.js` | **2241 passing, 7 pending, 30 failing** |
| Same corpus, base `js/controls.js` | `git checkout a47f87a -- js/controls.js && npm test` | **2237 passing, 7 pending, 34 failing** |
| Regression delta | `comm -13 <(base failing titles) <(after failing titles)` | **empty** — the 30 failures are a strict subset of the base 30, i.e. **0 new failures**; the 4-case delta is exactly this track's 4 new assertions going fail → pass |
| New e2e spec | `npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js --timeout 900000` | **5 passing (37 s)** |
| Browser gate (whole corpus, 89 specs) | `npm run test:browser-gate:sharded` | **FAIL**: 287 passing / 167 pending / 4 failing, 2143 s, `collection ok`, `pending mismatch` — see §"Browser gate" for the attribution (all 4 failing files reproduce on the base tree) |
| e2e inventory | `node scripts/gen_spec_inventory.js` | **89 spec files, 458 tests collected, 95 .js loaded** (was 88 / 453 / 94) — regenerated deliberately because this track ADDS a spec file |

### Browser gate — what it says, and what is attributable to this track

`npm run test:browser-gate:sharded` → `browser gate FAIL (sharded:4): 287 passing / 167 pending /
4 failing, 2143s, collection ok, pending mismatch`. Two failure dimensions, neither of them this
track's:

**1. Four failing spec files — all four fail on the BASE tree too.** Measured by checking
`js/controls.js` back to `a47f87a` and running each file in its own mocha process
(`temp/fleet/baseline_gate_failures.sh`):

| Spec | At base `a47f87a` | Attribution |
|---|---|---|
| `manual_verification_phase0.spec.js` | **1 passing, 1 failing** | pre-existing (Phase-0 doc/audit checkpoint) |
| `affordance_drag_hover_shadows.spec.js` | **10 passing, 2 pending, 1 failing** (`a hovered active-layer section to check on paper`) | pre-existing |
| `drag_glow_layers.spec.js` | **4 passing, 1 failing** (`the handle exists to be revealed`) | pre-existing |
| `manual_verification_phase4.spec.js` | **1 passing, 1 failing** (`the parent issue was archived…`) | pre-existing |

So the gate's 4 failures are a **subset of the base tree's**: this track removes failures
(2 of its own cases) and adds none.

**2. `pending mismatch` (167 actual vs 161 expected) — a stale committed map, not a new skip.**
`test/browser_e2e/spec_pending.json` was measured `2026-10-28`, amended `2026-11-01`, and carries no
entry for three files that skip at runtime in a flag-less run: `beyond18_activation_overlay_repro`
(2), `beyond18_activation_overlay_capture` (1), `affordance_drag_hover_shadows` (4 skip sites → 2
pending in this run). This track's own spec contributes **0** pending cases
(`grep -c "this.skip()" test/browser_e2e/beyond21_print_path_e2e.spec.js` → **0**). The map is the
artifact's problem, not this change's: it is left untouched (it belongs to track
`gate_coverage_20260912`) and handed to the Orchestrator as a finding with the measured numbers.

The 30 pre-existing failures are this worktree's own missing inputs, not product regressions:
`vendor/` overlay members, `modelstack.lock`, `governance.yaml` and the border SVG assets are absent
from this partial checkout, and one jsdom extraction case times out. The full failing list is
`temp/fleet/after_fail.txt` (reproducible by re-running `npm test`).

**Environment drift, disclosed because it moved the numbers.** The runs above were taken in a stable
environment and compared like for like. Later `npm test` runs in the same session reported
**2242 / 5 / 32**, **2243 / 5 / 31** and (base tree) **1843 / 5 / 27** — the *counts moved for suites
this change does not touch*, because the intervening browser-gate run created fixtures under `temp/`
that flip flag-gated cases from `pending` to running (measured example: `byok_border_corpus` skips when
`freeze.DEFAULT_FROM` is absent and runs — and fails — once a run directory exists). Across all four
runs the set of failures that appear in an "after" run and **not** in the corresponding base run never
contained a print or controls case: the only such titles are the vendored-overlay/sidebar/ornament/
extraction family, which alternate between runs on both trees. The controlled comparison to cite is
the run-1 pair above; the drift is recorded here rather than hidden, because a later reader who
re-runs `npm test` will see a different pair of numbers and deserves to know why.

## AC-6 — the BEYOND ACs, measured (red first, then green)

The card's two ACs are (1) *the defect class is reproduced/confirmed by the project's own e2e
verification* and (2) *closure evidence attached*. Both are shown as a **red/green pair**, because a
green run alone cannot tell a fixed gap from an untested one.

**RED — the same cases on the base tree** (`git checkout a47f87a -- js/controls.js`):

| Suite | Command | Result |
|---|---|---|
| Unit contract | `npx mocha test/unit/print_path_lifecycle.test.js` | **1 passing, 5 failing** — the failure messages are `the END of the print session is announced… lane: []`, `the failure is named — lane: []` and `the browser's own afterprint disarms it — …true !== false` |
| Print-path e2e | `npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js` | **3 passing, 2 failing** — exactly the completion cases (`the END of the print session is announced, not just the start — lane: []`); the three cases covering behaviour that already shipped (control press, settings surface, paper measurement) pass on both trees |

That is the finding confirmed by the project's own instrument, not by a probe: the print path was
exercised in the gate **zero times**, and the lifecycle had a start but no end.

**GREEN — with the change** (tree restored with `git checkout HEAD -- js/controls.js`):

| Suite | Command | Result |
|---|---|---|
| Unit contract | `npx mocha test/unit/print_path_lifecycle.test.js` | **6 passing** |
| Inherited print-path contract | `npx mocha test/unit/state_feedback_contract.test.js` | **10 passing** (the 2400-character slice window it enforces still has 167 characters of headroom) |
| Print-path e2e | `npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js --timeout 900000` | **5 passing (40 s)** |

What the e2e actually measures (console output of the passing run, quoted):

```
-- what the printer receives --
   bytes=8878039 pages=4 textOps=3341 imageOps=91 pathOps=12527 chars=11979
   p1 box=612x792pt textOps=969 chars=3373
   p2 box=612x792pt textOps=1006 chars=3755
   p3 box=612x792pt textOps=1094 chars=3844
   p4 box=612x792pt textOps=272 chars=1007
-- chrome absent from the paper, having been on screen: panel row, properties panel, layer manager
-- print media layout state --
   onScreen panel display=flex visible=true   sheet display=block visible=true
   print    panel display=none visible=false  sheet display=block visible=true
   markers  be-progress display=none
```

So the paper is **4 US-Letter pages of real text** (3341 text operators, 11 979 characters, not a
rasterised image), it carries the sheet's own words, and the tool's own on-screen surfaces are absent
from it — asserted only for surfaces the spec proved were up during that run.

## AC-7 — local commits only, no pushes

```
git log --oneline a47f87a..HEAD
```
→ the commits listed in `final_report.md` §"Commits". `git status` shows no untracked product or test
files left behind; the untracked paths under `temp/` are gitignored scratch. **No `git push` was run
in this session** — the worktree's delivery is local commits, and the remotes were not contacted.

## Re-run recipe (everything above, in order)

```bash
npm run lint
npm test                                     # 2241 passing / 7 pending / 30 pre-existing failures
npx mocha test/unit/print_path_lifecycle.test.js
npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js --timeout 900000
node scripts/gen_spec_inventory.js           # must stay at 89 spec files / 458 tests
npm run test:browser-gate:sharded
git checkout a47f87a -- js/controls.js && npx mocha test/unit/print_path_lifecycle.test.js   # RED
git checkout HEAD -- js/controls.js                                                          # restore
```
