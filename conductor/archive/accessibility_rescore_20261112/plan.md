# Plan — accessibility_rescore_20261112

**Track ID**: `accessibility_rescore_20261112`

## Phase 0 — OSD Cluster Nomination (COMPLETE)

- [x] Run `subspace-deliberation` skill to nominate Phase 1 cluster
- [x] Record deliberation artifacts in `deliberation/`
- [x] Update `metadata.json` phase0 status to `complete` with summary

Artifacts: `deliberation/{candidate_a,candidate_b,candidate_c}.md`, `evaluation_matrix.md`,
`counterfactual_ledger.md`, `decision_projection.md`. Decision ID:
`d-accessibility_rescore-phase1-cluster-a` — Cluster A (Contrast / SC-H3) admitted for Phase 1;
Clusters B (Focus) and C (Names/States) retained with recall conditions.

## Phase 1 — Execute Nominated Cluster (COMPLETE — checkpoint pending seal)

- [x] Implement nominated cluster (in-place patch per D-2's in-place branch — no new module, no new top-level bindings)
- [x] Add accessibility regression tests in `test/unit/accessibility/`
- [x] Verify no behavioral regressions

Delivered (checkpoint commit `conductor(checkpoint):` — product files only):

- `js/ui_theme.js` — six base-mode ink uses lifted off the two sub-AA dim families
  (`taupeFaint` → `taupe` on collapse/help header buttons, fold caret, filters-container
  buttons, layer-panel-header buttons, locked layer control, toast dismiss; `emberDim` →
  `ember` on off/hidden layer controls and the error-toast dismiss) + two NEW hover rules
  curing the measured 4.47:1 hover defects (layer off/hidden hover → oxbloodDeep wash + ember
  ink = 4.75:1; error-toast dismiss hover → its own wash). Dim tokens retained as
  decorative-only hairlines/seams (their `color:` ink uses are gone; the contrast invariant
  test asserts no `color:` rule paints them).
- `js/properties_panel.js` — the clip-length note takes `var(--be-ember)` (error INK), not
  `--be-ember-dim` (the error hairline, 2.71:1 on the well ground — below the AA text floor
  the note sits on).
- `scripts/high_contrast_gcontrast.js` — the G-CONTRAST gate now floors STANDARD (base) mode
  at WCAG AA too (`base_ratio_floor: 4.5`): token identity said what the browser painted, the
  new assertion says what the palette declares is legible. PAIRS base tokens updated to the
  lifted inks.
- `test/unit/accessibility/contrast.test.js` — NEW: contrast token invariant (10 cases at the
  Phase 1 checkpoint; Phase 4 added 2 cases pinning the disclosed findings F-P1-1 and F-P1-2 =
  12 total).
  (every ink clears 4.5:1 on every ground it paints; dim families decorative-only but still
  present; hover/focus inks pinned on their own hover grounds; JSDOM smoke of the injected
  stylesheet).
- `test/browser_e2e/high_contrast_accessibility.spec.js` — AC-2 sensitivity control updated:
  base mode now clears AA on its own AND the mode still moves ink (20/41 rendered pairs).

Measured results (all on the delivered tree):

- G-CONTRAST HC mode: 41/41 pairs ≥ 4.5:1, worst layer-ctl-off 6.41:1, 39/41 AAA, 2 AA-only
  named (layer-ctl-off 6.41, toast-error-dismiss 6.95); `.hc-mode` changed 39/41 pairs.
- G-CONTRAST standard mode: 41/41 pairs ≥ 4.5:1 under the new base floor (was: six pairs
  2.31–4.19:1 on the dim families — `temp/be12_baseline/gcontrast_red_report_20261112.json`
  RED → green).
- HC e2e (Playwright, live unpacked extension): 5/5 — tray row fits, HC lift + evolved
  sensitivity, preference survives one reload + one reinject, print media keeps the HC branch.
- UX scoring matrix re-score: accessibility criterion **62 → 70.33** (SC-H3 1 → 4;
  the 12 mapped cells score `4,4,4,4,4,4,4,4,4,4,4,3` — mean 3.9167 × 20 = 78.33,
  minus severity −8 = 70.33; the Phase 1 patch also touched A1..J2 cells indirectly),
  overall 75.75, all three gates true
  (`temp/ux_matrix/evidence_phase1_clusterA.json`, `result_phase1_clusterA.json`).
- Full unit suite: 2361 passing / 28 failing vs clean-HEAD baseline 2297 / 29 — failing-set
  name-diff shows ZERO Phase-1-attributable regressions (deltas are environmental fixtures:
  D4 ENOENT worktree path now resolves; input-budget F8 is the standing documented telemetry
  finding (0→2 capture-scope, not a regression); vendored-overlay 5→4 with 1 resolved).
- Guard disciplines: injected-scope collision 5/5, dead-exports tripod 9/9 + audit
  (live=398, test-seam=11, dead=0) + check (408 exports, 0 violations), scripts hygiene
  26/26 + SCRIPTS HYGIENE OK, lint clean, smoke 11/11.

Honest gap note (carried from the evidence file): the decision projection's interim target
≥ 75 was arithmetic-optimistic; the measured criterion after Cluster A is **70.33**. The
decision projection re-base proves that **Clusters B and C alone cannot reach 90** (A+B+C
optimistic ceiling = 88.67 < 90 with the −8 severity load still applied). A third work item
clearing the 1-major + 2-minor severity load (or a matrix re-baseline) is required alongside
Clusters B/C to close the gap. Phase 2/3 per `deliberation/decision_projection.md`.

> **CORRECTION 2026-11-15 (Phase 4b)**: the "−8 severity load" asserted above was a **stale carry,
> not a measured open defect** — all three findings behind the majors were closed by archived tracks
> (`beyond09` SC-C2, `beyond10` SC-D2, `beyond12` SC-I2) and the 2 minors are named nowhere in the
> repository. Re-derived to 0/0/0 the criterion measures **85.00**, still short of 90 because 85.00
> is the ceiling of the cell grid. Derivation: `phase4b_severity_rederivation.md`. This note is
> deliberately left in place rather than rewritten — a record that carried a wrong number should
> show the correction beside it.

## Phase 2 — Cluster B: Focus Management (COMPLETE)

- [x] Focus logic audit: `js/main.js` has single IIFE, no focus logic scattered (defer condition MET)
- [x] Create `js/focus_management.js` module (extraction per `refactor_surface_20261101` pattern)
- [x] Update `js/background.js` injection list (add `focus_management.js` after `js/modals.js`)
- [x] Update `test/unit/encapsulation_debt/debt_harness.js` mirror
- [x] Patch `js/modals.js`: use `trapFocus`, `restoreFocus` seam from `window.focusManagement`
- [x] Patch `js/dnd.js`: focus management during drag (CSS `:focus-within` preserved)
- [x] Patch `js/controls.js`: visible focus outlines via `setVisibleOutline`
- [x] Create `test/unit/accessibility/focus_management.test.js` — 28 cases, 28/28 passing
- [x] Guard disciplines: injected-scope 5/5, dead-exports 9/9, scripts hygiene 26/26, lint clean, smoke 11/11
- [x] UX matrix re-score: accessibility criterion 70.33 → 77.0 (SC-C3, SC-B1, SC-C1, SC-C2 lifted 4→5)
- [ ] Manual keyboard audit (5 items) — pending human verification

Delivered (checkpoint commit pending):
- `js/focus_management.js` — NEW module with 9 exports
- `js/background.js`, `test/unit/encapsulation_debt/debt_harness.js` — injection updates
- `js/modals.js`, `js/dnd.js`, `js/controls.js` — seam usage patches
- `test/unit/accessibility/focus_management.test.js` — 28 regression tests

Measured results:
- Focus management tests: 28/28 passing
- All guard disciplines GREEN
- UX scoring matrix: accessibility criterion 70.33 → **77.0** (mid-to-high 70s as projected)
- Overall score: 75.75 → 76.42
- Zero regressions in targeted suite (513 passing)

Record: `phase2_execution_review.md`, `phase2_cluster_b/PLAN.md`, `phase2_cluster_b/FOCUS_AUDIT.md`.

## Phase 3 — Guard-Discipline Continuity (COMPLETE)

- [x] Injected-scope collision guard: `npx mocha test/unit/injected_scope_collision.test.js` (5/5)
- [x] Dead-exports tripod: `npx mocha test/unit/dead_exports.test.js` (9/9) + `node scripts/audit_dead_exports.js` (0 dead) + `node scripts/check_dead_exports.js` (0 violations)
- [x] Scripts hygiene: `npx mocha test/unit/scripts_hygiene.test.js` (26/26) + `node scripts/check_scripts_hygiene.js` (OK)
- [x] Lint: `npm run lint` (clean)
- [x] Smoke: `node scripts/smoke_low_risk.js` (11/11)
- [x] Full targeted unit suite: no new failures (name-diff vs clean-HEAD baseline — zero Phase-1-attributable)
- [x] Accessibility regression tests: all passing (contrast invariant 12/12 — 10 at checkpoint +
      2 Phase-4 finding pins; HC e2e 5/5)

Record: `phase3_full_suite.md`.

## Phase 3b — Cluster C: Residual Names/States (COMPLETE 2026-11-13, checkpoint `f5f5853`)

- [x] Icon-only button labels (`aria-label` / visually-hidden text) — Border Style control named
  (`aria-label` + `aria-haspopup`); `#be-btn-add-shape` publishes its disabled reason on the
  accessible name with `aria-disabled` (WCAG 2.5.3 label-in-name preserved)
- [x] One live-region seam for dynamic updates — `aria-atomic="true"` on the three house surfaces
  (`showFeedback` toast, `showProgress` marker, `showUndoToast` offer); **zero** new regions, and
  `live_regions.test.js` enforces the file allowlist
- [x] `aria-expanded` / `aria-controls` on collapsible sections — `#be-ctl-collapse` gains both
  (`aria-controls="be-ctl-scroll"`); layer-panel minimize gains `aria-expanded` (no `aria-controls`:
  no single container node exists — recorded as a deliberate partial, not faked)
- [x] Position-bearing restack announcement — `orderAnnouncement(movedLayerId)` on the existing seam,
  threaded from dragend / Home-End / arrow-key restack
- [x] Guard disciplines GREEN after the change (172 passing on the accessibility + guard set, lint
  exit 0, smoke 11/11, dead-exports 409/0 violations)
- [x] UX matrix re-score — `temp/ux_matrix/evidence_phase3.json` → accessibility **77.0** (Cluster C's
  net cell increment is **+0.0**, reported honestly: the work is residual polish on cells already at
  4-5, not a capability lift)

**Delivered by the Phase 3 orchestrator session** (worktree `20261113-phase3-clusterC-wt`, base
`d72b536`). Report: `orchestrator/reports/3_report.md`; handoff: `orchestrator/handoffs/3_handoff.md`;
cumulative launch record: `phase3_escalation_unattended_run_20261113.md` (six launches, five failure
shapes, three cured — outliving caller, worktree-rooted orchestrator, and the `dontAsk` → `acceptEdits`
permission mode that had been denying every write).

**AC-1 (≥ 90) is NOT met and is not reachable from Clusters B/C**: at −8 severity the ceiling is 92
and needs all 12 cells at 5. The severity cure (or a matrix re-baseline) is its own work item, and
SC-J2 remains an honest 3. Track stays OPEN with that residual.

**Cross-project fix filed: MSF-482** (`docs/governance/MSF-482_ceo_mission_unattended_filing_20261113.md`)
— the unattended-mission gaps this phase measured (operator-required turns, the independent attesting
seat).

## Phase 4 — Checkpoint + Frontier Review + Consultant Verification (COMPLETE)

- [x] Checkpoint commit (product files + registry entry only; track folder unversioned per operator rule 2026-10-03)
- [x] Frontier review document (`phase1_execution_review.md`) — written, verdict recorded
- [x] 3-consultant verification (unanimous PASS required) — three charters, real council seats
  (muse-spark-1.3-contributor alignment + intent @ api.meta.ai, google/gemini-4-hydrogen preparation @ inference-api.nousresearch.com, gemini-3.8-flash visual @ api.google.com), visual charter run on
  the actual pixels; record: `phase1_consultant_verification_*.md`

Phase 4's own measured record (the two disclosed findings, both cured and pinned):

- **F-P1-1** (vacuous acceptance commands): the decision projection's integration acceptance
  #1/#2 named `--mode=standard` / `--mode=hc` gate runs; the gate implements no `--mode` flag
  and always measures both modes, so those commands were vacuous greens. Cured structurally:
  `noop_proof.js` (artifact comparison, exit 0), `per_mode_report.js` (the runnable acceptance
  form, exit 0), projection amended in place, invariant pinned in `contrast.test.js`.
- **F-P1-2** (gate instrument jitter): the gate's 120 ms settle is shorter than the product's
  0.15 s `background-color` transition on `.be-ctl-btn`, so one pair's composited ground
  (`hero-print-row`) could be sampled mid-flight (`#F2D79A` 11.48:1 vs `#F1D598` 11.29:1). Measured
  rates, each against its own instrument: the pre-cure GATE showed the alternation in 4 of 6 runs
  (2 of 6 stable); the deterministic `transition_race.js` repro read 5 of 6 samples MID-FLIGHT at
  the gate's own 120 ms settle while all 6 settled reads agreed. Cured in the gate: a TIME-only scaffold (`transition/animation: none !important`, no
  colour property) installed before the measurement loop + `RULE.settle_ms` stated. Verified:
  `stability.js` 4/4 identical runs, `transition_race.js` root-cause reproduction (exit 0), HC
  e2e 5/5 post-cure, full suite 2361/28 (zero Phase-1-attributable failures by name-diff), both
  halves pinned by invariant cases in `contrast.test.js` (12/12). The retracted md5 claim and
  the "never accept a stdout-hash comparison of two gate runs" rule are recorded in the review
  doc §3.5-7 and in the evidence bundle's F-P1-2 disclosure block.

## Phase 5 — Seal (COMPLETE)

- [x] Write `final_report.md`
- [x] Seal acceptance criteria (update `metadata.json` with sha256 hashes via
      `python vendor/housekeeping_guard.py seal --track accessibility_rescore_20261112`)
- [x] GATE-4 verdict

## Phase 4b — Severity Re-derivation (COMPLETE 2026-11-15)

- [x] Audit every record carrying the `-8 severity load (1 major + 2 minor)` claim
- [x] Trace each finding to its closing track: `beyond09_layer_three_state` (SC-C2, COMPLETE),
      `beyond10_ai_border_refine_loop` (SC-D2, COMPLETE), `beyond12_settings_export` (SC-I2, archived)
- [x] Establish that the 2 minors are named nowhere (22 hits for the number, 0 for a finding)
- [x] Establish that nothing re-derives severity from the tree (`measure_zero_click.js:742` default,
      `:746` copies forward, `run.py:80` reads a plain number; `temp/` is gitignored)
- [x] Re-derive to 0/0/0 with the derivation recorded class by class, cells carried verbatim
- [x] Re-score: accessibility **77.00 -> 85.00**, gates `1.0/true/true`, overall 8.5 (exit 0)
- [x] Record the measured residual for a future lift work item (4 non-atomic live regions)
- [x] Owner decision recorded; track CLOSED at the measured ceiling with AC-1 unmet-but-maximal

---

**Checkpoint SHA**: recorded in `phase4_checkpoint.md` after the commit lands.

**Current status (2026-11-15)**: All phases complete. Clusters A/B/C delivered; criterion moved
62.00 -> 70.33 -> 77.00 across them. The severity load turned out to be a stale carry, not an open
defect; re-derived to 0/0/0 the criterion measures **85.00**, which is the **ceiling of the current
cell grid**. **AC-1 (>= 90) remains NOT MET (unmet-but-maximal)** and is recorded as such, not
re-baselined — 90 needs 3 cell lifts, which is a new work item whose path is measured in
`phase4b_severity_rederivation.md` §5. Track CLOSED and archived.
