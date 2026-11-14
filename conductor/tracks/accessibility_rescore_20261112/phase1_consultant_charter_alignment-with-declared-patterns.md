# Phase 1 Charter C — alignment-with-declared-patterns (consultant 3)

**Track**: `accessibility_rescore_20261112` · **Phase**: 1 — Cluster A (Contrast / SC-H3)
**Charter**: ALIGNMENT WITH THE PREFERRED CODEBASE PATTERNS — does the work follow the project's
DECLARED conventions and reference docs, reuse the seams that already exist instead of
duplicating them beside themselves, and stay inside the phase's scope?

## The declared patterns this phase is bound by

Take them from the sources, then verify each against the delivered code — do not accept this
list on its own authority.

1. **D-2, the in-place branch** (`spec.md` § Design Decisions): *"If in-place, ensure `eslint`
   clean and no new top-level bindings."* The OSD decision chose this branch. So: no new module,
   no `window.*` seam, no `js/background.js` injection-order change, no `debt_harness.js` mirror
   change.
2. **D-3, the test-addition rule** (`spec.md`): new accessibility regression tests live in
   `test/unit/accessibility/` and *"must exercise real DOM (JSDOM) and verify ARIA/focus/contrast
   programmatically"*.
3. **The token system is a single source of truth** (`js/ui_theme.js`): CSS is emitted from the
   `TOKENS` map; a colour literal written inline in a rule instead of through `TOKENS.<name>` is
   a pattern violation, because HC mode's lift is applied through those same tokens.
4. **The gate owns its charter and states its own floor** (`scripts/high_contrast_gcontrast.js`):
   the script's header doc is the design statement; a new assertion must be documented there and
   must be MEASURED, not chosen by eye.
5. **Guard discipline**: injected-scope collision, dead-exports tripod, scripts hygiene, lint,
   smoke. `TECH_DEBT_SCRIPTS.md` must describe any script that changed shape.

## The delivered diff (read it; do not trust this summary)

- `js/ui_theme.js` — six base-mode `color:` ink uses lifted `taupeFaint`→`taupe`,
  `emberDim`→`ember`; two NEW hover rules; token comments rewritten.
- `js/properties_panel.js` — clip note `--be-ember-dim` → `--be-ember`.
- `test/unit/accessibility/contrast.test.js` — NEW, 12 cases (10 at the Phase 1 checkpoint + 2
  Phase-4 cases pinning F-P1-1/F-P1-2; JSDOM).
- `scripts/high_contrast_gcontrast.js` also gained, in Phase 4, a TIME-only measurement
  scaffold (`transition/animation: none !important` before the loop + `RULE.settle_ms`) — the
  F-P1-2 cure; it declares no colour property.
- `test/browser_e2e/high_contrast_accessibility.spec.js` — the AC-2 sensitivity control INVERTED.

## Your exercise (the evidence bundle carries the executor's captured runs; read them as runs)

The commands whose output you are given, with exit codes:
- `node scripts/high_contrast_gcontrast.js` (HC + standard — the gate's only real form)
- `node temp/scratch/be12_phase4/per_mode_report.js` (per-mode read of `report.json`; the runnable
  form of the decision projection's acceptance #1/#2) and
  `node temp/scratch/be12_phase4/noop_proof.js` (three real gate invocations — bare,
  `--mode=standard`, `--mode=hc` — compared on the ARTIFACT, not on text). The projection names
  `--mode=standard`/`--mode=hc`, flags the gate does not implement, so they cannot be separate
  gates: finding **F-P1-1**, disclosed by the executor. Its companion **F-P1-2** records that one
  pair's ground (`hero-print-row`) alternates `#F2D79A` 11.48:1 ↔ `#F1D598` 11.29:1 across runs of
  the SAME bytes, which is why the proof is structural and why stdout hashing is not an acceptable
  instrument here. Judge both against the declared-pattern rule that a gate states its own commands
  and measures what it says it measures; also judge whether extending BEYOND-11's gate (pattern 4)
  without adding the flag the record assumed is a pattern violation this phase should have caught.
- `npx mocha test/unit/accessibility/contrast.test.js`
- `npx mocha test/unit/injected_scope_collision.test.js`
- `node --check` on the four touched JS files
- `node scripts/audit_dead_exports.js`, `node scripts/check_dead_exports.js`,
  `node scripts/check_scripts_hygiene.js`
- the full product diff

## The questions you must answer

1. Are all six lifted `color:` uses expressed through `TOKENS.*`, or is any colour literal
   inlined? (Pattern 3.)
2. Does the diff add any top-level binding, module, injection-order change, or harness mirror
   change — i.e. does it stay on D-2's in-place branch? (Pattern 1.)
3. Is the new test file real-DOM (JSDOM) and programmatic, and does it live in the declared
   directory? (Pattern 2.)
4. Does `scripts/high_contrast_gcontrast.js` document the new floor in its own header, and is the
   floor asserted rather than described? (Pattern 4.) Note: the script's floor is
   `base_ratio_floor` — check whether a caller can accidentally run the gate WITHOUT the base
   assertion (e.g. a mode flag that skips it), because a floor that a flag can silently disable
   is a weaker pattern than this charter's standard.
5. Do the guard runs in the bundle actually pass, and is `TECH_DEBT_SCRIPTS.md` consistent with
   the scripts that changed? (Pattern 5.)

## Answer contract (verbatim markers)

**Position:** agree | extend | alternative | reject
**Blocking fact:** <the single fact that blocks phase close, or "none">
**Would change my position if:** <the artifact/measurement that would flip your verdict>

Then your verdict on the charter: **PASS** or **FAIL**, naming the pattern violations you found
(or stating explicitly that you found none), with the artifact each judgement rests on.
