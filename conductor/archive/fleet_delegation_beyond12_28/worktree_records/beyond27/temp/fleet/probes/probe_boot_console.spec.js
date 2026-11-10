/**
 * THROWAWAY probe (temp/): what does the boot sequence say in the isolated world?
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — boot console", function () {
  this.timeout(900000);
  let ctx, page;
  const seen = [];

  before(async function () {
    ctx = await launchExtensionContext();
    const p = await ctx.newPage();
    p.on("console", (m) => seen.push(`[${m.type()}] ${m.text()}`));
    p.on("pageerror", (e) => seen.push(`[pageerror] ${e.message}`));
    page = await bootPage(ctx, { page: p }).catch(async () => {
      // bootPage may take a page; if not, fall back to the plain call and miss early logs.
      return bootPage(ctx);
    });
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("reports", async function () {
    const filtered = seen.filter((l) => /panel|boot|error|seam/i.test(l));
    console.log("\n== CONSOLE (" + filtered.length + " of " + seen.length + ") ==\n" + filtered.join("\n"));
    console.log("seams:", await page.evaluate(() => document.querySelectorAll(".be-panel-seam").length));
  });
});
