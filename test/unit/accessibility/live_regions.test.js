"use strict";

/**
 * Accessibility regression tests — Cluster C (Phase 3, track accessibility_rescore_20261112):
 * the ONE house announcement seam.
 *
 * WHAT THIS PINS, and why it is a single seam rather than a new one:
 *   candidate_c.md's primary failure mode is COMPETING LIVE REGIONS — two assertive containers
 *   announcing over each other, or one being dropped. This product already funnels every transient
 *   announcement through `js/modals.js`:
 *
 *     - `showFeedback(msg, type)`  → one polite region per info/success toast,
 *                                    one ASSERTIVE region per error toast   (modals.js:632-661)
 *     - `showProgress(text)`       → one polite in-flight marker            (modals.js:821-836)
 *     - `showUndoToast(label, …)`  → one polite offer                       (modals.js:855-870)
 *
 *   Cluster C does NOT add a region: it makes those three regions ATOMIC (candidate_c.md's unmet
 *   half — `grep -rn "aria-atomic" js/` measured ZERO before this phase) and it adds a guard test
 *   that fails if a future change introduces a live region in a file outside the audited set.
 *
 * Real DOM (JSDOM) through the shared debt harness, per AC-3 of the track spec.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { boot } = require("../encapsulation_debt/debt_harness.js");

function bootRooted() {
  return boot(
    '<!DOCTYPE html><html><body><div id="print-layout-wrapper"></div></body></html>',
  );
}

describe("a11y_live_regions — the house toast seam is one atomic region", function () {
  let ctx, window, document;
  beforeEach(function () {
    ctx = bootRooted();
    window = ctx.window;
    document = ctx.document;
  });
  afterEach(function () {
    ctx.cleanup();
  });

  it("an info toast is a polite atomic status region", function () {
    assert.strictEqual(typeof window.showFeedback, "function", "showFeedback seam missing");
    window.showFeedback("Layer order updated");
    const toast = document.querySelector(".be-feedback");
    assert.ok(toast, "toast was not mounted");
    assert.strictEqual(toast.getAttribute("role"), "status");
    assert.strictEqual(toast.getAttribute("aria-live"), "polite");
    assert.strictEqual(
      toast.getAttribute("aria-atomic"),
      "true",
      "the pill must be announced as ONE unit, not per changed node",
    );
  });

  it("an error toast stays assertive AND atomic (interruption path)", function () {
    window.showFeedback("Could not save — nothing was changed.", "error");
    const toast = document.querySelector(".be-feedback-error");
    assert.ok(toast, "error toast was not mounted");
    assert.strictEqual(toast.getAttribute("role"), "alert");
    assert.strictEqual(toast.getAttribute("aria-live"), "assertive");
    assert.strictEqual(toast.getAttribute("aria-atomic"), "true");
  });

  it("the in-flight progress marker is a polite atomic status region", function () {
    const node = window.showProgress("Preparing print preview");
    assert.ok(node, "progress marker was not mounted");
    assert.strictEqual(node.getAttribute("role"), "status");
    assert.strictEqual(node.getAttribute("aria-live"), "polite");
    assert.strictEqual(node.getAttribute("aria-atomic"), "true");
    window.clearProgress(node);
    assert.strictEqual(document.querySelector(".be-progress"), null, "marker must be removed");
  });
});

describe("a11y_live_regions — no SECOND competing live region may appear", function () {
  const JS_DIR = path.resolve(__dirname, "../../../js");

  /**
   * Files allowed to declare a live region (the audited set, phase 3 report §1.1).
   *
   * `focus_management.js` is on the list because it is NOT a new region: it is Cluster B's
   * delivered announcer (`#be-focus-announcer`, `announceFocus`), written earlier in this same
   * track and already injected before this phase's work. It announces a different event class from
   * the house toast seam — a FOCUS move, which must not be interrupted by and must not interrupt
   * transient status — so it is a sixth owner, not a second competing region. Listing it here is
   * what keeps the guard honest: any file NOT named below that sets `aria-live` still fails.
   */
  const AUDITED = [
    "activation_overlay.js",
    "ai_arrange.js",
    "ai_settings.js",
    "focus_management.js",
    "modals.js",
    "shape_picker.js",
  ];

  function jsFiles() {
    const names = fs.readdirSync(JS_DIR).filter((n) => n.endsWith(".js"));
    return names.map((n) => ({ name: n, body: fs.readFileSync(path.join(JS_DIR, n), "utf8") }));
  }

  it("every file that sets aria-live is on the audited list", function () {
    const offenders = jsFiles()
      .filter((f) => f.body.includes('setAttribute("aria-live"'))
      .map((f) => f.name)
      .filter((n) => !AUDITED.includes(n));
    assert.deepStrictEqual(
      offenders,
      [],
      `a live region was added outside the audited seam set: ${offenders.join(", ")}. ` +
        "Announcements belong on window.showFeedback / window.showProgress (js/modals.js), " +
        "NOT on a new region — candidate_c.md's competing-region failure mode.",
    );
  });

  it("the house seam files still declare the audited regions", function () {
    const declaring = jsFiles()
      .filter((f) => f.body.includes('setAttribute("aria-live"'))
      .map((f) => f.name)
      .sort();
    // Superset check, not equality: this guard exists to catch a NEW region, and to catch the
    // seam silently disappearing (a removed region is an un-announced surface, not a clean tree).
    AUDITED.forEach((name) => {
      assert.ok(
        declaring.includes(name),
        `${name} no longer declares a live region — the seam it owns was removed`,
      );
    });
  });

  it("all three house announcement surfaces are atomic", function () {
    const modals = fs.readFileSync(path.join(JS_DIR, "modals.js"), "utf8");
    const atomicCount = (modals.match(/setAttribute\("aria-atomic", "true"\)/g) || []).length;
    assert.ok(
      atomicCount >= 3,
      `expected >= 3 atomic announcement surfaces in js/modals.js (toast, progress, undo offer), got ${atomicCount}`,
    );
  });
});
