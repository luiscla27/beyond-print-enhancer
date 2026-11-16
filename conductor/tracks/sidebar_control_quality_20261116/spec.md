# Spec — sidebar_control_quality_20261116

**Track ID**: `sidebar_control_quality_20261116` · **Created**: 2026-11-16 · **Owner**: agent session (this session)
**Supersedes nothing; closes the named follow-on of** `sidebar_controls_improvement_20261103` (sealed 2026-11-16 as `closed-ac1-unmet`, AC-1 measured 83.33 NOT MET).

## Goal

Raise the **Sidebar Control Quality** criterion rating from **83.33 → ≥ 90** on the UX scoring matrix by a mechanism that REMOVES clicks from the five sidebar flows the criterion's six mapped cells measure — while keeping every existing certificate and guard discipline green.

## Why this track exists (the gap is a mechanism gap, not a grid ceiling)

The sealed predecessor delivered real product work (progressive disclosure + logical grouping, `f55d110`) but its honest close-out measured `sidebar_control_quality` **unchanged at 83.33**: progressive disclosure adds a click for every row it hides and removes none; grouping is visual. The predecessor's own registry entry names this follow-on as the unmet work item. Unlike `accessibility_rescore_20261112` (whose 85.00 was a matrix maximal case), this criterion's six mapped cells are click/time cells that a click-removing mechanism can move:

- SC-B1 "Toggle Section Visibility" — `click_interaction_count` = 4 (and `visual_feedback` = 5, capped)
- SC-B1 `visual_feedback` = 5 (capped, no headroom)
- SC-B2 "Adjust Font Size" — `click_interaction_count` = **3** (worst mapped cell; SC-B2 `accessibility` is also 2)
- SC-B3 "Change Paper Size / Margins" — `time_efficiency` = 5 (capped, no headroom)
- SC-H1 "Print Preview Matches Output" — `click_interaction_count` = 4
- SC-I2 "Large Character Sheet (100+ sections)" — `click_interaction_count` = 4

**Target arithmetic (verified against `matrix.json`'s formula `mean(mapped)*20 - gate_caps - severity_penalties`):** baseline 25/30 = 83.33. **27/30 = 90.0 exactly** — reached by SC-B2.click 3→4 PLUS one of {B1, H1, I2}.click 4→5, or by SC-B2.click 3→5 alone. All four click cells at 5 = 100. Gates currently 1.0/true/true (no cap), severity 0. AC-1's probe must re-measure ALL SIX cells plus the three gates (regression guard), never a single claimed number.

## Consultant input (codex Astra, gpt-6-astra, effort=high, read-only, 2026-11-16)

Full record with per-mechanism dispositions: `deliberation/astra_consultation_20261116.md`. Raw stream `temp/scratch/astra_run1.jsonl`. Astra's ranked mechanisms (its own caveats preserved):

1. **Exact font-size entry paired with a live slider** — targets SC-B2.click. Conditional: only if the B2 baseline probe shows repeated slider corrections today.
2. **Bulk visibility actions with explicit scope** ("Hide matching"/"Show matching"/"Only show matching" + one labelled filter reset, affected-count display) — targets SC-I2.click. Conditional: only if I2's scenario actually contains repeated section operations.
3. **Direct section-visibility toggle on the sheet** (labelled print-visibility button per section header, routed through the sidebar's existing state handler) — targets SC-B1.click; Astra's named substitute if mechanism 2's precondition fails.
4. Persistent print-layout feedback during adjustments — targets SC-H1.click; DEFERRED (highest effort, preview/output divergence risk).
5. Remember explicit choices — HOLD (no credit for cold-start; re-probe before crediting).
6. Paper/margin presets — REJECTED for this criterion (B3.time already 5; zero headroom). Also rejected: keyboard shortcuts as the primary fix, drag-vs-numeric, double-click/double-toggle (two activations ≠ one-click shortcut), color-picker affordance (no mapped scenario exercises it).

Astra's measurement contract (adopted verbatim as this track's evidence rule): unchanged scenario goals and rubric thresholds; identical fixtures/settings/viewport/starting tray state; retain recordings, raw action traces, final-state assertions, errors, timing; count disclosure/selection/correction/confirmation actions; report keyboard and dragging separately; re-run all six cells before recomputing the criterion. Astra's named biggest risk — crediting an expected mechanism without demonstrating the unchanged scenario crosses the rubric threshold — is the exact fabrication mode this repo voided twice (2026-11-15 direct_manipulation, 2026-11-16 sidebar 92).

## Scope

- **In scope**: the five sidebar flows above; mechanisms that remove clicks/interactions from them; their certificates and probes; honest evidence grids scored through `run.py`.
- **Out of scope**: `sidebar_information_architecture` (moved 80→84 by the predecessor; not this criterion), print fidelity, the vendored runtime, `temp/` store surgery beyond honest evidence filing, any change to the sealed predecessor's record.

## Audit Evidence

- UX matrix criterion definition + six mapped pairs: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json` (`sidebar_control_quality`, weight 8%, anchor 75)
- Honest baseline grid (all six cells verbatim, 0 diffs vs the 27-scenario carry): `conductor/tracks/sidebar_controls_improvement_20261103/evidence_sidebar_control_quality_unchanged.json` → `run.py score` receipt **83.33**
- IA movement grid (the predecessor's real effect): `conductor/tracks/sidebar_controls_improvement_20261103/evidence_sidebar_information_architecture.json` → 84.00
- Predecessor honest close-out + errata: `conductor/tracks/sidebar_controls_improvement_20261103/final_report.md` (E-1..E-4), registry entry keep-live line naming this follow-on
- Astra consultation: `deliberation/astra_consultation_20261116.md` (mechanisms, arithmetic correction, measurement contract, named risk)
- OSD deliberation for the mechanism-set decision: `deliberation/` (candidates M1/M2/M3 + evaluation matrix + counterfactual ledger)
- Existing certificates the mechanisms must not break: `test/unit/encapsulation_debt/controls_panel.test.js` (64 cases), `test/unit/encapsulation_debt/properties_panel.test.js` (38), `test/unit/sidebar_grouping.test.js` (8)
- No prior audit of the five flows' actual click paths exists → **Phase 1 is a measurement phase (baseline probes) before any build**; this is stated here so the gap is documented, not papered over.

## Acceptance Criteria

- [AC-1] `sidebar_control_quality` ≥ 90 on the UX scoring matrix, measured by `python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence <grid>` over a grid whose six mapped cells come from a real probe of the UNCHANGED scenario definitions (SC-B1/B2/B3/H1/I2), with all six cells + three gates re-measured (regression guard), filed in this track folder. Fail condition: any claimed cell lift without a probe artifact behind it, or any of the other five mapped cells regressing.
- [AC-2] Existing certificates stay green — `controls_panel` (64), `properties_panel` (38), `sidebar_grouping` (8). Fail condition: any case failing on the delivered tree.
- [AC-3] No regressions — full unit suite failing set unchanged from the 2026-11-16 measured baseline (2439 passing / 30 pre-existing environmental failures, enumerated in the predecessor's `phase3_full_suite_addendum_20261116.txt`), `npm run lint` clean. Fail condition: a new failing case attributable to this track, or a lint error.
- [AC-4] Guard disciplines green on the delivered tree — injected-scope collision, dead-exports tripod, scripts hygiene, smoke. Fail condition: any discipline red.
- [AC-5] Every claimed mechanism→cell movement carries a falsifiable probe record (before/after action traces on identical fixtures, identical starting tray state) filed in this track folder; the evidence rule of `deliberation/astra_consultation_20261116.md` (Astra's measurement contract) is followed. Fail condition: a rating change asserted without a trace, or a scenario definition altered to favor the implementation.

## Handoff Instructions for Fresh Session

1. **Read**: this spec + `deliberation/` (Astra record + OSD artifacts) + the predecessor's `final_report.md` errata (the fabrication patterns to avoid) + `js/controls.js` (the delivered disclosure/grouping seams) + `vendor/.reasonix/skills/ux-scoring-matrix/{matrix.json,run.py,SKILL.md}`.
2. **Phase 1 is measurement, not build**: probe the five flows' actual click paths against the unchanged scenario definitions; establish which of Astra's preconditions hold (does B2 require repeated slider corrections today? does I2 contain repeated section operations?).
3. **Phase 2**: build the mechanism set the OSD deliberation nominates (expected: mechanisms 1+2, or 1+3 if mechanism 2's precondition fails — Astra's minimal plausible set reaches exactly 27/30 = 90).
4. **Phase 3**: certificates + guards + full suite per AC-2/AC-3/AC-4.
5. **Phase 4**: consultant verification of the delivered tree (real artifacts, named consultants, falsifiable claims — the predecessor's E-4 retraction is the standing warning).
6. **Phase 5**: honest score via `run.py`, seal criteria, close-out. If the measured result is < 90, close honestly as `closed-ac1-unmet` with the residual named — never adjust a grid to reach the number.
