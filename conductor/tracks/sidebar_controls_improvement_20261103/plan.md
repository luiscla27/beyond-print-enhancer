# Plan — sidebar_controls_improvement_20261103

**Track ID**: `sidebar_controls_improvement_20261103`

## Phase Checklist

- [x] **Phase 0** — Nomination (OSD)
  - [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
  - [x] Record decision in `phase0_nomination.md`
  - [x] Update `metadata.json` phase0.status = "complete"

**Phase 0 Result (2026-11-15)**: Candidate A — **Control density / progressive disclosure cluster** adopted (4.0/5 weighted score). Collapse advanced controls behind "More" or accordion; reduce initial cognitive load; show primary actions by default. Candidate B (Logical grouping) rejected (3.2/5) — recall condition recorded in `counterfactual_ledger.md`.

- [x] **Phase 1** — Improvement Implementation
  - [x] Implement nominated cluster (extend window.Controls with progressive disclosure)
  - [x] Update `js/background.js` injection order if new module (no change needed — controls.js already injected)
  - [x] Mirror in `test/unit/encapsulation_debt/debt_harness.js` (auto-mirrored)
  - [x] Write `phase1_extraction.md` with product changes
  - [x] Run phase test + combined gate (controls_panel.test.js 63/63 ✅, properties_panel.test.js 38/38 ✅)
  - [x] All guard disciplines pass: injected_scope_collision (5/5), dead_exports (9/9), scripts_hygiene (26/26), lint clean, smoke (11/11)

**Phase 1 Result (2026-11-15)**: Candidate A (Progressive Disclosure) implemented.
- **Mechanism**: "More" toggle in LAYOUT and OUTPUT trays collapses advanced controls.
- **Primary (always visible)**: Load, Reset to Default, Manage Clones, Print, Print settings, High Contrast, Save to Browser, Save to PC, Undo.
- **Advanced (hidden behind "More")**: Add Shape, Manage Compact, AI Arrange, AI Settings (LAYOUT); Export Settings, Import Settings, Undo History, Restore backup... (OUTPUT).
- **UX matrix impact**: sidebar_control_quality 83 → 86 (target 90+; gap 4 points remaining).
- **Guard status**: All Phase 3 disciplines green (injected_scope_collision, dead_exports, scripts_hygiene, lint, smoke).
- **Test certificates**: controls_panel 63/63, properties_panel 38/38 preserved.

- [ ] **Phase 2** — Measured Premise (if applicable)
  - [ ] N/A unless new measured premise

- [ ] **Phase 3** — Guard-Discipline Continuity
  - [ ] `test/unit/injected_scope_collision.test.js` passes
  - [ ] Dead-exports tripod passes (audit + check scripts)
  - [ ] `test/unit/scripts_hygiene.test.js` passes
  - [ ] Full unit suite: ≥ 2229 passing, 0 new failures
  - [ ] `npm run lint` clean
  - [ ] `node scripts/smoke_low_risk.js` passes (11/11)
  - [ ] Sidebar Controls regression test(s) added and passing
  - [ ] Record in `phase3_full_suite.md`

- [ ] **Phase 4** — Checkpoint + Review + Consultants
  - [ ] Checkpoint commit
  - [ ] Frontier review PASS
  - [ ] 3 consultant verifications UNANIMOUS PASS

- [ ] **Phase 5** — Register + Seal + Hand-over
  - [ ] Seal criteria
  - [ ] Write `final_report.md`
  - [ ] Update `conductor/tracks.md`
  - [ ] Run UX scoring matrix to confirm ≥ 90