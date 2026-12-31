/**
 * SCRATCH PROBE (gitignored): picks the pixel metric + crop region for BEYOND-22's witness spec.
 *
 * Measures the sheet's channel spread at several filter states over several candidate crops so the
 * deliverable spec can pin thresholds that are separations, not guesses.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");
const {
  launchExtensionContext,
  bootPage,
  contentCall,
} = require("../../test/browser_e2e/_helpers.js");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

function spread(buf) {
  const png = PNG.sync.read(buf);
  let sum = 0;
  let n = 0;
  let sat = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const r = png.data[i];
    const g = png.data[i + 1];
    const b = png.data[i + 2];
    sum += Math.abs(r - g) + Math.abs(g - b) + Math.abs(b - r);
    sat += Math.max(r, g, b) - Math.min(r, g, b);
    n += 1;
  }
  return {
    pixels: n,
    meanSpread: +(sum / n).toFixed(3),
    meanSat: +(sat / n).toFixed(3),
  };
}

const CROPS = {
  full: null,
  right: { x: 300, y: 0, width: 900, height: 700 },
  band: { x: 300, y: 120, width: 700, height: 480 },
  sheetMid: { x: 420, y: 80, width: 520, height: 560 },
};

describe("PROBE — BEYOND-22 pixel metric", function () {
  this.timeout(900000);
  let ctx, page;

  const setFilters = (values) =>
    page.evaluate((vals) => {
      const band = document.getElementById("be-ctl-band-filters");
      band.scrollIntoView({ block: "center" });
      const rows = Array.from(band.querySelectorAll("input[type=range]"));
      const byName = (needle) =>
        rows.find((s) => {
          const l = (s.closest("div") || {}).querySelector?.("label");
          return l && l.textContent.includes(needle);
        });
      for (const [needle, v] of Object.entries(vals)) {
        const el = byName(needle);
        if (!el) continue;
        el.value = String(v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return true;
    }, values);

  const chain = () =>
    page.evaluate(() => {
      const r = document.documentElement.style;
      return {
        full: r.getPropertyValue("--be-full-filter"),
        hue: r.getPropertyValue("--be-hue-filter"),
      };
    });

  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
    await page.waitForTimeout(1200);
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("measures channel spread per filter state per crop", async function () {
    const states = [
      ["default", {}],
      ["grey0", { Greyscale: 0 }],
      ["grey40", { Greyscale: 40 }],
      ["grey100", { Greyscale: 100 }],
      ["sepia80", { Greyscale: 0, Sepia: 80 }],
    ];
    const rows = [];
    for (const [name, vals] of states) {
      await setFilters(vals);
      await page.waitForTimeout(700);
      const c = await chain();
      const entry = { state: name, chain: c.full };
      for (const [cropName, clip] of Object.entries(CROPS)) {
        const buf = await page.screenshot(clip ? { clip } : {});
        if (cropName === "full") {
          fs.writeFileSync(path.join(OUT, `px-${name}.png`), buf);
        }
        entry[cropName] = spread(buf);
      }
      rows.push(entry);
    }
    console.log("\n== PIXEL METRIC ==\n" + JSON.stringify(rows, null, 2));
    fs.writeFileSync(path.join(OUT, "b22-pixel-metric.json"), JSON.stringify(rows, null, 2));
    const store = await contentCall(ctx, "readGlobalFiltersProbe", []);
    console.log("\n== STORE ==\n" + JSON.stringify(store, null, 2));
  });

  it("measures hue rotation on the same crops", async function () {
    await setFilters({ Greyscale: 0, Sepia: 0 });
    await page.waitForTimeout(500);
    const out = {};
    for (const deg of [0, 120, 240]) {
      const r = await page.evaluate((d) => {
        if (typeof window.applyGlobalFilters !== "function") return { ok: false };
        window.applyGlobalFilters({
          hue: d,
          contrast: 100,
          saturate: 100,
          greyscale: 0,
          sepia: 0,
        });
        const root = document.documentElement.style;
        return {
          ok: true,
          hue: root.getPropertyValue("--be-hue-filter"),
          inv: root.getPropertyValue("--be-inv-hue-filter"),
        };
      }, deg);
      await page.waitForTimeout(500);
      const entry = { applied: r };
      for (const [cropName, clip] of Object.entries(CROPS)) {
        const buf = await page.screenshot(clip ? { clip } : {});
        entry[cropName] = spread(buf);
      }
      out[deg] = entry;
    }
    console.log("\n== HUE PIXELS ==\n" + JSON.stringify(out, null, 2));
    fs.writeFileSync(path.join(OUT, "b22-hue-pixels.json"), JSON.stringify(out, null, 2));
  });
});
