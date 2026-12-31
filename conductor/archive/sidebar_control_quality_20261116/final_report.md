# Final Report — sidebar_control_quality_20261116

**Track ID**: `sidebar_control_quality_20261116` · **Created**: 2026-11-16 · **Closed**: 2026-11-17
**Status**: `closed-ac1-unmet` — **AC-1 is recorded NOT MET. Its criterion result is NOT CERTIFIED,
and NO criterion rating is stated anywhere in this report.**

## 1. What this track was chartered to do, and what it delivered

Charter (sealed [AC-1], `spec.md:54`): reach `sidebar_control_quality` ≥ 90 on the UX scoring matrix,
over a grid whose six mapped cells come from a real probe of the UNCHANGED scenario definitions, with
all six cells and three gates re-measured.

Delivered: **no product change, no cell movement, no mechanism credited, no rating figure.** What this
track delivers is a measured finding about the repository (the measurement basis AC-1 depends on is
not present in an authoritative form), an anchored code-level inventory of the five mapped flows, and
the specification of the artifact that would make AC-1 measurable at all. That is the honest close,
and this report exists so the next reader does not have to re-derive it.

## 2. The finding — no certified baseline was established

**This report states no criterion rating, files no machine-readable scoring grid, and carries no
aggregate that a scoring tool or a reader could adopt as a baseline for a non-regression gate.**

Precedent figures for this criterion circulated before this track. They were produced by replaying an
arithmetic normalization over integers recorded in a grid inherited from the predecessor — not by
executing a certified scenario definition and scoring the observation. The distinction matters because
the arithmetic is reproducible and the measurement is not: the scorer will recompute a rating from any
grid it is handed, and that recomputation proves the scorer's division works, not that a scenario was
run. Those integers, their per-cell mapping and every derived figure are therefore **deliberately not
reproduced here**, in any format. Reproducing them — even inside a paragraph warning against their use
— would let a successor transcribe them into a grid, re-run the scorer and cite continuity to this
report. The warning would be unenforceable prose; the absence is the only enforcement.

Two earlier drafts of this report DID reproduce them under exactly such a warning. A council seat
rejected each on precisely that ground. Both rejections are recorded, accepted and applied: the
digits are gone, not caveated.

**What this section does NOT claim:** that any figure is now uncitable. Supersession is a
**provenance correction** — it tells a reader what a figure is and is not, at the point of use. It is
not consumer enforcement, and no mechanism in this repository would stop a determined successor from
transcribing a figure out of git history. The honest statement of the remedy's reach is in §2a.

## 2a. The folder-wide supersession (what replaced "delete one file")

Deleting the digits from this report was not enough, and a seat said so: *absence is file-scoped,
citability is folder-scoped*. The track's own creation records (`spec.md`, `index.md`, `plan.md`,
`metadata.json`) and its phase records (`phase1_probes.md`, `phase2_implementation.md`,
`phase3_verification.md`) were written before this close and each carries the retracted arithmetic.
A successor citing continuity does not need this report at all — it can transcribe from a sibling in
the same folder and cite the same track id.

So the folder is now **quarantine-governed, not banner-governed** — the distinction matters because a
seat pointed out that a banner is only a notice, and notices are not enforcement:

- `SUPERSEDED_ARITHMETIC.md` is the **single quarantined record**: it states the retraction, names what
  is retracted, and declares the figures **VOID** as baseline / gate / continuity evidence. It
  deliberately does not reproduce them either.
- Every **authored** record in the folder that carried a figure — `spec.md`, `index.md`, `plan.md`,
  `metadata.json`, and the three phase records — was **amended** so the figure is replaced by a pointer
  to the quarantine. `grep` over the authored records for the digits returns zero hits.
- `metadata.json` carries a machine-readable `superseded_arithmetic` block with `no_figure_here: true`.
- The prior bytes are **recoverable from git history** (creation commit `a5dc60f`), so this is an
  amendment and not an edit — which is what the guard requires of a filed record.
- **The raw evidence is NOT scrubbed, and this is the honest limit of the remedy:** the verbatim Astra
  consultation stream (`artifacts/astra_run1_20261116.jsonl`, `artifacts/astra_brief_20261116.md`,
  `artifacts/verify_astra_arithmetic.py`) and the sealed OSD deliberation
  (`deliberation/*.md`) still contain the figures. They are the track's provenance, and the deliberation
  files carry sha256 pins that are part of this track's sealed criteria lock — scrubbing them would
  break a check the track must pass and destroy the provenance a successor needs. They are therefore
  named in the quarantine record as unscrubbed raw evidence, not silently left behind.
- **And the citable grid lives outside this track entirely**: the predecessor's grid stays **tracked** at
  `conductor/tracks/sidebar_controls_improvement_20261103/evidence_sidebar_control_quality_unchanged.json`
  and the scorer still recomputes a rating from it (measured). That file belongs to another sealed
  track; this track has no authority over it. **The provenance correction that would actually remove a
  citable figure is an amendment in that track's record — filed forward here as an open item, not
  claimed as done.**


## 3. The basis gap, bounded to what was searched

Reported as a **bounded negative**, never as a universal impossibility. Search scope, reproducible:

| Searched | Artifact / method | Result |
|---|---|---|
| The rubric's own scenario definitions | `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` — JSON dump of all scenario entries | All 28 scenario ids carry keys `{id, name, priority, cluster}` only; **zero** occurrences of any `steps` / `actions` / `task` / `script` key |
| Tracked tree for step-bearing files | `git ls-files` intersected with files whose names or contents carry the five rubric scenario ids (SC-B1, SC-B2, SC-B3, SC-H1, SC-I2) | No task definitions; only conductor score/index/citation records and this track's own artifacts |
| Tracked history for task definitions | `git log` over tracked files naming any of those ids, bounded at this track's creation commit | Same — no task definitions predate the track |
| Step-bearing corpus in the workspace | `temp/e2e_test_matrix.md` (mtime 2026-10-28) and its scored twin (2026-11-03) | Step-bearing blocks exist, but under GITIGNORED `temp/` (`.gitignore:137`) — unversioned, mutable, workspace-local |
| Reconciliation between the two id spaces | repository-wide search for a mapping document | **No mapping document located**; the id spaces drift (the corpus carries a different count and different id→flow pairings; only SC-A1, SC-A2, SC-D1 name the same flow in both) |
| The rubric as an editable source | framework-owned, vendored, stamped | A hand-edit is reported as DRIFT — the ids may not be re-written here |

**Within the documented search scope, no authoritative unchanged scenario definitions were located for
the five flows.** This is a statement about what is present in the repository as searched, not a claim
that such an artifact could never be authored — see §6.

## 4. Phase 1 observations (what WAS measured)

These are anchored observations of the product's code and behaviour on the surfaces inspected. They
are **not** AC-1 measurements, because no certified unchanged scenario definition existed to measure
against. Each is bounded to the surface and revision inspected.

- **SC-B2 "Adjust Font Size"** — on the surface inspected, the shipped control is a PER-SECTION
  `input[type=range]` (`js/properties_panel.js:378-398`), min 8 max 30, no `step` attribute, no
  `onchange`/`onblur`/`onkeydown`, live `oninput` → `js/section_utils.js:192-207`; no Apply button in
  the panel; the value round-trips through `scanLayout` (`js/layout_scan.js:325-345`). A jsdom probe
  over that surface measured one gesture to reach the target, no Apply step, no rework. Keyboard path
  on that surface: four ArrowRight presses to cross adjacent px values; no number-entry control for
  font size was located anywhere.
- **SC-I2 "Large Character Sheet (100+ sections)"** — no task definition for this flow was located in
  any corpus searched (the corpus's own SC-I2 names a different flow). The criterion's K and V terms
  were therefore deliberately NOT computed. A whole-layer print exclusion IS one click
  (`js/dom/layer_manager.js:631` → `:1935-1941` → `:1741`; measured false→true, with none of the
  inspected sections changing its per-section state).
- **Per-section print visibility** — no shipped per-section visibility control was located on any
  surface inspected: on-sheet rail `js/main.js:2656-2668` (Clone / Toggle Compact / Change Border /
  More Options / Select), the More menu `js/main.js:2842-2854` (the same three), the properties panel,
  the layer chip `js/dom/layer_manager.js:1373-1403` (click = select+focus), the chip context menu
  `:2053+` (Delete only), and the layer ROW (per-LAYER, not per-section). The sole writer of
  `data-print-hidden` is `js/layout_apply.js:279-283`, and the sole shipped producer of that record
  field is `js/ai_arrange.js:318`. **The shortest path located** to hiding one section from print is
  five actions — LAYOUT "More" → AI Arrange → type the instruction → Ask → preview Accept — of which
  actions 1-2 were executed in the probe and 3-5 are anchored from the handler chain (executing them
  needs a provider key and a network round trip). This is the SHORTEST LOCATED path on the surfaces
  inspected; it is NOT a proof that no shorter path exists elsewhere, and it is NOT a claim that the
  product can hide a section by no other means.
- **A global percent font control** — none was located on the surfaces inspected (negative
  inventory): `createFilterSlider` (`js/controls.js:829-842`) is instantiated five times, all for
  COLOUR (hue/contrast/saturate/greyscale/sepia); `applyFontSize` takes a WRAPPER and writes
  per-wrapper `font-size` + `--be-font-scale`; a search for percentage-scaling identifiers in
  `js/controls.js` matched only an unrelated pixel width. Bounded to the files inspected.

## 5. Mechanism dispositions (from the sealed deliberation)

| Mechanism | Disposition | Reason |
|---|---|---|
| **M1** exact font-size entry + live slider | **DEMOTED** — its own recall condition fired | The B2 probe measured the current control already reaches the target in one operation. Astra's caveat, adopted verbatim at creation, demotes M1 to an accessibility complement; it contributes nothing to AC-1. |
| **M2** bulk visibility actions with explicit scope | **VOID** | Precondition unmeasurable: no large-sheet task definition was located, so "does the unchanged scenario contain repeated per-section operations" cannot be answered. Authoring the task is what the track's evidence rule forbids. |
| **M3** direct section-visibility toggle on the sheet | **SUPPORTED BUT UNCREDITABLE** | Its numerical precondition is met (the shortest located per-section hide is five actions). Crediting it would require asserting a rubric-id → corpus-id mapping that no record authorizes — the class of assertion the sealed evidence rule's fail condition names. |
| **M4** persistent print-layout feedback | DEFERRED to reserve | Not in the committed set; recall condition in `deliberation/counterfactual_ledger.md`. |
| M5 / M6 / keyboard-primary / drag / double-click / colour-picker | NOT CARRIED | Reasons and recall conditions in `deliberation/counterfactual_ledger.md`. |

## 6. What would make AC-1 measurable at all

**One artifact: a tracked, version-pinned, project-owned scenario contract** for the five flows,
carrying per scenario the explicit task steps, the fixture and initial tray state, the rubric-id →
task-id map, the action-counting rules (including whether keyboard and drag actions count
separately), the expected final-state assertions, the derivation of each of the six mapped cells, and
the three gate procedures — with implementation and runner revisions recorded and reproducible traces
retained.

It belongs in the project tree (`conductor/` or `docs/`), NOT in the vendored rubric, which is
framework-owned and whose ids cannot be re-written here without DRIFT.

**It must be pre-registered by the successor before that successor's implementation or evaluation
begins.** This does not make the contract's author ignorant of the product: prior knowledge creates a
bias RISK, and moving the work to a successor does not erase that knowledge. What pre-registration
buys is a frozen, independently reviewable task definition with a stated task-selection rationale,
written before any mechanism is chosen against it, so that a later reader can test whether the task
set was shaped to fit an implementation. A contract authored now, inside this track, could not
retroactively certify that this track executed pre-existing definitions unchanged; that is the one
thing no new artifact can do.

## 7. Handed forward (scope, no credit taken, successor not yet named)

This track claims NO product change and takes NO credit for the forward work. Recorded as a defect
statement and a PROPOSED successor scope — proposed, not yet handed to a named successor track:

> On the surfaces inspected, a user has no direct per-section print-hide control: the shortest path
> located routes through an AI instruction (five actions, a provider key, and a network round trip),
> while excluding the entire layer is one click. Whether any shorter path exists was not exhaustively
> proven; the five-action path is the shortest LOCATED one, with two of its steps executed in the
> probe and the remainder source-anchored.

Anchors: `js/ai_arrange.js:318` (sole producer of the print-hidden record field),
`js/layout_apply.js:279-283` (sole writer of `data-print-hidden`), `js/dom/layer_manager.js:631` →
`:1935-1941` → `:1741` (the one-click whole-layer control). The fix surface the probes characterised:
one labelled control per section header, routed through the existing visibility handler, editor-only
placeholder with an explicit restoration path, print CSS excluding the affordance.

The proposed successor must FIRST establish the artifact in §6 and re-baseline against it. Naming a
scope forward earns no delivery or scoring credit; it is recorded so the finding is not lost. No
successor track id is claimed because none has been created.

## 8. Gates, certificates, suite (tree unchanged — no product code modified)

| Check | Reading, and how it was obtained |
|---|---|
| `python vendor/housekeeping_guard.py check` | Executed. The only debt item naming this track is "complete but not archived and no keep-live exception NAMING IT", answered by this close-out's registry update. |
| `python vendor/housekeeping_guard.py check --root vendor` | Executed as well — this project's vendored layout splits the census across two roots, so both halves are run. |
| `test/unit/encapsulation_debt/controls_panel.test.js` | **Executed at close-out: 64 passing** |
| `test/unit/encapsulation_debt/properties_panel.test.js` | **Executed at close-out: 38 passing** |
| `test/unit/sidebar_grouping.test.js` | **Executed at close-out: 8 passing** |
| `test/unit/injected_scope_collision.test.js` | **Executed at close-out: 5 passing** |
| `node scripts/check_dead_exports.js` | **Executed at close-out: 409 exports checked, 1 skipped, 0 violations** |
| `node scripts/smoke_low_risk.js` | **Executed at close-out: 11/11 passed** |
| `npm run lint` | **Executed at close-out: SCRIPTS HYGIENE OK** (61 scripts judged, shape 70, sets compared against `git ls-files scripts` both ways) |
| `npx mocha --recursive test/unit` | **Executed at close-out: 2439 passing / 30 failing** |
| Full unit suite — failure IDENTITIES vs the filed baseline | **Executed and compared as sets in both directions.** The 30 current case identities (`suite :: case`) against the 30 recorded in the predecessor's `phase3_full_suite_addendum_20261116.txt`: **0 new, 0 dropped — identical set**. Comparison script `temp/mission/scq_20261116/compare_failure_sets.py`; input is the raw `--reporter min` output, filed. Totals alone would not have caught a rename-for-rename swap; identity comparison does. |
| **Tested source revisions (revision binding)** | **Measured.** Tested tree = `HEAD` = `a5dc60fd63326d90b8186083c7c0a60e30e7c809`. The baseline addendum names `f55d110`; `git merge-base --is-ancestor f55d110 HEAD` exits **0**, and `git diff --name-only f55d110 HEAD -- js test/unit scripts` is **EMPTY** — the product tree is byte-identical between the baseline revision and the tested revision. Single tree hash over the 357 product files: `a81c7b255abe4137aac95882accebea4a0013e24`. |
| `npm test` (unit + e2e + manifest) | **Executed at close-out: 2444 passing / 31 failing.** The 31st failure is the jsdom e2e case `extraction.test.js :: should automatically extract and inject sections around the Live Spells node` (Timeout of 10000ms). It is OUTSIDE the `test/unit` band that AC-3's baseline names, and it is not attributable to this track: no product file was modified (`git status --porcelain` shows only this track's own records plus the pre-existing untracked `hooks/` debris). |

## 9. AC verdicts

| AC | Verdict | Basis |
|---|---|---|
| [AC-1] criterion ≥ 90 over probed unchanged scenario definitions | **NOT MET — result NOT CERTIFIED** | No authoritative unchanged scenario definitions were located within the documented scope; no cell moved; no rating stated |
| [AC-2] certificates 64 / 38 / 8 green | **MET** | All three files executed at close-out on the delivered (unchanged) tree |
| [AC-3] no regressions, lint clean | **MET** | Further suite and lint executed at close-out (§8); no product file modified, so no failure is attributable to this track |
| [AC-4] guard disciplines green | **MET** | Injected-scope collision, dead-exports tripod, scripts hygiene and smoke all executed at close-out (§8) |
| [AC-5] every claimed movement carries a falsifiable probe record | **MET BY VACUITY — no movement claimed** (this is an interpretation of the criterion's conditionality, stated as such) | Phase 1 probes filed; M1/M2/M3 disposed with measured reasons; no scenario definition altered |

## 10. Council record

Seat answers over labels `scq_r1`, `scq_r2`, `scq_r3`, `scq_loop` (rounds 1-10) and `scq_close`
(rounds 1-4) in `temp/council/`. The substance converged by loop round 9: the criterion cannot be
certified, and any aggregate must not be presented as a measured baseline. Every blocker after that
was an execution defect in the referee's own artifact, each applied by removing the offending content:
a false arithmetic identity; replayable grid files retained in the track folder; the aggregate
re-published in prose after the files were deleted; sibling creation records left citable; and AC
verdicts claiming green where the checks had not been re-run. Seat answers are cited verbatim in the
loop and close records; no seat position is paraphrased here.
