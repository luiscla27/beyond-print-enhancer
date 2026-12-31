/**
 * Browser E2E — BEYOND-11 / SC-H3 (UC-15, "Accessibility - High Contrast"): the high-contrast
 * accessibility mode, driven the way a user drives it.
 *
 * WHY THIS SPEC EXISTS. The card's evidence for "feature absent" was that no spec existed: the
 * matrix's SC-H3 scenario had never been executed against the product. This file IS that execution,
 * and it deliberately boots the REAL unpacked extension on the REAL demo sheet (no stubs, no
 * injected surrogate theme) so every number below comes from the same code path a user's browser
 * runs.
 *
 * WHAT IT ASSERTS, per the card's own ACs:
 *   1. AC-1  the OUTPUT tray carries a reachable `High Contrast` row, it fits the 232px tray
 *            without wrapping or clipping, and it is a real toggle (aria-pressed + be-ctl-on).
 *   2. AC-2  turning it ON lifts every measured text/glyph pair to >= 4.5:1 (WCAG 2.1 AA), measured
 *            from `getComputedStyle` on the live page with the ground resolved by compositing the
 *            ancestor background chain.
 *   3. AC-2  the READING IS SENSITIVE: the base theme is measured on its own — and, since
 *            accessibility_rescore_20261112 (Cluster A), clears AA itself, its two dim families
 *            having been lifted onto taupe/ember — and switching the mode still moves the ink, so
 *            neither reading is a constant the other could be confused with.
 *   4. AC-1  the preference SURVIVES a reload — one reload, one reinject() (the project's rule: one
 *            spec file per mocha process, because a batched reload breaks reinject()).
 *   5. AC-3  print output maintains the mode: with `emulateMedia({ media: "print" })` the print sheet
 *            carries the HC branch and the sheet's paper ground simplifies. The media type is never
 *            pinned back to "screen" (that would make any later measurement read the screen layout).
 *
 * THE PAIR LIST IS IMPORTED from the gate (`scripts/high_contrast_gcontrast.js`), so the spec and
 * G-CONTRAST cannot disagree about WHAT is measured; only about where. The gate measures the
 * product's emitted stylesheet in a harness page (fast, exhaustive, non-vacuous by rule); this spec
 * measures the assembled product in a real browser. Same assertion, two vehicles.
 *
 * Run via: npx mocha test/browser_e2e/high_contrast_accessibility.spec.js --timeout 900000
 */

"use strict";

const assert = require("assert");
const { launchExtensionContext, bootPage, reinject } = require("./_helpers.js");
const { PAIRS } = require("../../scripts/high_contrast_gcontrast.js");

const HC_ROW = "#be-btn-high-contrast";
const OUTPUT_TRAY = "#be-ctl-tray-output";
const AA_FLOOR = 4.5;
const AAA = 7.0;

describe("BEYOND-11 / SC-H3 — high contrast accessibility mode (Playwright e2e)", function () {
  this.timeout(900000);

  let ctx;
  let page;

  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
  });

  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  /** Measure the declared pairs on the LIVE page. Returns [{id, found, fg, ground, ratio, ...}]. */
  function measurePairs() {
    return page.evaluate((defs) => {
      function parseColor(str) {
        if (!str) return null;
        if (str === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
        const m = /rgba?\(([^)]+)\)/.exec(str);
        if (!m) return null;
        const parts = m[1]
          .split(/[,/\s]+/)
          .filter((x) => x !== "")
          .map(Number);
        if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
        return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
      }
      function over(src, dst) {
        const a = src.a + dst.a * (1 - src.a);
        if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
        const mix = (s, d) => (s * src.a + d * dst.a * (1 - src.a)) / a;
        return { r: mix(src.r, dst.r), g: mix(src.g, dst.g), b: mix(src.b, dst.b), a };
      }
      function groundFor(el) {
        const layers = [];
        let node = el;
        while (node && node.nodeType === 1) {
          const cs = getComputedStyle(node);
          let c = parseColor(cs.backgroundColor);
          if ((!c || c.a === 0) && cs.backgroundImage && cs.backgroundImage !== "none") {
            const grad = /rgba?\([^)]+\)/.exec(cs.backgroundImage);
            if (grad) c = parseColor(grad[0]);
          }
          if (c && c.a > 0) layers.push(c);
          node = node.parentElement;
        }
        let out = { r: 255, g: 255, b: 255, a: 1 };
        for (let i = layers.length - 1; i >= 0; i -= 1) out = over(layers[i], out);
        return out;
      }
      function lum(c) {
        const f = (v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
      }
      const hex = (c) =>
        "#" +
        [c.r, c.g, c.b]
          .map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase();

      return defs.map((d) => {
        const el = document.querySelector(d.selector);
        if (!el) return { id: d.id, found: false };
        const cs = getComputedStyle(el);
        // Opacity is a contrast MULTIPLIER that a computed style does not show (measured on the
        // base sheet's hidden-layer row, which paints at 40%). It is reported so a pair that is
        // dimmed cannot pass on a color it never paints.
        const chain = [];
        let node = el;
        while (node && node.nodeType === 1) {
          const o = Number(getComputedStyle(node).opacity);
          if (!Number.isNaN(o)) chain.push(o);
          node = node.parentElement;
        }
        const effectiveOpacity = chain.length ? chain.reduce((a, b) => a * b, 1) : 1;
        const fg = parseColor(cs.color);
        const ground = groundFor(el);
        const la = lum(fg);
        const lb = lum(ground);
        return {
          id: d.id,
          found: true,
          fg: hex(fg),
          ground: hex(ground),
          opacity: Math.round(effectiveOpacity * 100) / 100,
          ratio: Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100,
        };
      });
    }, PAIRS);
  }

  const bodyHasHc = () => page.evaluate(() => document.body.classList.contains("hc-mode"));
  const rowState = () =>
    page.evaluate((sel) => {
      const b = document.querySelector(sel);
      return b ? { pressed: b.getAttribute("aria-pressed"), on: b.classList.contains("be-ctl-on") } : null;
    }, HC_ROW);

  it("AC-1: the OUTPUT tray carries a High Contrast row that fits the 232px tray", async function () {
    const info = await page.evaluate(
      ({ sel, tray }) => {
        const btn = document.querySelector(sel);
        if (!btn) return { found: false };
        const label = btn.querySelector(".be-ctl-label");
        const trayEl = document.querySelector(tray);
        return {
          found: true,
          inOutputTray: !!(trayEl && trayEl.contains(btn)),
          text: (label ? label.textContent : btn.textContent || "").trim(),
          ariaPressed: btn.getAttribute("aria-pressed"),
          buttonWidth: Math.round(btn.getBoundingClientRect().width * 10) / 10,
          buttonHeight: Math.round(btn.getBoundingClientRect().height * 10) / 10,
          labelHeight: label ? Math.round(label.getBoundingClientRect().height * 10) / 10 : null,
          labelClipped: label ? label.scrollWidth > label.clientWidth + 1 : null,
          trayWidth: trayEl ? Math.round(trayEl.getBoundingClientRect().width * 10) / 10 : null,
        };
      },
      { sel: HC_ROW, tray: OUTPUT_TRAY },
    );

    assert.strictEqual(info.found, true, "the high-contrast row exists in the injected panel");
    assert.strictEqual(info.inOutputTray, true, "the row is in the OUTPUT tray, not another tray");
    assert.strictEqual(info.text, "High Contrast", `row label is "High Contrast", got "${info.text}"`);
    assert.strictEqual(info.ariaPressed, "false", "off by default: aria-pressed reflects the state");
    // The tray is 232px wide and a wrapping label is a defect here, not a preference (js/controls.js
    // records the constraint as the reason several labels were shortened).
    assert.ok(info.buttonWidth <= 232, `row fits the tray: ${info.buttonWidth}px <= 232px`);
    assert.strictEqual(info.buttonHeight, 32, `row takes the T1 tier height, got ${info.buttonHeight}px`);
    assert.ok(info.labelHeight !== null && info.labelHeight <= 20, `the label does not wrap (height ${info.labelHeight}px)`);
    assert.strictEqual(info.labelClipped, false, "the label is not ellipsised at the default tray width");
    console.log(`  [AC-1] row ${info.buttonWidth}x${info.buttonHeight}px in a ${info.trayWidth}px tray, label ${info.labelHeight}px, aria-pressed=${info.ariaPressed}`);
  });

  it("AC-2: turning it on lifts every pair the live page renders to WCAG AA (>= 4.5:1)", async function () {
    const before = await bodyHasHc();
    assert.strictEqual(before, false, "the mode starts off for a user who never chose");

    await page.click(HC_ROW);
    await page.waitForFunction(() => document.body.classList.contains("hc-mode"), { timeout: 5000 });

    const state = await rowState();
    assert.deepStrictEqual(state, { pressed: "true", on: true }, "the row reports the on state (2 cues: aria + class)");

    // Widen the measured surface through a REAL user path: the print-settings modal is the one
    // surface whose ink (modal prose, gold tabs, the gold-filled OK row) is not on screen at rest.
    // Opening it is what the user does, so the extra pairs are measured on live product nodes.
    await page.click("#be-btn-print-settings");
    await page.waitForSelector(".be-modal", { timeout: 15000 });
    await page.waitForTimeout(300);

    const measured = await measurePairs();
    const present = measured.filter((m) => m.found);
    const missing = measured.filter((m) => !m.found).map((m) => m.id);
    assert.ok(present.length >= 20, `${present.length} of ${measured.length} declared pairs render on the live page`);

    const failing = present.filter((m) => m.ratio < AA_FLOOR);
    assert.deepStrictEqual(
      failing.map((m) => `${m.id}=${m.ratio}:1 (${m.fg} on ${m.ground})`),
      [],
      "high-contrast mode must clear 4.5:1 on every pair the live page renders",
    );
    // Opacity is a contrast MULTIPLIER a computed style does not show (the base sheet dims a hidden
    // layer row to 40%). A pair whose color clears AA while its ink is painted at 40% has not passed.
    const dimmed = present.filter((m) => m.opacity < 0.999);
    assert.deepStrictEqual(
      dimmed.map((m) => `${m.id}@opacity ${m.opacity}`),
      [],
      "no measured pair may be dimmed by opacity: a computed color is not what paints",
    );

    const aaa = present.filter((m) => m.ratio >= AAA);
    console.log(
      `  [AC-2] ${present.length} pairs rendered (${missing.length} of the gate's 41 only exist in other states), ` +
        `worst ${Math.min(...present.map((m) => m.ratio))}:1, AAA ${aaa.length}/${present.length}, AA-only: ` +
        (present
          .filter((m) => m.ratio < AAA)
          .map((m) => `${m.id} ${m.ratio}:1`)
          .join(", ") || "none"),
    );

    // The print-settings surface's own close control (it is a "Got it" row, not a Cancel/OK pair).
    await page.click(".be-print-settings-close");
    await page.waitForFunction(() => !document.querySelector(".be-modal"), { timeout: 15000 });
    await page.waitForTimeout(300);
  });

  it("AC-2: the reading is sensitive — base mode clears AA on its own, and switching the mode still moves the ink", async function () {
    await page.click(HC_ROW);
    await page.waitForFunction(() => !document.body.classList.contains("hc-mode"), { timeout: 5000 });
    const off = await measurePairs();
    const state = await rowState();
    assert.deepStrictEqual(state, { pressed: "false", on: false }, "off restores the row's off state");

    // Cluster A (accessibility_rescore_20261112) lifted the base theme's two dim families onto
    // AA-clearing ink (taupe/ember). The OLD control — "base must still read below 4.5:1
    // somewhere, or the HC pass is vacuous" — guarded against exactly the defect this work cures,
    // so the control evolves with it. What it must still prove, now stated as two claims:
    //   (a) the base theme itself clears AA on every rendered pair — measured, not assumed;
    //   (b) the mode is still a REAL change: turning it on moves the ink, so the HC reading is a
    //       change, not a constant.
    const baseFailing = off.filter((m) => m.found && m.ratio < AA_FLOOR);
    assert.deepStrictEqual(
      baseFailing.map((m) => `${m.id}=${m.ratio}:1 (${m.fg} on ${m.ground})`),
      [],
      "base mode clears WCAG AA on every rendered pair — the standard theme is sub-AA nowhere (accessibility_rescore_20261112)",
    );

    // And on again: the same measurement flips, which is what makes the two readings a MODE.
    await page.click(HC_ROW);
    await page.waitForFunction(() => document.body.classList.contains("hc-mode"), { timeout: 5000 });
    const on = await measurePairs();
    const changed = on.filter((m) => {
      const b = off.find((x) => x.id === m.id);
      return b && m.found && b.found && b.fg !== m.fg;
    });
    const present = on.filter((m) => m.found).length;
    // Every pair whose ink the HC block owns must have MOVED. The rows that legitimately do not
    // move are the two gold-filled ones (goldInk on a gold plaque), which HC brightens the FILL of
    // rather than the ink — so the floor is "most of what rendered", not "all of it".
    assert.ok(
      changed.length >= Math.floor(present * 0.7),
      `${changed.length} of ${present} rendered pairs changed ink when the mode went on`,
    );
    const worstBase = off.filter((m) => m.found).sort((a, b) => a.ratio - b.ratio)[0];
    console.log(
      `  [AC-2] base clears AA (worst ${worstBase ? worstBase.id + " " + worstBase.ratio + ":1" : "n/a"}); ` +
        `${changed.length}/${on.length} rendered pairs changed ink when the mode went back on`,
    );
  });

  it("AC-1: the preference survives a reload (one reload, one reinject)", async function () {
    const stored = await page.evaluate(() => {
      try {
        return { local: localStorage.getItem("ddbPrintEnhancer.highContrast") };
      } catch (err) {
        return { local: "unreadable:" + String(err) };
      }
    });
    assert.strictEqual(stored.local, "true", "the host-origin fallback records the choice");

    const sw =
      ctx.serviceWorkers().find((w) => w.url().includes("background.js")) ||
      ctx.serviceWorkers()[0];
    assert.ok(sw, "the extension has a service worker");
    const record = await sw.evaluate(async () => {
      const got = await chrome.storage.local.get("be.ui");
      return got["be.ui"] || null;
    });
    assert.ok(record, "the be.ui record exists in chrome.storage.local");
    assert.strictEqual(record.highContrast, true, "be.ui.highContrast is true — the record, not just the DOM");

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);
    await reinject(ctx, page);
    await page.waitForSelector(HC_ROW, { timeout: 60000 });

    const restored = await page.evaluate(() => document.body.classList.contains("hc-mode"));
    assert.strictEqual(restored, true, "after a reload + reinject the mode is restored from the store");
    const state = await rowState();
    assert.deepStrictEqual(state, { pressed: "true", on: true }, "and the row shows it without a click");
    console.log("  [AC-1] be.ui.highContrast=true, localStorage=true, restored after reload: hc-mode on");
  });

  it("AC-3: print output maintains high contrast (print media, never pinned back to screen)", async function () {
    // The print sheet is regenerated from the document state, so the toggle must have re-emitted it.
    const sheetBefore = await page.evaluate(() => {
      const el = document.getElementById("be-print-z-style");
      return el ? el.textContent : null;
    });
    assert.ok(sheetBefore !== null, "the extension injected its dynamic print sheet (#be-print-z-style)");
    assert.ok(
      /body\.hc-mode/.test(sheetBefore),
      "the print sheet carries the high-contrast branch after the mode was turned on (be-hc-changed re-emit)",
    );

    await page.emulateMedia({ media: "print" });
    const printed = await page.evaluate(() => {
      const sheet =
        document.querySelector(".ct-character-sheet") ||
        document.querySelector(".ct-character-sheet-desktop");
      const cs = sheet ? getComputedStyle(sheet) : null;
      const controls = document.querySelector("#print-enhance-controls");
      return {
        sheetFound: !!sheet,
        backgroundImage: cs ? cs.backgroundImage : null,
        backgroundColor: cs ? cs.backgroundColor : null,
        controlsDisplay: controls ? getComputedStyle(controls).display : null,
      };
    });

    assert.strictEqual(printed.sheetFound, true, "the sheet wrapper is present at print time");
    assert.strictEqual(printed.backgroundImage, "none", "the sheet's textured ground is removed under HC");
    assert.strictEqual(printed.backgroundColor, "rgb(255, 255, 255)", "the paper ground is plain white — the highest-contrast ground the sheet's own ink can sit on");
    assert.strictEqual(printed.controlsDisplay, "none", "the panel chrome stays hidden on paper");
    console.log(`  [AC-3] print: sheet background-image=${printed.backgroundImage}, background-color=${printed.backgroundColor}, controls=${printed.controlsDisplay}`);
  });

  /**
   * AC-3, THE REAL-CHROME WALK (item 9, track product_consult_agy_20261130).
   *
   * WHY THIS CASE EXISTS. The G-CONTRAST gate used to measure a HAND-WRITTEN markup string with the
   * product's stylesheet pasted into it. Two of the defects the operator could see in the first
   * second of the walkthrough — the `More` disclosure at ~1.2:1 and the HC `Color Picker` CTA at
   * ~1.1:1 — both passed that gate, because neither element existed in the string. This case runs
   * the SAME walk the CLI gate runs (`scripts/high_contrast_gcontrast.js#runWalk`), against the
   * extension this spec already booted, so the nightly browser gate and the release gate cannot
   * disagree about what "measured on real chrome" means.
   */
  it("AC-3: every visible control in the MOUNTED chrome clears AA in both modes (real-chrome walk)", async function () {
    // The AC-3 print case above leaves the page in print media, where the whole panel is
    // display:none. Measuring that would be a walk over nothing.
    await page.emulateMedia({ media: "screen" });
    await page.waitForTimeout(600);

    const runner = require("../../scripts/high_contrast_gcontrast.js");
    const { report, failures } = await runner.runWalk({ ctx, page });

    console.log(
      `  [AC-3] walked ${report.modes.base.elements} elements in base mode, ` +
        `${report.modes.hc.elements} in hc mode; ${report.mode_changed_elements} changed ink; ` +
        `opened ${JSON.stringify(report.opened)}`,
    );

    // VACUITY FIRST: a walk that measured nothing must not be reportable as a pass.
    assert.ok(
      report.modes.hc.elements >= runner.RULE.min_elements,
      `the walk measured ${report.modes.hc.elements} elements, the rule requires ${runner.RULE.min_elements}`,
    );
    assert.ok(
      report.opened.disclosures.length > 0,
      "the walk opened no disclosures — the panel's expansion state was not reachable",
    );

    // THE TWO SURFACES THE CONSULTATION NAMED must be IN the walk, by name. This is what stops the
    // gate drifting back into "measures a string that happens to contain a tray".
    const walked = new Set(
      report.modes.hc.walk.map((r) => `${r.selector}`),
    );
    for (const required of [".be-ctl-tray-more", ".be-color-picker-btn"]) {
      assert.ok(
        Array.from(walked).some((s) => s.includes(required.replace(/^\./, ""))),
        `the walk never reached ${required} — the gate is measuring less than the chrome renders`,
      );
    }

    assert.deepStrictEqual(failures, [], `G-CONTRAST failures:\n  - ${failures.join("\n  - ")}`);
  });
});
