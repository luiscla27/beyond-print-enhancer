# Plan: refactor_main_js_monolith_20261117

## Phase 0: OSD Deliberation (COMPLETE)
- [x] Source analysis exists: `conductor/refactor_analysis_20261101.md`
- [x] Single dominant next surface identified: `js/main.js` monolith
- [x] Pattern established by range: `border_refine.js` / `persistence.js` / `undo.js` / `recovery_ui.js` / `layer_manager.js`
- [x] Deliberation required (`metadata.json` declares `"deliberation": "required"`) — created `deliberation/` with candidates

## Phase 1: Candidate Deliberation (COMPLETE)
- [x] Create `deliberation/candidate_A_shape_orchestration.md` — extract shape orchestration cluster ✅ SELECTED
- [x] Create `deliberation/candidate_B_modal_orchestration.md` — extract modal orchestration cluster (Phase 2)
- [x] Create `deliberation/candidate_C_boot_restore.md` — extract boot/restore plumbing (REJECTED)
- [x] Create `deliberation/candidate_D_section_persistence.md` — extract section persistence (DEFERRED)
- [x] Create `deliberation/candidate_E_ui_orchestration.md` — mixed utilities (REJECTED - grab-bag)
- [x] Create `deliberation/evaluation_matrix.md` — filter candidates through AC-1..AC-4 before ranking
- [x] Create `deliberation/counterfactual_ledger.md` — every rejection with requirement failed + recall condition

## Phase 2: Implementation (Candidate A: Shape Orchestration) (COMPLETE — commit 1bcfa16 + follow-up harness/guard commits)
- [x] Create new standalone module `js/shape_orchestration.js`
- [x] Define `window.Shapes` seam with call-time resolution pattern
- [x] Update `js/main.js` to delegate to `window.Shapes` via seam
- [x] Update `debt_harness.js` to boot `shape_orchestration.js` in correct extension order
- [x] Add concrete DOM-outcome unit test(s) in `test/unit/encapsulation_debt/shape_orchestration.test.js`
- [x] Follow-up (same track, deferred at 1bcfa16 by its own message): the 62 bespoke harnesses that eval js/main.js now boot js/shape_orchestration.js immediately before it (production order from js/background.js), and the mutation-tag inventory's `rotate` classification is restored (plain `window.MUTATION_CLASSES.ROTATE` reference in the module)

## Phase 3: Guard Verification (COMPLETE 2026-11-17)
- [x] Run `npx mocha --recursive test/unit --timeout 30000` — all guards green: 2450 passing / 28 failing, where the 28 are exactly the pre-existing base set (measured at 8bf55cb in temp/scratch/baseline_head: 2387/31; the 3 extraction-attributable failures — AC-1/AC-2 boot seam, AC-5 z-index table, AC-2 layer-4 file_count — are fixed by this phase's guard-table updates; the rest are pre-existing environment/telemetry failures, stash-proven at HEAD without these changes)
- [x] Run `npm run lint` — clean (eslint js/ test/ scripts/ 0 violations; border-SVG injection guard 41/41; scripts hygiene OK)
- [x] Run `python vendor/housekeeping_guard.py check` — no new debt (root half OK exit 0; the `--root vendor` half is the known F-4 layout blindness filed upstream — this project keeps its declaration at the root, so the root half is the binding gate)
- [x] Verify `git status -- js/` shows only intended changes (js/shape_orchestration.js classification fix; js/main.js, js/background.js, js/boot.js untouched by this follow-up)

## Phase 4: Criteria Seal & Close (COMPLETE 2026-11-17)
- [x] Run `python vendor/housekeeping_guard.py seal --track refactor_main_js_monolith_20261117` — SEALED, 5 criteria, digests unchanged from the creation seal (#1=c2bb5a9da26c, #2=461a9331a3ea, #3=73bc5f1b7408, #4=7692b1081d99, #5=c5fa17c493b1); the re-seal after the guard-table amendments wrote the same digests, proving no criterion text moved
- [x] Update `conductor/tracks.md` with track entry — row added under the 2026-11-17 close-out (separate from the pre-existing uncommitted ai_arrange phase0 flip hunk, which is not this track's)
- [x] Final commit (local only, never push) — the follow-up commit carrying the 62 harness patches, the three guard-table updates, the `MUTATION_CLASSES.ROTATE` classification fix, this plan close-out and the registry row