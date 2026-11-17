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

## Phase 2: Implementation (Candidate A: Shape Orchestration)
- [ ] Create new standalone module `js/shape_orchestration.js`
- [ ] Define `window.Shapes` seam with call-time resolution pattern
- [ ] Update `js/main.js` to delegate to `window.Shapes` via seam
- [ ] Update `debt_harness.js` to boot `shape_orchestration.js` in correct extension order
- [ ] Add concrete DOM-outcome unit test(s) in `test/unit/encapsulation_debt/shape_orchestration.test.js`

## Phase 3: Guard Verification
- [ ] Run `npx mocha --recursive test/unit --timeout 30000` — all guards green
- [ ] Run `npm run lint` — clean
- [ ] Run `python vendor/housekeeping_guard.py check` — no new debt
- [ ] Verify `git status -- js/` shows only intended changes

## Phase 4: Criteria Seal & Close
- [ ] Run `python vendor/housekeeping_guard.py seal --track refactor_main_js_monolith_20261117`
- [ ] Update `conductor/tracks.md` with track entry
- [ ] Final commit (local only, never push)