# Plan — sidebar_control_quality_20261116

**Source of truth for progress.** `[ ]` pending · `[~]` in-progress · `[x]` complete. Every
completed task flips here in the same session it completes.

**Goal**: `sidebar_control_quality` 83.33 → ≥ 90 (27/30 on the six mapped cells), by mechanisms
that REMOVE clicks from SC-B1/B2/B3/H1/I2, every movement probe-backed (AC-5).

**Basis docs (mandatory pre-implementation read, GATE)**: `spec.md` · `deliberation/` (Astra record
+ OSD artifacts) · predecessor `conductor/tracks/sidebar_controls_improvement_20261103/final_report.md`
(errata E-1..E-4 — the fabrication patterns to avoid) · `js/controls.js` (delivered seams) ·
`vendor/.reasonix/skills/ux-scoring-matrix/{matrix.json,run.py,SKILL.md}`.

## Phase 0 — Nomination + deliberation at creation [x]

- [x] OSD deliberation artifacts filed at creation (declared `"deliberation": "required"`): candidates M1/M2/M3, evaluation matrix (admissibility before utility), counterfactual ledger R1-R8
- [x] Codex Astra consultation (gpt-6-astra, effort=high, read-only): brief, raw stream `temp/scratch/astra_run1.jsonl`, record with dispositions `deliberation/astra_consultation_20261116.md`
- [x] Arithmetic verified against the matrix formula (27/30 = 90.0; minimal paths; gates/severity)
- [x] Track scaffolded: index.md, metadata.json, spec.md (AC-1..AC-5 falsifiable), plan.md; registered in conductor/tracks.md

## Phase 1 — Measurement (NOT build) [ ]

- [ ] Probe SC-B2 "Adjust Font Size": the real click path today; does it require repeated slider
      corrections and/or a separate Apply step? (M1 precondition — Astra's caveat adopted verbatim)
- [ ] Probe SC-I2 "Large Character Sheet": does the scenario as defined contain repeated
      per-section visibility operations? (M2 precondition; if NO → M3 is the committed substitute)
- [ ] Probe SC-B1 "Toggle Section Visibility": how many interactions beyond the toggle itself does
      the current path require (folded group open, section select, sidebar row navigation)?
- [ ] Probe SC-H1 and re-confirm SC-B3.time context (reserve mechanism M4's measurement surface)
- [ ] File honest baseline grids + raw traces in this track folder; score through `run.py`
      (expect 83.33 reproduced; any deviation investigated BEFORE building)
- [ ] Verify Astra's proposed integration surfaces against the real `js/controls.js` (Astra's own
      reads were policy-blocked; its surfaces are hypotheses until verified here)

## Phase 2 — Build the committed set [ ]

- [ ] M1: exact font-size entry beside the live slider, two-way sync, live sheet update, undo
      coalesced to one operation (only if the B2 probe confirmed repeated corrections/Apply)
- [ ] Second mechanism per the Phase 1 I2 probe: M2 bulk visibility (Hide/Show/Only-show matching
      + affected count + one labelled filter reset) OR M3 direct section-visibility toggle on the
      sheet (labelled, aria-pressed, routed through the existing visibility handler, editor-only
      placeholder + explicit restoration path, print CSS excludes the affordance)
- [ ] New certificates for every shipped mechanism (test/unit/), extending — never weakening — the
      existing 64/38/8 certs
- [ ] Cumulative approach review at every fix iteration (Muse-First protocol): all approaches tried
      so far with measured results, asked why they failed, BEFORE the next attempt

## Phase 3 — Certificates + guards [ ]

- [ ] controls_panel 64 / properties_panel 38 / sidebar_grouping 8 green on the delivered tree
- [ ] Full unit suite: failing set unchanged vs the 2026-11-16 baseline (2439/30, environmental
      band enumerated in the predecessor's `phase3_full_suite_addendum_20261116.txt`); zero new
      track-attributable failures
- [ ] `npm run lint` clean; injected-scope collision guard, dead-exports tripod, scripts hygiene,
      smoke — all green (AC-4)

## Phase 4 — Consultant verification (REAL artifacts only) [ ]

- [ ] Named, dated consultant verification of the delivered tree; every claim falsifiable; every
      artifact filed in this track folder. The predecessor's E-4 (consultant files claimed, never
      existed) is the standing warning: no consultant line without its artifact

## Phase 5 — Honest score + seal + close-out [ ]

- [ ] Score through `run.py` over a probed grid of the UNCHANGED scenario definitions; all six
      mapped cells + three gates re-measured (regression guard); raw traces filed
- [ ] If ≥ 90: seal criteria (`python vendor/housekeeping_guard.py seal --track
      sidebar_control_quality_20261116`), close-out, registry update, archive per convention
- [ ] If < 90: close honestly as `closed-ac1-unmet-<measured>` with the residual named and the next
      mechanism named (M4 reserve, or a new cluster) — NEVER adjust a grid to reach the number
- [ ] ROADMAP.md check (only if a root ROADMAP.md exists and lists this criterion)

## Dispositions log (cumulative approach review record)

- 2026-11-16 creation: Astra's six mechanisms dispositioned (1-3 adopted conditionally, 4 deferred,
  5 held, 6 rejected; shortcuts/drag/double-click/color-picker rejected with reasons) —
  `deliberation/astra_consultation_20261116.md`
- 2026-11-16 creation: OSD committed M1 + (M2|M3 by I2 probe); M4 reserve; R1-R8 rejections with
  recall conditions — `deliberation/evaluation_matrix.md`, `deliberation/counterfactual_ledger.md`
