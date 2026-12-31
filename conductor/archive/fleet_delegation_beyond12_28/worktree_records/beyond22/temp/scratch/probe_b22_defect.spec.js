/**
 * SCRATCH PROBE (not a deliverable; /temp/ is gitignored): measures BEYOND-22's two
 * suspected defects in the real product before AC text is written.
 *
 * D1 — "falsy zero": `currentFilters.greyscale || 100` (js/controls.js:696, 729, 754, 773)
 *      treats a legitimate 0 as "unset", so the Tint picker's snapshot/selection starts at
 *      100 when the sheet is at 0.
 * D2 — its consequence on the Undo path: opening the Tint picker, choosing nothing, and
 *      dismissing it re-applies the SNAPSHOT — so the sheet visibly changes and the change is
 *      not what the user had.
 *
 *   npx mocha temp/scratch/probe_b22_defect.spec.js --timeout 900000
 */
"use strict";

const fs = require("fs");
const path = require("path");
const {
  launchExtensionContext,
  bootPage,
  contentCall,
} = require("../../test/browser_e2e/_helpers.js");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

const readChain = (page) =>
  page.evaluate(() => {
    const r = document.documentElement.style;
    return {
      full: r.getPropertyValue("--be-full-filter"),
      deco: r.getPropertyValue("--be-decoration-filter"),
      hue: r.getPropertyValue("--be-hue-filter"),
      inv: r.getPropertyValue("--be-inv-hue-filter"),
    };
  });

describe("PROBE — BEYOND-22 falsy-zero defect", function () {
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

  it("records the store defaults", async function () {
    const store = await contentCall(ctx, "readGlobalFiltersProbe", []);
    console.log("\n== STORE (fresh profile) ==\n" + JSON.stringify(store, null, 2));
    fs.writeFileSync(path.join(OUT, "b22-store-defaults.json"), JSON.stringify(store, null, 2));
  });

  it("drives greyscale to 0 and records the picker's idea of it", async function () {
    const before = await readChain(page);
    const driven = await page.evaluate(() => {
      const band = document.getElementById("be-ctl-band-filters");
      band.scrollIntoView({ block: "center" });
      const rows = Array.from(band.querySelectorAll("input[type=range]"));
      const pick = (needle) =>
        rows.find((s) => {
          const l = (s.closest("div") || {}).querySelector?.("label");
          return l && l.textContent.includes(needle);
        });
      const grey = pick("Greyscale");
      const set = (el, v) => {
        el.value = String(v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      set(grey, 0);
      const labelAfter0 = (grey.closest("div") || {}).querySelector?.("label")?.textContent;
      return { greyValue: grey.value, labelAfter0 };
    });
    await page.waitForTimeout(600);
    const at0 = await readChain(page);
    const store0 = await contentCall(ctx, "readGlobalFiltersProbe", []);
    console.log(
      "\n== GREYSCALE 0 ==\n" +
        JSON.stringify({ before, driven, at0, store0 }, null, 2),
    );
    fs.writeFileSync(
      path.join(OUT, "b22-greyscale0.json"),
      JSON.stringify({ before, driven, at0, store0 }, null, 2),
    );
    await page.screenshot({ path: path.join(OUT, "b22-01-greyscale0.png") });
  });

  it("opens the Tint picker and reads its cached greyscale", async function () {
    const out = await page.evaluate(() => {
      const btn = Array.from(
        document.querySelectorAll("#be-ctl-band-filters button"),
      ).find((b) => /Color Picker/i.test(b.textContent || ""));
      btn.click();
      const pickerZ = "20000";
      const hp = Array.from(document.querySelectorAll("div")).find(
        (d) => d.style && d.style.position === "fixed" && String(d.style.zIndex) === pickerZ,
      );
      if (!hp) return { open: false };
      const ranges = Array.from(hp.querySelectorAll("input[type=range]")).map((s) => s.value);
      const gl = hp.querySelector("label");
      return { open: true, display: getComputedStyle(hp).display, ranges, label: gl && gl.textContent };
    });
    console.log("\n== TINT PICKER (sheet at greyscale 0) ==\n" + JSON.stringify(out, null, 2));
    fs.writeFileSync(path.join(OUT, "b22-picker-at-0.json"), JSON.stringify(out, null, 2));
    await page.screenshot({ path: path.join(OUT, "b22-02-picker-at-0.png") });
  });

  it("dismisses the picker without choosing anything and records what changed", async function () {
    const dismissed = await page.evaluate(() => {
      // An outside click is the product's own dismiss gesture (js/controls.js, document click
      // listener -> revertPickerChanges()). It must restore the PRE-OPEN state.
      const target = document.querySelector(".print-section-container") || document.body;
      target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      const greySlider = (() => {
        const rows = Array.from(
          document.querySelectorAll("#be-ctl-band-filters input[type=range]"),
        );
        return rows.find((s) => {
          const l = (s.closest("div") || {}).querySelector?.("label");
          return l && l.textContent.includes("Greyscale");
        });
      })();
      const label = (greySlider.closest("div") || {}).querySelector?.("label");
      return { sliderValue: greySlider.value, label: label && label.textContent };
    });
    await page.waitForTimeout(600);
    const after = await readChain(page);
    const store = await contentCall(ctx, "readGlobalFiltersProbe", []);
    console.log(
      "\n== AFTER DISMISS (nothing chosen) ==\n" +
        JSON.stringify({ dismissed, after, store }, null, 2),
    );
    fs.writeFileSync(
      path.join(OUT, "b22-after-dismiss.json"),
      JSON.stringify({ dismissed, after, store }, null, 2),
    );
    await page.screenshot({ path: path.join(OUT, "b22-03-after-dismiss.png") });
  });
});
