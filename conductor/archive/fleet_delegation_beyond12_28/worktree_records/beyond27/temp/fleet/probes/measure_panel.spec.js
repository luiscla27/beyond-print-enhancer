/**
 * THROWAWAY probe (temp/, never committed): measures the panel geometry the BEYOND-27 e2e spec will
 * assert, in the real extension page, and reconstructs the PRE-change group cost in the same layout.
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

describe("probe — panel geometry", function () {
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
    const m = await page.evaluate(() => {
      const tray = document.getElementById("print-enhance-controls");
      const rail = document.getElementById("print-enhance-layer-manager");
      const groups = Array.from(document.querySelectorAll(".be-layer-group"));
      const g = groups[0];
      const row = g && g.querySelector(".be-layer-row");
      const strip = g && g.querySelector(".be-layer-mode-strip");
      const well = g && g.querySelector(".be-layer-content-list");
      const after = g ? Math.round(g.getBoundingClientRect().height) : null;
      // Reconstruct the PRE-change bands in this same layout (all four are inline-overridable: the
      // shipped values were 8 / 3 / 3 / 4+20+2).
      let before = null;
      if (g && row && strip && well) {
        g.style.marginBottom = "8px";
        row.style.marginBottom = "3px";
        strip.style.marginBottom = "3px";
        well.style.padding = "4px";
        well.style.minHeight = "20px";
        well.style.marginTop = "2px";
        before = Math.round(g.getBoundingClientRect().height);
        // restore
        g.style.marginBottom = "2px";
        row.style.marginBottom = "";
        strip.style.marginBottom = "";
        well.style.padding = "3px";
        well.style.minHeight = "18px";
        well.style.marginTop = "1px";
      }
      return {
        viewport: { w: window.innerWidth, h: window.innerHeight },
        trayWidth: tray ? Math.round(tray.getBoundingClientRect().width) : null,
        railWidth: rail ? Math.round(rail.getBoundingClientRect().width) : null,
        groupCount: groups.length,
        groupHeightAfter: after,
        groupHeightBefore: before,
        seams: Array.from(document.querySelectorAll(".be-panel-seam")).map((s) => ({
          key: s.dataset.panel,
          display: s.style.display || getComputedStyle(s).display,
          rect: (() => {
            const r = s.getBoundingClientRect();
            return { left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
          })(),
        })),
        rowButtons: row ? row.querySelectorAll("button").length : 0,
        segs: strip ? strip.querySelectorAll("button").length : 0,
        badge: !!(g && g.querySelector(".be-layer-count")),
        labels: Array.from(document.querySelectorAll(".be-layer-row > span:first-child")).map((l) => ({
          text: l.textContent,
          clipped: l.scrollWidth > l.clientWidth,
          title: l.title,
          cls: l.className,
        })),
      };
    });
    console.log("\n== PANEL GEOMETRY ==\n" + JSON.stringify(m, null, 2));
  });
});
