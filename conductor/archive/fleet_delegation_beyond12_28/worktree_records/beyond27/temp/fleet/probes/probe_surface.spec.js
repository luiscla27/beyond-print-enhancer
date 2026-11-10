/**
 * THROWAWAY probe (temp/): which PanelResize surface actually reached the real page?
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — PanelResize surface", function () {
  this.timeout(900000);
  let ctx, page;
  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("reports", async function () {
    const out = await page.evaluate(() => ({
      panelResize: typeof window.PanelResize,
      keys: window.PanelResize ? Object.keys(window.PanelResize) : null,
      bootFn: window.PanelResize ? typeof window.PanelResize.boot : null,
      legacyAlias: typeof window.bootPanelResize,
      bootNs: typeof window.Boot,
      seams: document.querySelectorAll(".be-panel-seam").length,
      trayWidth: document.getElementById("print-enhance-controls")
        ? document.getElementById("print-enhance-controls").offsetWidth
        : null,
      varControl: getComputedStyle(document.documentElement).getPropertyValue("--be-w-control"),
    }));
    console.log("\n== SURFACE ==\n" + JSON.stringify(out, null, 2));
  });
});
