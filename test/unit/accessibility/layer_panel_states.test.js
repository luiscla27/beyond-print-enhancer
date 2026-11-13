"use strict";

/**
 * Accessibility regression tests — Cluster C (Phase 3, track accessibility_rescore_20261112):
 * the layer panel's disclosure state and the position-bearing restack announcement.
 *
 * Two measured gaps are pinned here (phase 3 report §1.3-1.4):
 *   1. the panel header's Minimize/Restore control announced its LABEL but never its STATE — a
 *      collapsed rail and an expanded panel were indistinguishable to assistive tech
 *      (js/dom/layer_manager.js:363-380, 2299-2312);
 *   2. a restack (arrow key, row drop, Home/End) announced the positionless sentence
 *      "Layer order updated", so the one fact a sighted user reads off the panel — WHERE the row
 *      landed — was missing from the announcement (js/dom/layer_manager.js:1508-1541).
 *
 * The announcement rides the EXISTING house seam (`window.showFeedback`, js/modals.js:632-661);
 * no second live region is created, which is candidate_c.md's primary failure mode.
 *
 * Plain JSDOM + a direct module require, mirroring test/unit/layer_manager_ui.test.js.
 */

const assert = require("assert");
const { JSDOM } = require("jsdom");

const LAYER_MANAGER_PATH = require.resolve("../../../js/dom/layer_manager.js");

describe("a11y_layer_panel — the minimise control states expanded/collapsed", function () {
  let dom, window, document, LayerManager;

  beforeEach(function () {
    dom = new JSDOM(
      '<!DOCTYPE html><html><body>' +
        '<div id="print-enhance-shapes-layer"></div>' +
        '<div id="print-enhance-sections-layer"></div>' +
        "</body></html>",
    );
    window = dom.window;
    document = window.document;
    global.document = document;
    global.window = window;
    global.HTMLElement = window.HTMLElement;
    global.NodeList = window.NodeList;
    window.DomManager = {
      getInstance: () => ({
        getLayoutRoot: () => ({ element: document.body }),
        getShapesContainer: () => ({ element: document.body }),
      }),
    };
    window.updatePrintStyles = () => {};
    LayerManager = require("../../../js/dom/layer_manager.js");
  });

  afterEach(function () {
    delete global.document;
    delete global.window;
    delete global.HTMLElement;
    delete global.NodeList;
    delete global.safeLog;
    delete require.cache[LAYER_MANAGER_PATH];
  });

  it("starts expanded (aria-expanded=true) beside its existing name", function () {
    const lm = new LayerManager();
    const panel = lm.createPanel();
    const btn = panel.querySelector(".be-layer-min-btn");
    assert.ok(btn, "minimise control missing");
    assert.strictEqual(btn.getAttribute("aria-expanded"), "true");
    assert.strictEqual(btn.getAttribute("aria-label"), "Minimize");
  });

  it("minimise flips the announced state to false, restore flips it back", function () {
    const lm = new LayerManager();
    lm.createPanel();
    lm.toggleMinimize();
    let btn = lm.panel.querySelector(".be-layer-min-btn");
    assert.strictEqual(btn.getAttribute("aria-expanded"), "false", "collapsed rail must say so");
    assert.strictEqual(btn.getAttribute("aria-label"), "Restore");
    lm.toggleMinimize();
    btn = lm.panel.querySelector(".be-layer-min-btn");
    assert.strictEqual(btn.getAttribute("aria-expanded"), "true");
    assert.strictEqual(btn.getAttribute("aria-label"), "Minimize");
  });

  it("refreshMinimizeControl keeps state and copy in one step", function () {
    const lm = new LayerManager();
    lm.createPanel();
    lm.isMinimized = true;
    lm.refreshMinimizeControl();
    const btn = lm.panel.querySelector(".be-layer-min-btn");
    assert.strictEqual(btn.getAttribute("aria-expanded"), "false");
    assert.strictEqual(btn.textContent, "Restore");
  });
});

describe("a11y_layer_panel — a restack announces WHERE the layer landed", function () {
  let dom, window, document, LayerManager, messages;

  beforeEach(function () {
    dom = new JSDOM(
      '<!DOCTYPE html><html><body>' +
        '<div id="print-enhance-shapes-layer"></div>' +
        '<div id="print-enhance-sections-layer"></div>' +
        "</body></html>",
    );
    window = dom.window;
    document = window.document;
    global.document = document;
    global.window = window;
    global.HTMLElement = window.HTMLElement;
    global.NodeList = window.NodeList;
    window.DomManager = {
      getInstance: () => ({
        getLayoutRoot: () => ({ element: document.body }),
        getShapesContainer: () => ({ element: document.body }),
      }),
    };
    window.updatePrintStyles = () => {};
    messages = [];
    window.showFeedback = (m) => messages.push(m);
    LayerManager = require("../../../js/dom/layer_manager.js");
  });

  afterEach(function () {
    delete global.document;
    delete global.window;
    delete global.HTMLElement;
    delete global.NodeList;
    delete global.safeLog;
    delete require.cache[LAYER_MANAGER_PATH];
  });

  it("names the layer and its 1-based position within the stack", function () {
    const lm = new LayerManager();
    lm.createPanel();
    const watched = lm.shapeLayers[0];
    lm.updatePrintZIndexes(false, watched.id);
    assert.strictEqual(messages.length, 1, "exactly one announcement per restack");
    const msg = messages[0];
    assert.match(msg, /^Layer order updated/, "the established prefix is kept");
    // the label is data, not a pattern: assert the suffix as a literal string
    // (a RegExp built from the label would read "(Default)" as a capture group).
    assert.ok(msg.endsWith(`— ${watched.label} is now 1 of ${lm.shapeLayers.length}`),
        "position-bearing suffix: " + msg);
  });

  it("a caller that does not know the moved layer keeps the plain sentence", function () {
    const lm = new LayerManager();
    lm.createPanel();
    lm.updatePrintZIndexes(false);
    assert.deepStrictEqual(messages, ["Layer order updated"]);
  });

  it("silent resyncs announce nothing at all", function () {
    const lm = new LayerManager();
    lm.createPanel();
    lm.updatePrintZIndexes(true, lm.shapeLayers[0].id);
    assert.deepStrictEqual(messages, []);
  });

  it("orderAnnouncement degrades safely for an unknown id", function () {
    const lm = new LayerManager();
    assert.strictEqual(lm.orderAnnouncement("no-such-layer"), "Layer order updated");
    assert.strictEqual(lm.orderAnnouncement(null), "Layer order updated");
  });
});
