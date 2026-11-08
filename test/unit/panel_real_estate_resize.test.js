/**
 * BEYOND-27/AC-1 — the docked panels' widths are the user's (track beyond27_panel_real_estate).
 *
 * The card: "two large side panels". Both panels shipped at a FIXED width (tray 248px, rail 250px =
 * 498px of permanent chrome), and nothing in the product let a user change it. AC-1 asks for a
 * visible, keyboard-reachable seam control per panel, clamped to a declared min/max, with the choice
 * surviving a reload through the `be.ui` store.
 *
 * WHAT IS SETTLED HERE (fast suite, jsdom): the seam's contract (role/aria/tabindex/aria-controls),
 * the clamp arithmetic at BOTH ends, the keyboard gesture, and the `be.ui` read-merge — a width
 * writer that dropped `highContrast` would be a silent regression of BEYOND-11.
 * WHAT IS NOT: the rendered geometry (a real 48px+ delta in a real page) and the reload round-trip.
 * jsdom does not lay out, so those two are measured in `test/browser_e2e/panel_real_estate.spec.js`.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");

/** A chrome.storage.local double that keeps ONE shared record, like the real store does. */
function makeStore(initial) {
  const state = Object.assign({}, initial);
  const calls = { get: 0, set: 0 };
  return {
    state,
    calls,
    api: {
      get(key) {
        calls.get += 1;
        return Promise.resolve({ [key]: state[key] });
      },
      set(obj) {
        calls.set += 1;
        Object.assign(state, obj);
        return Promise.resolve();
      },
    },
  };
}

function boot(store) {
  const dom = new JSDOM(
    `<!DOCTYPE html><html><body>
       <div id="print-enhance-controls"></div>
       <div id="print-enhance-layer-manager" class="be-layer-panel"></div>
     </body></html>`,
    { url: "https://www.dndbeyond.com/characters/151911403", pretendToBeVisual: true },
  );
  const { window } = dom;
  global.window = window;
  global.document = window.document;
  global.HTMLElement = window.HTMLElement;
  global.Node = window.Node;
  window.safeLog = () => {};
  if (store) window.chrome = { storage: { local: store.api } };
  new Function("window", "document", fs.readFileSync(path.join(ROOT, "js/panel_resize.js"), "utf8"))(
    window,
    window.document,
  );
  return window;
}

const seamOf = (document, key) => document.querySelector(`.be-panel-seam[data-panel="${key}"]`);
const widthVar = (window, name) => window.document.documentElement.style.getPropertyValue(name);

describe("BEYOND-27/AC-1 — each docked panel has a clamped, keyboard-reachable width seam", function () {
  it("mounts one visible separator per panel, wired to its panel and to the declared range", async function () {
    const window = boot(null);
    await window.bootPanelResize();
    // The declared range is read from the RENDERED contract (each seam's own aria-valuemin/max),
    // not from a source constant: the module publishes one seam (`window.bootPanelResize`, the
    // name `bootStep("bootPanelResize")` resolves) and nothing else, so the assertion has to go
    // through the DOM the product actually produces.
    const declared = Array.from(window.document.querySelectorAll(".be-panel-seam")).map((seam) => ({
      key: seam.getAttribute("data-panel"),
      min: Number(seam.getAttribute("aria-valuemin")),
      max: Number(seam.getAttribute("aria-valuemax")),
    }));
    assert.strictEqual(declared.length, 2, "both docked panels are covered (tray + rail)");
    declared.forEach((spec) => {
      const seam = seamOf(window.document, spec.key);
      assert.ok(seam, `a seam exists for the ${spec.key} panel`);
      assert.strictEqual(seam.getAttribute("role"), "separator", "the seam is a real separator role");
      assert.strictEqual(seam.getAttribute("aria-orientation"), "vertical", "vertical separator");
      assert.strictEqual(seam.tabIndex, 0, "the seam is in the tab order (keyboard reachable)");
      assert.strictEqual(
        seam.getAttribute("aria-valuemin"),
        String(spec.min),
        "the declared minimum is ANNOUNCED, not just enforced",
      );
      assert.strictEqual(seam.getAttribute("aria-valuemax"), String(spec.max), "…and the maximum");
      assert.strictEqual(
        seam.getAttribute("aria-controls"),
        spec.key === "control" ? "print-enhance-controls" : "print-enhance-layer-manager",
        "the seam names the panel it resizes",
      );
    });
  });

  it("boots at the shipped defaults when no choice was ever recorded", async function () {
    const window = boot(null);
    await window.bootPanelResize();
    assert.strictEqual(widthVar(window, "--be-w-control"), "248px", "the tray keeps its 248px default");
    assert.strictEqual(widthVar(window, "--be-w-layer"), "250px", "the rail keeps its 250px default");
  });

  it("moves the width by the keyboard step and clamps at BOTH declared ends", async function () {
    const window = boot(null);
    await window.bootPanelResize();
    const seam = seamOf(window.document, "control");
    const press = (key, opts) => {
      const e = new window.KeyboardEvent("keydown", Object.assign({ key, bubbles: true, cancelable: true }, opts));
      seam.dispatchEvent(e);
    };

    press("ArrowRight");
    assert.strictEqual(widthVar(window, "--be-w-control"), "256px", "one ArrowRight is one 8px step");
    assert.strictEqual(seam.getAttribute("aria-valuenow"), "256", "aria-valuenow tracks the width");

    press("End");
    assert.strictEqual(widthVar(window, "--be-w-control"), "420px", "End lands exactly on the max");
    press("ArrowRight");
    assert.strictEqual(widthVar(window, "--be-w-control"), "420px", "an over-range request stays on the max");

    press("Home");
    assert.strictEqual(widthVar(window, "--be-w-control"), "200px", "Home lands exactly on the min");
    press("ArrowLeft");
    assert.strictEqual(widthVar(window, "--be-w-control"), "200px", "an under-range request stays on the min");

    press("ArrowRight", { shiftKey: true });
    assert.strictEqual(widthVar(window, "--be-w-control"), "224px", "Shift is the large step (24px)");
  });

  it("records the width in be.ui without dropping another field of that record", async function () {
    const store = makeStore({ "be.ui": { highContrast: true } });
    const window = boot(store);
    await window.bootPanelResize();
    const seam = seamOf(window.document, "layer");
    // The rail grows to the LEFT (it is docked right), so ArrowLeft is the growing direction here.
    seam.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }),
    );
    await new Promise((r) => setTimeout(r, 10));
    assert.ok(store.calls.set >= 1, "the choice is persisted (not session-scoped)");
    assert.deepStrictEqual(
      store.state["be.ui"].highContrast,
      true,
      "the high-contrast preference (BEYOND-11) survives the width write — the writer read-merges",
    );
    assert.strictEqual(
      store.state["be.ui"].panelWidths.layer,
      258,
      "the layer panel's chosen width is the recorded one (250 + 8)",
    );
  });

  it("restores a stored width, and clamps a stored value that is out of range", async function () {
    const store = makeStore({ "be.ui": { panelWidths: { control: 9999, layer: 120 } } });
    const window = boot(store);
    await window.bootPanelResize();
    assert.strictEqual(
      widthVar(window, "--be-w-control"),
      "420px",
      "an over-range STORED width is clamped to the declared max, not honoured",
    );
    assert.strictEqual(
      widthVar(window, "--be-w-layer"),
      "200px",
      "an under-range stored width is clamped to the declared min (a 120px panel would clip every row)",
    );
    assert.strictEqual(seamOf(window.document, "control").getAttribute("aria-valuenow"), "420");
  });

  it("double-click puts the panel back on its shipped default", async function () {
    const store = makeStore({ "be.ui": { panelWidths: { control: 380 } } });
    const window = boot(store);
    await window.bootPanelResize();
    const seam = seamOf(window.document, "control");
    assert.strictEqual(widthVar(window, "--be-w-control"), "380px", "the stored width is applied");
    seam.dispatchEvent(new window.MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    assert.strictEqual(widthVar(window, "--be-w-control"), "248px", "double-click restores the default");
  });

  it("the panels' stylesheets consume the properties (a var in the source, not a second constant)", function () {
    const theme = fs.readFileSync(path.join(ROOT, "js", "ui_theme.js"), "utf8");
    const printStyles = fs.readFileSync(path.join(ROOT, "js", "print_styles.js"), "utf8");
    assert.ok(
      /#print-enhance-controls \{[\s\S]*?width: var\(--be-w-control, 248px\);/.test(theme),
      "the control tray's width is the custom property, with 248px only as its fallback",
    );
    assert.ok(
      /\.be-layer-panel \{[\s\S]*?width: var\(--be-w-layer, 250px\);/.test(printStyles),
      "the layer rail's width is the custom property, with 250px only as its fallback",
    );
    assert.ok(
      /#print-enhance-controls \{\s*padding: 10px !important;[\s\S]*?\}/.test(theme),
      "the tray's block still owns its own metrics (the width fix did not split the rule)",
    );
  });

  it("hides the seam where the narrow-viewport guard owns the width", async function () {
    const window = boot(null);
    await window.bootPanelResize();
    const seam = seamOf(window.document, "control");
    // jsdom reports innerWidth 1024 by default; the guard starts at 900 (js/ui_theme.js media queries).
    Object.defineProperty(window, "innerWidth", { value: 800, configurable: true });
    window.dispatchEvent(new window.Event("resize"));
    assert.strictEqual(
      seam.style.display,
      "none",
      "below 900px the guard's !important widths win, so the seam is hidden rather than lying",
    );
  });
});
