/**
 * THROWAWAY probe (temp/): ask the ISOLATED world directly what it can see.
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — isolated world surface", function () {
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
    const sw = ctx.serviceWorkers()[0] || (await ctx.waitForEvent("serviceworker"));
    const out = await sw.evaluate(async () => {
      const tabs = await chrome.tabs.query({});
      const tab = tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop() || tabs[0];
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        world: "ISOLATED",
        func: () => ({
          panelResize: typeof window.PanelResize,
          keys: window.PanelResize ? Object.keys(window.PanelResize) : null,
          boot: typeof window.Boot,
          seams: document.querySelectorAll(".be-panel-seam").length,
          varControl: getComputedStyle(document.documentElement).getPropertyValue("--be-w-control"),
        }),
      });
      return res[0].result;
    });
    console.log("\n== ISOLATED WORLD ==\n" + JSON.stringify(out, null, 2));
    console.log("main-world seams:", await page.evaluate(() => document.querySelectorAll(".be-panel-seam").length));
  });
});
