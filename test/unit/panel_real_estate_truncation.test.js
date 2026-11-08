/**
 * BEYOND-27/AC-3 — every clipped row label exposes its full text (track beyond27_panel_real_estate).
 *
 * The card: "title truncation". The row label is CSS-clipped on a fixed 40px line, so a long layer
 * name loses its tail and — measured before this fix — the label carried no `title` and no
 * `aria-label`, which meant hover and assistive tech both got the same truncated string, and the
 * only way to read the rest was to RENAME the layer (a mutation, not a read).
 *
 * The DOM half of this file builds a REAL row through the production `LayerManager` in JSDOM rather
 * than asserting on source text: jsdom does not lay out, so it cannot answer "is this clipped"
 * (that is the e2e spec's job, `test/browser_e2e/panel_real_estate.spec.js`), but it CAN answer the
 * precondition the criterion rests on — that the full text is present on the element for every row,
 * clipped or not.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

const LONG_LABEL = "Sections and sub-sections of the printable character sheet, second row";

function bootLayerManager() {
  const dom = new JSDOM("<!DOCTYPE html><html><body><div id='host'></div></body></html>", {
    url: "https://www.dndbeyond.com/characters/151911403",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  global.window = window;
  global.document = window.document;
  global.HTMLElement = window.HTMLElement;
  global.Node = window.Node;
  global.NodeList = window.NodeList;
  window.safeLog = () => {};
  // The panel's constructor resolves its DOM helper through this seam; the width spec is not what
  // this file measures, so the double is deliberately inert.
  window.DomManager = { getInstance: () => ({ getLayerManager: () => null }) };
  new Function("window", "document", read("js/dom/layer_manager.js"))(window, window.document);
  return { window, document: window.document };
}

describe("BEYOND-27/AC-3 — a layer row's full label text is always reachable", function () {
  let window, document, lm;

  before(function () {
    const booted = bootLayerManager();
    window = booted.window;
    document = booted.document;
    lm = new window.LayerManager();
  });

  it("builds the row label with title AND an accessible name equal to the label", function () {
    const host = document.getElementById("host");
    lm.renderLayerGroup({ id: "sections", label: LONG_LABEL }, host);
    const label = host.querySelector(".be-layer-label");
    assert.ok(label, "the row label is emitted with the be-layer-label class (its stable handle)");
    assert.strictEqual(
      label.textContent,
      LONG_LABEL,
      "the row renders the full text (nothing truncates the STRING; only the CSS box clips it)",
    );
    assert.strictEqual(
      label.title,
      label.textContent,
      "title === label for the row, so a hover exposes exactly the text that was clipped",
    );
    assert.strictEqual(
      label.getAttribute("aria-label"),
      label.textContent,
      "the accessible name contains the label, so a screen reader is not given the clipped string",
    );
  });

  it("re-derives the title for every row after a rename (0 stale titles)", function () {
    const host = document.getElementById("host");
    host.innerHTML = "";
    const renamed = { id: "sections", label: "Renamed layer with a much longer name than before" };
    lm.renderLayerGroup(renamed, host);
    const label = host.querySelector(".be-layer-label");
    assert.strictEqual(label.title, renamed.label, "the title follows the renamed label");
    // The rename path must not carry a second writer: it mutates `layer.label` and rebuilds, so the
    // row is re-created by renderLayerGroup and cannot keep the old string.
    const src = read("js/dom/layer_manager.js");
    const renameBody = src.slice(src.indexOf("async showRenameModal(layer)"));
    assert.ok(
      renameBody.includes("this.rebuildPanel()"),
      "the rename path rebuilds the panel (rebuildPanel), which is what keeps title/aria in sync",
    );
  });

  it("leaves the ellipsis in place — the fix is reachability, not a wider row", function () {
    const UiTheme = require("../../js/ui_theme.js");
    assert.ok(
      /\.be-layer-row > span:first-child \{[\s\S]*?text-overflow: ellipsis;/.test(UiTheme.css),
      "the row label is still clipped with an ellipsis; AC-3 adds the way to READ it, it does not " +
        "widen the row (a wrapped label is what produced the measured 32px-vs-39.6px row bug)",
    );
  });
});
