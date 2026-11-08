/**
 * BEYOND-27 — panel real-estate (track beyond27_panel_real_estate, AC-1..AC-4).
 *
 * The card: "two large side panels, crowded layer panel, title truncation". Three symptoms, three
 * measurable criteria, and this file is the one that measures them IN THE REAL EXTENSION PAGE —
 * jsdom does not lay out, so "the panel is 80px wider", "the group is 8px cheaper" and "this label
 * is clipped" can only be settled here.
 *
 * WHY A NEW SPEC RATHER THAN AN EXTENSION OF `panel_measure.spec.js`. That spec is env-gated
 * (`PANEL_MEASURE === '1'` → `this.skip()`), so it is a measurement, never a gate: it cannot fail in
 * CI. AC-4 asks for an ALWAYS-ON spec, and this is it (deliberation D4 in
 * `conductor/tracks/beyond27_panel_real_estate/deliberation/evaluation_matrix.md`).
 *
 *   npx mocha test/browser_e2e/panel_real_estate.spec.js --timeout 900000
 */
"use strict";

const assert = require("assert");
const { launchExtensionContext, bootPage, reinject } = require("./_helpers.js");

/** The panel widths the seam reads/writes, as a page-side probe. Kept as one stringified-free
 *  evaluate because it runs INSIDE the page (the extension's own DOM is the subject).
 *
 *  WIDTHS ARE `offsetWidth`, NOT `getBoundingClientRect().width`, and that is a measurement
 *  decision with a reason: the tray carries a HOVER affordance (`transform: scale(1.02)`), so once
 *  the pointer has been over it a bounding rect reports 428.4px for a panel that is laid out at
 *  420px — measured in this session (`temp/fleet/probes/probe_tray_deep.spec.js`). `offsetWidth` is
 *  the border-box layout width and is transform-independent, so the criterion measures the layout,
 *  not the hover animation. */
const panelGeometry = () => {
  const tray = document.getElementById("print-enhance-controls");
  const rail = document.getElementById("print-enhance-layer-manager");
  const width = (el) => (el ? el.offsetWidth : null);
  return {
    tray: width(tray),
    rail: width(rail),
    seams: Array.from(document.querySelectorAll(".be-panel-seam")).map((s) => {
      const r = s.getBoundingClientRect();
      return {
        key: s.dataset.panel,
        display: getComputedStyle(s).display,
        w: Math.round(r.width),
        h: Math.round(r.height),
        x: r.left + r.width / 2,
        y: r.top + Math.min(r.height / 2, 200),
        role: s.getAttribute("role"),
        tabIndex: s.tabIndex,
        valueNow: s.getAttribute("aria-valuenow"),
        valueMin: s.getAttribute("aria-valuemin"),
        valueMax: s.getAttribute("aria-valuemax"),
      };
    }),
  };
};

describe("BEYOND-27 — panel real-estate (AC-1..AC-3)", function () {
  this.timeout(900000);
  let ctx, page;

  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
  });
  after(async function () {
    if (ctx) await ctx.close();
  });

  it("AC-1 — both docked panels carry a visible, keyboard-reachable seam control", async function () {
    const g = await page.evaluate(panelGeometry);
    assert.strictEqual(g.seams.length, 2, "one seam per docked panel (control tray + layer rail)");
    g.seams.forEach((s) => {
      assert.strictEqual(s.display, "block", `the ${s.key} seam is rendered, not display:none`);
      assert.ok(s.w >= 6, `the ${s.key} seam has a real hit area (measured ${s.w}px)`);
      assert.ok(s.h > 100, `the ${s.key} seam runs the panel's height (measured ${s.h}px)`);
      assert.strictEqual(s.role, "separator", `the ${s.key} seam is a separator role`);
      assert.strictEqual(s.tabIndex, 0, `the ${s.key} seam is in the tab order`);
      assert.ok(Number(s.valueMin) < Number(s.valueMax), `the ${s.key} seam declares a range`);
      assert.ok(
        Number(s.valueNow) >= Number(s.valueMin) && Number(s.valueNow) <= Number(s.valueMax),
        `the ${s.key} seam reports a value inside its own declared range`,
      );
    });
    // The shipped defaults, measured in the page (not read out of the source).
    assert.strictEqual(g.tray, 248, "the control tray ships at 248px");
    assert.strictEqual(g.rail, 250, "the layer rail ships at 250px");
  });

  it("AC-1 — dragging the seam widens a panel by more than 48px in a real page", async function () {
    const before = await page.evaluate(panelGeometry);
    const seam = before.seams.find((s) => s.key === "control");
    await page.mouse.move(seam.x, seam.y);
    await page.mouse.down();
    await page.mouse.move(seam.x + 80, seam.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(150);
    const after = await page.evaluate(panelGeometry);
    const delta = after.tray - before.tray;
    console.log(
      `  [AC-1] tray width ${before.tray}px -> ${after.tray}px after an 80px drag (delta ${delta}px)`,
    );
    assert.ok(
      delta >= 48,
      `AC-1 requires a width delta >= 48px from the default; measured ${delta}px ` +
        `(before ${before.tray}px, after ${after.tray}px)`,
    );
    assert.ok(
      Math.abs(delta - 80) <= 2,
      `the panel follows the pointer 1:1 (dragged 80px, measured ${delta}px)`,
    );
    assert.strictEqual(after.rail, before.rail, "resizing the tray leaves the rail alone");
  });

  it("AC-1 — both clamp ends are enforced exactly", async function () {
    const g = await page.evaluate(panelGeometry);
    const seam = g.seams.find((s) => s.key === "control");
    await page.evaluate(() => {
      document.querySelector('.be-panel-seam[data-panel="control"]').focus();
    });
    await page.keyboard.press("End");
    await page.waitForTimeout(80);
    const max = await page.evaluate(panelGeometry);
    assert.strictEqual(max.tray, Number(seam.valueMax), "End lands exactly on the declared maximum");
    assert.strictEqual(
      max.seams.find((s) => s.key === "control").valueNow,
      String(max.tray),
      "the announced value matches the rendered width",
    );

    await page.keyboard.press("End");
    await page.waitForTimeout(80);
    assert.strictEqual(
      (await page.evaluate(panelGeometry)).tray,
      Number(seam.valueMax),
      "a second over-range request stays on the maximum (it cannot creep past the clamp)",
    );

    await page.keyboard.press("Home");
    await page.waitForTimeout(80);
    assert.strictEqual((await page.evaluate(panelGeometry)).tray, Number(seam.valueMin), "Home lands exactly on the declared minimum");
    await page.keyboard.press("Home");
    await page.waitForTimeout(80);
    assert.strictEqual(
      (await page.evaluate(panelGeometry)).tray,
      Number(seam.valueMin),
      "a second under-range request stays on the minimum",
    );
  });

  it("AC-1 — the chosen width survives a page reload (be.ui)", async function () {
    // Set a width that is neither the default nor a clamp end, so the assertion cannot pass by
    // accident on a default that was never written: Home puts the tray on its declared minimum and
    // four 8px steps walk it to 232px.
    await page.evaluate(() => {
      document.querySelector('.be-panel-seam[data-panel="control"]').focus();
    });
    await page.keyboard.press("Home");
    for (let i = 0; i < 4; i += 1) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(150);
    const chosen = (await page.evaluate(panelGeometry)).tray;
    assert.strictEqual(chosen, 232, "the probe set a mid-range width (min + 4 steps)");

    await page.reload({ waitUntil: "domcontentloaded" });
    // A reload starts a fresh navigation: the demo host re-renders its consent banner over the
    // sheet, so the same dismissal `bootPage` performs has to happen here before anything can be
    // measured (measured this session: without it the layout wrapper never becomes visible and the
    // re-injection times out).
    await page.waitForTimeout(4000);
    await page
      .evaluate(() => {
        const bs = Array.from(document.querySelectorAll("#lanyard_root button"));
        const b = bs.find(
          (x) =>
            (x.textContent || "").trim() === "Accept All" ||
            (x.getAttribute("aria-label") || "").includes("Accept All"),
        );
        if (b) b.click();
      })
      .catch(() => {});
    await page.waitForTimeout(1500);
    // The extension is injected by the toolbar action, not by the page, so a reload starts with no
    // panel at all; `reinject` is the harness's stand-in for the user's next click (`_helpers/dom.js`).
    await reinject(ctx, page);
    await page.waitForSelector(".be-panel-seam", { timeout: 60000 });
    await page.waitForTimeout(500);

    const afterReload = (await page.evaluate(panelGeometry)).tray;
    assert.strictEqual(
      afterReload,
      chosen,
      `the width chosen before the reload is the width after it (chosen ${chosen}px, got ${afterReload}px)`,
    );
  });

  it("AC-2 — a layer group costs at least 8px less while every control survives", async function () {
    const m = await page.evaluate(() => {
      const groups = Array.from(document.querySelectorAll(".be-layer-group"));
      if (!groups.length) return null;
      const g = groups[0];
      const next = groups[1];
      const pitch = () =>
        next
          ? Math.round(next.getBoundingClientRect().top - g.getBoundingClientRect().top)
          : Math.round(g.getBoundingClientRect().height + parseFloat(getComputedStyle(g).marginBottom || "0"));
      const row = g.querySelector(".be-layer-row");
      const strip = g.querySelector(".be-layer-mode-strip");
      const well = g.querySelector(".be-layer-content-list");
      // The control census is taken across the WHOLE panel, not one row: the delete button exists
      // only on a user layer (the fixed "Sections" group deliberately has no delete), so "all four
      // row buttons" is a panel-level claim — 4 kinds present, and never less than 3 on any row.
      const rows = Array.from(document.querySelectorAll(".be-layer-row"));
      const census = {
        perRowButtons: rows.map((r) => r.querySelectorAll("button").length),
        print: document.querySelectorAll('.be-layer-row button[title="Skip when printing"]').length,
        view: document.querySelectorAll('.be-layer-row button[title="Hide on sheet"]').length,
        lock: document.querySelectorAll('.be-layer-row button[title="Toggle Edit Mode"]').length,
        del: document.querySelectorAll(".be-layer-row .be-delete-layer-btn").length,
        strips: document.querySelectorAll(".be-layer-mode-strip").length,
        segments: document.querySelectorAll(".be-layer-mode-seg").length,
        visibleSegments: Array.from(document.querySelectorAll(".be-layer-mode-seg")).filter(
          (b) => b.getBoundingClientRect().height > 0,
        ).length,
        badges: document.querySelectorAll(".be-layer-count").length,
      };
      const after = pitch();
      // Reconstruct the SHIPPED bands in this same layout — every one of the four is overridable in
      // place, so both numbers come from one page and one font stack (a cross-build comparison would
      // have to trust two separate browser sessions to have laid out identically). The ORIGINAL
      // inline values are captured first and put back verbatim: clearing an inline style would fall
      // back to the stylesheet, which is not where the tightened values live.
      const originals = {
        groupMargin: g.style.marginBottom,
        rowMargin: row.style.marginBottom,
        stripMargin: strip.style.marginBottom,
        wellPadding: well.style.padding,
        wellMinHeight: well.style.minHeight,
        wellMarginTop: well.style.marginTop,
      };
      g.style.marginBottom = "8px";
      row.style.marginBottom = "3px";
      strip.style.marginBottom = "3px";
      well.style.padding = "4px";
      well.style.minHeight = "20px";
      well.style.marginTop = "2px";
      const before = pitch();
      g.style.marginBottom = originals.groupMargin;
      row.style.marginBottom = originals.rowMargin;
      strip.style.marginBottom = originals.stripMargin;
      well.style.padding = originals.wellPadding;
      well.style.minHeight = originals.wellMinHeight;
      well.style.marginTop = originals.wellMarginTop;
      return {
        groupCount: groups.length,
        after,
        before,
        restored: pitch(),
        census,
      };
    });
    assert.ok(m, "the layer panel renders at least one group");
    console.log(
      `  [AC-2] per-group pitch ${m.before}px -> ${m.after}px (saving ${m.before - m.after}px) over ` +
        `${m.groupCount} group(s); controls: ` +
        `print=${m.census.print} view=${m.census.view} lock=${m.census.lock} delete=${m.census.del} ` +
        `segments=${m.census.segments} badges=${m.census.badges}`,
    );
    assert.ok(
      m.before - m.after >= 8,
      `AC-2 requires the per-group vertical cost to drop by >= 8px at the default density; ` +
        `measured ${m.before}px -> ${m.after}px (${m.before - m.after}px)`,
    );
    assert.strictEqual(m.restored, m.after, "the probe left the panel exactly as it found it");
    // Zero loss of controls — the whole point of tightening bands that carry none.
    const c = m.census;
    assert.ok(c.print >= 1, "the print-exclusion button is still rendered on every layer row");
    assert.ok(c.view >= 1, "the on-sheet visibility button is still rendered");
    assert.ok(c.lock >= 1, "the lock/edit-mode button is still rendered");
    assert.ok(c.del >= 1, "the delete button is still rendered on a user layer");
    assert.strictEqual(
      Math.min.apply(null, c.perRowButtons),
      3,
      "no row lost a control: every row keeps at least print+view+lock (measured " +
        JSON.stringify(c.perRowButtons) +
        ")",
    );
    assert.strictEqual(
      c.strips,
      m.groupCount,
      "every group keeps its three-state strip",
    );
    assert.strictEqual(c.segments, m.groupCount * 3, "….with all three segments each");
    assert.strictEqual(c.visibleSegments, c.segments, "….and all of them actually painted");
    assert.strictEqual(c.badges, m.groupCount, "every group keeps its live count badge");
  });

  it("AC-3 — every clipped row label exposes its full text (0 clipped rows without a title)", async function () {
    const rows = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".be-layer-row > span:first-child")).map((l) => ({
        text: l.textContent,
        clipped: l.scrollWidth > l.clientWidth,
        title: l.title,
        aria: l.getAttribute("aria-label"),
      })),
    );
    assert.ok(rows.length >= 2, `the panel renders its rows (measured ${rows.length})`);
    const clipped = rows.filter((r) => r.clipped);
    assert.ok(
      clipped.length >= 1,
      "the measurement is not vacuous: at the shipped panel width at least one row label is " +
        `clipped (measured ${clipped.length} of ${rows.length}) — without one this criterion ` +
        "would pass on an empty set",
    );
    const missing = clipped.filter((r) => !r.title);
    assert.strictEqual(
      missing.length,
      0,
      "0 clipped rows without a title; offenders: " + JSON.stringify(missing),
    );
    clipped.forEach((r) => {
      assert.strictEqual(r.title, r.text, `title === label for the clipped row "${r.text}"`);
      assert.ok(
        r.aria && r.aria.indexOf(r.text) !== -1,
        `the accessible name contains the label for the clipped row "${r.text}" (got ${r.aria})`,
      );
    });
  });
});
