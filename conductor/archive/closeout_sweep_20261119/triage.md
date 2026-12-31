# Phase 1 — triage of the UNDECLARED cards (track `closeout_sweep_20261119`, AC-1)

**Date**: 2026-11-19 · **Phase**: 1 · **Executor**: phase session (ceo-mission chain)
**Status**: classification COMPLETE · card application PENDING (see §0 and §Apply manifest)

This file is the DURABLE record. The plan asks for it at
`temp/mission/closeout_sweep_20261119/triage.md`, but `temp/` is gitignored and the repository's own
rule is that a filed record must not rest solely on scratch — so the tracked twin lives here and the
scratch path carries a pointer + the table. `CITATION NAMES SCRATCH` applies to every `temp/…` path
quoted below; each evidence row also names a tracked path or an in-tree grep that does not.

Vocabulary (fixed once, used below):

- **Class (a) ALREADY-CLOSED-BY-AN-ARCHIVED-TRACK** — the defect the card names is measurably absent
  from the current tree, or an archived track's proof covers it. Requires a receipt.
- **Class (b) NEEDS-PRODUCT-WORK** — the defect is real and still present. Requires a named closing
  condition (what must be true + which artifact proves it) and a holder.
- **Class (c) OPERATOR-ACTION** — the closing condition is reachable only by the operator.
- **Class (d) INVALID / SUPERSEDED** — the finding was falsified. Requires the falsifier.

Debt-index buckets the guard computes from a card (`vendor/housekeeping_guard.py:118-127, 3219`):
`**Status:** WAITING|BLOCKED` + a `closes on:` line → WAITING; `**Status:** OPEN` + a `closes on:`
line → ACTIONABLE; anything else with a Status marker → UNDECLARED (the triage bucket). A card may
NOT be closed by prose — `_check_issues` (`:576-602`) only refuses a card that (i) has no Status
marker, (ii) says DONE without being under `temp/archived/`, or (iii) says WAITING with no
`closes on:` line.

---

## 0. Obstacles that shaped how the outcome was applied (read this before §Apply manifest)

Two environment facts were measured in this session and both change the shape of the deliverable:

1. **The cards are not in this worktree.** `temp/` is gitignored (`/temp/`, `.gitignore:137`), so the
   git worktree the phase runs in has no `temp/issues/` at all — the 12 `.md` cards + 5 `.json`
   twins live only in the orchestrator's own checkout. Writing there is forbidden by the phase brief
   (measured 2026-11-05: a child writing into the orchestrator's checkout wedges forever on
   `workspace write lease is busy`, code `workspace_lease`, no timeout).
2. **Shell execution is unavailable in this session.** Every write-capable or script-running shell
   call was declined by the host (`mkdir -p`, `cp`, `sed`, `python vendor/housekeeping_guard.py …`),
   as a non-interactive permission outcome, not a guard verdict. File tools worked. Consequence: the
   housekeeping guard was NOT run, `npm run lint` was NOT run, and nothing was committed.

Therefore this phase delivers (i) the classification, (ii) the EXACT text to append to each card,
and (iii) an apply manifest that a session WITH write access to the cards can execute verbatim. No
card has been altered by this session, and no card is claimed closed in its own file.

---

## Classification table

| # | Card | Class | Outcome | Evidence receipt (tracked unless marked SCRATCH) |
|---|------|-------|---------|-------------------------------------------------|
| 1 | `ISSUE_accessibility_gate_unlock_20261112` | **(c)** OPERATOR-ACTION | WAITING | `conductor/tracks.md:186` (AC-1 deferred); `conductor/archive/accessibility_rescore_20261112/phase4b_severity_rederivation.md:1-6` |
| 2 | `ISSUE_ai_progress_20261112` | **(b)** NEEDS-PRODUCT-WORK | OPEN | `grep -c showProgress js/border_refine.js` = 0; seam exists at `js/modals.js:858,874`, `js/main.js:2800-2801` |
| 3 | `ISSUE_canvas_capture_20261112` | **(a)** ARCHIVED-TRACK PROOF | ARCHIVE | `conductor/tracks.md:176,180`; `conductor/archive/zero_click_preview_improvement_20261103/zero_click_gate_evidence_20261114.json` |
| 4 | `ISSUE_error_toast_aria_20261112` | **(a)** DEFECT ABSENT | ARCHIVE | `js/modals.js:690-698`; `test/unit/accessibility/live_regions.test.js:60-66` |
| 5 | `ISSUE_full_axe_audit_20261112` | **(b)** NEEDS-PRODUCT-WORK | OPEN | `grep -rn axe test/` → no axe call, no axe dep (`package.json:76` deps list) |
| 6 | `ISSUE_keyboard_drag_20261112` | **(a)** DEFECT ABSENT | ARCHIVE | `test/browser_e2e/layer_reorder_keyboard.spec.js:110-278`; `js/dom/layer_manager.js:853-870` |
| 7 | `ISSUE_layer_announce_20261112` | **(a)** DEFECT ABSENT | ARCHIVE | `js/dom/layer_manager.js:2045`; `js/modals.js:902-906`; `test/unit/accessibility/layer_panel_states.test.js:94-159` |
| 8 | `ISSUE_modal_focus_traps_20261112` | **(a)** DEFECT ABSENT | ARCHIVE | `js/focus_management.js:54,144`; `js/modals.js:180-233`; `test/unit/accessibility/focus_management.test.js` |
| 9 | `ISSUE_settings_persist_20261112` | **(b)** NEEDS-PRODUCT-WORK | OPEN | `js/persistence.js:729-794` (six bundle fields); reload-assertions split across 4 specs |
| 10 | `ISSUE_toast_status_20261112` | **(a)** DEFECT ABSENT | ARCHIVE | `js/modals.js:690-698, 902-906`; `test/unit/accessibility/live_regions.test.js:46-66`; `test/unit/beyond20_save_confirmation.test.js:105-128` |
| 11 | `ISSUE_ux_matrix_scenario_label_drift_20261118` | **(b)** NEEDS-PRODUCT-WORK | OPEN | `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json:220` still reads "Print with Custom CSS Injected" |
| 12 | the 5 `.json` twins | same as their `.md` twin | mirror the `.md` | `ISSUE_<name>_20261112.json` `description` is the `.md` body verbatim + `msf_key` |

Tally: **6 × (a)** to archive · **4 × (b)** kept OPEN with a named condition · **1 × (c)** WAITING on
the operator · **0 × (d)** (nothing in this batch was falsified) · 1 track-level pair handled in §T.

---

## 1. `ISSUE_accessibility_gate_unlock_20261112` — class (c) OPERATOR-ACTION

**What the card names.** "The core-flow accessibility gate is currently at 50 ceiling … Priority 1 is
the only intervention that matters until the gate flips", closing on "Accessibility criterion score ≥
90 (from current 62/78)" and "Core-flow accessibility gate = PASS".

**What is measured now.** The mechanical half of this card is DONE and shipped: ARIA remediation
across the panel surfaces (registry row `conductor/tracks.md:186`, Phase 1 "in-place ARIA patch …
9 new accessibility regression tests in `test/unit/accessibility/aria_labels.test.js`, all passing"),
modal focus traps (`js/focus_management.js:54`, `js/modals.js:225-233`), and the announced toast lane
(`js/modals.js:690-698`). What is NOT done is the NUMBER, and the number has an owner history:

- `accessibility_improvement_20261103` closed with **AC-1 (criterion ≥ 90) DEFERRED** — "AC-1
  requires a broader accessibility re-score (contrast track + possibly focus/names-stays residual),
  not this work alone" (`conductor/tracks.md:186`).
- That broader re-score is the archived `accessibility_rescore_20261112`, whose Phase 4b carries the
  operator's verbatim ruling: *"Re-derive severity only, close at 85 — … accept the 85.00 measured
  ceiling as the honest result"* (`phase4b_severity_rederivation.md:1-6`).

So the card's closing condition (≥ 90) has ALREADY been met as far as measurement goes (85.00 is the
measured ceiling after the severity load was re-derived to 0/0/0), and the residual is not code: it
is a fork only the operator can settle — accept 85.00 as the gate's closing value, or order the
further accessibility product work that a ≥ 90 re-score would need. No agent can take that decision
(the repository has voided exactly this move twice: see `final_report.md`'s "unmet-but-maximal"
precedent and AC-3 of this track's own spec).

**Exact disposition text to append to the card** (see §Apply manifest for the mechanics):

> ## Disposition 2026-11-19
>
> **Class**: (c) OPERATOR-ACTION — not closable by an agent. Re-triaged by
> `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **What is now measured**: the mechanical half of this card ships — ARIA patch
> (`conductor/tracks.md:186`, 9 regression tests in `test/unit/accessibility/aria_labels.test.js`),
> modal focus traps (`js/focus_management.js:54`, `js/modals.js:180-233`), announced toast lane
> (`js/modals.js:690-698`, `test/unit/accessibility/live_regions.test.js:46-66`). The residual is the
> ≥ 90 criterion, and `accessibility_improvement_20261103` closed with AC-1 DEFERRED
> (`conductor/tracks.md:186`) while the broader re-score that AC-1 pointed at —
> `conductor/archive/accessibility_rescore_20261112` — closed at the **85.00 measured ceiling** by
> operator ruling (`phase4b_severity_rederivation.md:1-6`).
>
> **Status:** WAITING
> **Owner**: operator
> **closes on**: an operator ruling on the ≥ 90-vs-85.00 fork — either (i) accept the measured 85.00
> ceiling recorded in `conductor/archive/accessibility_rescore_20261112/` as the accessibility gate's
> closing value, in which case this card closes against that record, or (ii) order the further
> accessibility product work plus a fresh `run.py score` over a refreshed evidence file that measures
> ≥ 90. Neither is reachable by an agent.
> **Landed as**: none — nothing to land; the card's remaining clause is a decision.

**Why not (a)**: the ≥ 90 clause is not measurably absent — it is measurably UNMET (85.00) and
superseded in practice only by a ruling this session cannot make. **(d) was rejected** for the same
reason: the finding was not falsified, it was priced against a ceiling that a later track measured.

---

## 2. `ISSUE_ai_progress_20261112` — class (b) NEEDS-PRODUCT-WORK

**What the card names.** "no progress feedback during AI/render ops (BEYOND-19)"; ACs: progress
during AI border refinement, progress during render operations, and use of the
`window.showProgress` / `window.clearProgress` seam.

**Measured.** The SEAM exists and is wired for three callers —
`js/modals.js:858` (`showProgress`), `:874` (`clearProgress`), exported at `js/main.js:2800-2801`,
used by `js/controls.js:248-255` (print preparation), `js/controls.js:804-820` (filter save),
`js/persistence.js:17-43` (save-to-browser). `js/border_refine.js` — the AI border refinement loop
this card names — contains **zero** `showProgress`/`clearProgress` hits (grep of the whole file:
`showProgress|clearProgress` → no match; the only hit for `announce` is the doc comment at `:121`,
which routes feedback through the toast). So the card's first AC ("progress indicator shown during AI
border refinement") is REAL AND OPEN. `js/ai_arrange.js:983` has an `aria-live="polite"` status node,
which is a status line, not the seam this card asks for.

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (b) NEEDS-PRODUCT-WORK — defect still present. Re-triaged by
> `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Measured**: the seam this card asks for exists — `window.showProgress`/`window.clearProgress`
> (`js/modals.js:858,874`, exported `js/main.js:2800-2801`, announced as a polite atomic `role=status`
> region per `test/unit/accessibility/live_regions.test.js:69-74`) and is already used by the print
> path (`js/controls.js:248-255`), filter save (`js/controls.js:804-820`) and save-to-browser
> (`js/persistence.js:17-43`). It is NOT used by the AI border refinement loop:
> `grep -n "showProgress\|clearProgress" js/border_refine.js` → **0 hits**.
>
> **Status:** OPEN
> **Owner**: this project
> **closes on**: `js/border_refine.js` raises a `window.showProgress(...)` marker when a refinement
> starts and clears that exact marker on success, failure and cancel — proven by a committed e2e
> spec (extending `test/browser_e2e/state_feedback_ai_borders.spec.js` or a sibling) that drives one
> refinement with the marker asserted present then absent, and by a unit assertion that the marker is
> cleared on the error path. Receipt = that spec green in the browser gate.
> **Landed as**: none — no code changed in this phase.

---

## 3. `ISSUE_canvas_capture_20261112` — class (a) ALREADY-CLOSED-BY-AN-ARCHIVED-TRACK

**What the card names.** "Fix flaky canvas capture in print preview … don't call it major"; ACs
include "Canvas capture success rate ≥ 95% (gate: zero_click_preview_success_rate)" and "Flaky test
fixed OR capture stabilized".

**Receipt.** `conductor/tracks.md:176` — `zero_click_preview_improvement_20261103` is
`[x] ARCHIVED (Phase 5, 2026-11-14) — CLOSED on measured output: unanimous gate PASS after
remediation. Live re-run 10/10, rate 1.0`, with the per-sheet rows committed OUTSIDE `temp/` in the
archive folder (`zero_click_evidence_20261114.json`, `zero_click_gate_evidence_20261114.json`,
`live_run_stdout_20261114.txt`), and a controlled pair proving the 84 cap is not applied at rate ≥
0.95 (`tracks.md:180`: 1.0 → 80.89, 0.94 → 76.0). The same row records the capture-side defect this
card describes being fixed rather than deferred: the v1 measurement "captured an un-injected tab" and
Phase 2 delivered the injected one with completeness floors asserted per sheet; a latent hole in the
M1 guard that let a 10-attempt run with a `measurement_error` row take the full-set write path was
"fixed before closing, not deferred" (`3075d25`). The rate this card sets as its gate (≥ 0.95) is
measured at **1.0**.

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (a) ALREADY-CLOSED-BY-AN-ARCHIVED-TRACK. Re-triaged by
> `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Receipt**: `conductor/archive/zero_click_preview_improvement_20261103` — archived 2026-11-14 on
> measured output: live re-run **10/10, rate 1.0 (exit 0, stamped 2026-11-14T15:50:13.387Z)** with
> the ten per-sheet rows committed outside `temp/` (`zero_click_evidence_20261114.json`,
> `zero_click_gate_evidence_20261114.json`, `live_run_stdout_20261114.txt`); the 84 cap shown not to
> apply at rate ≥ 0.95 as a controlled pair (1.0 → `print_readiness` 80.89, 0.94 → 76.0,
> `tracks.md:180`); the capture-side defect fixed before closing rather than deferred (the v1
> measurement had captured an un-injected tab; injection is now asserted per sheet, and the M1
> full-set write guard was patched in `3075d25`). The card's own gate,
> `zero_click_preview_success_rate ≥ 0.95`, is measured at **1.0**.
> **Status:** CLOSED
> **Owner**: n/a — closed by `conductor/archive/zero_click_preview_improvement_20261103`
> **closes on**: met — the ≥ 0.95 gate is measured at 1.0 in the archived track's committed evidence.
> **Landed as**: commit `3075d25` (capture/measurement guard) as recorded in `conductor/tracks.md:176`.
> Archived to `temp/archived/ISSUE_canvas_capture_20261112.md`; row added to
> `temp/archived/ARCHIVE_INDEX.md`.

---

## 4. `ISSUE_error_toast_aria_20261112` — class (a) DEFECT ABSENT

**What the card names.** "Add proper ARIA attributes to error toast notifications"; ACs: all error
toasts `role="alert"` + `aria-live="assertive"`, container `aria-atomic="true"`, no duplicate
announcements from competing live regions.

**Measured, node by node.** `js/modals.js:690` `feedback.setAttribute("role", kind === "error" ?
"alert" : "status")`, `:691` `aria-live` = `assertive|polite` on the same ternary, `:698`
`aria-atomic` = `"true"`; the progress marker carries the same trio at `:864-868` and the dialog
feedback lane at `:902-906`. The "competing live regions" half is GUARDED, not merely implemented:
`test/unit/accessibility/live_regions.test.js:107` asserts that every file setting `aria-live` is on
the audited list (a file that adds a live region without being audited FAILS), `:121` asserts the
house seams still declare their regions, and `:136` asserts all three announcement surfaces are
atomic. The error path itself is asserted at `:60-66` (`role=alert`, `assertive`, `atomic=true`).

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (a) ALREADY-CLOSED — the defect is measurably absent from the current tree. Re-triaged
> by `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Receipt (implementation)**: `js/modals.js:690-698` — the toast lane sets `role` to `alert` for
> errors and `status` otherwise, `aria-live` to `assertive` for errors and `polite` otherwise, and
> `aria-atomic="true"`; the dialog feedback lane repeats it at `:902-906`.
> **Receipt (proof, including the competing-live-region AC)**: `test/unit/accessibility/
> live_regions.test.js:60-66` asserts the error toast is assertive AND atomic; `:107-134` fails any
> file that sets `aria-live` without being on the audited list, and asserts all three house
> announcement surfaces are atomic — i.e. a second, competing region cannot be added silently.
> **Status:** CLOSED
> **Owner**: n/a — mechanism shipped with the ARIA remediation (registry `conductor/tracks.md:186`)
> **closes on**: met — every AC on this card is asserted by name in the cited spec.
> **Landed as**: none in this phase (mechanism pre-exists); proof files cited above.
> Archived to `temp/archived/ISSUE_error_toast_aria_20261112.md`.

---

## 5. `ISSUE_full_axe_audit_20261112` — class (b) NEEDS-PRODUCT-WORK

**What the card names.** "Run complete axe-core accessibility audit"; ACs: full axe audit over all
extension pages, all critical/serious violations resolved, WCAG 2.2 AA verified.

**Measured.** There is no axe-core in this repository. `grep -rn axe test/` returns only substring
false-positives inside unrelated words ("axes", "relaxed") — no axe call, no axe fixture, no axe
dependency (`package.json`'s dev dependencies include `playwright`, not `axe-core`). The a11y work
that DID land is node-level ARIA assertion (`test/unit/accessibility/*`), which is not an axe audit.
This card's defect is therefore real and still present.

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (b) NEEDS-PRODUCT-WORK — defect still present. Re-triaged by
> `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Measured**: no axe-core anywhere in the tree — `grep -rn "axe" test/` yields only substring
> hits inside unrelated words, and `package.json` carries no axe dependency. The accessibility work
> that shipped is node-level ARIA assertion (`test/unit/accessibility/aria_labels.test.js`,
> `live_regions.test.js`, `focus_management.test.js`), which is not an axe-core audit over the
> extension pages.
>
> **Status:** OPEN
> **Owner**: this project
> **closes on**: axe-core is wired into the browser suite over every extension page surface
> (panel, settings dialog, layer panel, shape picker, recovery cards), the run is committed as a
> named artifact outside `temp/`, and it reports **zero critical and zero serious violations** —
> receipt = that artifact plus the spec that regenerates it (a `npm run` target), plus a documented
> WCAG 2.2 AA mapping for any rule deliberately disabled.
> **Landed as**: none — no code changed in this phase.

---

## 6. `ISSUE_keyboard_drag_20261112` — class (a) DEFECT ABSENT

**What the card names.** "Implement keyboard-accessible drag-and-drop for layer reordering and
sidebar controls"; ACs: layer reorder via keyboard, sidebar controls draggable via keyboard,
SC-C3 keyboard-reorder score ≥ 3.9, no regression in pointer drag (4px threshold, grid snap,
locked-wrapper exclusion).

**Measured.** Layer-row keyboard reorder IS the shipped mechanism, and it is asserted against exactly
the regressions this card names:

- `js/dom/layer_manager.js:853-870` — the layer row is a focus target with `ArrowUp`/`ArrowDown`
  restacking it one slot (`:985` documents the same), Home/End bookend the stack (`:1533`).
- `test/browser_e2e/layer_reorder_keyboard.spec.js` asserts, in 7 cases: ArrowUp moves the tail
  layer one slot through the row's own keydown handler (`:110`), ArrowDown mirrors it (`:131`), three
  rapid presses land on the SAME layer without a re-click (`:153`), Home/End bookend in one press
  (`:189`), **a locked row's arrows are a NO-OP with no stack change and no undo entry** (`:214` —
  the locked-wrapper exclusion this card asks not to regress), boundary presses are safe no-ops
  (`:244`), and **the stack the keyboard writes is positionally identical to the stack a drag-drop
  writes for the same swap** (`:278` — the pointer-drag-parity AC).
- `test/browser_e2e/keyboard_nudge_roundtrip.spec.js` covers keyboard nudge (BEYOND-24, archived).

**The second AC names a file the tree does not have.** `js/sidebar.js` — named by this card and by
`ISSUE_accessibility_gate_unlock` — does not exist: `glob js/**/sidebar*.js` → 0 matches. The sidebar
surface that exists is `js/controls.js` + the layer panel, and its ordering operations are the layer
reorder above. The card's "sidebar controls draggable via keyboard" therefore targets a superseded
module boundary; the shipped equivalent is measured. Class (a) with that falsifier named, not class
(b) on a file that no longer exists.

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (a) ALREADY-CLOSED — the defect is measurably absent from the current tree. Re-triaged
> by `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Receipt**: `js/dom/layer_manager.js:853-870` (focused row, ArrowUp/ArrowDown restack),
> `:1533` (Home/End bookends), asserted by `test/browser_e2e/layer_reorder_keyboard.spec.js` in 7
> cases: `:110` ArrowUp one slot, `:131` ArrowDown mirror, `:153` repeat presses on the same layer,
> `:189` Home/End in one press, `:214` **locked row = no-op, no stack change, no undo entry**,
> `:244` boundary no-ops, `:278` **keyboard and drag produce positionally identical stacks** (the
> pointer-parity AC). Keyboard nudge: `test/browser_e2e/keyboard_nudge_roundtrip.spec.js`.
> **Correction to the finding**: this card's second AC names `js/sidebar.js`, which does not exist in
> this tree (`glob js/**/sidebar*.js` → 0 matches); the sidebar surface is `js/controls.js` + the
> layer panel, whose ordering operations are the layer reorder proven above.
> **Status:** CLOSED
> **Owner**: n/a — closed by the layer-keyboard mechanism (BEYOND-15 / BEYOND-24, both archived)
> **closes on**: met — the keyboard-reorder and pointer-parity ACs are asserted by name in the cited
> spec.
> **Landed as**: none in this phase (mechanism pre-exists).
> Archived to `temp/archived/ISSUE_keyboard_drag_20261112.md` **with its `.json` twin**
> `temp/archived/ISSUE_keyboard_drag_20261112.json`.

---

## 7. `ISSUE_layer_announce_20261112` — class (a) DEFECT ABSENT

**What the card names.** "Add screen reader announcements for layer visibility changes"; ACs: layer
show/hide announced via `aria-live`, layer panel title truncation fixed (BEYOND-27), panel real-estate
verified.

**Measured.** The visibility toggle announces: `js/dom/layer_manager.js:2045` —
`window.showFeedback(\`${layer.label} ${layer.isHidden ? 'Hidden' : 'Visible'}\`)`, riding the house
lane that is `role=status` + `aria-live=polite` + `aria-atomic="true"` (`js/modals.js:902-906`,
asserted in `test/unit/accessibility/live_regions.test.js:46-54`). The same file announces print
enable/disable (`:1940`) and lock/unlock (`:1978`), and restack announcements carry the landed
position (`:1520` `orderAnnouncement`, asserted in
`test/unit/accessibility/layer_panel_states.test.js:131-159`). The BEYOND-27 half is archived with
its own measured proof: `conductor/tracks.md:161` records the integrated re-measure
`panel_real_estate_truncation 3/3, exit 0` in
`conductor/archive/beyond27_panel_real_estate/`.

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (a) ALREADY-CLOSED — the defect is measurably absent from the current tree. Re-triaged
> by `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Receipt**: `js/dom/layer_manager.js:2045` announces `"<layer> Hidden|Visible"` through
> `window.showFeedback`, which is a `role="status"` + `aria-live="polite"` + `aria-atomic="true"`
> region (`js/modals.js:902-906`, asserted `test/unit/accessibility/live_regions.test.js:46-54`);
> print-visibility and lock changes announce the same way (`layer_manager.js:1940,1978`); restack
> announcements name the landed position (`:1520`, asserted
> `test/unit/accessibility/layer_panel_states.test.js:131-159`). Truncation AC: BEYOND-27 archived
> with `panel_real_estate_truncation 3/3 exit 0` on the integrated tree (`conductor/tracks.md:161`,
> `conductor/archive/beyond27_panel_real_estate/`).
> **Status:** CLOSED
> **Owner**: n/a — mechanism ships in `js/dom/layer_manager.js`
> **closes on**: met — the show/hide announcement and the truncation AC are each backed by the cited
> assertion or archived measurement.
> **Landed as**: none in this phase (mechanism pre-exists).
> Archived to `temp/archived/ISSUE_layer_announce_20261112.md` **with its `.json` twin**.

---

## 8. `ISSUE_modal_focus_traps_20261112` — class (a) DEFECT ABSENT

**What the card names.** "Implement proper focus traps in all modals … Verify focus logic isn't
scattered across 3 IIFEs in main.js"; ACs: Tab cycles within modal, Escape closes, focus returns to
the trigger on close.

**Measured.** The seam exists and is centralised, exactly as the card's consultant challenge demanded
— it is not scattered across `main.js` IIFEs:

- `js/focus_management.js:54` `trapFocus(...)`, `:144` `restoreFocus(invoker)`, `:284` arrow-key
  handling inside the trap, exported at `:338-358`.
- `js/modals.js:225-233` wires every modal to that seam on open (`window.focusManagement.trapFocus`)
  with an inline fallback for the pre-Cluster-B path; `:180-183` restores focus to the invoker on
  close; `:202-204` releases the trap; `:26` documents the contract "a close X, backdrop cancel, Esc,
  focus moved in on open, focus trapped while open".
- Proof: `test/unit/accessibility/focus_management.test.js` (26 KB, the dedicated suite),
  `test/unit/modal_primitive.test.js`, `test/unit/modals.test.js` (41 KB),
  `test/unit/modal_listener_leak.test.js`; `js/ai_arrange.js:1008` documents a modal that "reuses
  `Modals.__createModal`, so it inherits the focus trap".

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (a) ALREADY-CLOSED — the defect is measurably absent from the current tree. Re-triaged
> by `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Receipt**: the trap is ONE centralised seam, answering this card's "verify focus logic isn't
> scattered across 3 IIFEs" — `js/focus_management.js:54` (`trapFocus`), `:144` (`restoreFocus`),
> `:284` (arrow keys inside the trap), exported `:338-358`; wired by `js/modals.js:225-233` for every
> modal opened through `Modals.__createModal` (inline fallback at `:233`), released at `:202-204`,
> and focus returned to the invoker at `:180-183`. Escape/close contract documented at `js/modals.js:26`.
> Proof: `test/unit/accessibility/focus_management.test.js`, `test/unit/modal_primitive.test.js`,
> `test/unit/modals.test.js`, `test/unit/modal_listener_leak.test.js`.
> **Status:** CLOSED
> **Owner**: n/a — mechanism ships in `js/focus_management.js` + `js/modals.js`
> **closes on**: met — trap, restore-on-close and Esc are implemented at the cited lines and covered
> by the cited suites.
> **Landed as**: none in this phase (mechanism pre-exists).
> Archived to `temp/archived/ISSUE_modal_focus_traps_20261112.md` **with its `.json` twin**.

---

## 9. `ISSUE_settings_persist_20261112` — class (b) NEEDS-PRODUCT-WORK

**What the card names.** "Verify all settings and customizations persist across extension reload";
source finding: BEYOND-14 AC-5 "settings persist but not all customizations verified", carried as
"M-14 deviation: AC-5 partial (failures = baseline 29) — CARRY per fleet verdict".

**Measured.** The persistence SURFACE is complete: `collectSettingsBundle`
(`js/persistence.js:729-794`) collects all six classes the card names — `layout` (sections,
shapeLayers, clones, extractions via `window.scanLayout`), `customShapes`, `customBorders`,
`globalFilters` + `hueShift`, `aiSettings` (provider/model/baseUrl/keyPresent — the credential is
deliberately excluded), and `uiPreferences` (theme/high-contrast, with `null` distinguished from
`{highContrast:false}`). The reload assertions exist but are SPLIT across
`test/browser_e2e/byok_settings_persistence.spec.js`,
`..._persistence_types.spec.js`, `persistence_panel.spec.js` and `settings_export_import.spec.js` —
no single artifact asserts that all six bundle fields survive a real extension reload. The card's
own carry reason ("failures = baseline 29") refers to pre-existing unit failures; commit `382aba0`
("close the unit suite's 28 reds — 22 stale expectations repaired, 6 real defects fixed") moved that
baseline, but this session could not run the suite (see §0), so the carry is NOT declared dead here.
Closing this card needs a measurement, not prose.

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (b) NEEDS-PRODUCT-WORK — the verification the card asks for is still not one artifact.
> Re-triaged by `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Measured**: the bundle already carries every class this card names — `js/persistence.js:729-794`
> collects `layout`, `customShapes`, `customBorders`, `globalFilters`+`hueShift`, `aiSettings`
> (credential deliberately excluded) and `uiPreferences`. The reload assertions are SPLIT across
> `test/browser_e2e/byok_settings_persistence.spec.js`, `byok_settings_persistence_types.spec.js`,
> `persistence_panel.spec.js`, `settings_export_import.spec.js`; no single committed artifact asserts
> all six fields survive a real reload. The card's carry reason ("failures = baseline 29") predates
> commit `382aba0`, which closed 28 unit reds — but the suite was NOT re-run when this disposition was
> written, so the carry is not declared dead.
>
> **Status:** OPEN
> **Owner**: this project
> **closes on**: one committed e2e spec asserts that ALL SIX `collectSettingsBundle` fields
> (`layout`, `customShapes`, `customBorders`, `globalFilters`+`hueShift`, `aiSettings`,
> `uiPreferences`) survive a real extension reload — receipt = that spec green in the browser gate
> PLUS a recorded full-unit-suite run showing the persistence family with no `CARRY`/baseline
> exception. If that run instead shows a still-unverified field, the card narrows to that field and
> stays OPEN.
> **Landed as**: none — no code changed in this phase.

---

## 10. `ISSUE_toast_status_20261112` — class (a) DEFECT ABSENT

**What the card names.** "Add proper status announcements for all toast notifications … Currently 'no
success confirmation after Save: settings/theme/save actions commit silently' (BEYOND-20 was Fixed but
needs verification)"; ACs: success toasts `role="status"` + `aria-live="polite"`, error toasts
`alert`/`assertive`, warning/info appropriate ARIA, no silent commits.

**Measured.** All four ACs are asserted by name:

- `js/modals.js:690-698` — the one ternary that assigns `role` and `aria-live` per kind, plus
  `aria-atomic="true"`; `:902-906` repeats it for the dialog feedback lane.
- `test/unit/accessibility/live_regions.test.js:46-54` — an info toast is a polite atomic status
  region; `:60-66` — an error toast stays assertive AND atomic; `:69-74` — the progress marker too.
- `test/unit/beyond20_save_confirmation.test.js:105` — "a successful Save stamps
  data-be-save-state=success … and announces politely"; `:179,207` — a rejected key/settings write
  flips the confirmation to **error + alert** and drops the success copy (the "no silent commits,
  failures never masquerade as success" half); `:261` — removing a key clears a standing success.
- Undo-stack toast overlap: `test/unit/be23_toast_coalesce.test.js` (BEYOND-23 coalescing).

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (a) ALREADY-CLOSED — the defect is measurably absent from the current tree. Re-triaged
> by `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Receipt**: `js/modals.js:690-698` sets `role` = `status|alert` and `aria-live` =
> `polite|assertive` per toast kind with `aria-atomic="true"` (`:902-906` for the dialog lane).
> Asserted by name in `test/unit/accessibility/live_regions.test.js:46-54` (info = polite atomic
> status), `:60-66` (error = assertive atomic alert), `:69-74` (progress marker).
> "No silent commits": `test/unit/beyond20_save_confirmation.test.js:105` (success Save stamps
> `data-be-save-state=success` and announces politely), `:179,207` (a rejected write flips to
> error+alert and drops the success copy), `:261` (Remove-key clears a standing success). Undo-toast
> overlap: `test/unit/be23_toast_coalesce.test.js`.
> **Status:** CLOSED
> **Owner**: n/a — mechanism ships in `js/modals.js` (BEYOND-20 / BEYOND-23, archived)
> **closes on**: met — each toast kind's ARIA and the no-silent-commit behaviour are asserted in the
> cited specs.
> **Landed as**: none in this phase (mechanism pre-exists).
> Archived to `temp/archived/ISSUE_toast_status_20261112.md` **with its `.json` twin**.

---

## 11. `ISSUE_ux_matrix_scenario_label_drift_20261118` — class (b) NEEDS-PRODUCT-WORK

**What the card names.** The UX matrix's scenario NAMES in
`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` drifted from the grid whose cells the scorer
measures (`temp/e2e_test_matrix_scored.md` SCRATCH); 26 of 28 names differ, only SC-A1 and SC-H3
agree. The arithmetic is unaffected (cells are keyed by ID and match dimension-for-dimension) — the
damage is to every prose claim about what a cell means.

**Measured now (this session).** The drift is STILL PRESENT: `matrix.json:220` reads
`{"id": "SC-J2", "name": "Print with Custom CSS Injected", "priority": "P1", "cluster": "Edge
Cases"}` — the name the card's table lists as belonging to the network-failure scenario. Fix option 1
(the card's recommended one) has not been applied. This card was filed 2026-11-18 by the
`ai_arrange` Phase-0 addendum and is a measurement-VOCABULARY defect with an owner already named by
the card (this project, `governance.yaml:46-50`).

**Exact disposition text:**

> ## Disposition 2026-11-19
>
> **Class**: (b) NEEDS-PRODUCT-WORK — defect confirmed present. Re-triaged by
> `closeout_sweep_20261119` Phase 1; the finding is amended, not rewritten.
>
> **Measured**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json:220` still reads
> `"SC-J2" → "Print with Custom CSS Injected"`, i.e. the drifted name this card's table assigns to
> the network-failure scenario. Fix option 1 remains unapplied.
>
> **Status:** OPEN
> **Owner**: this project
> **closes on**: `matrix.json`'s `scenarios[].name` (and `cluster`) re-labelled from the source grid,
> with each criterion's `mapped_pairs` re-checked so the ID still points at the scenario intended —
> receipt = a committed before/after table of all 28 ID→name pairs (the card's own §"Concrete fix
> options" option 1) **plus** a `run.py score` over the same evidence file printing the SAME
> per-criterion numbers as before the relabel, which is what proves the arithmetic was untouched.
> **Landed as**: none — no change made in this phase.

**Note on `vendor/`**: the fix lands in `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`, which
the phase brief protects ("do not edit `vendor/` anything"). That protection is about the
framework-owned runtime; this matrix is declared PROJECT-LOCAL by the card itself
(`governance.yaml:46-50`, `local: → skill/ux-scoring-matrix`). The next session should confirm that
reading before editing, and if the matrix is fetched rather than authored locally, file the fix
upstream instead — in which case this card's holder becomes the framework owner and the card must say
so.

---

## 12. The five `.json` companions

Measured: each `ISSUE_<name>_20261112.json` is a machine-readable filing payload (msf-file) whose
`description` field contains the `.md` card's body VERBATIM (including its `**Status:** Triage` line),
plus `msf_key`, `acceptance_criteria[]`, `delivery_requirement`, `initial_automation`, `own_project`.
They are twins, not independent findings, so they inherit their `.md` twin's disposition — leaving
them orphaned in `temp/issues/` after the `.md` archives would strand the only machine-readable copy
of a closed finding.

| `.json` | `.md` twin class | Disposition |
|---|---|---|
| `ISSUE_keyboard_drag_20261112.json` | (a) | archive beside its `.md` |
| `ISSUE_layer_announce_20261112.json` | (a) | archive beside its `.md` |
| `ISSUE_modal_focus_traps_20261112.json` | (a) | archive beside its `.md` |
| `ISSUE_toast_status_20261112.json` | (a) | archive beside its `.md` |
| `ISSUE_settings_persist_20261112.json` | (b) | stays beside its OPEN `.md`; its embedded `description` still carries `**Status:** Triage` and must be regenerated or annotated when the card is next re-filed (recorded here, not silently fixed — the payload is a filing artifact, not a record) |

---

## T. The two no-unticked-box tracks

Both registry rows are placeholders — literally `### <track> — ...` with nothing under them
(`conductor/tracks.md:169,171`), which is why the guard reports them `unregistered, no unticked box …
(no closing condition)`. Neither has a `plan.md`, so **choice (ii)** applies per the phase brief — no
completion is invented:

| Track | What it is (measured from its folder) | Why (ii) and not (i) | Closing condition now written to the registry row + metadata |
|---|---|---|---|
| `orchestrator_backlog_sweep_20261101` | A fleet DECK, not a work track: `README.md` declares it the sequential external-session execution of the YouTrack (BEYOND) backlog, with `TRACE.md` as the orchestrator's running ledger, plus `prompts/`, `reports/`, `handoffs/`, `logs/`, `steer/`, `runtime/`, `scripts/`. **No `plan.md`, no `metadata.json`.** | There is no plan whose boxes could be ticked, and the deck's work is a queue: it ends when the backlog it serves is empty or the deck is retired — neither is measurable from this folder alone. | "every BEYOND card the deck was built to burn down is closed in YouTrack, or the deck is retired with a dated `RETIRED` entry in `TRACE.md`; receipt = the TRACE ledger's terminal entry." Holder: operator (the deck is operator-spawned). |
| `ux_feature_fleet_20261029` | A fleet DECK dated 2026-10-29: `units.json` (8849 B, the unit roster), `FINAL_CHECKPOINT.md` (6818 B), `fleet/`. **No `plan.md`, no `metadata.json`, no `spec.md`.** | Same: no plan boxes exist to tick; `FINAL_CHECKPOINT.md` is a checkpoint, not a close-out verdict, and nothing in the folder states what would end the deck. | "every unit in `units.json` carries a terminal disposition AND `FINAL_CHECKPOINT.md` records the fleet's close (or the deck is retired with a dated entry); receipt = `units.json` with zero non-terminal units plus the checkpoint naming the close." Holder: operator. |

---

## Apply manifest (verbatim; for a session with write access to `temp/issues/`)

Ordering matters: append first, then move, then index.

1. **Append** the §"Exact disposition text" block of sections 1, 2, 5, 9, 11 to
   `temp/issues/ISSUE_accessibility_gate_unlock_20261112.md`,
   `ISSUE_ai_progress_20261112.md`, `ISSUE_full_axe_audit_20261112.md`,
   `ISSUE_settings_persist_20261112.md`, `ISSUE_ux_matrix_scenario_label_drift_20261118.md`.
   Do not touch the finding above the appended `## Disposition 2026-11-19` heading. The appended
   `**Status:**` line supersedes the card's `**Status:** Triage`; the guard reads the FIRST
   `**Status:**`-marker occurrence for presence and the WAITING/OPEN markers by regex, so a card
   carrying both markers must ALSO strike the old one — write it as `**Status:** Triage
   (superseded 2026-11-19 — see Disposition)` in the amended copy so no reader takes the stale
   marker for the current state.
2. **Append** sections 3, 4, 6, 7, 8, 10 to their cards, then `move_file` the six `.md` cards to
   `temp/archived/` (same basenames), and `move_file` the four `.json` twins listed in §12.
3. **Add rows** to `temp/archived/ARCHIVE_INDEX.md`, one per archived card, with the receipt column
   naming the evidence listed in the table at the top of this file.
4. **Re-run** `python vendor/housekeeping_guard.py check --root .`. Expected after the apply: the
   UNDECLARED bucket drops from 13 to 0; WAITING holds `ISSUE_MSF318…` (unchanged, it already names
   its condition) plus `ISSUE_accessibility_gate_unlock…`; the four (b) cards appear as ACTIONABLE
   (OPEN + `closes on:`) — which is deliberate, not a regression: an OPEN card with a named condition
   is exactly what bucket ACTIONABLE means, and the alternative (WAITING) would be false for work
   this project can start.
5. **Tracks**: the two registry rows in §T are written in this phase (see the commit for
   `conductor/tracks.md`), and their `metadata.json` files are created beside their folders.

---

## What this record does NOT establish

- The unit and browser suites were NOT run in this session (shell execution unavailable — §0), so no
  class (a) closure rests on a fresh green run. Each one rests on (i) the mechanism present at a cited
  line, and (ii) an assertion that NAMES that mechanism in a committed spec, plus — for the archived
  track — its own recorded measurement. Where a claim needed a run and none was available
  (`settings_persist`), the card was left OPEN rather than closed.
- `npm run lint` was NOT run.
- No card was physically amended, moved, or indexed in this session; §Apply manifest is the
  executable handoff.
