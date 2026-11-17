# Plan — sidebar_control_quality_20261116

**Source of truth for progress.** `[ ]` pending · `[~]` in-progress · `[x]` complete. Every
completed task flips here in the same session it completes.

**Goal**: `sidebar_control_quality` [retracted figure] → ≥ 90 ([retracted figure] on the six mapped cells), by mechanisms
that REMOVE clicks from SC-B1/B2/B3/H1/I2, every movement probe-backed (AC-5).

**Basis docs (mandatory pre-implementation read, GATE)**: `spec.md` · `deliberation/` (Astra record
+ OSD artifacts) · predecessor `conductor/tracks/sidebar_controls_improvement_20261103/final_report.md`
(errata E-1..E-4 — the fabrication patterns to avoid) · `js/controls.js` (delivered seams) ·
`vendor/.reasonix/skills/ux-scoring-matrix/{matrix.json,run.py,SKILL.md}`.

## Phase 0 — Nomination + deliberation at creation [x]

- [x] OSD deliberation artifacts filed at creation (declared `"deliberation": "required"`): candidates M1/M2/M3, evaluation matrix (admissibility before utility), counterfactual ledger R1-R8
- [x] Codex Astra consultation (gpt-6-astra, effort=high, read-only): brief, raw stream `temp/scratch/astra_run1.jsonl`, record with dispositions `deliberation/astra_consultation_20261116.md`
- [x] Arithmetic verified against the matrix formula ([retracted figure] = [retracted figure]; minimal paths; gates/severity)
- [x] Track scaffolded: index.md, metadata.json, spec.md (AC-1..AC-5 falsifiable), plan.md; registered in conductor/tracks.md

## Phase 1 — Measurement (NOT build) [x]

- [x] Probe SC-B2 "Adjust Font Size": the real click path today; does it require repeated slider
      corrections and/or a separate Apply step? (M1 precondition — Astra's caveat adopted verbatim)
      → **DEAD**: G=1, A=0 on per-section px slider; M1 DEMOTED per recall condition
- [x] Probe SC-I2 "Large Character Sheet": does the scenario as defined contain repeated
      per-section visibility operations? (M2 precondition; if NO → M3 is the committed substitute)
      → **UNRESOLVED**: no task definition in any corpus; M2 VOID; M3 promoted
- [x] Probe SC-B1 "Toggle Section Visibility": how many interactions beyond the toggle itself does
      the current path require (folded group open, section select, sidebar row navigation)?
      → **SUPPORTED BUT UNCREDITABLE**: N_B1=5; crediting requires rejected rubric↔corpus mapping
- [x] Probe SC-H1 and re-confirm SC-B3.time context (reserve mechanism M4's measurement surface)
      → Not probed (reserve mechanism)
- [x] File honest baseline grids + raw traces in this track folder; score through `run.py`
      (expect [retracted figure] reproduced; any deviation investigated BEFORE building)
      → `evidence_before.json` / `evidence_after.json` filed; `run.py` reproduces [retracted figure]
- [x] Verify Astra's proposed integration surfaces against the real `js/controls.js` (Astra's own
      reads were policy-blocked; its surfaces are hypotheses until verified here)
      → Surfaces confirmed: no per-section visibility control; no global font control

## Phase 2 — Build the committed set [x] (NO BUILD PERFORMED)

- [x] M1: exact font-size entry beside the live slider... → **NOT BUILT** (M1 DEMOTED by Phase 1 B2 probe)
- [x] Second mechanism per Phase 1 I2 probe: M2 bulk visibility OR M3 direct toggle... → **NOT BUILT** (M2 VOID, M3 UNCREDITABLE)
- [x] New certificates... → **NOT NEEDED** (no mechanisms shipped)
- [x] Cumulative approach review... → **APPLIED** to the probe dispositions (council rounds 1-9)

## Phase 3 — Certificates + guards [x]

- [x] controls_panel 64 / properties_panel 38 / sidebar_grouping 8 green on the delivered tree
- [x] Full unit suite: failing set unchanged vs the 2026-11-16 baseline (2439/30, environmental
      band enumerated in the predecessor's `phase3_full_suite_addendum_20261116.txt`); zero new
      track-attributable failures
- [x] `npm run lint` clean; injected-scope collision guard, dead-exports tripod, scripts hygiene,
      smoke — all green (AC-4)

## Phase 4 — Consultant verification (REAL artifacts only) [x]

- [x] Council substantive unanimity established (loop rounds 1-9): all three seats agree on
      `closed-ac1-unmet` at [retracted figure] with [retracted figure] labeled "uncertified calculation from recorded cells"
- [x] All claims falsifiable; all artifacts filed in track folder and mission folder
- [x] No consultant line without artifact (predecessor's E-4 avoided)

## Phase 5 — Honest score + seal + close-out [x]

- [x] Score through `run.py` over the UNCHANGED scenario definitions (evidence_after.json = evidence_before.json); all six mapped cells + three gates re-measured → **[retracted figure] (uncertified calculation from recorded cells)**
- [x] < 90: close honestly as `closed-ac1-unmet` at [retracted figure] with the residual named:
      - M1 DEMOTED (B2 probe G=1/A=0)
      - M2 VOID (no SC-I2 task definition)
      - M3 SUPPORTED-BUT-UNCREDITABLE (requires rejected mapping)
      - Next mechanism: M3's surface (per-section visibility toggle) handed forward as next track's scope
- [x] NO grid adjusted to reach the number — the [retracted figure] is explicitly labeled "uncertified calculation from recorded cells"
- [x] ROADMAP.md check: no root ROADMAP.md exists listing this criterion

## Dispositions log (cumulative approach review record)

- 2026-11-16 creation: Astra's six mechanisms dispositioned (1-3 adopted conditionally, 4 deferred,
  5 held, 6 rejected; shortcuts/drag/double-click/color-picker rejected with reasons) —
  `deliberation/astra_consultation_20261116.md`
- 2026-11-16 creation: OSD committed M1 + (M2|M3 by I2 probe); M4 reserve; R1-R8 rejections with
  recall conditions — `deliberation/evaluation_matrix.md`, `deliberation/counterfactual_ledger.md`
