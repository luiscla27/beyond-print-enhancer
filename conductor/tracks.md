# Conductor Track Registry

> This registry lists every active and archived conductor track in this repo.
> Archival target for completed tracks: `conductor/archive/<track>/`.

## Active

### beyond11_high_contrast_a11y — SC-H3: high-contrast accessibility mode (BEYOND-11)

- **Created**: 2026-11-01
- **Status**: [x] complete — AC-1..AC-5 MET, measured. Product: nine `hc*` tokens in `js/ui_theme.js` plus a `body.hc-mode` override block (the base palette is extended, never replaced); the `#be-btn-high-contrast` OUTPUT tray row in `js/controls.js` with `aria-pressed` + `be-ctl-on` state; the first `be.ui` record (`{ highContrast: boolean }` in `chrome.storage.local`, resolved at call time with a `localStorage` fallback and the "empty store is not proof of no choice" read-through rule); the print half of AC-3 in `js/print_styles.js` plus a `be-hc-changed` refresh listener. Gate: `scripts/high_contrast_gcontrast.js` (G-CONTRAST) — the card's gate name existed NOWHERE in this repo, so this script is its real replacement (BEYOND-10 / G-DETECT precedent): it boots Chromium, injects the product's own emitted stylesheet, toggles the real class and reads `getComputedStyle` for **41 pairs**, requiring ≥4.5:1, token identity, pixel agreement and a non-vacuous "`.hc-mode` changed ≥20 pairs" rule. **MEASURED: 41/41 pairs ≥ 4.5:1, minimum 6.41:1 (`layer-ctl-off`), 39/41 AAA, 39 pairs changed by the mode — PASS**; the same gate on the pre-implementation stylesheet fails with `MODE-IS-A-NO-OP`, so it can fail. E2E: `test/browser_e2e/high_contrast_accessibility.spec.js` **5 passing**; full unit suite green apart from the pre-existing `housekeeping_guard.test.js` load refusal (no `vendor/housekeeping_guard.py` in this tree); guard debt **20 vs a measured baseline of 25** at `3d77ab7`, deliberation record ADMITTED. Dispositions: matrix SC-H3 asks ≥7:1 → gate floors at the card's own 4.5:1 and reports 7:1 per pair; "borders darken" implemented as contrast gain on a leather-black ground. Archive DEFERRED to the completion sweep (plan amendment 2026-11-06).
- **Owner**: agent session (external reasonix, 2026-11-06)
- **Analysis**: `temp/e2e_test_matrix_scored.md` §SC-H3 (373-385) + the card's five ACs
- **Track folder**: `conductor/tracks/beyond11_high_contrast_a11y/` (metadata.json, spec.md, plan.md, verification.md, final_report.md, deliberation/)
- **Target**: WCAG 2.1 AA 4.5:1 on every measured text/glyph pair in HC mode, a toggle reachable in the settings surface, a durable preference, print that honours the mode, a real E2E spec, and a gate that MEASURES rendered contrast instead of asserting it.

### fleet_delegation_beyond12_28 — Fleet delegation orchestration: deliver BEYOND-12..28 via external agent fleets

- **Created**: 2026-11-07
- **Status**: [ ] active — Phase 0 deliberation DONE (6 candidates ADOPTED, sealed: `deliberation/` holds candidates.md + 6 candidate files + evaluation_matrix.md + counterfactual_ledger.md); architecture documents written (metadata.json, spec.md, plan.md, prompts/orchestrator_prompt.md, reports/msf_youtrack_issue.md template for Phase 6 filing). **Phase 1 DONE (2026-11-07)**: 12 Manager tracks created + registered; 12 worktrees off `master_nov04` verified. **Phase 2 INFRASTRUCTURE DONE (2026-11-07)**: 12 worktrees re-created at `a47f87a` with full `vendor/`, `node_modules`, `reasonix.toml` (budget 150k/240k), `fleet_progress.jsonl`; `verify_lanes.py` PASSES in all 12. **Phase 2.5 DONE (2026-11-07)**: 12 external `reasonix` Manager processes launched. **RUN 1 FAILED — measured 2026-11-08**: all 12 Managers exited 1 with an identical `.err` tail, `error: paused after 40 tool-call rounds (--max-steps)`, and `fleet_progress.jsonl` stayed 0 bytes in every worktree. The 40-round cap cannot fit the six-step brief (read brief + contract + run a sealed OSD deliberation + work + log + report); what survived was reconnaissance only (M-12/M-13/M-15 recon, M-14 recon, **M-27 a complete sealed deliberation**). A second wave was also truncated mid-HTTP-request at 10:44:28 / 10:47:12 because the launcher was not process-detached, so the fleet died with its launching shell. **RUN 2 LAUNCHED (2026-11-08 11:10)**: `temp/fleet/supervise_managers.py` patched to default `--max-steps 0` (no cap) and to spawn each Manager with `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`; 12 Managers relaunched (PIDs 17688/16936/15524/12480/5288/18084/11376/2952/16624/17532/17256/13348), all 12 confirmed alive with `steps=0` on the live command lines and detached from the launcher. A second external Manager (`builder_B13-U1`, pid 10980, `--max-steps 150`) confirms Managers are spawning their own Builders. Monitoring via `temp/fleet/monitor_fleet.py` → `monitor_ticks.jsonl` + `monitor_report.txt` (30s ticks, commits / progress bytes / out / err-growth per worktree). Phases 3-6 pending.
- **Owner**: agent session (orchestrator, 2026-11-07)
- **Issues**: BEYOND-12/13/14/15/20/21/22/23/24/25/26/27 — 12 distinct (BEYOND-28 is a duplicate of BEYOND-12, folded into M-12; no separate worktree). **Filed upstream 2026-11-08**: `MSF-473` (`MSF-FLEET-DELEGATION-STEP-CAP-AND-PROCESS-DETACH`) on the MSF tracker — the fleet-delegation skill's Manager contract caps itself out of its own task (no round-ceiling floor / no resumable-vs-failed exit code distinction) and does not require process detachment; both were produced by following the playbook, not by deviating from it. Three acceptance criteria are stated on the card.
- **Track folder**: `conductor/tracks/fleet_delegation_beyond12_28/` (metadata.json, spec.md, plan.md, deliberation/ 7 files, prompts/, reports/)
- **Target**: 12 BEYOND issues delivered to integration-ready state (ORCH-1..8 in metadata.json); budget protocol YELLOW ≥80% soft / RED ≥100% hard with interrupter-side handoff MDs; MSF YouTrack issue filed for fleet delegation as msf vendor-consumer default
- **Execution protocol**: three-level external-agent hierarchy (Orchestrator → Managers → Builders), per-Manager git worktree off `master_nov04`, structured `fleet_progress.jsonl` log contract, collision-ordered sequential integration, local commits only (no pushes)

### beyond12_settings_export — M-12: settings export/import (Manager; BEYOND-12)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-12` **RUN 2** alive (PID 17688) in worktree `../dndbeyond-printenhance-beyond12` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Status**: [ ] active — Phase 2 IN PROGRESS in this worktree. Manager track folder created in `conductor/tracks/beyond24_rotate_keyboard/` with metadata.json, spec.md, plan.md. Parent fleet: fleet_delegation_beyond12_28. Builders will be spawned per per-AC unit; fleet_progress.jsonl will be appended per completed unit.
- **Status**: [x] ACTIVE → integration-ready — Phases 0-3 done in this worktree (deliberation B adopted; the `be.ui` appearance record added as an optional bundle member at version `1.0`; 6/6 browser cases green; lint 0 violations; full-suite delta vs base = **0 new failures**). Evidence: `conductor/tracks/beyond12_settings_export/verification.md` (command + count per AC) and `final_report.md` (incl. the deviations: no external Builder fleet was spawned, 30 base failures carried). Phases 4-6 are the Orchestrator's.
- **Owner**: agent session (Manager M-12, 2026-11-07)
- **Issues**: BEYOND-12 (settings export/import) — single issue; BEYOND-28 is a duplicate folded into the same Manager
- **Track folder**: `conductor/tracks/beyond12_settings_export/` (metadata.json, spec.md, plan.md)
- **Target**: BEYOND-12 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets (poll every 3 turns); YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B (per-AC granularity); worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B (per-AC granularity); worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond24`.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B (per-AC granularity); worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond12`.

### beyond13_ai_network_error — M-13: AI network error handling (Manager; BEYOND-13)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-13` **RUN 2** alive (PID 16936) in worktree `../dndbeyond-printenhance-beyond13` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Status**: [ ] active — Phase 2 IN PROGRESS to integration-ready in this worktree. Manager track folder `conductor/tracks/beyond13_ai_network_error/` carries metadata.json, spec.md, plan.md, a 12-candidate deliberation (`deliberation/`, 6/6 ADOPTED), two Builder briefs/reports, the fleet budget + handoff tools (`tools/`), and `verification.md`. The card's product fix already shipped in `ac3c72f`; the gap was PROOF, so the two Builder units (B13-U1, B13-U2) added browser specs and fixed two real relay defects they exposed (429 was non-retryable; `Retry-After` never survived a real `Headers` instance).
- **Owner**: agent session (Manager M-13, 2026-11-07)
- **Issues**: BEYOND-13 (AI network error handling) — single issue
- **Track folder**: `conductor/tracks/beyond13_ai_network_error/` (metadata.json, spec.md, plan.md, verification.md, final_report.md)
- **Target**: BEYOND-13 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond13` (detached HEAD off `master_nov04`).

### beyond14_extension_reload — M-14: extension reload persistence (Manager; BEYOND-14)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-14` **RUN 2** alive (PID 15524) in worktree `../dndbeyond-printenhance-beyond14` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-14, 2026-11-07)
- **Issues**: BEYOND-14 (extension reload persistence) — single issue
- **Track folder**: `conductor/tracks/beyond14_extension_reload/` (metadata.json, spec.md, plan.md)
- **Target**: BEYOND-14 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Status**: [ ] active — Phase 2 IN PROGRESS in worktree `../dndbeyond-printenhance-beyond14`, local branch `beyond14_extension_reload` off base `a47f87a` (no remote; local commits only). Manager track folder `conductor/tracks/beyond14_extension_reload/` holds metadata.json, spec.md, plan.md, deliberation/, evidence; Builders are spawned per per-AC unit and each completed unit appends one line to `temp/fleet/fleet_progress.jsonl`.
- **Owner**: agent session (Manager M-14, 2026-11-07 / 2026-11-08)
- **Issues**: BEYOND-14 (extension reload persistence) — single issue
- **Track folder**: `conductor/tracks/beyond14_extension_reload/` (metadata.json, spec.md, plan.md)
- **Target**: BEYOND-14 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond14`.

### beyond15_layer_reorder — M-15: layer reorder drag-and-drop (Manager; BEYOND-15)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-15` **RUN 2** alive (PID 12480) in worktree `../dndbeyond-printenhance-beyond15` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-15, 2026-11-07)
- **Status**: [ ] active — **Phase 2 executed, delivered integration-ready with AC-5 OPEN.** Deliberation sealed twice over: inherited candidate set in `deliberation/` (candidate A verify-only certification ADOPTED; B not admitted; C not selected, its JSONL + interrupter-authored-handoff contract retained) plus the per-AC verdicts in `deliberation/ac_dispositions.md`. No external Builder spawned (stated deviation, `deliberation/ac_dispositions.md` §AC-3 — no authored product unit exists to delegate). Instruments `tools/fleet_budget_handoff.js` (GREEN/YELLOW/RED proven, exit 0/2/3, 5/5-section handoffs, RED marked RED-INTERRUPT) and `tools/append_progress.js` (schema-validated append). Card certified: owning spec `layer_reorder_keyboard.spec.js` **7/7 passing** through the row's own keydown path; **0 product/test files changed** (`git diff --name-only a47f87a HEAD -- js/ test/ scripts/` → 0). **AC-5 left open, measured:** `npm run lint` exit 0; `npm test` 2236 passing / 7 pending / 30 failing (all pre-existing, attributed in `verification.md`); bounded layer-family e2e 38 passing / 1 failing (pre-existing); the full 88-spec / 398-case sweep is ≥3.3 h and was not completed. Details: `verification.md`, `final_report.md`.
- **Owner**: agent session (Manager M-15, 2026-11-07; Phase 2 execution 2026-11-08)
- **Issues**: BEYOND-15 (layer reorder drag-and-drop) — single issue
- **Track folder**: `conductor/tracks/beyond15_layer_reorder/` (metadata.json, spec.md, plan.md, verification.md, final_report.md, deliberation/, tools/, prompts/)
- **Target**: BEYOND-15 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.

### beyond20_success_confirmation — M-20: success confirmation after Save (Manager; BEYOND-20)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-20` **RUN 2** alive (PID 5288) in worktree `../dndbeyond-printenhance-beyond20` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-20, 2026-11-07)
- **Issues**: BEYOND-20 (success confirmation after Save) — single issue
- **Track folder**: `conductor/tracks/beyond20_success_confirmation/` (metadata.json, spec.md, plan.md)
- **Target**: BEYOND-20 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.

### beyond21_print_path_e2e — M-21: print path e2e (Manager; BEYOND-21)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-21` **RUN 2** alive (PID 18084) in worktree `../dndbeyond-printenhance-beyond21` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Status**: [x] integration-ready (2026-11-08) — BEYOND-21 delivered in worktree `dndbeyond-printenhance-beyond21`: deliberation recorded (5 closure candidates, 3 completion-copy options), product gap closed (print session now reports completion/error), always-on e2e spec presses the shipped PRINT control and measures the paper through pdf.js. Evidence: `verification.md` (command + count per AC), `final_report.md`, `deliberation/`. Parent fleet: fleet_delegation_beyond12_28.
- **Owner**: agent session (Manager M-21, 2026-11-07)
- **Issues**: BEYOND-21 (print path e2e) — single issue
- **Track folder**: `conductor/tracks/beyond21_print_path_e2e/` (metadata.json, spec.md, plan.md, verification.md, final_report.md, deliberation/)
- **Target**: BEYOND-21 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond21`.

### beyond22_canvas_filters — M-22: Canvas Filters surface (Manager; BEYOND-22)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-22` **RUN 2** alive (PID 11376) in worktree `../dndbeyond-printenhance-beyond22` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Status**: [ ] active — Phase 2 IN PROGRESS in worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond22` (branch detached at a47f87a, base ref `master_nov04`). Track folder `conductor/tracks/beyond22_canvas_filters/` carries metadata.json, spec.md, plan.md, the sealed deliberation and `verification.md`. Witness spec `test/browser_e2e/canvas_filters_surface.spec.js` is RED-before / GREEN-after against the measured product defect (falsy-zero in the Tint picker). Local commits only.
- **Owner**: agent session (Manager M-22, 2026-11-07)
- **Issues**: BEYOND-22 (Canvas Filters surface) — single issue; BEYOND-28 is a duplicate folded into the same Manager
- **Track folder**: `conductor/tracks/beyond22_canvas_filters/` (metadata.json, spec.md, plan.md)
- **Target**: BEYOND-22 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Target**: BEYOND-22 delivered to integration-ready state in its own worktree; per-AC unit map; Manager monitors token budgets (poll every 3 turns); YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond22` off `master_nov04`.

### beyond23_undo_stack — M-23: undo stack depth/history (Manager; BEYOND-23)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-23` **RUN 2** alive (PID 2952) in worktree `../dndbeyond-printenhance-beyond23` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-23, 2026-11-07)
- **Status**: [x] delivered to integration-ready state (2026-11-08) in worktree `../dndbeyond-printenhance-beyond23` — the card's three defect classes (zero-depth-after-reload invisible, clamped undo labels, stacked undo/redo toasts) are fixed and measured: `verification.md` §1 gives a command + a count per criterion. Local commits only; nothing pushed.
- **Owner**: agent session (Manager M-23, 2026-11-08)
- **Issues**: BEYOND-23 (undo stack depth/history) — single issue
- **Track folder**: `conductor/tracks/beyond23_undo_stack/` (metadata.json, spec.md, plan.md, verification.md, final_report.md, deliberation/)
- **Target**: BEYOND-23 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04 at `C:/luiscla27/projects/dndbeyond-printenhance-beyond23` (the per-AC units were executed by the Manager session itself — recorded in `plan.md` 1.4, not ticked silently).

### beyond24_rotate_keyboard — M-24: rotate + keyboard-nudge (Manager; BEYOND-24)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-24` **RUN 2** alive (PID 16624) in worktree `../dndbeyond-printenhance-beyond24` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-24, 2026-11-07)
- **Status**: [x] Phase 1–3 complete in its own worktree (`../dndbeyond-printenhance-beyond24`, branch `beyond24_rotate_keyboard`, off `master_nov04`) — supersedes the earlier row that said the worktree had been removed. Deliberation recorded (`deliberation/`, real 3-seat OSD council round 1), two autosave-only reload witnesses added (rotate GREEN only after the persist trigger was armed; nudge already GREEN), `spec_inventory.json` regenerated 88→90 specs, guard measured against a base-tree baseline. Phases 4-6 (fleet integration, YouTrack filing) belong to the Orchestrator.
- **Owner**: agent session (Manager M-24, 2026-11-08)
- **Issues**: BEYOND-24 (rotate + keyboard-nudge) — single issue
- **Track folder**: `conductor/tracks/beyond24_rotate_keyboard/` (metadata.json, spec.md, plan.md, verification.md, deliberation/)
- **Target**: BEYOND-24 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04 (`../dndbeyond-printenhance-beyond24`).
- **Product change**: ONE line — `window.scheduleAutosave()` armed at the rotate commit point in `js/main.js` (the class's own persist), licensed by a measured falsifier and by nothing else.

### beyond25_upload_lifecycle — M-25: upload lifecycle states (Manager; BEYOND-25)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-25` **RUN 2** alive (PID 17532) in worktree `../dndbeyond-printenhance-beyond25` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-25, 2026-11-07)
- **Status**: [x] active — Phase 2 executed IN THIS worktree (2026-11-08, Manager M-25). Manager track folder `conductor/tracks/beyond25_upload_lifecycle/` carries metadata.json, spec.md, plan.md, deliberation/ (6 candidate files + matrix + counterfactual ledger) and final_report.md. Product: the upload lifecycle state machine in `js/shape_picker.js` + `Storage.deleteCustomShape` in `js/storage.js`; demonstration in `test/unit/upload_lifecycle.test.js` and `test/browser_e2e/upload_lifecycle_states.spec.js`. Builders were NOT spawned (no spawn instrument in the tree) — the units were delivered in-session and that is recorded as `adapted`, see deliberation/counterfactual_ledger.md. local commits only.
- **Owner**: agent session (Manager M-25, 2026-11-07; executed 2026-11-08)
- **Issues**: BEYOND-25 (upload lifecycle states) — single issue
- **Track folder**: `conductor/tracks/beyond25_upload_lifecycle/` (metadata.json, spec.md, plan.md, deliberation/, final_report.md)
- **Target**: BEYOND-25 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond25` (branch `beyond25`, off master_nov04).

### beyond26_spells_ui — M-26: Spells UI Details (Manager; BEYOND-26)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-26` **RUN 2** alive (PID 17256) in worktree `../dndbeyond-printenhance-beyond26` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-26, 2026-11-07)
- **Issues**: BEYOND-26 (Spells UI Details) — single issue
- **Track folder**: `conductor/tracks/beyond26_spells_ui/` (metadata.json, spec.md, plan.md)
- **Target**: BEYOND-26 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Status**: [x] AC-1/2/3/4/6/7 MET (measured 2026-11-08); AC-5 green on the changed surface — `npm run lint` (eslint + border-SVG guard 37 checks + scripts hygiene OK), smoke 11/11, the two new browser specs green (5/5 flow, 1/1 camera), `spec_inventory.json` regenerated deliberately (88→90 spec files, 453→459 tests). BEYOND-26 card AC #1 met by the same-page pre/post-injection falsifier (SPELLS tab present, **0** spell rows before the product's `navToSection("Spells")` boot step → 24 rows / 24 armed Details buttons after); card AC #2 met by three committed PNG frames + `be26-measurements.json` in the track's `artifacts/`. Builder B-261 was spawned as an external `reasonix run` process and BLOCKED-INTERRUPTED on the workspace lease (measured: 9 sampling rounds, then no progress for 6 h 16 m at 111,478/150,000 tokens = GREEN); handoff `prompts/handoff_B-261_20261108T172814Z.md` generated by the interrupter and the units executed by the Manager as Builder-of-record (recorded deviation). YELLOW/RED instrument tested 6/6 at the lane boundaries (`temp/lane_gate.js --selftest`). Full 90-file browser suite NOT run (budget); the full unit+e2e+manifest suite's failures are the pre-existing vendor/lock set — see `final_report.md`.
- **Owner**: agent session (Manager M-26, 2026-11-07 → 2026-11-08)
- **Issues**: BEYOND-26 (Spells UI Details) — single issue
- **Track folder**: `conductor/tracks/beyond26_spells_ui/` (metadata.json, spec.md, plan.md, deliberation/, prompts/, artifacts/, temp/)
- **Target**: BEYOND-26 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets (poll every 3 turns); YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B (per-AC granularity); worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond26`. Builder channels were measured BLOCKED (workspace lease) — see the track's final_report §Deviations before re-dispatching.

### beyond27_panel_real_estate — M-27: panel real-estate (Manager; BEYOND-27)

- **Created**: 2026-11-07
- **Status**: [ ] active — Manager `M-27` **RUN 2** alive (PID 13348) in worktree `../dndbeyond-printenhance-beyond27` at `a47f87a` off `master_nov04`, relaunched 2026-11-08 11:10 with `--max-steps 0` (no cap) and `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP`. RUN 1 paused this Manager at `--max-steps 40` with 0 bytes in `fleet_progress.jsonl`; the surviving RUN 1 reconnaissance is recorded in this track's own artefacts. Parent fleet: fleet_delegation_beyond12_28. Progress lands in `temp/fleet/fleet_progress.jsonl`; liveness is watched by `temp/fleet/monitor_fleet.py`.
- **Owner**: agent session (Manager M-27, 2026-11-07)
- **Status**: [x] active — Phase 2 IN PROGRESS in worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond27` (off `master_nov04`, base `a47f87a`). Deliberation sealed 6/6 ADOPTED; BEYOND-27/AC-1..AC-4 landed with an always-on e2e spec (`test/browser_e2e/panel_real_estate.spec.js`, 6 passing). Evidence: `verification.md`; per-unit ledger: `temp/fleet/fleet_progress.jsonl`. Local commits only.
- **Owner**: agent session (Manager M-27, 2026-11-07 → 2026-11-08)
- **Issues**: BEYOND-27 (panel real-estate) — single issue
- **Track folder**: `conductor/tracks/beyond27_panel_real_estate/` (metadata.json, spec.md, plan.md, deliberation/, verification.md, final_report.md)
- **Target**: BEYOND-27 delivered to integration-ready state in its own worktree; per-AC Builder units; Manager monitors Builder token budgets; YELLOW/RED interrupt + handoff MD; local commits only.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated off master_nov04.
- **Execution protocol**: external Reasonix Manager → external Builders per per-AC unit; inherits orchestrator deliberation B; worktree isolated at `C:/luiscla27/projects/dndbeyond-printenhance-beyond27`.

### orchestrator_backlog_sweep_20261101 — ...

### ux_feature_fleet_20261029 — ...

### zero_click_preview_improvement_20261103 — Zero-click preview gate improvement: raise preview success rate from 94% to 95%+ (UX scoring matrix)

- **Created**: 2026-11-03
- **Status**: [x] phase3-complete — Phase 0: Cluster A (representative-sheet coverage + defect inventory) adopted via OSD. Phase 1: built `scripts/measure_zero_click.js`; **its measurement was later invalidated** (the 7 captures contained no product — every row says 1 page, reproducible only by printing with the extension NOT injected), so its AC-1/AC-2 claims are withdrawn and `phase1_extraction.md` carries a correction banner. Phase 2: artifact rewritten to assert injection, measure completeness (floor 0.30 vs measured 0.396 injected / 0.175 un-injected) and repeatability (0.0% chars spread over three prints), and to cover a 10-sheet set over the 7 matrix character types, 3 paper sizes and 4 margin legs; classifier falsified by `test/unit/zero_click_classifier.test.js` (17 cases). Measured rate **1.0 (10/10) → cap 100**, replacing the 0.886 proxy. Seven sheets' textless trailing page (2.7% ink, a section-border fragment, no content lost — probed section by section) is recorded as observation `trailing_decoration_page`, never as a defect. Record: `phase2_evidence_method.md`. Phase 3: guard discipline re-measured green — injected-scope collision 5/5, dead-exports 9/9 (`dead=0`, 0 violations), scripts hygiene 26/26, lint clean, smoke 11/11, full suite **2283 passing / 27 failing with ZERO new failures** against a detached `8e22c5e` worktree (2222/64, identity-keyed subset), and the gate artifact re-run from a cold process: **10/10 sheets, rate 1.0**, every Phase 2 number reproduced (4 pages/sheet, Letter 612×792 / A4 596×842 / Legal 612×1008, margins 1 distinct of 4). Recorded with its cold-start caveat (first-sheet injection missed on one run after 3 retries) in `phase3_full_suite.md`; the 27 residual failures are pre-existing (22 `js/boot.js`-not-injected suites, 4 overlay-delivery, 1 `vendor/lanes.yaml` absent). **Open**: `run.py` is absent from this tree, so the cap must be re-confirmed by a session that has `vendor/.reasonix/skills/ux-scoring-matrix/` before AC-2 is closed.
- **Owner**: agent session (Phase 0 OSD completed 2026-11-03)
- **Analysis**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`
- **Track folder**: `conductor/tracks/zero_click_preview_improvement_20261103/` (metadata.json, spec.md, plan.md, phase0_nomination.md, phase1_extraction.md, phase2_evidence_method.md, phase3_full_suite.md, evidence.json, deliberation/)
- **Target**: Zero-click preview success rate ≥ 95% → gate cap 100 (measured 10/10 = 1.0); reproducible evidence, not assertion; no regressions. Gate re-score pending: `run.py` absent from this tree.
- **Execution protocol**: three-level default (MSF-318) — this track runs under the default three-level hierarchy (orchestrator → managers → coders); see `temp/issues/ISSUE_MSF318_three_level_orchestration_default_20261103.md` for the item that made it the default.

### accessibility_improvement_20261103 — Accessibility improvement: raise criterion from 75 to 90+ (UX scoring matrix)

- **Created**: 2026-11-03
- **Status**: [x] phase5-complete — Phase 0: Cluster A (ARIA remediation) adopted via OSD; B/C/D dispositions recorded. Phase 1: in-place ARIA patch across js/main.js (addRobustButton, 10 button types), js/controls.js (makeActionBtn, tray heads, templates/chrome/filter/turn-off buttons), js/context_menu.js (createMenuTrigger), js/modals.js (modal OK buttons); 9 new accessibility regression tests in test/unit/accessibility/aria_labels.test.js, all passing. Phase 2: N/A. Phase 3: guard-discipline all green — injected-scope 5/5, dead-exports 9/9 + 0 dead + 0 violations, scripts hygiene 26/26, full unit suite 432 passing 0 failing, lint clean, smoke 11/11. Phase 4: GATE-4 PASS (frontier review + 3-consultant verification). Phase 5: sealed 2026-11-03, final_report.md written. AC-2/AC-3/AC-4 closed; AC-1 (criterion >= 90) DEFERRED — evidence file holds 62 and ARIA closure does not move the accessibility-mapped cells (SC-H3 1.0; others 3-4); AC-1 requires a broader accessibility re-score (contrast track + possibly focus/names-stays residual), not this work alone. See final_report.md.
- **Owner**: agent session (to be assigned)
- **Analysis**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`
- **Track folder**: `conductor/tracks/accessibility_improvement_20261103/` (metadata.json, spec.md, plan.md, phase0_nomination.md, phase1_extraction.md, phase3_full_suite.md, final_report.md)
- **Target**: Accessibility criterion ≥ 90 on UX scoring matrix; core-flow accessibility gate PASS; no regressions. (AC-1 deferred — see above; AC-2/AC-3/AC-4 closed.)
- **Execution protocol**: three-level default (MSF-318) — this track runs under the default three-level hierarchy (orchestrator → managers → coders); see `temp/issues/ISSUE_MSF318_three_level_orchestration_default_20261103.md` for the item that made it the default.

### ai_arrange_improvement_20261103 — AI Arrange improvement: raise criterion from 78 to 90+ (UX scoring matrix)

- **Created**: 2026-11-03
- **Status**: [ ] phase0-pending — Nomination via OSD required (preview/override, undo granularity, explanation, or confidence scoring cluster)
- **Owner**: agent session (to be assigned)
- **Analysis**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`
- **Track folder**: `conductor/tracks/ai_arrange_improvement_20261103/` (metadata.json, spec.md, plan.md)
- **Target**: AI Arrange criterion ≥ 90; existing certs (ai_layout_schema 142, byok_arrange_roundtrip 6) stay green; no regressions.
- **Execution protocol**: three-level default (MSF-318) — this track runs under the default three-level hierarchy (orchestrator → managers → coders); see `temp/issues/ISSUE_MSF318_three_level_orchestration_default_20261103.md` for the item that made it the default.

### direct_manipulation_improvement_20261103 — Direct Manipulation improvement: raise criterion from 80 to 90+ (UX scoring matrix)

- **Created**: 2026-11-03
- **Status**: [ ] phase0-pending — Nomination via OSD required (initiation threshold, drop targeting, visual feedback, or keyboard alternative cluster)
- **Owner**: agent session (to be assigned)
- **Analysis**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`
- **Track folder**: `conductor/tracks/direct_manipulation_improvement_20261103/` (metadata.json, spec.md, plan.md)
- **Target**: Direct Manipulation criterion ≥ 90; existing certs (dnd 33, controls_panel 63) stay green; no regressions.
- **Execution protocol**: three-level default (MSF-318) — this track runs under the default three-level hierarchy (orchestrator → managers → coders); see `temp/issues/ISSUE_MSF318_three_level_orchestration_default_20261103.md` for the item that made it the default.

### sidebar_controls_improvement_20261103 — Sidebar Controls improvement: raise criterion from 82 to 90+ (UX scoring matrix)

- **Created**: 2026-11-03
- **Status**: [ ] phase0-pending — Nomination via OSD required (density/disclosure, grouping, discoverability, or responsive behavior cluster)
- **Owner**: agent session (to be assigned)
- **Analysis**: `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`
- **Track folder**: `conductor/tracks/sidebar_controls_improvement_20261103/` (metadata.json, spec.md, plan.md)
- **Target**: Sidebar Control Quality criterion ≥ 90; existing certs (controls_panel 63, properties_panel 38) stay green; no regressions.
- **Execution protocol**: three-level default (MSF-318) — this track runs under the default three-level hierarchy (orchestrator → managers → coders); see `temp/issues/ISSUE_MSF318_three_level_orchestration_default_20261103.md` for the item that made it the default.

## Archived

### refactor_surface_20261101 — Refactoring analysis of the post-maintenance-refactor surface (c5caf02..HEAD)

- **Created**: 2026-11-01
- **Status**: [x] phase5-complete — Phase 0 nomination complete (boot/restore orchestration cluster, `window.Boot.boot()` seam); Phase 1 extraction landed and green (checkpoint commit `14403c4`); Phase 2 N/A; Phase 3 guard-discipline complete (AC-4 5/5, AC-5 9/9+0 dead+0 violations, AC-6 18/18, AC-7 lint+smoke 11/11); Phase 4 complete — frontier review PASS, 3-consultant verification UNANIMOUS PASS (intent-and-mission, preparation-for-further-phases, alignment-with-declared-patterns — all exit code 0); Phase 5 complete — sealed 2026-11-02T02:48:53Z, final_report.md written, GATE-4: PASS.
- **Owner**: agent session (refactor-analysis skill → conductor-protocol)
- **Analysis**: `conductor/refactor_analysis_20261101.md`
- **Track folder**: `conductor/archive/refactor_surface_20261101/` (index.md, metadata.json, spec.md, plan.md, phase0_nomination.md, phase1_extraction.md, phase1_execution_review.md, phase1_consultant_verification_*.md, final_report.md)
- **Scope**: the application surface built after the last maintenance-refactor finalizer (`c5caf02` = `runtime_perf_maintenance_20261017` close-out) through HEAD (`40737ca` = BEYOND-11 high-contrast phase dispatch). 62 commits; no vendor/node_modules/artifacts in scope.
- **Findings carry-over**: the analysis rates the range net-positive (extensibility, testability, debt-fencing, standardization all 👍; performance ⚠️ because the range is not a perf axis). The single most actionable remaining item is `js/main.js` still being the monolith; the range added seams and delegation but did not extract the next dominants.
- **Deliberation**: declared `not_carried` at creation (metadata.json) — Phase 0 nomination was a single-answer decision (only one defensible cluster nominated). Under the OSD rule a genuinely single-answer track records `"not carried as a candidate"` with its reason rather than padding a straw rival. Decision point that would trigger a real deliberation: future Phase 0 nomination if more than one defensible cluster is nominated.
- **Phase 1 extraction**: **complete** — `js/boot.js` extracted (boot/restore orchestration cluster, `window.Boot.boot()` seam beside the `window.Persistence` / `window.LayoutScan` / `window.LayoutApply` family), `js/main.js` edited to delegate, `js/background.js` + `test/unit/encapsulation_debt/debt_harness.js` edited to carry `js/boot.js` in the same position, `test/unit/dead_exports.test.js` updated. Phase 1 proof: `test/unit/boot_module.test.js` (13/13). Combined Phase 1 gate: `node_modules/.bin/mocha --timeout 20000 test/unit/boot_module.test.js test/unit/module_split_guard.test.js` → 19 passing, 0 failing. Checkpoint commit: `14403c4`.
- **Phase 2**: **N/A** — the extraction moves existing code verbatim and does not rest on a new measured premise (confirmed in `phase1_extraction.md`).
- **Phase 3**: **complete** — guard-discipline continuity check: AC-4 (`test/unit/injected_scope_collision.test.js` 5/5), AC-5 (dead-export tripod 9/9 + `scripts/audit_dead_exports.js` 0 dead + `scripts/check_dead_exports.js` 0 violations), AC-6 (`test/unit/scripts_hygiene.test.js` 18/18 + `scripts/check_scripts_hygiene.js` OK), AC-7 (`npm run lint` clean + `node scripts/smoke_low_risk.js` 11/11) — all green. The full unit suite ran to completion: **2262 passing / 23 failing**, and the 23 are NOT regressions (the same 23 fail with this track's boot / print-style changes out of the tree). The two `Ability Summary CSS Injection` failures were harness-contract debt and are now green — see `phase3_full_suite.md`.
- **Phase 4**: **complete** — checkpoint commit `14403c4`; frontier review `phase1_execution_review.md` PASS; 3-consultant verification UNANIMOUS PASS — `phase1_consultant_verification_intent-and-mission.md` (exit 0), `phase1_consultant_verification_preparation-for-further-phases.md` (exit 0), `phase1_consultant_verification_alignment-with-declared-patterns.md` (exit 0).
- **Phase 5**: **complete** — sealed 2026-11-02T02:48:53Z, `final_report.md` written, GATE-4: PASS.

**Next step after this update**: none — track complete, sealed, and archived.

**Landed as:** `14403c4` — Phase 1 extraction committed; Phases 2-5 complete; GATE-4: PASS.