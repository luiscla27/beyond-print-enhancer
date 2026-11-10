/**
 * SCRATCH PROBE (not a deliverable, gitignored under /temp/): measures the CURRENT state of the
 * CANVAS FILTERS surface so BEYOND-22's acceptance criteria are written against pixels, not guesses.
 *
 *   npx mocha temp/scratch/probe_filters.spec.js --timeout 900000
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { launchExtensionContext, bootPage } = require("../../test/browser_e2e/_helpers.js");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

describe("PROBE — CANVAS FILTERS surface, current state", function () {
  this.timeout(900000);
  let ctx, page;

  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("measures the band's place, fold state and controls", async function () {
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => {
      const panel = document.getElementById("print-enhance-controls");
      const band = document.getElementById("be-ctl-band-filters");
      const scroll = panel ? panel.querySelector(".be-ctl-scroll") : null;
      const hueRow = (() => {
        const s = document.querySelector("#be-ctl-band-filters input[type=range]");
        return s ? s.closest("div") : null;
      })();
      const rect = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) };
      };
      const ranges = Array.from(document.querySelectorAll("#be-ctl-band-filters input[type=range]"))
        .map((s) => ({
          min: s.min, max: s.max, value: s.value,
          display: getComputedStyle(s).display,
          rect: rect(s),
          label: (s.closest("div") || {}).querySelector?.("label")?.textContent || null,
        }));
      const buttons = Array.from(document.querySelectorAll("#be-ctl-band-filters button"))
        .map((b) => ({ id: b.id || null, text: (b.textContent || "").trim(), aria: b.getAttribute("aria-label") }));
      return {
        viewport: { w: window.innerWidth, h: window.innerHeight },
        panel: rect(panel),
        scrollport: scroll ? { clientHeight: scroll.clientHeight, scrollHeight: scroll.scrollHeight, scrollTop: scroll.scrollTop } : null,
        band: rect(band),
        bandFolded: band ? band.classList.contains("be-ctl-folded") : null,
        bandHeadAriaExpanded: band ? band.querySelector(".be-ctl-fold")?.getAttribute("aria-expanded") : null,
        headText: band ? (band.querySelector(".be-ctl-fold")?.textContent || "").trim() : null,
        hueRowRect: rect(hueRow),
        ranges,
        buttons,
        rootsVars: {
          full: document.documentElement.style.getPropertyValue("--be-full-filter"),
          decoration: document.documentElement.style.getPropertyValue("--be-decoration-filter"),
          hue: document.documentElement.style.getPropertyValue("--be-hue-filter"),
        },
      };
    });
    console.log("\n== PROBE: CANVAS FILTERS ==");
    console.log(JSON.stringify(m, null, 2));
    fs.writeFileSync(path.join(OUT, "filters-before.json"), JSON.stringify(m, null, 2));
    await page.screenshot({ path: path.join(OUT, "00-panel-default.png"), fullPage: false });
  });

  it("opens the surface and measures the geometry again", async function () {
    const opened = await page.evaluate(() => {
      const band = document.getElementById("be-ctl-band-filters");
      if (!band) return { ok: false, reason: "no band" };
      band.scrollIntoView({ block: "center" });
      const r = band.getBoundingClientRect();
      const scroll = document.querySelector("#print-enhance-controls .be-ctl-scroll");
      return {
        ok: true,
        scrolledIntoView: { top: Math.round(r.top), bottom: Math.round(r.bottom) },
        scrollTop: scroll ? scroll.scrollTop : null,
        bandHeight: Math.round(r.height),
        visibleButtons: Array.from(band.querySelectorAll("button")).filter((b) => {
          const br = b.getBoundingClientRect();
          return br.width > 0 && br.height > 0;
        }).length,
        folded: band.classList.contains("be-ctl-folded"),
      };
    });
    console.log("\n== PROBE: after scrollIntoView ==");
    console.log(JSON.stringify(opened, null, 2));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "01-band-scrolled.png") });
  });

  it("drives greyscale and reads the applied chain", async function () {
    const before = await page.evaluate(() => ({
      vars: document.documentElement.style.getPropertyValue("--be-full-filter"),
      deco: document.documentElement.style.getPropertyValue("--be-decoration-filter"),
    }));
    const out = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll("#be-ctl-band-filters input[type=range]"));
      const byLabel = {};
      inputs.forEach((s) => {
        const l = (s.closest("div") || {}).querySelector?.("label")?.textContent || "";
        byLabel[l.split(":")[0].trim()] = s;
      });
      const g = byLabel["🌑 Greyscale"] || inputs[3];
      if (!g) return { ok: false };
      const set = (v) => {
        g.value = String(v);
        g.dispatchEvent(new Event("input", { bubbles: true }));
      };
      set(0);
      const at0 = {
        full: document.documentElement.style.getPropertyValue("--be-full-filter"),
        deco: document.documentElement.style.getPropertyValue("--be-decoration-filter"),
      };
      set(100);
      const at100 = {
        full: document.documentElement.style.getPropertyValue("--be-full-filter"),
        deco: document.documentElement.style.getPropertyValue("--be-decoration-filter"),
      };
      set(40);
      const at40 = {
        full: document.documentElement.style.getPropertyValue("--be-full-filter"),
        deco: document.documentElement.style.getPropertyValue("--be-decoration-filter"),
      };
      return { ok: true, at0, at100, at40, labels: Object.keys(byLabel) };
    });
    console.log("\n== PROBE: greyscale drive ==");
    console.log(JSON.stringify({ before, ...out }, null, 2));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "02-greyscale-40.png") });
  });

  it("opens the Tint picker and inventories its commit affordances", async function () {
    const out = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll("#be-ctl-band-filters button"))
        .find((b) => /Color Picker/i.test(b.textContent || ""));
      if (!btn) return { ok: false, reason: "no color picker button" };
      btn.click();
      const pickers = Array.from(document.body.children).filter((el) => {
        const t = (el.textContent || "").trim();
        return /Tint/.test(t) && el !== document.getElementById("print-enhance-controls");
      });
      const picker = pickers[0] || null;
      const r = picker ? picker.getBoundingClientRect() : null;
      return {
        ok: true,
        found: !!picker,
        rect: r ? { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) } : null,
        display: picker ? getComputedStyle(picker).display : null,
        buttons: picker ? Array.from(picker.querySelectorAll("button")).map((b) => ({
          id: b.id || null, text: (b.textContent || "").trim(), aria: b.getAttribute("aria-label"),
        })) : [],
        swatches: picker ? picker.querySelectorAll("div[title^='Hue']").length : 0,
        ranges: picker ? Array.from(picker.querySelectorAll("input[type=range]")).map((s) => ({ min: s.min, max: s.max, value: s.value })) : [],
      };
    });
    console.log("\n== PROBE: Tint picker ==");
    console.log(JSON.stringify(out, null, 2));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "03-tint-picker.png") });
  });
});
