"use strict";

/**
 * Accessibility regression tests — Cluster C (Phase 3, track accessibility_rescore_20261112):
 * disclosure STATE and the residual accessible names.
 *
 * The audit (phase 3 report §1.2-1.3) measured three gaps:
 *   1. `#be-ctl-collapse` (js/controls.js:417-433) folds the panel but exposed no state at all;
 *   2. the properties panel's Border Style control (js/properties_panel.js:572-597) renders a swatch
 *      and had NO accessible name (title was its only text);
 *   3. `#be-btn-add-shape`'s disabled REASON lived only in `title`, so a screen reader announced a
 *      "dimmed" button with no statement of what would enable it.
 *
 * The tray/band heads (makeCollapsibleHead, js/controls.js:51-92) were already correct and are
 * re-pinned here so a later refactor cannot quietly unwire them.
 *
 * Real DOM (JSDOM) through the shared debt harness, per AC-3 of the track spec.
 */

const assert = require("assert");
const { boot } = require("../encapsulation_debt/debt_harness.js");

const MINIMAL_HTML =
  '<!DOCTYPE html><html><body><div id="print-layout-wrapper"></div></body></html>';

const SECTION_SHEET_HTML = `<!DOCTYPE html><html><body>
  <div class="ct-character-sheet-desktop"><div class="ct-character-sheet__inner">
    <div class="be-section-wrapper" id="wrapper-traits" data-title="Traits">
      <div class="print-section-container" id="section-traits">
        <div class="print-section-header"><span>Traits</span></div>
        <div class="print-section-content">hello</div>
      </div>
    </div>
  </div></div>
</body></html>`;

const RECT = {
  left: 0, top: 0, width: 100, height: 80, right: 100, bottom: 80, x: 0, y: 0,
  toJSON() { return this; },
};

function panelHost(document) {
  const panel = document.createElement("div");
  panel.id = "print-enhance-properties-panel";
  document.body.appendChild(panel);
  return panel;
}

// ---------------------------------------------------------------------------
// 1. Panel minimise control — a disclosure that now states its state
// ---------------------------------------------------------------------------

describe("a11y_disclosure — #be-ctl-collapse exposes aria-expanded + aria-controls", function () {
  let ctx, window, document, btn;
  beforeEach(function () {
    ctx = boot(MINIMAL_HTML);
    window = ctx.window;
    document = ctx.document;
    window.createControls();
    btn = document.getElementById("be-ctl-collapse");
  });
  afterEach(function () {
    ctx.cleanup();
  });

  it("starts expanded and points at a real region", function () {
    assert.ok(btn, "minimise control missing");
    assert.strictEqual(btn.getAttribute("aria-expanded"), "true");
    const controls = btn.getAttribute("aria-controls");
    assert.strictEqual(controls, "be-ctl-scroll");
    assert.ok(
      document.getElementById(controls),
      `aria-controls must resolve to a real element (got "${controls}")`,
    );
  });

  it("the referenced region is the panel's scroll port", function () {
    const region = document.getElementById("be-ctl-scroll");
    assert.ok(region.classList.contains("be-ctl-scroll"));
    // The tray/band heads point INTO this region, so it is the region whose contents fold.
    assert.ok(
      region.querySelector('[id^="be-ctl-tray-"]'),
      "scroll port should hold the trays whose disclosure state this control changes",
    );
  });

  it("clicking folds the panel AND flips the announced state", function () {
    const container = document.getElementById("print-enhance-controls");
    btn.dispatchEvent(new window.Event("click"));
    assert.strictEqual(btn.getAttribute("aria-expanded"), "false");
    assert.ok(container.classList.contains("be-ctl-collapsed"), "class is the visual half");
    btn.dispatchEvent(new window.Event("click"));
    assert.strictEqual(btn.getAttribute("aria-expanded"), "true");
    assert.ok(!container.classList.contains("be-ctl-collapsed"));
  });
});

// ---------------------------------------------------------------------------
// 2. Tray / band heads — re-pinned (they were already correct)
// ---------------------------------------------------------------------------

describe("a11y_disclosure — tray and band heads stay wired", function () {
  let ctx, document;
  beforeEach(function () {
    ctx = boot(MINIMAL_HTML);
    document = ctx.document;
    ctx.window.createControls();
  });
  afterEach(function () {
    ctx.cleanup();
  });

  it("each head still states expanded and names its group", function () {
    ["be-ctl-tray-layout", "be-ctl-tray-output", "be-ctl-band-properties", "be-ctl-band-filters"].forEach(
      (id) => {
        const head = document.getElementById(`${id}-head`);
        assert.ok(head, `head for ${id} missing`);
        assert.strictEqual(head.getAttribute("aria-expanded"), "true", `${id} head lost its state`);
        assert.strictEqual(head.getAttribute("aria-controls"), id, `${id} head lost its target`);
        assert.ok(document.getElementById(id), `${id} head points at a missing group`);
      },
    );
  });

  it("folding a head flips only that head's state", function () {
    const head = document.getElementById("be-ctl-tray-layout-head");
    head.dispatchEvent(new (document.defaultView.Event)("click"));
    assert.strictEqual(head.getAttribute("aria-expanded"), "false");
    const other = document.getElementById("be-ctl-tray-output-head");
    assert.strictEqual(other.getAttribute("aria-expanded"), "true");
  });
});

// ---------------------------------------------------------------------------
// 3. Residual accessible names
// ---------------------------------------------------------------------------

describe("a11y_names — the Border Style control has an accessible name", function () {
  let ctx, window, document;
  beforeEach(function () {
    ctx = boot(SECTION_SHEET_HTML);
    window = ctx.window;
    document = ctx.document;
    const card = document.getElementById("section-traits");
    card.getBoundingClientRect = () => RECT;
    panelHost(document);
    window.setActiveSection(card);
    window.PropertiesPanel.updatePropertiesPanel();
  });
  afterEach(function () {
    ctx.cleanup();
  });

  it("carries an aria-label (its only content is a swatch div)", function () {
    const btn = document.querySelector(".be-prop-border-button");
    assert.ok(btn, "border control missing");
    assert.strictEqual(btn.getAttribute("aria-label"), "Change border style");
    assert.strictEqual(btn.getAttribute("aria-haspopup"), "dialog");
  });

  it("the visible content really is text-free (so the name is load-bearing)", function () {
    const btn = document.querySelector(".be-prop-border-button");
    assert.ok(btn.querySelector(".be-border-preview"), "swatch preview missing");
    assert.strictEqual(btn.textContent.trim(), "", "a text label would make the aria-label redundant");
  });
});

describe("a11y_names — #be-btn-add-shape states why it is unavailable", function () {
  let ctx, window, document, btn;
  beforeEach(function () {
    ctx = boot(MINIMAL_HTML);
    window = ctx.window;
    document = ctx.document;
    window.createControls();
    btn = document.getElementById("be-btn-add-shape");
  });
  afterEach(function () {
    delete window.PeDom;
    ctx.cleanup();
  });

  it("disabled: aria-disabled + the enable-route in the name", function () {
    assert.ok(btn, "#be-btn-add-shape missing");
    window.PeDom = () => ({ getLayerManager: () => ({ activeLayerId: null }) });
    window.PropertiesPanel.updateControlsState();
    assert.strictEqual(btn.getAttribute("aria-disabled"), "true");
    assert.match(btn.getAttribute("aria-label"), /select a layer in Layer Management/i);
    assert.match(btn.getAttribute("aria-label"), /^Add Shape/, "visible label must lead the name");
  });

  it("enabled: no aria-disabled, plain name back", function () {
    window.PeDom = () => ({ getLayerManager: () => ({ activeLayerId: "shapes-default" }) });
    window.PropertiesPanel.updateControlsState();
    assert.strictEqual(btn.getAttribute("aria-disabled"), null);
    assert.strictEqual(btn.getAttribute("aria-label"), "Add Shape");
  });
});
