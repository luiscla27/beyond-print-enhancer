/**
 * THROWAWAY probe (temp/, never committed): what box does the tray's 420px width produce?
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — tray box model", function () {
  this.timeout(900000);
  let ctx, page;
  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("measures", async function () {
    const out = await page.evaluate(() => {
      const tray = document.getElementById("print-enhance-controls");
      const seam = document.querySelector('.be-panel-seam[data-panel="control"]');
      const read = (tag) => {
        const cs = getComputedStyle(tray);
        const r = tray.getBoundingClientRect();
        return {
          tag,
          rect: Math.round(r.width),
          cssWidth: cs.width,
          boxSizing: cs.boxSizing,
          padding: cs.padding,
          border: cs.borderWidth,
          varValue: getComputedStyle(document.documentElement).getPropertyValue("--be-w-control"),
          minWidth: cs.minWidth,
          maxWidth: cs.maxWidth,
          zoom: cs.zoom,
          transform: cs.transform,
        };
      };
      const steps = [read("default")];
      seam.focus();
      seam.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }));
      steps.push(read("afterEnd"));
      return steps;
    });
    console.log("\n== TRAY BOX ==\n" + JSON.stringify(out, null, 2));
  });
});
