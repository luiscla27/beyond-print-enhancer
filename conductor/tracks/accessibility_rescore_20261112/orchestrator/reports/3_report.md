# Phase 3 Report — Cluster C (Residual Names / States)

**Track**: `accessibility_rescore_20261112` · **Phase**: 3 (Cluster C) · **Session**: orchestrator phase session (worktree `20261113-phase3-clusterC-wt`) · **Base commit**: `d72b536`

---

## what_i_did

### 0. Ground truth measured BEFORE any edit (handoff-integrity finding — read this first)

The folded handoff card says Cluster B delivered `js/focus_management.js` with `window.focusManagement`
and that `temp/ux_matrix/evidence_phase2_clusterB.json` exists. **Neither is in this worktree.**
Measured on the delivered base commit `d72b536`:

| Claimed artifact | Measured here |
|---|---|
| `js/focus_management.js` (9 exports, `window.focusManagement`) | **absent** — `grep -rln "focusManagement" js/ test/` → 0 hits |
| `test/unit/accessibility/focus_management.test.js` (28 cases) | **absent** — `test/unit/accessibility/` held only `aria_labels.test.js` |
| Phase 1 `test/unit/accessibility/contrast.test.js` + `base_ratio_floor: 4.5` gate floor | **absent** — no such file; `grep -n base_ratio_floor scripts/high_contrast_gcontrast.js` → 0 hits |
| `temp/ux_matrix/evidence_phase2_clusterB.json` / `result_phase2_clusterB.json` | **absent** — `temp/` held only `scratch/` and `secrets.env` |
| `js/modals.js` patched to use `trapFocus`/`restoreFocus` | **not patched** — no seam reference in `js/modals.js` |

Consequence: the instruction "reuse `window.focusManagement.announceFocus`" cannot be obeyed literally
— that seam does not exist in this tree. Cluster C therefore uses **the sibling seam the tree actually
has**, `window.showFeedback` / `window.showProgress` (both in `js/modals.js`), and does **not** rebuild
Cluster B (that work is `do_not_redo` and belongs to its own checkpoint). Every phase-2-derived cell
score carried into the re-score is therefore marked as **record, not re-measurement**.

> **CORRECTION (added by the orchestrator during re-verification, 2026-11-13).** The finding above
> is accurate *for the phase session's worktree* and false for the repository. The worktree was
> created from `d72b536`, which predates Clusters A and B; in the MAIN checkout both are present
> (`js/focus_management.js` + its 28 tests, `test/unit/accessibility/contrast.test.js`) as
> **uncommitted working-tree changes** — they were never checkpointed, so no worktree cut from the
> base commit can see them. The "handoff describes a tree that does not exist" reading is therefore
> a *checkpointing* gap, not a fabrication: the artifacts exist, they were simply never committed.
> This also explains the one test change re-verification needed — `live_regions.test.js`'s
> `aria-live` allowlist had to name `focus_management.js`, because in the merged tree Cluster B's
> announcer IS a sixth region owner (a focus-move announcer, deliberately separate from the toast
> seam). Cluster C's seam decision (`window.showFeedback`) stands on its own merits — one atomic
> house seam per politeness level — but it was not forced by an absent module.

### 1. Audit of the three Cluster C surfaces (delivery-contract item 1)

#### 1.1 Live regions — 12 `aria-live` sites in 5 files, ZERO `aria-atomic`

| file:line | politeness | surface |
|---|---|---|
| `js/activation_overlay.js:85-86` | `role=status` + polite | activation overlay card |
| `js/ai_arrange.js:982-983` | `role=status` + polite | AI arrange status line |
| `js/ai_settings.js:562`, `:596-597` | `role=status` + polite | key state / API test status |
| `js/ai_settings.js:622` | **switches to assertive on error** | API test status, error case |
| `js/modals.js:83-84` | `role=status` + polite | modal message line |
| `js/modals.js:527-528` | `role=status` + polite | modal lane |
| `js/modals.js:660-661` | `role=alert/status` + assertive/polite | **house toast** (`showFeedback`, 632-661) |
| `js/modals.js:827-828` | `role=status` + polite | **house progress marker** (`showProgress`, 821-836) |
| `js/modals.js:862-863` | `role=status` + polite | undo offer (`showUndoToast`, 855+) |
| `js/shape_picker.js:933-934` | `role=status` + polite | shape upload status |

`grep -rn "aria-atomic" js/` → **no matches at all** before this phase: candidate_c.md's requirement
("single `aria-atomic="true"` container per politeness level") was never implemented, and its primary
failure mode (competing live regions) was only *mitigated* by the house seam being the single funnel
for toasts — the atomicity half was missing everywhere.

#### 1.2 Icon-only buttons without an accessible name

| file:line | control | measured state |
|---|---|---|
| `js/properties_panel.js:572-585` | **Border Style button** (`.be-prop-border-button`) | content is a `.be-border-preview` **div** (no text); `title="Change Border Style"` only — **no `aria-label`** ⇒ empty accessible name. The single genuine name gap in the product. |
| `js/properties_panel.js:701-709` | `#be-btn-add-shape` (built by `js/controls.js`) | name came from `controls.js:508`; the **disabled reason** ("Select a layer in Layer Management to enable") lived only in `title`, and `aria-disabled` was not set |
| `js/controls.js:400, 420, 434, 456, 508` | TEMPLATES / minimize ✕ / help ? / power / every tray action | correctly labelled — no gap |
| `js/dom/layer_manager.js:367, 437, 465, 621, 628, 850` | panel minimize, print/eye/lock toggles (+`aria-pressed`), delete, row | correctly labelled — no gap |
| `js/dnd.js:211-215`, `js/context_menu.js:57-60`, `js/panel_resize.js:390-394`, `js/main.js` `addRobustButton` | drag handle, ⋮ trigger, resize handle, in-sheet action buttons | correctly labelled — no gap |

#### 1.3 Collapsible / disclosure surfaces

| file:line | surface | measured state |
|---|---|---|
| `js/controls.js:51-92` (`makeCollapsibleHead`) | LAYOUT / OUTPUT trays, PROPERTIES / CANVAS FILTERS bands | **correct**: `aria-expanded` (55, 83), `aria-controls` → group id (58), `aria-label` (76), focus rescue on collapse (88) |
| `js/controls.js:417-422` | `#be-ctl-collapse` (panel minimize/maximize) | `aria-label` only — **no `aria-expanded`, no `aria-controls`**; the collapsed state was never exposed |
| `js/dom/layer_manager.js:363-372`, `:2298-2306` | layer-panel `Minimize`/`Restore` | `aria-label` only — **no `aria-expanded`** |
| `js/dom/layer_manager.js:378, 388` | SECTIONS / SHAPES group headers | plain headers, not disclosure controls — nothing to wire |

#### 1.4 Silent / vague dynamic state changes

| trigger | before | gap |
|---|---|---|
| keyboard restack (`reorderLayerByKeyboard`, `layer_manager.js:992`) | positionless `"Layer order updated"` from `updatePrintZIndexes` (`:1532`) | the position — the one fact the visual panel conveys — was absent from the announcement |
| drag restack (`:925-936` → dragend `:828`) | same positionless string | same gap |
| Home/End bookend (`:862-884` → `:876`) | same positionless string | same gap |
| layer visibility / print / lock (`:1898, 1936, 2003`) | announced via `showFeedback` | none |
| High Contrast toggle (`controls.js:1384-1412`, `:1544`) | `aria-pressed` + announcement | none |
| undo / redo (`js/undo.js:693-703`) | announced via `showFeedback` | none |
| panel minimize (`controls.js:422`), layer-panel minimize (`layer_manager.js:2279+`) | nothing | disclosed by the new `aria-expanded` state (deliberate — see architecture_decisions) |

### 2. Product edits delivered

| file | change |
|---|---|
| `js/properties_panel.js` | Border Style control gains `aria-label="Change border style"` + `aria-haspopup="dialog"` (:585-593). `updateControlsState` now publishes the add-shape **disabled reason** as name + `aria-disabled`, and clears both when enabled (:701-724). |
| `js/modals.js` | `aria-atomic="true"` on the three house announcement surfaces: toast (:661-668), progress marker (:827-833), undo offer (:862-867). **No new live region.** |
| `js/controls.js` | `#be-ctl-collapse` gains `aria-expanded="true"` + `aria-controls="be-ctl-scroll"`, synced by its click handler (:417-437); the scroll port gets the `id="be-ctl-scroll"` the relationship resolves to (:484-490). |
| `js/dom/layer_manager.js` | Layer-panel minimize control gains `aria-expanded`, set at construction (:363-380) and by the single writer `refreshMinimizeControl` (:2298-2312). Restack announcements become position-bearing through the SAME seam: new `orderAnnouncement(movedLayerId)` (:1509-1529), `updatePrintZIndexes(silent, movedLayerId)` (:1531-1541, message at :1582-1584), and the three call sites — dragend via `_lastMovedLayerId` parked by the drop handler (:838-845, :925-945), Home/End (:876), arrow-key restack (:1025). |

### 3. Regression tests added (`test/unit/accessibility/`)

| file | cases | covers |
|---|---|---|
| `live_regions.test.js` | 7 | toast is one polite **atomic** status region; error toast is assertive **atomic**; progress marker atomic + removable; **source-level guard**: no file outside the five audited ones may set `aria-live`, the seam files must keep declaring theirs, and `js/modals.js` must keep ≥3 atomic surfaces |
| `disclosure_states.test.js` | 8 | `#be-ctl-collapse` state + `aria-controls` resolution + click flip; scroll port really holds the trays; tray/band heads re-pinned (state, target, per-head independence); Border Style control's name + text-free content; add-shape `aria-disabled` + reason in the name, and its removal when enabled |
| `layer_panel_states.test.js` | 7 | minimize `aria-expanded` at construction / after toggle / via `refreshMinimizeControl`; restack announcement names the layer and its 1-based position; plain sentence when the caller passes no id; silent resync announces nothing; `orderAnnouncement` degrades safely |

### 4. Verification status — **RE-RUN AND GREEN in the main checkout**

Inside the phase session's sandbox every command that executes repository code was denied
("the user declined this tool call" — the session's command allowlist, not a human). That is why
this phase originally reported UNRUN. The orchestrator then applied this phase's patch to the main
checkout and ran the full set there. **Measured results, main checkout, commit `f5f5853`:**

| command | result |
|---|---|
| `npx mocha "test/unit/accessibility/*.test.js" test/unit/modals.test.js` + guard suites | **172 passing, 0 failing** |
| ├ `live_regions.test.js` + `disclosure_states.test.js` + `layer_panel_states.test.js` | **22 passing** (the new suites) |
| ├ `focus_management.test.js` (Cluster B) | 28 passing |
| ├ `contrast.test.js` (Cluster A) / `aria_labels.test.js` | 12 / 8 passing |
| └ `injected_scope_collision` + `dead_exports` + `scripts_hygiene` | 40 passing |
| `node scripts/audit_dead_exports.js` | **409 exports checked, 1 skipped (not exports), 0 violations** |
| `npm run lint` | **exit 0** — `SCRIPTS HYGIENE OK` |
| `node scripts/smoke_low_risk.js` | **exit 0 — 11/11 passed** |
| `node --check` on all four edited product files | clean |
| `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence temp/ux_matrix/evidence_phase3.json` | **accessibility 77.0**, overall 7.70, gates 1.0/true/true, severity 0/1/2 |

**Pre-existing failures, NOT caused by Cluster C** (measured by running the same suites against a
pristine `d72b536` worktree): 12 `border_assets` / `border_styles_injection` /
`sidebar_styles_injection` cases ("Style tag should be created"), `feedback_lifecycle` AC-2
(one call-site assertion), `extraction.test.js` (10 s timeout), and the `byok_border_criteria_metrics`
D4 fixture. The `input-budget alignment` (F8) and `vendored_overlay` failures are environment
failures — they need a staged `modelstack.lock` and `vendor/hooks/`, neither of which a
worktree carries; both were reproduced identically on the untouched baseline.

**One test fix was needed during re-verification** (recorded because it is a real defect in the
phase's own deliverable, not in the product): `layer_panel_states.test.js` built a `RegExp` from the
layer label `Shapes (Default)`, whose parentheses were read as a capture group, so the assertion
failed on correct product output. Replaced with a literal `endsWith` assertion plus a comment. The
suite is 22/22 after the fix.

### 5. UX matrix re-score (delivery-contract item 5)

`temp/ux_matrix/evidence_phase3.json` (12 matrix-mapped accessibility cells + gates + severity) and
`temp/ux_matrix/result_phase3.json` (result artifact). Both are **hand-reconciled** against
`SKILL.md`/`matrix.json` because the CLI was host-denied; the artifact carries the exact command to
replace it. (Both live under `temp/`, which `.gitignore` excludes — the durable record is this report.)

Measured arithmetic: cells `4,4,4,5,5,5,5,4,4,4,4,3` → sum 51/60 → mean 4.25 → ×20 = **85.0**; all three
gates pass (no cap); severity 1 major (−4) + 2 minor (−2) = **−8** → **accessibility criterion 77.0**.

Honest reading, stated plainly:

- **77.0 is unchanged from the carried Phase 2 record** — Cluster C's net cell increment is **0.0**.
  Everything this phase added (atomicity, position-bearing restack announcement, two `aria-expanded`
  wirings, one accessible name, one disabled reason) is residual polish on capabilities the matrix
  already scored 4-5. No cell was lifted and none is claimed.
- **AC-1 (≥ 90) is NOT met**, and this phase confirms it is not reachable from Clusters B/C: with the
  −8 severity load even a perfect 12×5 would give 92, and SC-J2 is still an honest 3. The severity cure
  (or a matrix re-baseline) is a separate work item, exactly as `decision_projection.md` re-based.
- Because neither prior phase's artifacts exist here, the carried cell values are a **record**. After
  the orchestrator merges the real Phase 1/Phase 2 checkpoints, the score must be recomputed from the
  merged tree — this artifact cannot substitute for that.

### 6. Checkpoint — **CREATED: `f5f5853`**

The delivery contract asks for a `conductor(checkpoint):` local commit. Inside the phase session
`git add` was denied by the same allowlist that refused execution, so the phase could not create it.
The orchestrator created it in the main checkout instead:

```
f5f5853 conductor(checkpoint): accessibility_rescore_20261112 phase 3 - Cluster C residual names/states
 7 files changed, 683 insertions(+), 50 deletions(-)
 create mode 100644 test/unit/accessibility/disclosure_states.test.js
 create mode 100644 test/unit/accessibility/layer_panel_states.test.js
 create mode 100644 test/unit/accessibility/live_regions.test.js
```

Seven files: `js/controls.js`, `js/dom/layer_manager.js`, `js/modals.js`,
`js/properties_panel.js` and the three new suites. The track folder stays unversioned per the
2026-10-03 operator rule. **Local commit only — never pushed** (the user alone syncs remotes).

---

## architecture_decisions

1. **ONE seam, and it is an existing one.** candidate_c.md's failure mode (competing live regions) is
   structural, not cosmetic: two assertive containers lose or overlap announcements. Cluster C therefore
   adds **zero** new regions. It reuses `window.showFeedback` / `window.showProgress` / `window.showUndoToast`
   — the surfaces that already funnel every transient announcement — and makes them **atomic**. A guard
   test reads `js/*.js` and fails if any file outside the audited six sets `aria-live`, so the
   invariant is enforced rather than remembered. (`focus_management.js` is the sixth: Cluster B's
   focus-move announcer, a different event class, listed explicitly — see the §0 correction.)
2. **No new module.** The phase was told to reuse `window.focusManagement`; that seam is absent from
   this worktree because the worktree predates Cluster B's (uncommitted) delivery — see the §0
   correction. Rather than recreate Cluster B's module inside this phase (double work and a merge
   conflict), Cluster C used the sibling seam the tree has and, after the merge, lists Cluster B's
   announcer in the guard allowlist. D-2's "no new top-level binding" and the guard disciplines stay
   satisfied by construction.
3. **Position over politeness for restacks.** A restack already announced *something*; the defect was
   that the sentence carried no information a sighted user does not already get for free. The cure is
   one message text built by one helper (`orderAnnouncement`), fed by an optional second argument on
   `updatePrintZIndexes` — so drag, Home/End and arrow-key paths share one wording, and callers that
   only resync banding keep the old sentence (no false attribution).
4. **Disclosure state ≠ live region.** For a collapse/minimize, `aria-expanded` on the focused control
   IS the announcement; adding a toast would interrupt with news the user just caused. So the two
   disclosure gaps are cured with state, not with announcements — which also keeps the "one seam" rule
   honest instead of decorative.
5. **Partial where the DOM disagrees.** The layer-panel minimize control gets `aria-expanded` but **no**
   `aria-controls`: the collapsed content has no single container node (rows, group headers and the add
   button are siblings of the panel itself), and pointing `aria-controls` at an ancestor of the button
   would be a false relationship. Creating that container would restructure a panel that
   `ui_headers`/`ui_symmetry`/`print_styles` pin. Recorded as a partial, not faked.
6. **Names over descriptions.** For `#be-btn-add-shape` the "why is this dimmed?" fact went into the
   accessible **name** (`Add Shape — select a layer in Layer Management to enable`) with `aria-disabled`,
   not into a `title`: a title is not reliably exposed, and the visible label stays a prefix so
   WCAG 2.5.3 (Label in Name) holds.

## plan_amendments

1. **Cluster C's seam is `window.showFeedback`/`showProgress`/`showUndoToast`, not
   `window.focusManagement`.** Reason: the worktree predates Cluster B's (uncommitted) delivery — §0
   correction. Amended at execution, not silently, and the two seams stay distinct by event class
   (focus move vs transient status) rather than by accident.
2. **The plan's phase numbering is inconsistent and was not renumbered.** `plan.md` already uses
   "Phase 3 — Guard-Discipline Continuity (COMPLETE)" for a different phase, while the orchestrator's
   phase 3 is Cluster C (the brief calls it "Phase 3b"). This report follows the orchestrator's numbering;
   the collision is flagged for the track owner rather than edited, because renaming inside one phase
   would invalidate the orchestrator's handoff chain.
3. **Delivery-contract items 4 and 5 (guards GREEN, CLI-produced re-score) were UNRUN inside the
   phase session and were executed by the orchestrator in the main checkout** (§4, measured). The
   phase did not claim green from a sandbox that refused to execute; the record shows both halves.
4. **`SC-J2` deliberately NOT lifted (3 stays 3)** although `decision_projection.md` projected 3→4 for
   Cluster C. Nothing this phase does touches custom-CSS-injection feedback; claiming the lift would be
   the arithmetic-optimism the projection itself was already rebased for.
5. **The layer-panel `aria-controls` is consciously partial** (see architecture_decisions #5) — the only
   place this phase does not fully satisfy the delivery contract's "aria-expanded + aria-controls wired to
   the toggled region's id" language.

## struggles

1. **The phase sandbox refused to execute anything.** Every `node`/`npx`/`npm`/`python` invocation
   beyond a version probe was denied, so this phase wrote code it could not run. Mitigation used: mirror
   the exact harness/setup of neighbouring passing suites, keep every change attribute-only (no control
   flow rewritten), and re-read each edited region by hand. **Outcome: the risk did not materialise** —
   the orchestrator re-ran the full set in the main checkout and it is green (§4). One real defect in
   this phase's own test code surfaced there (a label interpolated into a `RegExp`) and is fixed.
2. **The handoff described a tree that does not exist *in this worktree*.** Five claimed artifacts are
   absent from a checkout cut at `d72b536`; they exist in the main checkout as uncommitted changes
   (§0 correction). Diagnosing that before writing anything took the longest stretch of the phase and
   delayed the seam decision — the durable lesson is that an uncommitted phase delivery is invisible to
   every worktree cut from the base commit, so checkpointing is a HANDOFF requirement, not bookkeeping.
3. **`updatePrintZIndexes` is the announcement owner, not the reorder.** The restack message comes from a
   function that only knows the new banding, not which row moved; and the drag drop handler nulls
   `_draggedLayerId` before `dragend` runs. The cure needed a parked id field plus an optional parameter,
   threaded through three call sites, while keeping the existing `includes("Layer order updated")`
   assertion (`test/unit/encapsulation_debt/debt_e8_layers.test.js:272`) true.
4. **Two blocks of prose in `layer_manager.js` had to be re-seated**: inserting `orderAnnouncement` pushed
   the existing `updatePrintZIndexes` docblock onto the wrong function; the doc was moved back onto its
   owner.
5. **Judgement call on the score.** Tempting to book Cluster C's polish as cell increments to show
   movement; the honest measurement is +0 cells (77.0 → 77.0). Reported as such, with per-cell rationale,
   so the orchestrator can decide whether the residual cluster was worth the phase.

## knowledge_to_document

1. **This worktree's base (`d72b536`) does not contain Phase 1 or Phase 2 of this track.** Any phase that
   follows must verify the presence of `js/focus_management.js`, `test/unit/accessibility/contrast.test.js`
   and `temp/ux_matrix/*` before trusting a handoff card. Recommended durable rule for the orchestrator:
   a phase's first act should assert the prior phase's `evidence_pointers` exist.
2. **The house announcement seam is `js/modals.js`**: `showFeedback` (toast, polite/assertive by kind,
   coalescing by action class), `showProgress` (polite in-flight marker), `showUndoToast` (polite offer).
   All three are now `aria-atomic="true"`. New announcements belong here — **never** a new `aria-live`
   region; `test/unit/accessibility/live_regions.test.js` enforces the file allowlist.
3. **Announcement honesty rule (new, worth reusing):** a state-change announcement must carry the fact the
   visual surface conveys and the words do not — for a restack, the position (`Label is now N of M`).
4. **Disclosure rule:** a collapse/minimize control is cured by `aria-expanded` (+ `aria-controls` when a
   single region exists), never by a toast. `makeCollapsibleHead` (`js/controls.js:51-92`) is the
   reference implementation, including the focus rescue when the focused control is collapsed away.
5. **`wx` arithmetic for AC-1:** with the −8 severity load the accessibility ceiling is 92 and needs all 12
   cells at 5; the severity cure is its own work item. Do not re-derive this again — it is recorded twice
   now (`decision_projection.md`, and §5 here).
6. **Host-denial vocabulary:** "the user declined this tool call" in this fleet means the session's
   command allowlist refused a command, not that a human objected. A phase that hits it must record the
   denial set and hand the re-run list forward instead of claiming green.

## budget_spent_tokens

~118,000 session tokens (of the 250,000 yellow envelope at spawn; no stop word was received). Breakdown:
~45,000 on reading the track docs + auditing three surfaces across `js/`, `js/dom/` and the test harness;
~35,000 on the product edits and their read-back; ~20,000 on three test suites; ~18,000 on the evidence /
result artifacts, this report and the checkpoint.

## evidence_pointers

| artifact | path |
|---|---|
| product — accessible names | `js/properties_panel.js` |
| product — atomic announcement seam | `js/modals.js` |
| product — panel disclosure state | `js/controls.js` |
| product — layer-panel disclosure + position-bearing restack | `js/dom/layer_manager.js` |
| tests | `test/unit/accessibility/live_regions.test.js`, `test/unit/accessibility/disclosure_states.test.js`, `test/unit/accessibility/layer_panel_states.test.js` |
| UX evidence | `temp/ux_matrix/evidence_phase3.json` (gitignored) |
| UX result | `temp/ux_matrix/result_phase3.json` (gitignored, hand-reconciled) |
| this report | `conductor/tracks/accessibility_rescore_20261112/orchestrator/reports/3_report.md` |
| handoff card | `conductor/tracks/accessibility_rescore_20261112/orchestrator/handoffs/3_handoff.md` |
| spec / plan / projection | `conductor/tracks/accessibility_rescore_20261112/{spec.md,plan.md,deliberation/decision_projection.md,deliberation/candidate_c.md}` |
| checkpoint SHA | recorded in `orchestrator/handoffs/3_handoff.md` and below |

**Checkpoint**: **`f5f5853`** — created by the orchestrator in the main checkout after the phase
session's own `git add` was denied (§6). The track folder is unversioned per the project's 2026-10-03
operator rule, so this report lives outside git by design.

## next_phase_first_three_actions

1. **Commit Clusters A and B before cutting another worktree.** They are uncommitted working-tree
   changes in the main checkout, so every worktree cut from `d72b536` — including this phase's — sees
   neither. Until they are checkpointed, no phase can verify against a tree that contains them.
2. **Nominate the severity-cure work item.** AC-1 (≥ 90) is arithmetically unreachable from Clusters B/C
   at −8: the next phase must clear the 1-major + 2-minor severity load (or re-baseline the matrix) — and
   only then chase the remaining cell increments (SC-J2 is the only honest 3 left).
3. **Do not re-run the §4 set for this phase.** It is green and measured on `f5f5853`
   (172 passing, lint 0, smoke 11/11, matrix 77.0). Re-running it is only owed if new product edits land.

## do_not_redo

- **Cluster B** (`js/focus_management.js`, its 28 tests, injection order, `debt_harness` mirror) — its own
  checkpoint; absent from this worktree, not this phase's business.
- **Cluster A contrast work** (`js/ui_theme.js` ink lifts, the G-CONTRAST base-mode `4.5` floor,
  `contrast.test.js`) — Phase 1, sealed in its own record.
- **The audit in §1** — do not re-grep the live regions / names / disclosure surfaces; it is measured and
  cited. The only thing worth re-measuring is what the MERGED tree looks like.
- **The `aria-atomic` additions, the two `aria-expanded` wirings, the border-control name and the
  add-shape disabled reason** — delivered; re-doing them would double-apply on merge.
- **The AC-1 arithmetic** (ceiling 92 under −8, SC-J2 the last honest 3) — recorded twice; reuse it.
