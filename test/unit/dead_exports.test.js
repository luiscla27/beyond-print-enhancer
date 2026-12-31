/**
 * Dead export audit — the classification half of AC-2 (track
 * dead_exports_20260910).
 *
 * WHY THIS TEST EXISTS
 * --------------------
 * `scripts/audit_dead_exports.js` produces the audit; this file is what stops
 * the audit from being a one-off report. It runs the COMMITTED scanner in-process
 * and fails when:
 *
 *   - a row carries anything other than one of the three verdicts (AC-2), or
 *   - a `test-seam` row does not name the test that reaches it (AC-2), or
 *   - the audit reports a `dead` export that is not in the explicitly handled
 *     list below — i.e. a new unhandled dead export (AC-3/AC-6).
 *
 * It deliberately does NOT assert "there are no dead exports": that would pass
 * vacuously today and say nothing tomorrow. It asserts the dead set is EXACTLY
 * the handled set, so the set must be maintained consciously in both directions.
 */

"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const {
  loadSources,
  buildRows,
  summarize,
} = require("../../scripts/audit_dead_exports.js");
const { check: checkExports, MARKERS } = require("../../scripts/check_dead_exports.js");

const AUDIT = buildRows(loadSources());
const ROWS = AUDIT.rows;
const SUMMARY = summarize(ROWS);
const VERDICTS = ["dead", "test-seam", "live"];

/**
 * Exports the audit is ALLOWED to report as `dead`. Empty is the goal state: a
 * dead export should be retired, not tolerated. Every name here must also be
 * absent from the live audit, so the list cannot rot into a stale alibi.
 */
const HANDLED_DEAD = [];

describe("AC-1/AC-2 — the audit classifies every export on both surfaces", function () {
  it("audits the direct surface and the namespace surface, not just one", function () {
    // The measured baseline (2026-09-10) was 120 `window.*` assignments, of
    // which exactly one was a host property (`window.onresize = null`). The
    // `window.UiTheme` line was retired by this track (119 = 118 + 1), and
    // `feedback_lifecycle_a11y_20260910` added exactly one deliberate new seam —
    // `window.announceBootRestore` (AC-2) — bringing it back to 120 = 119 + 1.
    // `destructive_recovery_20260911` adds ONE more, `window.gateDestructive`
    // (AC-1): every destructive path resolves it at call time, and two of those
    // paths (js/dom/layer_manager.js, js/section_cloning.js) are evaluated BEFORE
    // js/persistence.js, so it must be a window seam rather than an import.
    // `destructive_recovery_20260911` Phase 2 adds SIX more, all deliberate: the
    // undo offer and the restore surface must be reachable from js/controls.js and
    // the destructive sites, and three of those modules (layer_manager,
    // section_cloning, and the controls panel itself) are evaluated BEFORE
    // js/persistence.js owns them — `offerUndo`, `clearUndoOffer`, `hasUndoOffer`,
    // `applyUndo`, `restoreBackupRecord`, `showRestoreSurface` (121 -> 127).
    // `undo_stack_20260911` Phase 1 replaces the single-level undo slot with a real
    // stack and adds SEVEN more (127 -> 134): `pushUndo`, `peekUndo`, `undoDepth`,
    // `clearUndoStack`, `canUndo`, `captureLiveLayout` and `UNDO_STACK_MAX`. Six of
    // them are the mutation surface's entry points — the same lazily-resolved-seam
    // reason as `gateDestructive` above, since the destructive sites and (Phase 2)
    // every other mutation site live in modules evaluated BEFORE persistence.js — and
    // the seventh is annotated in place as a test seam (the O-1 depth bound).
    // A seventh name was written first and then DELETED rather than annotated: a
    // `window.undoStack` convenience object with no reader, which the re-rot guard
    // flagged on the next run. That is the guard doing its job, so it is recorded
    // here rather than quietly dropped.
    // Pinned because a new export must not slip in silently: it has to be
    // audited and classified, and whoever adds one updates this number on
    // purpose — which is what this line is.
    // `undo_stack_20260911` Phase 2a adds ONE more (134 -> 135): `captureUndo`, the
    // single capture-and-push entry point every Phase 2 mutation site calls. Same
    // lazily-resolved-seam reason — those sites live in js/dnd.js,
    // js/properties_panel.js and js/dom/layer_manager.js, all evaluated before
    // js/persistence.js.
    // Phase 2b adds TWO more (135 -> 137): `patchCapturedFields` and
    // `snapshotContainerGeometry`, the late-capture repair primitives. `patchCapturedFields`
    // is called from BOTH js/dnd.js and js/main.js (ONE implementation of the
    // find-this-element-in-a-captured-layout lookup, so the repairs cannot drift apart), and
    // `snapshotContainerGeometry` from js/main.js's resize path — both modules evaluated
    // before js/persistence.js, so both must be seams.
    // Phase 2e adds FOUR more (137 -> 141): `beginMutation` / `pushMutation` (the
    // NON-DEFERRING capture pair — sites whose callers assert synchronously cannot await
    // a scan before mutating) and `snapshotSectionFlags` / `repairSectionFlags` (the
    // compact + borderStyle snapshot and its repair). All four are called from js/main.js,
    // evaluated before js/persistence.js.
    // AC-8 adds THREE more (141 -> 144): `undoLabel` (the affordance's label, read from
    // the stack top), `installUndoShortcut` (the Ctrl/Cmd+Z binding, bound at boot in
    // js/main.js) and `isTextEntryTarget` (the focus guard the binding consults — exported
    // because the guard is asserted directly). A fourth name was written and then DELETED
    // rather than annotated: `__refreshUndoControl`, a test-only seam with no caller, which
    // the re-rot guard flagged on the next run. The event-driven refresh already covers the
    // boot case, so the seam had no reader. Second time this guard has caught one of mine.
    // +1 for `undoScreenLabel` (144 -> 145): AC-V1 round 1 measured that the composed
    // "Undo: <label>" string was being ELLIPSIZED by the panel for a realistic subject, so
    // the label is clamped in one place instead. js/controls.js calls it, and that module is
    // evaluated before js/persistence.js. NOTE: `UNDO_LABEL_MAX` is deliberately NOT
    // exported — the re-rot guard flagged it as a seam with no reader, and it was right.
    // +1 for `MUTATION_CLASSES` (145 -> 146; module exports 144 -> 145): AC-3 of
    // refactor_surface_20260911 declares the mutation-class vocabulary ONCE, in
    // js/persistence.js, and six modules evaluated BEFORE it push through the seam
    // (main, dnd, controls, layer_manager, properties_panel, section_cloning). The VALUES
    // list is deliberately NOT a seam: a reader takes Object.values of the map, and the
    // re-rot guard deletes a seam with no reader of its own.
    // +1 for `Z` (146 -> 147): AC-5 of refactor_surface_20260911 declares the z-index ladder ONCE
    // (a frozen map in js/main.js) instead of bare literals across three modules, and the map must
    // be a seam because its readers (controls, spells_ui, layer_manager) eval before main.js.
    // +3 (148 -> 151): AC-4 of ux_gaps_20260911 splits the refusal copy into the short toast form
    // and the long dialog form — `gateRefusalMessage`, `gateRefusalDetail` and
    // `showGateRefusalDetail` — because the old 21-word sentence outran the toast's measured
    // ~3.5 s window. Three seams for one change, each with a reader (the gate, the dialog, and the
    // Phase 4 suite).
    // +2 (151 -> 153): AC-2 of ux_gaps_20260911 adds the reference surface — `showHelpSurface`,
    // the same dialog the panel's "?" opens (so a suite and a user reach ONE surface), and
    // `HELP_GESTURES`, the shipped list the AC-2 measurement enumerates rather than re-typing.
    // +2 (153 -> 155): AC-1a of first_run_and_panel_20260911 exposes the DERIVATION the card
    // renders (`cardHintText`) and the phrases it draws out of that shipped list
    // (`cardGesturePhrases`), so the convergence suite compares the card's RENDERED TEXT against
    // the product's own derivation instead of re-implementing the join and then checking its own
    // arithmetic. Both have a reader: `test/unit/gesture_surface_convergence.test.js`, which
    // asserts the two gesture surfaces cannot disagree (the defect this change removes).
    // +3 (155 -> 158): AC-2 of first_run_and_panel_20260911 adds the print-settings surface
    // (`showPrintSettingsSurface`, opened by the panel's own "Print settings" control) and exposes
    // its DATA (`PRINT_SETTINGS_REQUIRED`, `PRINT_SETTINGS_HANDLED`) so the suite can assert the
    // README still agrees with what the dialog renders. Exposing the data rather than letting the
    // test re-type it is the whole anti-drift mechanism: two independent lists that drift is the
    // defect AC-2 names, and it is the same defect AC-1a removes from the gesture surfaces.
    // +1 (158 -> 159): AC-4 of the same track exposes the turn-off surface
    // (`showTurnOffSurface`), so the panel's power control and the AC-4 suite open the SAME dialog.
    // Its reader is `test/unit/turn_off_state.test.js`, which asserts the save-then-deactivate
    // order.
    // +1 (159 -> 160): AC-4 of byok_ai_layout_20260915 Phase 2 adds `window.AiSettings` — the BYOK
    // config store (`js/ai_settings.js`), injected by js/background.js right after js/modals.js so
    // the dialog can resolve `Modals.__createModal`. It is a TEST-SEAM namespace, not a product one
    // yet: its only `js/` reader is Phase 4's panel button, and the guard's annotation on the
    // namespace is what keeps that honest. `js/ai_layout.js` (Phase 1's pure core) adds NOTHING
    // here — it publishes no `window.*` at all until Phase 4 gives it a caller.
    // +2 (160 -> 162): AC-1/AC-3 of the same track, Phase 4, add the two seams the arrange flow is
    // made of. `window.AiLayout` is the pure core finally published — it had NO `js/` reader for
    // three phases precisely because a seam with no caller is what this guard exists to delete, and
    // Phase 4 is the caller. `window.AiArrange` is the flow itself, read by js/controls.js's
    // "AI Arrange" row. Both are `live` (a product reader, not a test-seam), so this is the one
    // count bump in the track that does NOT come with an annotation excuse — and that is deliberate:
    // the two bare aliases this file's draft also published (`arrangeWithAi`,
    // `showAiArrangeSurface`) were dropped for having no second reader, which is the guard's own
    // verdict recorded in js/ai_arrange.js.
    // +1 (162 -> 163): the extraction-undo repair adds `window.repairLateExtractions`, because its
    // reader (the extraction site in js/main.js) is evaluated AFTER js/undo.js and every other
    // capture primitive resolves through this seam for exactly that reason. The generic
    // `stripLateAdditions` it wraps is deliberately NOT a seam — its only caller is in-module, and
    // a seam with no outside reader is what the re-rot guard below deletes. `currentExtractionIds`
    // is also NOT a `window.*` of its own; it joins the `LayoutScan` namespace (a member, counted
    // below), which is the surface js/main.js already destructures.
    // +1 (163 -> 164): track byok_svg_borders_20260927, Phase 2, adds `window.AiBorder` — the
    // AC-9 choke point (`renderBorderSvg`) plus the AC-7 reuse library, a namespace with real
    // `js/` readers (js/layout_apply.js, js/section_cloning.js, js/layout_scan.js), which is why
    // this is a count bump with no annotation excuse. It is ONE seam for the whole module
    // deliberately: the module's ten members are `AiBorder.*` (counted as namespace members
    // below), because publishing each as its own `window.*` would multiply the re-rot surface
    // without adding a reader.
    // +3 (164 -> 167): BEYOND-18 (track activation-overlay-be18) adds js/activation_overlay.js
    // with three direct seams. `mountActivationOverlay` and `dismissActivationOverlay` are the
    // two halves of the certified activation-transition affordance — main.js calls both by name
    // (mount before Storage.init(), dismiss after announceBootRestore + on the re-run-prompt
    // refusal path), so both are `live` with product readers. `window.__DDBActivationOverlay`
    // is the module's own idempotence guard surface (the IIFE re-entering on re-injection reads
    // it back) plus the harness's handle for the closure camera assertions in
    // test/browser_e2e/beyond18_activation_overlay_repro.spec.js — a seam whose reader exists
    // in this repo's own e2e, not only in tests, because the filing's acceptance criteria make
    // the overlay's on-camera presence and dismissal the closure evidence.
    // +2 (167 -> 169): BEYOND-19 (track state-feedback-be19) adds `window.showProgress` and
    // `window.clearProgress` — the SHARED in-flight marker, published from js/main.js beside
    // `showFeedback` because they are the same kind of seam (a non-modular caller reaching a
    // surface it resolves at call time). Both are `live` with real product readers in
    // js/controls.js: the Print control raises/clears the marker around an unchanged
    // `window.print()`, and the filter commit raises it around the store write. No annotation
    // excuse applies to either — a seam with only a test reader would be deleted by the re-rot
    // guard below, so shipping them was conditional on wiring both call sites, which is what the
    // track did. They are TWO seams and not one namespace deliberately: `.be-progress` is a single
    // DOM node per operation, so mount and clear are paired calls at different places in the same
    // handler, not a member lookup on a shared object.
    // +1 (169 -> 170): BEYOND-10 (track beyond10_ai_border_refine_loop) adds `window.BorderRefine` —
    // the AI border refinement LOOP's surface. ONE namespace rather than seven `window.*` seams for
    // exactly the reason `window.AiBorder` above is one: the loops members (`open`, `close`,
    // `applyAdjust`, `compare`, `revert`, `getState`, and the two step vocabularies) are reached as
    // `BorderRefine.*` from the module's own DOM handlers and from the orchestration surfaces, and
    // publishing each as its own global would multiply the re-rot surface without adding a reader.
    // Its product reader is real and shipped in the same commit: `js/properties_panel.js` renders a
    // "Refine AI border" row whose click calls `window.BorderRefine.open`. The namespace is READ by
    // `js/` only through that row, which is what keeps the re-rot guard below satisfied without an
    // annotation excuse for the module as a whole.
    // +1 (170 -> 171): refactor_surface_20261101 (Phase 1) adds `window.Boot` — the boot orchestration
    // seam (`js/boot.js`). ONE binding (`window.Boot = { boot }`), exactly like `window.AiBorder`
    // and `window.BorderRefine`: the module's only top-level assignment, and its product reader is
    // `js/main.js`, which calls `await window.Boot.boot()`. Live, with a real product caller.
    // +1 (172 -> 173): BEYOND-12 (track beyond12_settings_export) adds `window.UiPreferences` — the
    // `be.ui` appearance record's read/write/paint seam, exposed so the settings bundle
    // (js/persistence.js, criterion 3 "exported JSON includes ALL user customizations") carries the
    // user's High Contrast choice WITHOUT a second reader of `be.ui` that would drift from the
    // read-through rule in js/controls.js. ONE namespace rather than three `window.*` functions for
    // the reason `window.AiBorder` is one: `raw` / `write` / `apply` are three views of one record
    // reached together, and its product reader is real and shipped in the same commit
    // (js/persistence.js resolves `window.UiPreferences.raw()` when collecting the bundle and
    // `.write()` / `.apply()` when applying one). AUDITED live, not a test seam.
    // +2 (173 -> 175): BEYOND-23 (track beyond23_undo_stack) adds the undo depth/history surface.
    // `window.undoHistory` is the label/timestamp PROJECTION the panel reads (the depth badge's
    // tooltip and the dialog's list both come from it, so the two cannot disagree), and
    // `window.showUndoHistory` is the panel's new "Undo History" row action. Both are `live` with
    // product readers in js/controls.js — no annotation excuse applies to either, which is why the
    // row was wired in the same commit. They are TWO seams and not one namespace deliberately: the
    // read is data and the open is a surface, and the read has a second caller (the tooltip) that
    // must not have to reach through a UI namespace.
    // +1 (175 -> 176): BEYOND-27 (track beyond27_panel_real_estate) adds `window.bootPanelResize`
    // — the seam that mounts the two docked panels' width separators and restores the widths a user
    // chose (js/panel_resize.js). It is a bare FUNCTION, not a module export, and the name is a
    // contract rather than taste: `bootStep("<path>")` in js/boot.js resolves `window[path]` and
    // calls it, so a namespace (`window.PanelResize.boot`) would have to be special-cased in the
    // boot list — measured the hard way this session, when exporting only the namespace left the
    // real page with 0 seams while the namespace WAS present: the step silently no-oped. Its
    // product reader is in the same commit (`js/boot.js`, immediately after `createControls`, the
    // step that creates BOTH panels), so the re-rot guard below has a real caller to find.
    // +1 (176 -> 177): track refactor_main_js_monolith_20261117 adds `window.Shapes` — the shape
    // lifecycle extracted out of js/main.js (createShape, applyShapeAsset, the two angle helpers
    // and the shared createDraggableContainer). ONE namespace, the `window.AiBorder` shape, and
    // its product readers are real: js/controls.js:167 and js/layout_apply.js:162,175 call
    // `window.createShape`, js/layout_ops.js / js/section_cloning.js / js/spells_ui.js call
    // `window.createDraggableContainer`, all resolved at CALL time. The three pre-existing BARE
    // seams are kept beside the namespace for exactly those callers (the extraction must not turn
    // a live call-time seam into a silent no-op), so the delta is +1 and not +1-minus-three.
    assert.strictEqual(SUMMARY.directExports, 179,
      "direct `window.*` assignments (+1 focusManagement from Cluster B; +1 the item-6 resize seam __beAddResizeListener)");
    // 168 -> 169 with the same +1: `window.BorderRefine` is a module export (the module assigns
    // `window.BorderRefine = BorderRefine`, exactly like `window.AiBorder`), not a bare global.
    // 171 -> 172 by the same rule for `window.UiPreferences`: the module assigns the namespace
    // `UiPreferences` to the global, which is a module export on this audit's surface.
    // 172 -> 174 by the same rule for `window.undoHistory` and `window.showUndoHistory`: each is
    // assigned to the global from its declaring module (`js/undo.js`), so both count here too.
    // 174 -> 175 by the same rule for `window.bootPanelResize`: the module assigns the identifier
    // `prBoot` (its own closure function) to the global, which is a module export on this audit's
    // surface, not a bare global.
    // directExports - hostProperties == moduleExports holds at 176 - 1 == 175, which is the
    // invariant `summarize()` computes (scripts/audit_dead_exports.js).
    // 176 -> 177 by the same rule for `window.Shapes`: the module assigns the identifier
    // `Shapes` to the global, which is a module export on this audit's surface.
    assert.strictEqual(SUMMARY.moduleExports, 178,
      "of which module exports (+1 focusManagement from Cluster B; +1 the item-6 resize seam)");
    assert.strictEqual(SUMMARY.hostProperties, 1, "of which host-object properties");
    assert.ok(
      SUMMARY.namespaceMembers > 50,
      "namespace members are audited too (got " + SUMMARY.namespaceMembers + ")",
    );
    assert.strictEqual(SUMMARY.moduleExports + SUMMARY.hostProperties, SUMMARY.directExports, "invariant: directExports = moduleExports + hostProperties");
    assert.ok(
      ROWS.some((r) => r.surface === "direct") && ROWS.some((r) => r.surface === "namespace"),
      "both surfaces are represented",
    );
  });

  it("gives every row exactly one of the three verdicts (never guesses, never omits)", function () {
    const unclassified = ROWS.filter((r) => !VERDICTS.includes(r.verdict));
    assert.deepStrictEqual(
      unclassified.map((r) => `${r.namespace ? r.namespace + "." : ""}${r.name}=${r.verdict}`),
      [],
      "every row must be dead / test-seam / live",
    );
    assert.strictEqual(SUMMARY.unclassified, 0, "the summary agrees");
  });

  it("names the test that reaches a test-seam row (a seam without a reason is not a seam)", function () {
    const seams = ROWS.filter((r) => r.verdict === "test-seam");
    assert.ok(seams.length > 0, "there are kept seams, so this check is not vacuous");
    for (const row of seams) {
      assert.ok(
        row.testFiles.length > 0,
        `${row.namespace ? row.namespace + "." : ""}${row.name} is test-seam but names no test`,
      );
      for (const file of row.testFiles) {
        assert.match(file, /^test\//, "the named consumer is a test file: " + file);
      }
    }
  });

  it("reports a dead export only if it is explicitly handled (AC-3/AC-6)", function () {
    const deadNow = ROWS.filter((r) => r.verdict === "dead").map((r) =>
      r.namespace ? `${r.namespace}.${r.name}` : r.name
    );
    assert.deepStrictEqual(
      deadNow.slice().sort(),
      HANDLED_DEAD.slice().sort(),
      "a dead export must be retired or listed in HANDLED_DEAD with its reason — " +
        "the audit found: " + (deadNow.join(", ") || "(none)"),
    );
    // ...and the handled list must not keep naming things that are no longer
    // dead (which would let a stale entry excuse a future regression).
    const allLabels = new Set(
      ROWS.map((r) => (r.namespace ? `${r.namespace}.${r.name}` : r.name)),
    );
    for (const handled of HANDLED_DEAD) {
      assert.ok(
        !allLabels.has(handled),
        `${handled} is listed as handled but is still in the audit — the entry is stale`,
      );
    }
  });
});

describe("AC-5/AC-6 — the kept seams are annotated and the surface cannot re-rot", function () {
  // `checkExports()` at suite scope walks js/ plus the whole test tree to resolve callers. That is
  // ~34 s on its own (MEASURED, scripts/check_dead_exports.js) and is load-time work for the whole
  // block, so the budget is explicit here rather than failing as a TIMEOUT that reads like a hang.
  this.timeout(30000);
  const RESULT = checkExports();

  it("inspects the export surface rather than passing on nothing (not vacuous)", function () {
    assert.ok(
      RESULT.checked.length > 100,
      "the guard checked a real surface (got " + RESULT.checked.length + " exports)",
    );
    assert.ok(
      RESULT.skipped.some((s) => s.label === "onresize"),
      "the host property window.onresize is skipped as 'not an export'",
    );
  });

  it("AC-5: every kept export with no product caller carries a reason at its declaring site", function () {
    // The guard is the mechanism, but AC-5's claim is specifically about the
    // ANNOTATION, so it is asserted here in those terms: no kept export may
    // reach the guard through the ALLOWLISTED waiver without a written reason.
    for (const f of RESULT.findings) {
      assert.fail(
        `${f.label} (${f.file}:${f.line}) is kept with no caller and no reason comment`,
      );
    }
    // ...and the seam rows the track annotated must be visible as annotated, not
    // merely absent from the findings (an empty findings list could also mean the
    // rows were dropped from the audit).
    const seams = ROWS.filter((r) => r.verdict === "test-seam" && r.kind !== "host-property");
    assert.ok(seams.length > 0, "there are kept seams");
    // ONE tree scan for the whole loop, not one per seam: loadSources() walks every source file
    // (~1.8 s per call MEASURED at 10 seams), so calling it inside the loop made this case
    // O(seams x tree) and drove it past mocha's default budget as the roster grew.
    const SOURCES = loadSources();
    for (const row of seams) {
      const lines = SOURCES[row.file].lines;
      const block = lines
        .slice(Math.max(0, row.line - 9), row.line)
        .join("\n");
      assert.ok(
        MARKERS.some((re) => re.test(block)),
        `${row.namespace ? row.namespace + "." : ""}${row.name} (${row.file}:${row.line}) ` +
          "is kept with no product caller — its declaring site must say why",
      );
    }
  });

  it("AC-6: the guard reports zero violations on the current surface", function () {
    assert.deepStrictEqual(
      RESULT.findings.map((f) => f.label),
      [],
      "the export surface must not contain a new unannotated, uncalled export",
    );
    assert.deepStrictEqual(
      RESULT.staleAllow.map((a) => a.name),
      [],
      "no stale ALLOWLISTED waiver (a waiver that no longer matches hides a regression)",
    );
  });
});

describe("AC-7 — retiring window.UiTheme did not disturb the theme (no behaviour change)", function () {
  const THEME_SRC = fs.readFileSync(
    path.resolve(__dirname, "../../js/ui_theme.js"),
    "utf8",
  );

  /** Evaluate the theme module the way a content script does: in a live window. */
  function bootTheme() {
    const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", {
      runScripts: "outside-only",
    });
    dom.window.eval(THEME_SRC);
    return dom;
  }

  it("still self-injects its stylesheet at module scope (injectTheme() runs on load)", function () {
    // The export removed by this track was never the injection path — the module
    // calls injectTheme() at module scope, before the export block. This pins
    // that removing `window.UiTheme = UiTheme` did not take the theme with it.
    const dom = bootTheme();
    const styles = dom.window.document.querySelectorAll("#ddb-print-ui-theme");
    assert.strictEqual(styles.length, 1, "exactly one injected stylesheet");
    const css = styles[0].textContent;
    assert.ok(css.length > 10000, "the emitted stylesheet is substantial (got " + css.length + ")");
    assert.match(css, /--be-[a-z-]+\s*:/, "the token layer is present in the emitted CSS");
  });

  it("leaves the retired export retired (window.UiTheme stays gone)", function () {
    const dom = bootTheme();
    assert.strictEqual(
      typeof dom.window.UiTheme,
      "undefined",
      "window.UiTheme was retired by dead_exports_20260910 — do not re-add it",
    );
  });
});
