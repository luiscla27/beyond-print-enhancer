/**
 * SCRATCH PROBE (gitignored): the hue-rotation pixel metric for BEYOND-22's witness spec.
 *
 * Drives the product's OWN picker swatches (page.evaluate cannot call applyGlobalFilters — it lives in
 * the content script's isolated world, measured: `{ok:false}` in probe 2), and reads per-channel means
 * over the same crop so the spec can assert a channel-dominance change instead of a magic number.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");
const {
  launchExtensionContext,
  bootPage,
} = require("../../test/browser_e2e/_helpers.js");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });
const CLIP = { x: 420, y: 80, width: 520, height: 560 };

function channels(buf) {
  const png = PNG.sync.read(buf);
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    r += png.data[i];
    g += png.data[i + 1];
    b += png.data[i + 2];
    n += 1;
  }
  return { meanR: +(r / n).toFixed(2), meanG: +(g / n).toFixed(2), meanB: +(b / n).toFixed(2) };
}

describe("PROBE — BEYOND-22 hue metric", function () {
  this.timeout(900000);
  let ctx, page;

  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
    await page.waitForTimeout(1200);
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("drives the picker swatches and records per-channel means", async function () {
    // Clean slate: greyscale 0 so the sheet keeps its colour (the picker previews against it).
    await page.evaluate(() => {
      const band = document.getElementById("be-ctl-band-filters");
      band.scrollIntoView({ block: "center" });
      const rows = Array.from(band.querySelectorAll("input[type=range]"));
      const grey = rows.find((s) => {
        const l = (s.closest("div") || {}).querySelector?.("label");
        return l && l.textContent.includes("Greyscale");
      });
      grey.value = "0";
      grey.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await page.waitForTimeout(600);
    const base = await page.screenshot({ clip: CLIP });

    const openPicker = () =>
      page.evaluate(() => {
        const btn = Array.from(
          document.querySelectorAll("#be-ctl-band-filters button"),
        ).find((b) => /Color Picker/i.test(b.textContent || ""));
        btn.click();
        const hp = Array.from(document.querySelectorAll("div")).find(
          (d) =>
            d.style &&
            d.style.position === "fixed" &&
            String(d.style.zIndex) === "20000",
        );
        return { open: !!hp, swatches: hp ? hp.querySelectorAll("div[title^='Hue']").length : 0 };
      });

    const clickSwatch = (deg, sat) =>
      page.evaluate(
        ({ deg, sat }) => {
          const hp = Array.from(document.querySelectorAll("div")).find(
            (d) =>
              d.style &&
              d.style.position === "fixed" &&
              String(d.style.zIndex) === "20000",
          );
          const target = Array.from(hp.querySelectorAll("div[title^='Hue']")).find(
            (s) => s.title === `Hue: ${deg}°, Sat: ${sat}%`,
          );
          if (!target) return { ok: false };
          target.click();
          const root = document.documentElement.style;
          return {
            ok: true,
            hue: root.getPropertyValue("--be-hue-filter"),
            inv: root.getPropertyValue("--be-inv-hue-filter"),
            label: (() => {
              const rows = Array.from(
                document.querySelectorAll("#be-ctl-band-filters input[type=range]"),
              );
              const h = rows.find((s) => {
                const l = (s.closest("div") || {}).querySelector?.("label");
                return l && l.textContent.includes("Hue Shift");
              });
              const l = (h.closest("div") || {}).querySelector?.("label");
              return { slider: h.value, label: l && l.textContent };
            })(),
          };
        },
        { deg, sat },
      );

    const opened = await openPicker();
    await page.waitForTimeout(400);
    const results = { opened, base: channels(base), steps: [] };
    for (const [deg, sat] of [
      [0, 100],
      [120, 100],
      [240, 100],
    ]) {
      const r = await clickSwatch(deg, sat);
      await page.waitForTimeout(700);
      const buf = await page.screenshot({ clip: CLIP });
      fs.writeFileSync(path.join(OUT, `hue-${deg}.png`), buf);
      results.steps.push({ deg, sat, applied: r, pixels: channels(buf) });
    }
    console.log("\n== HUE CHANNELS ==\n" + JSON.stringify(results, null, 2));
    fs.writeFileSync(path.join(OUT, "b22-hue-channels.json"), JSON.stringify(results, null, 2));
  });
});
