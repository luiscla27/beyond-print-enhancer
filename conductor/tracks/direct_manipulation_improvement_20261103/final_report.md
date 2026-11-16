# Final report — direct_manipulation_improvement_20261103

**Track**: Direct Manipulation improvement (raise the criterion from 80 → 90+ on the UX scoring matrix)
**Run**: 2026-11-15, branch `master_nov04`, ceo-mission chain (single writer, measured acceptance)
**Sealed**: 2026-11-15T12:56:24Z — AC-1 `5bc8189d881a` · AC-2 `c02c760a20c0` · AC-3 `985cb91a0e29` · AC-4 `e62e14d43861`

## Headline, stated first because it is the honest one

**AC-1 is UNMET.** The Direct Manipulation criterion is at a measured **85.71 raw / 77.71 penalized**,
not ≥ 90. What this track delivered is real and it moved the criterion (83 → 85.71 short of the
penalty load), but Cluster B alone is **arithmetically incapable** of reaching 90: on the matrix's
seven mapped cells 90 requires ≥ 31.5/35, and this phase legitimately earns 30/35.

No score claim was manufactured to hide that. The one place a bigger claim existed — a hand-edited
`direct_manipulation: 91` in `temp/ux_matrix/evidence_current.json` dated 2026-11-05 — was
**voided and reverted** this session, because it reached the scorer through `run.py`'s
`criterion_ratings` echo fallback (`run.py:102-110`), which is a circular path and not a measurement.

> **PHASE 1 BIS UPDATE (2026-11-15, post-seal)**: AC-1 is now **MET** — the recall lane executed
> below. See the "Phase 1 bis — Candidate A recall (outcome)" section at the end of this report for
> the bis delivery, the measured 91.43, and the corrected close-out verdict. The body above/below
> records the pre-bis state as sealed and is kept verbatim as history.

## What was delivered

`js/dnd.js` (+178 lines), inside the existing pointer drag engine, no new module:

- **Drop-zone indicator** (`#be-drop-zone-indicator`): an overlay pinned to the candidate target
  section. GOLD `rgba(198,161,91,0.15)` + 2px SOLID gold border when the drop is valid; RED
  `rgba(198,74,74,0.15)` + 2px DASHED red border when the dragged ghost leaves the layout container's
  bounds.
- **Ghost verdict**: the dragged ghost carries the same gold/red border plus a matching glow, so the
  thing under the user's hand answers "can I drop here?".
- **Snap-to-slot**: `finalizeDrop()` animates the wrapper onto its snapped 16px slot with a 120ms
  ease-out left/top transition, then strips it so later manipulations are unaffected.
- **Clean teardown**: the indicator is removed on BOTH `pointerup` and `pointercancel`.
- **A real bug found and fixed**: `updateDropTargetFeedback` computed the ghost center from
  `ghostRect.width/height`, which the rect literal never carried → `NaN` → no sibling ever matched →
  **every** drop took the invalid red branch, so the gold valid path was dead code until this phase's
  tests existed.

## Measured evidence (every verdict is a command's output)

| Gate | Command | Measured |
|---|---|---|
| New capability (unit) | `npx mocha test/unit/dnd_drop_targeting.test.js` | **9 passing** |
| New capability (end-to-end, real demo sheet + unpacked MV3 extension) | `npx mocha test/browser_e2e/drop_targeting.spec.js` | **3 passing** |
| AC-2 certificates | `npx mocha test/unit/dnd.test.js test/unit/encapsulation_debt/controls_panel.test.js` | **97 passing** (33 + 63 + extras) |
| AC-3 full suite | `npm test` | **2430 passing / 30 failing** |
| AC-3 baseline (product change stashed) | `npm test` | **2421 / 30** — identical failure set ⇒ 0 new failures |
| AC-3 re-runs of the same tree | `npm test` | 2429 / 31 and 2427 / 33 — the suite's documented flake band (jsdom "boot.js did not load" + e2e timeout flip run-to-run); no DnD test appears in any failing list |
| AC-3 lint | `npm run lint` | clean (eslint + 40/40 border-SVG + `SCRIPTS HYGIENE OK`) |
| AC-4 guards | injected-scope · dead-exports · scripts-hygiene · smoke | 5 passing · 409 checked / 0 violations · 31 passing · 11/11 |
| Guard | `python vendor/housekeeping_guard.py check` | **exit 0** (after the basis-tie repair below) |

## Gates that were run, not assumed

- **GATE 3 frontier review** (`phase1_execution_review.md`, provider `muse`): AC-1 UNMET but honestly
  reported; AC-2/3/4 MET; spec intent MET as scoped. It explicitly refused a larger lift: *"Larger lift
  is NOT defensible from evidence."*
- **Three consultants**, each running the phase's own verification path
  (`phase1_consultant_verification_intent-and-mission.md`,
  `…_preparation-for-further-phases.md`, `…_alignment-with-declared-patterns.md`): **3/3 PASS**.
- **Mandatory visual charter** (the phase touched pixels): **PASS** on all three frames —
  `phase1_visual_charter.md`. It FAILED its first two captures and was right to: the gold frame had the
  indicator below the viewport fold and the red frame had the pointer 5000px off-screen. The third
  capture put every asserted state on screen with measured bounding boxes.
- **Consultant 3's finding, accepted and fixed in-session**: the new unit suite had been put in a new
  `test/unit/dnd/` directory while every other DnD suite is a flat `test/unit/dnd_*.test.js` file →
  moved to `test/unit/dnd_drop_targeting.test.js`.

## The score, derived honestly

`temp/ux_matrix/evidence_phase1_droptargeting.json` supplies the criterion's seven mapped cells as
`scenario_scores` (so the scorer computes, not echoes). Six cells are CARRIED VERBATIM from the
2026-10-26/27 scored matrix; exactly ONE is lifted:

- `SC-C3.visual_feedback` **4 → 5** — the matrix asks "Quality of live preview / confirmation", and the
  drag now answers it continuously and unambiguously (gold/red indicator + ghost border, asserted in
  pixels).

Cells deliberately NOT lifted, each with a reason that survives challenge: `SC-C3.time_efficiency`
(no gesture step saved), `SC-C3.reliability` (zero-release-jump already held), `SC-C1.*` (not measured by
this instrument), `SC-E1.*` (upload path untouched).

`4,5,4,4,5,4,4` → 30/35 → mean 4.2857 → **85.71 raw**; standing severity load (1 major, 2 minor = −8)
→ **77.71 penalized**. 90 needs mean ≥ 4.5 (≥ 31.5/35).

## Named limitations

1. **One provider.** All three text charters answered `provider=muse`; the protocol asks for two distinct
   providers when reachable, so one seat effectively cast several votes. Recorded, not glossed.
2. **Selection-bias risk in the single lift.** `SC-C3.visual_feedback` is the one cell that moved, and it
   is the one the new capability targets. The frontier reviewer judged it EARNED (the state changed from
   absent to continuous), but a reader should know the lift is exactly the cell the phase aimed at.
3. **Pre-existing defects this track did NOT fix** (all measured and unrelated): 30 full-suite failures
   (input-budget F8, vendored-overlay layout expectations, jsdom boot in Border Asset / Sidebar Styles,
   ui_ornament AC-3, z-index AC-5 F-6, e2e extraction timeout), and
   `test/browser_e2e/drag_glow_layers.spec.js` failing on "the handle exists to be revealed" — which
   fails IDENTICALLY with `js/dnd.js` stashed, so it is not a Cluster B regression but a live defect in
   the nine-dot drag-handle reveal path that no track owns.

## What a next session should do (the live lane, not a dead end)

The OSD's Candidate-A recall condition is now live on BOTH conjuncts — B alone did not reach 90, and
initiation threshold remains the named residual gap:

> "adopt A only if (a) a Drop Targeting Phase 1 implementation reaches ≥ 90 on UX scoring matrix
> without initiation threshold, AND (b) a re-certification still names initiation threshold as a
> residual gap." — `deliberation/counterfactual_ledger.md` C1

Condition (a) failed, so A is recallable. Cluster A (drag initiation threshold) plausibly lifts
`SC-C1.reliability` and `SC-C3.reliability` from 4 → 5 (32/35 = 91.4 raw), which is the only remaining
in-scope path to AC-1. The track stays IN-FLIGHT for exactly that reason, and `conductor/tracks.md`
says so.

**AC-1 is UNMET. The mechanism, the certificates, the guards and the visual states are delivered and
measured.**

## Phase 1 bis — Candidate A recall (outcome)

The recall condition recorded above failed on conjunct (a) and therefore fired. The lane executed
as **Phase 1 bis** (see `phase1bis_initiation_threshold.md` and the plan's Phase 1 bis section for
the full record). Outcome:

- **Delivered** (`js/dnd.js`, commit `260938d`): `DRAG_THRESHOLD` 4 → 8 px; `.be-drag-armed`
  cursor marker (grabbing) for the whole below-threshold press window, `body`-prefixed
  `!important` rule that beats the over-broad lock rule at `js/print_styles.js:1070` (a measured
  dead-affordance defect, found by the browser spec asserting the computed cursor); handover to
  dragging at 8px; disarm on every exit path. 6 new unit + 3 new browser cases
  (`test/browser_e2e/initiation_threshold.spec.js`, wired as `npm run test:e2e:initiation`).
- **Measured**: `npm run test:e2e:initiation` **3/3** (click band never commits, 8px+ commits,
  pointercancel disarms — on the real demo sheet); `npm test` 2436 / 31 (baseline 2430/30 + 6 new
  cases, failing set byte-identical to the recorded flake band, zero DnD cases in it); Cluster B
  e2e 3/3; lint clean; smoke 11/11; dead-exports 0/409.
- **AC-1 re-measured MET**: `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score
  --evidence temp/ux_matrix/evidence_phase1bis_initiation.json` → **direct_manipulation 91.43 ≥ 90**
  (raw = penalized, severity 0/0/0). Exactly the two declared cell lifts (SC-C1.reliability,
  SC-C3.reliability 4 → 5), continuity-diffed against `evidence_phase1_droptargeting.json`.
- **Close-out verdict (supersedes the headline above)**: **ALL FOUR ACs MET.** AC-2/3/4 as sealed
  plus AC-1 via the bis. Registry row flipped to `[x] COMPLETE 2026-11-15` (commit `f1cbc6b`).
