/**
 * Browser E2E — BEYOND-22 "Canvas Filters surface never shown open
 * (greyscale/hue/defaults/reset/Apply/Undo)".
 *
 * WHAT THIS FILE IS FOR. The card is a WITNESS gap: the surface exists and is unit-tested
 * (`test/unit/encapsulation_debt/controls_panel.test.js`, `test/unit/filters_ui.test.js`) but no
 * browser case ever showed it open, so nothing proved that a USER can see it or that the state it
 * paints is the state it persists. Every case below therefore reports a measurement, not an
 * existence check:
 *
 *   CARD-AC-1  shown open        rects inside the panel's scrollport, labels, 8 visible controls, PNG
 *   CARD-AC-2  greyscale         the emitted chain AND the rendered sheet's colourfulness, 3 points
 *   CARD-AC-3  hue               two swatches: chain + inverse + label + rendered channel dominance
 *   CARD-AC-4  defaults          store / sliders / labels / chain on a fresh profile
 *   CARD-AC-5  reset             the four decoration defaults restored, persisted, hue left alone
 *   CARD-AC-6  apply             slider commit + `Tint` Continue, durable across a reload
 *   CARD-AC-7  undo               dismissing a preview restores the pre-open state and writes nothing,
 *                                in the falsy-zero regime (greyscale 0 / saturate 0)
 *
 * WHY THE STORE IS READ THROUGH `contentCall`. `chrome.storage` is reachable only from the content
 * script's isolated world; `page.evaluate` runs in the page's MAIN world, where `window.Storage` is
 * `undefined` (measured). `readGlobalFiltersProbe` is the existing isolated-world read
 * (ux_quick_wins_20261025 Phase 6) — this spec reuses it rather than adding a second way in.
 *
 * WHY THE PIXELS ARE MEASURED ON A CROP. The panel paints `filter: none !important` on itself, so a
 * whole-page average mixes a filtered sheet with an unfiltered panel. The crop below is sheet-only
 * (measured: at greyscale 100 the crop's mean channel spread is 4.856, at greyscale 0 it is 33.087 —
 * a 6.8x separation, `temp/scratch/out/b22-pixel-metric.json`).
 *
 * CASE ORDER IS PART OF THE FIXTURE: browser state (the store) carries between cases, so the defaults
 * case runs FIRST on a fresh profile, and every later case sets the state it needs instead of
 * inheriting it. Each case's own screenshots land in `temp/visual_logs/beyond22_canvas_filters/`.
 *
 * Run via: npm run test:e2e:filters
 */

"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");
const {
  EXT_ROOT,
  launchExtensionContext,
  bootPage,
  reinject,
  contentCall,
} = require("./_helpers.js");

const ARTIFACTS = path.join(EXT_ROOT, "temp", "visual_logs", "beyond22_canvas_filters");

/** The sheet-only crop (viewport is 1280x720 in this harness; the panel occupies x 10..258). */
const SHEET_CROP = { x: 420, y: 80, width: 520, height: 560 };

/** Mean |R-G| + |G-B| + |B-R| over a PNG buffer — "how much colour is on the sheet". */
function channelSpread(buf) {
  const png = PNG.sync.read(buf);
  let sum = 0;
  let n = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const r = png.data[i];
    const g = png.data[i + 1];
    const b = png.data[i + 2];
    sum += Math.abs(r - g) + Math.abs(g - b) + Math.abs(b - r);
    n += 1;
  }
  assert.ok(n > 0, "channelSpread measured 0 pixels — the crop is outside the viewport");
  return { pixels: n, meanSpread: sum / n };
}

/** Per-channel means over a PNG buffer — which channel dominates after a hue rotation. */
function channelMeans(buf) {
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
  const means = { r: r / n, g: g / n, b: b / n };
  const dominant = Object.keys(means).sort((a, b2) => means[b2] - means[a])[0];
  return { ...means, dominant, margin: Math.abs(means[dominant] - Object.values(means).sort((a, b2) => b2 - a)[1]) };
}

describe("BEYOND-22 — CANVAS FILTERS surface (shown open, measured)", function () {
  this.timeout(900000);

  let ctx;
  let page;

  before(async function () {
    fs.mkdirSync(ARTIFACTS, { recursive: true });
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
    await page.waitForTimeout(1200);
  });

  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  // ----------------------------------------------------------------------- *
  // Helpers — every one of them reads the product, none writes to the store *
  // ----------------------------------------------------------------------- *

  const readStore = async () => {
    const out = await contentCall(ctx, "readGlobalFiltersProbe", []);
    assert.ok(out && out.ok, "readGlobalFiltersProbe failed: " + JSON.stringify(out));
    return out.filters;
  };

  /**
   * Read the store until `predicate` accepts it, or fail with what it actually held.
   *
   * WHY POLLING RATHER THAN A FIXED SLEEP: `Storage.saveFilter` is a read-modify-write over the
   * IndexedDB `GLOBAL` record (`js/storage.js`), and the `change` handler in `js/controls.js` is async
   * without being awaited by the event dispatch — so "the commit landed" is a fact about the store, not
   * about elapsed time. One row at a time, each confirmed before the next, is also the cadence this
   * spec witnesses (a slider released, then the next one); see BEYOND-22-F3 in `final_report.md` for the
   * measured LOST UPDATE that a same-tick pair of commits can still produce.
   */
  const waitForStore = async (predicate, label) => {
    let last = null;
    for (let i = 0; i < 12; i += 1) {
      last = await readStore();
      if (predicate(last)) return last;
      await page.waitForTimeout(250);
    }
    assert.fail(`store never reached "${label}" — last read: ${JSON.stringify(last)}`);
    return last;
  };

  /** The four custom properties `js/filters.js:applyGlobalFilters` writes on the root. */
  const readChain = () =>
    page.evaluate(() => {
      const root = document.documentElement.style;
      return {
        full: root.getPropertyValue("--be-full-filter").trim(),
        decoration: root.getPropertyValue("--be-decoration-filter").trim(),
        hue: root.getPropertyValue("--be-hue-filter").trim(),
        hueInverse: root.getPropertyValue("--be-inv-hue-filter").trim(),
      };
    });

  /**
   * The band's own DOM state: the fold head, the five rows' labels + slider values, and the
   * geometry of everything a user is supposed to be able to reach.
   */
  const readBand = () =>
    page.evaluate(() => {
      const band = document.getElementById("be-ctl-band-filters");
      if (!band) return { found: false };
      const rect = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
          left: Math.round(r.left),
          right: Math.round(r.right),
          width: Math.round(r.width),
          height: Math.round(r.height),
        };
      };
      const rows = Array.from(band.querySelectorAll("input[type=range]")).map((s) => {
        const label = (s.closest("div") || {}).querySelector?.("label");
        return {
          label: label ? label.textContent.trim() : null,
          value: s.value,
          min: s.min,
          max: s.max,
          display: getComputedStyle(s).display,
        };
      });
      const buttons = Array.from(band.querySelectorAll("button")).map((b) => ({
        id: b.id || null,
        label: (b.textContent || "").trim(),
        aria: b.getAttribute("aria-label"),
        rect: rect(b),
      }));
      const head = band.querySelector(".be-ctl-fold");
      const scroll = document.querySelector("#print-enhance-controls .be-ctl-scroll");
      return {
        found: true,
        panelRect: rect(document.getElementById("print-enhance-controls")),
        scrollport: scroll
          ? {
              clientHeight: scroll.clientHeight,
              scrollHeight: scroll.scrollHeight,
              scrollTop: Math.round(scroll.scrollTop),
              rect: rect(scroll),
            }
          : null,
        bandRect: rect(band),
        folded: band.classList.contains("be-ctl-folded"),
        headText: head ? head.textContent.trim() : null,
        headAriaExpanded: head ? head.getAttribute("aria-expanded") : null,
        rows,
        buttons,
        viewport: { width: window.innerWidth, height: window.innerHeight },
      };
    });

  /** Drive one filter row the way a user does: `input` (preview) and optionally `change` (commit). */
  const setRow = (needle, value, { commit = false } = {}) =>
    page.evaluate(
      ({ needle, value, commit }) => {
        const band = document.getElementById("be-ctl-band-filters");
        const slider = Array.from(band.querySelectorAll("input[type=range]")).find((s) => {
          const label = (s.closest("div") || {}).querySelector?.("label");
          return label && label.textContent.includes(needle);
        });
        if (!slider) return { ok: false, why: "no row labelled " + needle };
        slider.value = String(value);
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        if (commit) slider.dispatchEvent(new Event("change", { bubbles: true }));
        const label = (slider.closest("div") || {}).querySelector?.("label");
        return { ok: true, value: slider.value, label: label ? label.textContent.trim() : null };
      },
      { needle, value, commit },
    );

  const findPicker = () =>
    page.evaluate(() => {
      // The picker sets its own inline z-index (`window.Z.PICKER`, js/controls.js). The literal is
      // the cross-world spelling of that name: `window.Z` does not exist in the page's MAIN world.
      const hp = Array.from(document.querySelectorAll("div")).find(
        (d) => d.style && d.style.position === "fixed" && String(d.style.zIndex) === "20000",
      );
      if (!hp) return { found: false, open: false };
      const display = getComputedStyle(hp).display;
      return {
        found: true,
        // OPEN is a computed-style fact, not "the node exists": the picker is built once at panel
        // construction and hidden with `display: none !important`, so presence proves nothing.
        open: display !== "none",
        display,
        title: (hp.querySelector(".be-color-picker-title") || {}).textContent || null,
        swatches: hp.querySelectorAll("div[title^='Hue']").length,
        greyscaleRange: Array.from(hp.querySelectorAll("input[type=range]")).map((s) => s.value),
        greyscaleLabel: (hp.querySelector("label") || {}).textContent || null,
        buttons: Array.from(hp.querySelectorAll("button")).map((b) => ({
          label: (b.textContent || "").trim(),
          aria: b.getAttribute("aria-label"),
        })),
      };
    });

  const openPicker = async () => {
    const current = await findPicker();
    if (current.open) return current; // idempotent: clicking again would DISMISS (js/controls.js toggle)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll("#be-ctl-band-filters button")).find((b) =>
        /Color Picker/i.test(b.textContent || ""),
      );
      if (!btn) throw new Error("no Color Picker control in the band");
      btn.click();
    });
    await page.waitForTimeout(300);
    return findPicker();
  };

  const clickSwatch = async (deg, sat) => {
    const out = await page.evaluate(
      ({ deg, sat }) => {
        const hp = Array.from(document.querySelectorAll("div")).find(
          (d) => d.style && d.style.position === "fixed" && String(d.style.zIndex) === "20000",
        );
        if (!hp) return { ok: false, why: "picker not open" };
        const swatch = Array.from(hp.querySelectorAll("div[title^='Hue']")).find(
          (s) => s.title === `Hue: ${deg}°, Sat: ${sat}%`,
        );
        if (!swatch) return { ok: false, why: `no swatch Hue: ${deg}°, Sat: ${sat}%` };
        swatch.click();
        return { ok: true };
      },
      { deg, sat },
    );
    assert.ok(out.ok, "clickSwatch failed: " + JSON.stringify(out));
    await page.waitForTimeout(500);
    return out;
  };

  const clickContinue = async () => {
    await page.evaluate(() => {
      const hp = Array.from(document.querySelectorAll("div")).find(
        (d) => d.style && d.style.position === "fixed" && String(d.style.zIndex) === "20000",
      );
      if (!hp) throw new Error("picker not open");
      const ok = Array.from(hp.querySelectorAll("button")).find(
        (b) => (b.textContent || "").trim() === "Continue",
      );
      if (!ok) throw new Error("no Continue control in the picker");
      ok.click();
    });
    await page.waitForTimeout(700);
    return findPicker();
  };

  /** The product's own dismiss gesture for the picker: a click outside it (`revertPickerChanges`). */
  const dismissPicker = async () => {
    await page.evaluate(() => {
      const target = document.querySelector(".print-section-container") || document.body;
      target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await page.waitForTimeout(700);
    return findPicker();
  };

  const shoot = async (name) => {
    const file = path.join(ARTIFACTS, `${name}.png`);
    await page.screenshot({ path: file });
    return file;
  };

  const bandIntoView = async () => {
    await page.evaluate(() => {
      const band = document.getElementById("be-ctl-band-filters");
      band.scrollIntoView({ block: "center" });
    });
    await page.waitForTimeout(400);
  };

  // ----------------------------------------------------------------------- *
  // CARD-AC-4 — DEFAULTS, on the fresh profile (must run first)              *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-4 — a fresh profile reports the documented filter defaults in the store, the sliders, the labels and the chain", async function () {
    const store = await readStore();
    const band = await readBand();
    const chain = await readChain();

    assert.deepStrictEqual(
      {
        hue: store.hue,
        contrast: store.contrast,
        saturate: store.saturate,
        greyscale: store.greyscale,
        sepia: store.sepia,
      },
      { hue: 0, contrast: 100, saturate: 100, greyscale: 100, sepia: 0 },
      "fresh-profile store defaults: " + JSON.stringify(store),
    );

    const byName = (needle) => {
      const row = band.rows.find((r) => r.label && r.label.includes(needle));
      assert.ok(row, `no slider row labelled ${needle} — rows: ${band.rows.map((r) => r.label).join(" | ")}`);
      return row;
    };
    assert.deepStrictEqual(
      [
        byName("Hue Shift").value,
        byName("Contrast").value,
        byName("Saturate").value,
        byName("Greyscale").value,
        byName("Sepia").value,
      ],
      ["0", "100", "100", "100", "0"],
      "slider values at defaults",
    );
    assert.ok(byName("Greyscale").label.includes("100%"), "greyscale label: " + byName("Greyscale").label);
    assert.ok(byName("Sepia").label.includes("0%"), "sepia label: " + byName("Sepia").label);

    assert.strictEqual(
      chain.full,
      "hue-rotate(0deg) contrast(100%) saturate(100%) grayscale(100%) sepia(0%)",
      "emitted chain at defaults",
    );
    assert.strictEqual(chain.hue, "none", "identity hue emits `none`, never `hue-rotate(0deg)`");

    await bandIntoView();
    await shoot("01-defaults");
  });

  // ----------------------------------------------------------------------- *
  // CARD-AC-1 — SHOWN OPEN                                                  *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-1 — the surface is shown open: expanded head, inside the scrollport, five labelled rows, eight reachable controls", async function () {
    await bandIntoView();
    const band = await readBand();
    assert.ok(band.found, "no #be-ctl-band-filters in the panel");
    assert.strictEqual(band.headText, "CANVAS FILTERS", "band head label");
    assert.strictEqual(band.headAriaExpanded, "true", "band head must report expanded");
    assert.strictEqual(band.folded, false, "band must not be folded");

    // "Open" is a geometry claim, not a DOM claim: the band must sit inside the panel's scrollport.
    assert.ok(band.scrollport, "no .be-ctl-scroll scrollport inside the panel");
    assert.ok(
      band.bandRect.top >= band.scrollport.rect.top && band.bandRect.bottom <= band.scrollport.rect.bottom,
      `band must be fully inside the scrollport after scrolling: band ${JSON.stringify(band.bandRect)} ` +
        `vs scrollport ${JSON.stringify(band.scrollport.rect)}`,
    );
    assert.ok(
      band.bandRect.top >= 0 && band.bandRect.bottom <= band.viewport.height,
      `band must be inside the viewport: ${JSON.stringify(band.bandRect)} vs ${JSON.stringify(band.viewport)}`,
    );

    const labels = band.rows.map((r) => r.label).join(" | ");
    for (const needle of ["Hue Shift", "Contrast", "Saturate", "Greyscale", "Sepia"]) {
      assert.ok(labels.includes(needle), `row ${needle} missing — measured rows: ${labels}`);
    }
    // The hue slider is deliberately hidden: the Tint picker is its control surface.
    const hueRow = band.rows.find((r) => r.label.includes("Hue Shift"));
    assert.strictEqual(hueRow.display, "none", "hue slider stays hidden (Tint is its surface)");

    const visible = band.buttons.filter((b) => b.rect && b.rect.width > 0 && b.rect.height > 0);
    assert.strictEqual(
      visible.length,
      8,
      "visible controls: " + JSON.stringify(band.buttons.map((b) => ({ l: b.label, r: b.rect }))),
    );
    for (const wanted of ["🎨 Color Picker", "Reset Filters"]) {
      assert.ok(
        visible.some((b) => b.label === wanted),
        `control "${wanted}" must be visible — visible: ${visible.map((b) => b.label).join(" | ")}`,
      );
    }
    // Five per-row reset controls: EVERY row carries one, including the hue row, whose slider is
    // hidden but whose ↺ still restores hue to 0 (measured: 8 buttons = 5 ↺ + Color Picker + Reset
    // Filters + the band's own fold head).
    const perRow = visible.filter((b) => b.label === "↺");
    assert.strictEqual(perRow.length, 5, "per-row reset controls: " + perRow.length);
    const resetArias = perRow.map((b) => b.aria || "").join(" | ");
    for (const needle of ["Hue Shift", "Contrast", "Saturate", "Greyscale", "Sepia"]) {
      assert.ok(
        perRow.some((b) => (b.aria || "").includes(needle)),
        `no per-row reset control is reachable for ${needle} — measured: ${resetArias}`,
      );
    }

    const file = await shoot("02-shown-open");
    assert.ok(fs.existsSync(file), "screenshot artifact must exist: " + file);
  });

  // ----------------------------------------------------------------------- *
  // CARD-AC-2 — GREYSCALE                                                   *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-2 — greyscale moves the emitted chain and the rendered sheet together, and 0 is the identity that keeps the text layer", async function () {
    await bandIntoView();

    const at100 = await setRow("Greyscale", 100);
    await page.waitForTimeout(600);
    const chain100 = await readChain();
    const px100 = channelSpread(await page.screenshot({ clip: SHEET_CROP }));

    const at40 = await setRow("Greyscale", 40);
    await page.waitForTimeout(600);
    const chain40 = await readChain();
    const px40 = channelSpread(await page.screenshot({ clip: SHEET_CROP }));

    const at0 = await setRow("Greyscale", 0);
    await page.waitForTimeout(600);
    const chain0 = await readChain();
    const px0 = channelSpread(await page.screenshot({ clip: SHEET_CROP }));
    await shoot("03-greyscale-0");

    assert.ok(at100.label.includes("100%"), "label at 100: " + at100.label);
    assert.ok(at40.label.includes("40%"), "label at 40: " + at40.label);
    assert.ok(at0.label.includes("0%"), "label at 0: " + at0.label);

    assert.ok(chain100.full.includes("grayscale(100%)"), "chain at 100: " + chain100.full);
    assert.ok(chain40.full.includes("grayscale(40%)"), "chain at 40: " + chain40.full);
    // At 0 the whole decoration chain is the identity, and `js/filters.js` emits `none` ON PURPOSE:
    // a filtered subtree is rasterised when Chromium prints, which costs the sheet its text layer.
    assert.strictEqual(chain0.full, "none", "identity chain at greyscale 0: " + chain0.full);

    // The rendered half: three points, strictly ordered, with a real separation (measured 33.087 /
    // 16.931 / 4.856 in the probe — the assertion is the ORDER and a ratio, not those constants).
    assert.ok(
      px0.meanSpread > px40.meanSpread && px40.meanSpread > px100.meanSpread,
      `colourfulness must fall as greyscale rises: 0% -> ${px0.meanSpread.toFixed(3)}, ` +
        `40% -> ${px40.meanSpread.toFixed(3)}, 100% -> ${px100.meanSpread.toFixed(3)} (pixels ${px100.pixels})`,
    );
    assert.ok(
      px0.meanSpread > px100.meanSpread * 2.5,
      `greyscale 0 must be at least 2.5x as colourful as 100: ${px0.meanSpread.toFixed(3)} vs ` +
        `${px100.meanSpread.toFixed(3)}`,
    );
  });

  // ----------------------------------------------------------------------- *
  // CARD-AC-3 — HUE                                                         *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-3 — the Tint picker shows 600 swatches, and two of them rotate the chain, the label and the rendered channels", async function () {
    await bandIntoView();
    await setRow("Greyscale", 0);
    await page.waitForTimeout(400);

    const opened = await openPicker();
    assert.ok(opened.open, "Tint picker must open from the band");
    assert.strictEqual(opened.title, "Tint", "picker title");
    assert.strictEqual(opened.swatches, 600, "swatch count (60 hues x 10 saturations)");
    await shoot("04-tint-open");

    await clickSwatch(120, 100);
    const chain120 = await readChain();
    const band120 = await readBand();
    const hueRow120 = band120.rows.find((r) => r.label.includes("Hue Shift"));
    const satRow120 = band120.rows.find((r) => r.label.includes("Saturate"));
    const px120 = channelMeans(await page.screenshot({ clip: SHEET_CROP }));

    await clickSwatch(240, 100);
    const chain240 = await readChain();
    const band240 = await readBand();
    const hueRow240 = band240.rows.find((r) => r.label.includes("Hue Shift"));
    const px240 = channelMeans(await page.screenshot({ clip: SHEET_CROP }));
    await shoot("05-hue-240");

    assert.strictEqual(chain120.hue, "hue-rotate(120deg)", "container hue chain at 120");
    assert.strictEqual(chain120.hueInverse, "hue-rotate(-120deg)", "inverse hue chain at 120");
    assert.strictEqual(chain240.hue, "hue-rotate(240deg)", "container hue chain at 240");
    assert.strictEqual(chain240.hueInverse, "hue-rotate(-240deg)", "inverse hue chain at 240");

    assert.strictEqual(hueRow120.value, "120", "hue slider follows the swatch");
    assert.ok(hueRow120.label.includes("120°"), "hue label at 120: " + hueRow120.label);
    assert.strictEqual(satRow120.value, "100", "saturation follows the swatch row");
    assert.strictEqual(hueRow240.value, "240", "hue slider follows the second swatch");
    assert.ok(hueRow240.label.includes("240°"), "hue label at 240: " + hueRow240.label);

    // Rendered half: a 120-degree rotation changes which channel dominates the sheet. Measured
    // probe values: 120 -> g, 240 -> b (margins 7.8 and 9.9 on the same crop).
    assert.notStrictEqual(
      px120.dominant,
      px240.dominant,
      "a 120-degree rotation must change the dominant channel: " +
        `120 -> ${JSON.stringify(px120)} vs 240 -> ${JSON.stringify(px240)}`,
    );
    assert.ok(px120.margin > 2 && px240.margin > 2, "dominance must be a real margin, not noise: " + px120.margin.toFixed(2) + " / " + px240.margin.toFixed(2));

    // Leave the surface in a COMMITTED state: this is also Apply's second door (CARD-AC-6).
    const closed = await clickContinue();
    assert.strictEqual(closed.open, false, "Continue closes the picker");
    const committed = await waitForStore(
      (s) => s.hue === 240 && s.saturate === 100,
      "hue 240 / saturate 100 committed by Continue",
    );
    assert.strictEqual(committed.hue, 240, "Continue must persist the chosen hue");
  });

  // ----------------------------------------------------------------------- *
  // CARD-AC-5 — RESET                                                       *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-5 — Reset Filters restores the four decoration defaults in UI, chain and store, and leaves hue alone by design", async function () {
    await bandIntoView();

    // Arrange: a committed non-default hue (the reset must NOT touch it) plus four moved sliders.
    await openPicker();
    await clickSwatch(120, 100);
    await clickContinue();
    for (const [needle, value] of [
      ["Contrast", 40],
      ["Saturate", 0],
      ["Greyscale", 0],
      ["Sepia", 70],
    ]) {
      const out = await setRow(needle, value, { commit: true });
      assert.ok(out.ok, `could not drive ${needle}: ${JSON.stringify(out)}`);
      // One row at a time, each commit confirmed in the store before the next one is fired: the
      // commit path is an async read-modify-write (see `waitForStore`).
      await waitForStore(
        (s) => String(s[needle.toLowerCase()]) === String(value),
        `${needle} committed as ${value}`,
      );
    }
    await page.waitForTimeout(400);
    const beforeStore = await readStore();
    assert.deepStrictEqual(
      {
        hue: beforeStore.hue,
        contrast: beforeStore.contrast,
        saturate: beforeStore.saturate,
        greyscale: beforeStore.greyscale,
        sepia: beforeStore.sepia,
      },
      { hue: 120, contrast: 40, saturate: 0, greyscale: 0, sepia: 70 },
      "arranged store before reset: " + JSON.stringify(beforeStore),
    );
    await shoot("06-before-reset");

    // Act: the product's own control.
    await page.evaluate(() => document.getElementById("be-reset-all-filters").click());
    const afterStore = await waitForStore(
      (s) => s.contrast === 100 && s.saturate === 100 && s.greyscale === 100 && s.sepia === 0,
      "Reset Filters persisted the four decoration defaults",
    );
    const band = await readBand();
    const chain = await readChain();
    await bandIntoView();
    await shoot("07-after-reset");

    const rowValue = (needle) => {
      const row = band.rows.find((r) => r.label.includes(needle));
      assert.ok(row, `missing row ${needle}`);
      return row.value;
    };
    assert.deepStrictEqual(
      [rowValue("Contrast"), rowValue("Saturate"), rowValue("Greyscale"), rowValue("Sepia")],
      ["100", "100", "100", "0"],
      "slider values after Reset Filters (rows: " + band.rows.map((r) => `${r.label}=${r.value}`).join(", ") + ")",
    );
    assert.ok(band.rows.find((r) => r.label.includes("Sepia")).label.includes("0%"), "sepia label after reset");
    assert.deepStrictEqual(
      {
        contrast: afterStore.contrast,
        saturate: afterStore.saturate,
        greyscale: afterStore.greyscale,
        sepia: afterStore.sepia,
      },
      { contrast: 100, saturate: 100, greyscale: 100, sepia: 0 },
      "store after Reset Filters: " + JSON.stringify(afterStore),
    );
    // …and hue is excluded from the reset BY DESIGN (the control's own tooltip says so).
    assert.strictEqual(afterStore.hue, 120, "reset must not touch hue: " + JSON.stringify(afterStore));
    assert.strictEqual(chain.hue, "hue-rotate(120deg)", "hue chain survives the reset: " + chain.hue);
    assert.ok(chain.decoration.includes("grayscale(100%)"), "decoration chain after reset: " + chain.decoration);
  });

  // ----------------------------------------------------------------------- *
  // CARD-AC-6 — APPLY (both doors, then a reload)                            *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-6 — both commit doors persist (slider change, Tint Continue) and the committed values survive a reload", async function () {
    await bandIntoView();

    // Door 1: a slider release (`change`), which is what a user's drag commits.
    await setRow("Contrast", 140, { commit: true });
    await waitForStore((s) => s.contrast === 140, "contrast 140 committed by the slider change");

    // …and a preview alone must NOT have persisted (the `input` path is the live preview). Compared
    // against the store as it stood, not against a literal: the previous cases own these values.
    const beforePreview = await readStore();
    await setRow("Sepia", 60);
    await page.waitForTimeout(900);
    const afterPreview = await readStore();
    assert.deepStrictEqual(
      afterPreview,
      beforePreview,
      "an `input`-only move must not write the store — before " +
        JSON.stringify(beforePreview) +
        ", after " +
        JSON.stringify(afterPreview),
    );

    // Door 2: the picker's Continue.
    await openPicker();
    await clickSwatch(300, 160);
    await clickContinue();
    const afterPicker = await waitForStore(
      (s) => s.hue === 300 && s.saturate === 160,
      "hue 300 / saturate 160 committed by Continue",
    );
    assert.strictEqual(afterPicker.hue, 300, "Continue must persist hue: " + JSON.stringify(afterPicker));
    assert.strictEqual(afterPicker.saturate, 160, "Continue must persist saturate: " + JSON.stringify(afterPicker));

    const beforeReload = await readStore();
    const chainBefore = await readChain();
    await shoot("08-before-reload");

    // A reload is the honest durability test: the panel is rebuilt from the store alone. The 4 s
    // wait is the harness's own proven cadence (`byok_settings_persistence.spec.js:161`): after
    // `domcontentloaded` the sheet is not built yet, and `reinject` waits for the enhancer's wrapper.
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForTimeout(4000);
    await reinject(ctx, page);
    await page.waitForTimeout(2500);
    await bandIntoView();

    const afterReload = await readStore();
    const chainAfter = await readChain();
    const band = await readBand();
    await shoot("09-after-reload");

    assert.deepStrictEqual(afterReload, beforeReload, "the store must be identical after a reload");
    assert.strictEqual(
      chainAfter.hue,
      "hue-rotate(300deg)",
      "the reloaded page must re-emit the committed hue: " + chainAfter.hue,
    );
    assert.strictEqual(chainBefore.hue, chainAfter.hue, "hue chain before/after reload");
    const rows = band.rows.map((r) => `${r.label}`).join(", ");
    assert.ok(
      band.rows.find((r) => r.label.includes("Contrast")).value === "140",
      "reloaded contrast slider must show the committed 140 — rows: " + rows,
    );
    assert.ok(
      band.rows.find((r) => r.label.includes("Saturate")).value === "160",
      "reloaded saturate slider must show the committed 160 — rows: " + rows,
    );
    assert.ok(
      band.rows.find((r) => r.label.includes("Sepia")).value === String(beforeReload.sepia),
      `the previewed-but-never-committed sepia must reload as ${beforeReload.sepia} — rows: ${rows}`,
    );
  });

  // ----------------------------------------------------------------------- *
  // CARD-AC-7 — UNDO (the falsy-zero regime)                                *
  // ----------------------------------------------------------------------- *
  it("CARD-AC-7 — dismissing a Tint preview restores the pre-open state exactly and writes nothing, even at greyscale 0 / saturate 0", async function () {
    await bandIntoView();

    // The falsy-zero regime: both values are legitimate ZEROS, the values `|| 100` throws away.
    await setRow("Greyscale", 0, { commit: true });
    await waitForStore((s) => s.greyscale === 0, "greyscale 0 committed");
    await setRow("Saturate", 0, { commit: true });
    await waitForStore((s) => s.saturate === 0, "saturate 0 committed");
    await page.waitForTimeout(900);

    const preStore = await readStore();
    const preChain = await readChain();
    const preBand = await readBand();
    const preGrey = preBand.rows.find((r) => r.label.includes("Greyscale"));
    const preSat = preBand.rows.find((r) => r.label.includes("Saturate"));
    assert.strictEqual(preStore.greyscale, 0, "arranged store greyscale: " + JSON.stringify(preStore));
    assert.strictEqual(preStore.saturate, 0, "arranged store saturate: " + JSON.stringify(preStore));
    assert.strictEqual(preGrey.value, "0", "arranged greyscale slider");
    assert.strictEqual(preSat.value, "0", "arranged saturate slider");
    await shoot("10-undo-before");

    // The surface must AGREE with the state it is about to be dismissed from: a picker that caches
    // 100 here would either flip the sheet on dismiss or persist 100 on Continue.
    const opened = await openPicker();
    assert.ok(opened.open, "Tint picker must open");
    assert.deepStrictEqual(
      opened.greyscaleRange,
      ["0"],
      "the picker's own greyscale slider must show the sheet's 0, not a defaulted 100 — " +
        `ranges ${JSON.stringify(opened.greyscaleRange)}, label ${JSON.stringify(opened.greyscaleLabel)}`,
    );
    await shoot("11-undo-picker-open");

    // Act: the dismiss gesture, with nothing chosen.
    const closed = await dismissPicker();
    assert.strictEqual(closed.open, false, "an outside click must close the picker");

    const postStore = await readStore();
    const postChain = await readChain();
    const postBand = await readBand();
    const postGrey = postBand.rows.find((r) => r.label.includes("Greyscale"));
    const postSat = postBand.rows.find((r) => r.label.includes("Saturate"));
    await shoot("12-undo-after");

    assert.deepStrictEqual(postChain, preChain, "the emitted chain must be restored EXACTLY");
    assert.strictEqual(postGrey.value, preGrey.value, `greyscale slider restored (was ${preGrey.value}, now ${postGrey.value})`);
    assert.strictEqual(postGrey.label, preGrey.label, "greyscale label restored");
    assert.strictEqual(postSat.value, preSat.value, "saturate slider restored");
    assert.deepStrictEqual(postStore, preStore, "an abandoned preview must write nothing");

    // The other undo door: the per-row ↺ restores THAT row's default (and persists it).
    await setRow("Contrast", 40, { commit: true });
    await waitForStore((s) => s.contrast === 40, "contrast committed to 40 before the ↺");
    await page.evaluate(() => {
      const band = document.getElementById("be-ctl-band-filters");
      const slider = Array.from(band.querySelectorAll("input[type=range]")).find((s) => {
        const label = (s.closest("div") || {}).querySelector?.("label");
        return label && label.textContent.includes("Contrast");
      });
      // `slider.closest("div")` IS the row (js/controls.js builds <div>[<labelRow>, <slider>]), so
      // the row's own ↺ is the button inside THAT div — one level down, not the whole band.
      const reset = Array.from(slider.closest("div").querySelectorAll("button")).find(
        (b) => (b.textContent || "").trim() === "↺",
      );
      if (!reset) throw new Error("no per-row reset control on the Contrast row");
      reset.click();
    });
    const afterPerRow = await waitForStore((s) => s.contrast === 100, "per-row reset persisted contrast 100");
    const afterBand = await readBand();
    assert.strictEqual(
      afterBand.rows.find((r) => r.label.includes("Contrast")).value,
      "100",
      "per-row ↺ must restore contrast to its default",
    );
    assert.strictEqual(afterPerRow.contrast, 100, "per-row ↺ must persist the default: " + JSON.stringify(afterPerRow));
  });
});
