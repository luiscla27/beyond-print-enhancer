/**
 * THROWAWAY probe (temp/): after a drag, why is the tray 8px wider than its computed width?
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — tray after drag, deep", function () {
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
    const deep = () => {
      const tray = document.getElementById("print-enhance-controls");
      const cs = getComputedStyle(tray);
      const r = tray.getBoundingClientRect();
      return {
        rect: { w: +r.width.toFixed(2), left: +r.left.toFixed(2), right: +r.right.toFixed(2) },
        offsetWidth: tray.offsetWidth,
        clientWidth: tray.clientWidth,
        scrollWidth: tray.scrollWidth,
        cssWidth: cs.width,
        padding: cs.padding,
        border: cs.borderWidth,
        boxSizing: cs.boxSizing,
        transform: cs.transform,
        zoom: cs.zoom,
        inlineStyle: tray.getAttribute("style"),
        parentZoom: getComputedStyle(tray.parentElement).zoom,
        parentTransform: getComputedStyle(tray.parentElement).transform,
        varValue: getComputedStyle(document.documentElement).getPropertyValue("--be-w-control"),
        svgVar: getComputedStyle(tray).getPropertyValue("--be-w-control"),
      };
    };
    console.log("\nbefore:", JSON.stringify(await page.evaluate(deep), null, 1));
    const box = await page.evaluate(() => {
      const s = document.querySelector('.be-panel-seam[data-panel="control"]');
      const r = s.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + 200 };
    });
    await page.mouse.move(box.x, box.y);
    await page.mouse.down();
    await page.mouse.move(box.x + 80, box.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    console.log("after drag:", JSON.stringify(await page.evaluate(deep), null, 1));
    await page.evaluate(() => document.querySelector('.be-panel-seam[data-panel="control"]').focus());
    await page.keyboard.press("End");
    await page.waitForTimeout(400);
    console.log("after End:", JSON.stringify(await page.evaluate(deep), null, 1));
  });
});
