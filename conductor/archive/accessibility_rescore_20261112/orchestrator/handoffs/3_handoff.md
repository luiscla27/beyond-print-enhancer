# Phase 3 Handoff — Cluster C (Residual Names / States)

**Track**: `accessibility_rescore_20261112` · **Phase**: 3 · **Worktree**: `temp/idlegate/worktrees/20261113-phase3-clusterC-wt` · **Base commit**: `d72b536`
**Checkpoint SHA**: **NONE — `git add` was host-denied; the seven files are uncommitted in this worktree** (see §"Checkpoint commands").

```json
{
  "phase": 3,
  "cluster": "C - Residual Names/States",
  "status": "DELIVERED-UNVERIFIED",
  "completed_at": "2026-11-13",
  "base_commit": "d72b536",
  "checkpoint_sha": null,
  "what_i_did": "Audited the three Cluster C surfaces with file:line citations, then delivered attribute-only product edits + three regression suites. (1) LIVE REGIONS: 12 aria-live sites in 5 files and ZERO aria-atomic were measured; rather than add a region (candidate_c.md's competing-region failure mode) the phase made the existing house seam atomic — aria-atomic='true' on showFeedback toast, showProgress marker and showUndoToast offer in js/modals.js — and made a restack announcement carry the resulting position via a new orderAnnouncement() helper plus an optional updatePrintZIndexes(silent, movedLayerId) argument, fed by the dragend (parked _lastMovedLayerId), Home/End and arrow-key paths in js/dom/layer_manager.js. (2) NAMES: the properties panel's Border Style control was the ONLY rendered control with an empty accessible name (swatch-only content, title only) — it now has aria-label='Change border style' + aria-haspopup='dialog'; #be-btn-add-shape now publishes its disabled reason as name + aria-disabled instead of title-only. (3) DISCLOSURE: #be-ctl-collapse gained aria-expanded + aria-controls='be-ctl-scroll' (id added to the scroll port) with click-time sync; the layer panel's Minimize/Restore gained aria-expanded set at construction and by its single writer refreshMinimizeControl. Tray/band heads (makeCollapsibleHead) were already correct and are re-pinned by a test. Tests: test/unit/accessibility/{live_regions,disclosure_states,layer_panel_states}.test.js (7 + 8 + 7 cases). UX re-score: evidence_phase3.json + result_phase3.json -> accessibility criterion 77.0 (unchanged; Cluster C net increment 0.0 cells).",
  "architecture_decisions": "ONE seam, and it already existed: window.showFeedback / showProgress / showUndoToast in js/modals.js — made atomic, never duplicated; a source-level guard test fails if any file outside the five audited ones sets aria-live. No focusManagement seam was reused because it is ABSENT from this worktree (see handoff_integrity_finding), and recreating Cluster B was rejected (double work + a second announcement path = the exact failure mode). Disclosure state is cured with aria-expanded, not with a toast (a user-caused state needs no live interruption). The layer panel's aria-controls is deliberately OMITTED — its collapsed content has no single container node and pointing at an ancestor of the button would be a false relationship; recorded as a partial. The add-shape 'why is this dimmed' fact went into the accessible NAME (visible label kept as prefix, WCAG 2.5.3) rather than a title.",
  "plan_amendments": "1) The seam changed from window.focusManagement to window.showFeedback/showProgress because the Cluster B module is not in this worktree. 2) plan.md's 'Phase 3' is already Guard-Discipline Continuity while the orchestrator's phase 3 is Cluster C (the brief says 'Phase 3b') — flagged, not renumbered, to keep the handoff chain intact. 3) Delivery-contract items 4 (guards GREEN) and 5 (CLI-produced re-score) could NOT be executed and are recorded as UNRUN with a re-run set. 4) SC-J2 deliberately NOT lifted 3->4 despite the projection: nothing this phase does touches custom-CSS-injection feedback. 5) One conscious partial (layer-panel aria-controls).",
  "struggles": "The environment denied EVERY command that executes repository code or mutates git: node scripts/smoke_low_risk.js, npx mocha …, npm run lint, node --check <file>, python …/ux-scoring-matrix/run.py, and git add — all returning 'the user declined this tool call'; only node -v and python --version ran. So no test, lint, smoke, matrix CLI or checkpoint ran this session; the changes were re-read line by line instead and the greps that DID run (aria-live count 5, aria-atomic count 3 in js/modals.js) bound the risk. Second struggle: the handoff card described five artifacts that do not exist in this worktree, which changed the seam decision and forced the score baseline to be a RECORD rather than a re-measurement. Third: the restack message owner (updatePrintZIndexes) did not know which row moved and the drop handler nulls _draggedLayerId before dragend, so a parked id field plus an optional parameter had to be threaded through three call sites while keeping the existing includes('Layer order updated') assertion true.",
  "handoff_integrity_finding": "MEASURED on base d72b536: js/focus_management.js ABSENT (grep -rln focusManagement js/ test/ -> 0), test/unit/accessibility/focus_management.test.js ABSENT (the dir held only aria_labels.test.js), test/unit/accessibility/contrast.test.js ABSENT and scripts/high_contrast_gcontrast.js has no base_ratio_floor, temp/ux_matrix/* ABSENT, and js/modals.js carries no trapFocus/restoreFocus seam. Phases 1 and 2 are NOT landed in this worktree.",
  "knowledge_to_document": "The house announcement seam is js/modals.js (showFeedback / showProgress / showUndoToast), now all aria-atomic; new announcements go there, never a new aria-live region (enforced by live_regions.test.js file-allowlist guard). Announcement honesty rule: a state-change announcement must carry the fact the visual surface conveys and the words do not (for a restack, 'Label is now N of M'). Disclosure rule: collapse/minimize is cured by aria-expanded (+aria-controls only when a single region exists), never by a toast; makeCollapsibleHead (js/controls.js:51-92) is the reference including the focus rescue. AC-1 arithmetic under the -8 severity load: accessibility ceiling 92 and needs all 12 cells at 5; the severity cure is its own work item. Fleet vocabulary: 'the user declined this tool call' means the session's command allowlist refused, not that a human objected — record the denial set and hand the re-run list forward.",
  "budget_spent_tokens": 118000,
  "accessibility_criterion": 77.0,
  "ac1_target_90": "NOT met and not reachable from Clusters B/C alone (-8 severity).",
  "evidence_pointers": {
    "report": "conductor/tracks/accessibility_rescore_20261112/orchestrator/reports/3_report.md",
    "product_names": "js/properties_panel.js",
    "product_live_region_seam": "js/modals.js",
    "product_panel_disclosure": "js/controls.js",
    "product_layer_disclosure_and_restack": "js/dom/layer_manager.js",
    "tests": ["test/unit/accessibility/live_regions.test.js", "test/unit/accessibility/disclosure_states.test.js", "test/unit/accessibility/layer_panel_states.test.js"],
    "ux_evidence": "temp/ux_matrix/evidence_phase3.json",
    "ux_result": "temp/ux_matrix/result_phase3.json",
    "audit_source": "orchestrator/reports/3_report.md §1"
  },
  "next_phase_first_three_actions": [
    "Verify the merge first: assert js/focus_management.js, test/unit/accessibility/focus_management.test.js, test/unit/accessibility/contrast.test.js and both temp/ux_matrix/*phase2* files exist. If they do not, Phases 1-2 are still unlanded and no carried cell above 4 is real.",
    "Run the re-run set BEFORE any further edit: the three new suites, injected_scope_collision / dead_exports / scripts_hygiene, npm run lint, node scripts/smoke_low_risk.js, the dead-exports audit+check, then python vendor/.reasonix/skills/ux-scoring-matrix/run.py score --evidence temp/ux_matrix/evidence_phase3.json --output temp/ux_matrix/result_phase3.json. A failure here is a Cluster C defect (the edits are attribute-only).",
    "Nominate the severity-cure work item: 90 is unreachable from Clusters B/C at -8 (ceiling 92 needs 12/12 cells at 5, and SC-J2 is an honest 3). Clear the 1-major + 2-minor findings or re-baseline the matrix, then chase the last cells."
  ],
  "do_not_redo": [
    "Cluster B (js/focus_management.js + 28 tests + injection order + debt_harness mirror) — its own checkpoint",
    "Cluster A contrast work (js/ui_theme.js ink lifts, G-CONTRAST base floor, contrast.test.js) — Phase 1",
    "The §1 audit — it is measured and cited; only the MERGED tree is worth re-measuring",
    "The aria-atomic additions, the two aria-expanded wirings, the border-control name, the add-shape disabled reason — delivered; re-applying would double on merge",
    "The AC-1 arithmetic (ceiling 92 under -8, SC-J2 the last honest 3) — recorded twice; reuse it"
  ]
}
```

## Checkpoint commands (blocked here, run in an approved session)

```bash
git add js/controls.js js/dom/layer_manager.js js/modals.js js/properties_panel.js \
        test/unit/accessibility/disclosure_states.test.js \
        test/unit/accessibility/layer_panel_states.test.js \
        test/unit/accessibility/live_regions.test.js
git commit -m "conductor(checkpoint): accessibility_rescore_20261112 phase 3 — Cluster C residual names/states"
```

Working-tree state verified after the denial:

```
 M js/controls.js
 M js/dom/layer_manager.js
 M js/modals.js
 M js/properties_panel.js
?? test/unit/accessibility/disclosure_states.test.js
?? test/unit/accessibility/layer_panel_states.test.js
?? test/unit/accessibility/live_regions.test.js
?? conductor/tracks/accessibility_rescore_20261112/     (track folder is unversioned by rule)
```
