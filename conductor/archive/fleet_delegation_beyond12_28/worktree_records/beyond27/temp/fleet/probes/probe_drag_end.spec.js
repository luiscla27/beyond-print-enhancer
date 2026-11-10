/**
 * THROWAWAY probe (temp/): replicate the spec's drag-then-End sequence and dump the seam state.
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — drag then End", function () {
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
    const geom = () => {
      const tray = document.getElementById("print-enhance-controls");
      const seam = document.querySelector('.be-panel-seam[data-panel="control"]');
      return {
        tray: Math.round(tray.getBoundingClientRect().width),
        var: getComputedStyle(document.documentElement).getPropertyValue("--be-w-control"),
        now: seam.getAttribute("aria-valuenow"),
        seams: document.querySelectorAll(".be-panel-seam").length,
      };
    };
    console.log("\nbefore drag:", JSON.stringify(await page.evaluate(geom)));
    const seamBox = await page.evaluate(() => {
      const s = document.querySelector('.be-panel-seam[data-panel="control"]');
      const r = s.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + 200 };
    });
    await page.mouse.move(seamBox.x, seamBox.y);
    await page.mouse.down();
    await page.mouse.move(seamBox.x + 80, seamBox.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(150);
    console.log("after drag:", JSON.stringify(await page.evaluate(geom)));

    await page.evaluate(() => document.querySelector('.be-panel-seam[data-panel="control"]').focus());
    await page.keyboard.press("End");
    await page.waitForTimeout(150);
    console.log("after End:", JSON.stringify(await page.evaluate(geom)));
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(150);
    console.log("after ArrowRight:", JSON.stringify(await page.evaluate(geom)));
  });
});
