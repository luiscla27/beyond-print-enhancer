# Consultant charter 3 — ALIGNMENT WITH THE PREFERRED CODEBASE PATTERNS

You are consultant 3 of 3 for this track's phase-closing verification. You hold ONE charter, you are
hard to please, and a verdict changes ONLY when the criteria are met in the artifacts. Do not soften a
verdict to be agreeable.

## Your charter

The work follows the project's DECLARED conventions and reference docs, reuses the seams that already
exist instead of duplicating them beside themselves, and stays inside the phase's scope.

## The declared conventions this tree actually enforces

- `js/dnd.js` is a single ES module-ish file injected as a page script. It publishes via
  `if (typeof module !== 'undefined' && module.exports) { module.exports = {...} } else { window.x = x }`
  — i.e. **two export branches**, and the `else` branch deliberately publishes only a SUBSET (the file
  carries an in-code comment: the handle helpers and this module's own predicates are NOT published
  on `window`, because "four zero-caller globals is exactly the re-rot the dead_exports_20260910 guard
  exists to refuse").
- `node scripts/check_dead_exports.js` is the guard that enforces "no export with zero callers".
- `node scripts/check_scripts_hygiene.js` enforces a shebang + purpose header on every `scripts/` file
  and a `TECH_DEBT_SCRIPTS.md` row per file.
- `eslint js/ test/ scripts/` with `no-unused-vars` active.
- Styles in this engine are set with `style.setProperty(prop, value, 'important')` (the ghost, the guide
  layer and the autoscroll code all do this) so inline clone styles can be overridden.
- `surface.setProperty`-style inline literals carry an explanatory comment when they are deliberately
  literal (see the `z-index: 100000` ghost comment: "left as a literal on purpose … a TENTH stacking
  literal the analysis's F-6 inventory did not list").
- Existing sibling features for the same gesture: `ensureGuideLayer` / `removeGuideLayer` (alignment
  guides), `startAutoScroll` / `stopAutoScroll`, `ensureDragHandle` / `syncDragHandles`. A new overlay
  element should follow the same create/remove-with-idempotent-getter shape.

## What the phase added

- 6 module-level constants (`DROP_ZONE_HIGHLIGHT_OPACITY`, `_COLOR_VALID`, `_COLOR_INVALID`,
  `SNAP_ANIMATION_DURATION_MS`, `VALID_DROP_ZONE_CLASS`, `INVALID_DROP_ZONE_CLASS`).
- `ensureDropZoneIndicator()` (getter-or-create on `#be-drop-zone-indicator`, mirroring
  `ensureGuideLayer`), `removeDropZoneIndicator()`, `updateDropTargetFeedback(...)`.
- Hook points: one call from `placeGhost`, one from `cleanupDrag`, a transition block in `finalizeDrop`.
- Exports added ONLY to the `module.exports` branch (for tests), NOT to the `else`/`window` branch.
- A retained-state note on the `DragState` typedef.

## Evidence to test your charter against

- `npx mocha test/unit/dnd/drop_targeting.test.js` -> 9 passing
- `npx mocha test/browser_e2e/drop_targeting.spec.js` -> 3 passing
- `npm run lint` -> clean; `node scripts/check_dead_exports.js` -> "409 export(s) checked, 1 skipped
  (not exports), 0 violation(s)"; `npx mocha test/unit/injected_scope_collision.test.js` -> 5 passing;
  `npx mocha test/unit/scripts_hygiene.test.js` -> 31 passing; smoke 11/11.
- One bug found by the new tests and fixed in the same commit: the ghost-center computation read
  `ghostRect.width/height` that the rect literal never carried -> `NaN` -> every drop took the invalid
  branch.

## Answer these, binary, with the artifact you relied on

- **A-1 (seam reuse)**: Does the new overlay reuse the existing create/remove pattern
  (`ensure*`/`remove*` idempotent getter, element created on demand, removed in `cleanupDrag`) rather
  than invent a parallel lifecycle? MET / NOT MET, naming the sibling it mirrors.
- **A-2 (scope)**: Is the change inside the declared scope, i.e. did it avoid changing the core DND
  algorithm (threshold, commit, geometry, snap math) and avoid new unrelated product surface? MET / NOT
  MET. If it DID touch core algorithm math, name it.
- **A-3 (style conventions)**: Does the new code follow the declared style discipline — `setProperty(...,
  'important')` for engine-set styles, constants rather than inline magic values, explanatory comments
  where a literal must stay literal? Name any violation.
- **A-4 (export discipline)**: Is exporting the new symbols ONLY through the `module.exports` branch
  (tests) while NOT publishing them on `window` the CORRECT application of this file's declared rule,
  given its own comment about zero-caller globals and the dead-exports guard? Or is that an
  inconsistency that will bite later? State which, and why.
- **A-5 (test placement)**: Is `test/unit/dnd_drop_targeting.test.js` consistent with how this project
  organises DnD tests — `test/unit/` holds `dnd.test.js`, `dnd_autoscroll.test.js`,
  `dnd_lock_safety.test.js`, `dnd_migration.test.js`, `dnd_phase2.test.js`, `dnd_phase3.test.js`,
  `dnd_phase4.test.js` as FLAT files. (An earlier revision of this phase put the file in a NEW
  `test/unit/dnd/` directory beside them; it has been moved out to the flat convention. Say whether the
  current placement is right and whether a fresh session would find it.) MET / NOT MET.

Finish with exactly one line: `CONSULTANT 3 (ALIGNMENT WITH DECLARED PATTERNS): PASS` or
`CONSULTANT 3 (ALIGNMENT WITH DECLARED PATTERNS): FAIL` plus the single blocking defect if FAIL.
