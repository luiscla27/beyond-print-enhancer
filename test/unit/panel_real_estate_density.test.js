/**
 * BEYOND-27/AC-2 — the layer panel gets cheaper per group, and loses NOTHING.
 * (track beyond27_panel_real_estate)
 *
 * The card: "crowded layer panel". Each layer group spends four vertical bands — the row, the
 * three-state visibility strip (BEYOND-9, which owns its own line on purpose: the row's flex line
 * was measured full at 229px), the chip well, and the inter-group gap. The fix tightens the three
 * bands that carry no control, and nothing else.
 *
 * WHAT THIS FILE CAN AND CANNOT SETTLE. jsdom does not lay out, so the ≥8px claim is measured in
 * the real panel by `test/browser_e2e/panel_real_estate.spec.js`. What jsdom CAN settle — and what
 * this file pins, because it is the half that regresses silently — is (a) every tightened constant
 * and (b) the control census: the criterion's "zero loss of controls" is a COUNT, and a future
 * density pass that buys pixels by hiding the visibility strip would fail here, not in a review.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

/** The per-group vertical cost the PRE-change tree paid, from the composition it shipped:
 *  group gap 8 + row 40 + row gap 3 + strip 20 + strip gap 3 + well (4+4 padding + 20 min-height +
 *  2 gap) = 104px. The e2e spec measures the same number in the real panel; this constant exists so
 *  the arithmetic half fails in the fast suite if a band creeps back. */
const BASELINE_GROUP_COST = 104;
const REQUIRED_SAVING = 8;

function boot() {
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
  window.DomManager = { getInstance: () => ({ getLayerManager: () => null }) };
  new Function("window", "document", read("js/dom/layer_manager.js"))(window, window.document);
  return window;
}

const cssBlock = (css, selector) => {
  const m = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{[\\s\\S]*?\\}`).exec(css);
  return m ? m[0].replace(/\s+/g, " ") : "";
};
const px = (block, prop) => {
  const m = new RegExp(`${prop}:\\s*(-?[0-9.]+)px`).exec(block);
  return m ? Number(m[1]) : null;
};

describe("BEYOND-27/AC-2 — a layer group is ≥8px cheaper and keeps every control", function () {
  let window, document, UiTheme, group, row, strip, well;

  before(function () {
    window = boot();
    document = window.document;
    UiTheme = require("../../js/ui_theme.js");
    const lm = new window.LayerManager();
    lm.renderLayerGroup({ id: "shapes-custom-1", label: "Custom layer" }, document.getElementById("host"));
    group = document.querySelector(".be-layer-group");
    row = document.querySelector(".be-layer-row");
    strip = document.querySelector(".be-layer-mode-strip");
    well = document.querySelector(".be-layer-content-list");
  });

  it("loses no control: 4 row buttons + 3 visibility segments + the count badge", function () {
    assert.strictEqual(
      row.querySelectorAll("button").length,
      4,
      "the row keeps all four of its buttons (print, view, lock, delete)",
    );
    assert.strictEqual(
      strip.querySelectorAll("button").length,
      3,
      "the three-state visibility strip keeps all three segments (Print only / Both / Screen only)",
    );
    assert.ok(document.querySelector(".be-layer-count"), "the count badge is still rendered");
    assert.ok(well, "the chip well is still rendered");
  });

  it("tightens only the bands that carry no control", function () {
    const rowCss = cssBlock(UiTheme.css, ".be-layer-row");
    assert.strictEqual(px(rowCss, "height"), UiTheme.tiers.row, "the row keeps its fixed 40px height");
    assert.strictEqual(px(rowCss, "margin-bottom"), 2, "the row's own bottom gap is 2px");
    assert.strictEqual(px(group.style.marginBottom + "px", "margin"), null);
    assert.strictEqual(group.style.marginBottom, "2px", "the inter-group gap is 2px (was 8px)");
    assert.strictEqual(
      px(cssBlock(UiTheme.css, ".be-layer-mode-strip"), "margin"),
      null,
      "the strip's shorthand margin is not a single px value (it is 0 0 2px 0) — see the next check",
    );
    assert.ok(
      /\.be-layer-mode-strip \{[\s\S]*?margin: 0 0 1px 0;/.test(UiTheme.css),
      "the strip sits 1px above the well (was 3px)",
    );
    assert.ok(
      /\.be-layer-mode-seg \{[\s\S]*?height: 20px;/.test(UiTheme.css),
      "the segments keep their 20px hit height — tightening them would cost the control, not the air",
    );
    assert.strictEqual(well.style.padding, "2px", "the chip well's padding is 2px (was 4px)");
    assert.strictEqual(well.style.minHeight, "18px", "the well reserves 18px (was 20px)");
    assert.strictEqual(well.style.marginTop, "0px", "the well's gap to the strip is 0 (was 2px)");
  });

  it("the tightened composition is ≥8px cheaper per group than the shipped one", function () {
    const rowCss = cssBlock(UiTheme.css, ".be-layer-row");
    const stripBlock = cssBlock(UiTheme.css, ".be-layer-mode-strip");
    const stripGap = Number(/margin: 0 0 ([0-9.]+)px 0;/.exec(stripBlock)[1]);
    const groupGap = Number(group.style.marginBottom.replace("px", ""));
    const wellPadding = Number(well.style.padding.replace("px", ""));
    const cost =
      groupGap +
      px(rowCss, "height") +
      px(rowCss, "margin-bottom") +
      20 + // the strip's segment height, asserted above
      stripGap +
      Number(well.style.minHeight.replace("px", "")) +
      Number(well.style.marginTop.replace("px", "")) +
      wellPadding * 2;
    assert.ok(
      cost <= BASELINE_GROUP_COST - REQUIRED_SAVING,
      `per-group vertical cost is ${cost}px; AC-2 requires ≤ ${BASELINE_GROUP_COST - REQUIRED_SAVING}px ` +
        `(the shipped ${BASELINE_GROUP_COST}px minus ${REQUIRED_SAVING}px)`,
    );
  });
});
