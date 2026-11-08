/**
 * BEYOND-23 closure probe — undo-stack DEPTH, HISTORY labels and toast collapse
 * (track beyond23_undo_stack, plan steps 3.1/3.2).
 *
 * THE FILING (2026-11-01, `temp/issue_filings/BEYOND-23.json`) named three defects, all three
 * recorded by the goal-grounded vision judge and none of them re-read here as evidence:
 *
 *   1. "The undo stack is zero-deep after reload: NOT-VISIBLE — no undo depth or post-reload
 *      undo interaction is shown."
 *   2. "Some long undo labels are clipped, for example shape names ending in ellipses."
 *   3. "Multiple undo/redo toasts can stack vertically and overlap the top of the sheet."
 *
 * THIS PROBE drives the REAL product on the real sheet and measures each one:
 *
 *   - the panel's Undo row carries a DEPTH badge (the isolated-world `undoRead` seam and the
 *     badge must agree — two independent readings), and the Undo History row reports the
 *     depth in its own tooltip;
 *   - the history surface lists one row per entry, newest first, each with the UNCLAMPED
 *     label — asserted against the panel control's own (measured) clamp, so a row that is
 *     merely "long enough" cannot pass;
 *   - at depth 0 (which is what a reload produces) the surface STATES the scope and where
 *     the older states live, instead of rendering an empty list;
 *   - a burst of undos leaves EXACTLY ONE `.be-feedback` node for the `undo` action class,
 *     carrying a ×N counter — the lane can no longer stack them over the sheet.
 *
 * The reload arm uses `reinject` because this extension has no `content_scripts` entry: the
 * background worker injects on demand, so a reloaded page needs the harness to inject again —
 * which is exactly what a user's reload does through the action-icon flow.
 *
 * Gating: assertions always run. Frames are written only when `BEYOND23_SHOTS=1`
 * (`BEYOND23_SHOTS_DIR` overrides the root), so a normal suite run writes no artifacts.
 *
 * Run (closure evidence):
 *   BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js --timeout 900000
 */

"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { launchExtensionContext, bootPage, reinject, contentCall } = require("./_helpers.js");
const { captureHarness } = require("./_capture.js");

const cap = captureHarness({
  flag: "BEYOND23_SHOTS",
  dirVar: "BEYOND23_SHOTS_DIR",
  defaultDir: "vendor/docs/beyond23-undo-history",
  subdir: "shots",
});
const CAPTURING = cap.enabled;
const SHOTS = cap.shots;
const VIEWPORT = cap.viewport;

async function frame(page, name) {
  if (!CAPTURING) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name) });
  console.log("frame:", path.join("shots", name));
}

/** The panel's undo affordances, read from the live DOM. */
const READ_PANEL = () => {
  const btn = document.querySelector("#be-btn-undo");
  const hist = document.querySelector("#be-btn-undo-history");
  const badge = btn ? btn.querySelector(".be-ctl-count") : null;
  const label = btn ? btn.querySelector(".be-ctl-label") : null;
  const inViewport = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && r.width > 0;
  };
  return {
    undoPresent: !!btn,
    // NO `window.undoDepth()` here on purpose: this probe runs in the page MAIN world, where
    // content-script globals read as undefined. The stack is read through the isolated-world
    // seam (`readSeamDepth`) instead, which is what makes the badge comparison independent.
    disabled: btn ? btn.disabled : null,
    labelText: label ? label.textContent : null,
    // The panel's own clamp, measured by the browser rather than inferred.
    labelClipped: label ? label.scrollWidth > label.clientWidth + 1 : null,
    labelWidths: label ? { scroll: label.scrollWidth, client: label.clientWidth } : null,
    badge: badge ? badge.textContent : null,
    badgeHiddenToAt: badge ? badge.getAttribute("aria-hidden") : null,
    undoTitle: btn ? btn.title : null,
    undoAria: btn ? btn.getAttribute("aria-label") : null,
    historyPresent: !!hist,
    historyInViewport: inViewport(hist),
    historyTitle: hist ? hist.title : null,
    // Recorded because the real panel is taller than the 900px viewport: a row can exist,
    // carry the right copy, and still be below the fold until the panel is scrolled to it.
    historyRect: hist
      ? (() => {
          const r = hist.getBoundingClientRect();
          return { top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width) };
        })()
      : null,
    historyTray: hist && hist.closest(".be-ctl-tray") ? hist.closest(".be-ctl-tray").className : null,
    historyDisplayed: hist ? hist.offsetParent !== null : false,
  };
};

/** Scroll the panel so the undo affordances are in the frame (the panel is a scroll root). */
const SCROLL_TO_HISTORY = () => {
  const row = document.querySelector("#be-btn-undo-history");
  if (row) row.scrollIntoView({ block: "center" });
  return !!row;
};

/** The history surface, read from the shared modal shell. */
const READ_HISTORY = () => {
  const modal = document.querySelector(".be-modal");
  if (!modal) return null;
  const rows = Array.from(modal.querySelectorAll(".be-restore-row")).map((r) => {
    const what = r.querySelector(".be-restore-what");
    return {
      text: what ? what.textContent : null,
      title: what ? what.title : null,
      when: (r.querySelector(".be-restore-when") || {}).textContent || null,
    };
  });
  return {
    title: (modal.querySelector("h3") || {}).textContent || null,
    status: (modal.querySelector(".be-restore-status") || {}).textContent || null,
    rows,
  };
};

/** Every live toast, with the lane geometry that used to overlap. */
const READ_TOASTS = () =>
  Array.from(document.querySelectorAll(".be-feedback")).map((el) => {
    const msg = el.querySelector(".be-feedback-msg");
    const count = el.querySelector(".be-feedback-count");
    const r = el.getBoundingClientRect();
    return {
      className: el.className,
      toastClass: el.getAttribute("data-be-toast-class"),
      msg: msg ? msg.textContent : null,
      msgTitle: msg ? msg.title : null,
      count: count ? count.textContent : null,
      countHidden: count ? count.hidden : null,
      top: Math.round(r.top),
      height: Math.round(r.height),
    };
  });

/** The stack depth, through the seam that actually owns it (content-script isolated world). */
async function readSeamDepth(context) {
  const read = await contentCall(context, "undoRead");
  return read ? read.depth : null;
}

describe("BEYOND-23 — undo depth, history labels and toast collapse (closure probe)", function () {
  this.timeout(900000);
  let ctx;
  const probe = {};

  before(async function () {
    ctx = await launchExtensionContext();
  });

  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
    if (CAPTURING) {
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(path.join(SHOTS, "beyond23-probe.json"), JSON.stringify(probe, null, 2));
      console.log("probe:", path.join("shots", "beyond23-probe.json"));
    }
  });

  it("exposes the depth, the full-label surface and one toast per action class", async function () {
    const page = await bootPage(ctx);
    page.on("console", (m) => {
      if (m.type() === "error") console.log("[page error]", m.text());
    });
    await page.setViewportSize(VIEWPORT);
    await page.waitForSelector("#print-enhance-layer-manager", { timeout: 30000 });
    await page.waitForTimeout(1800);
    probe.provenance = cap.provenance(page, "beyond23_undo_history.spec.js");

    /* ---- 1. DEFECT 1, at boot: the depth is ON SCREEN, and depth 0 is explained. ---- */
    // The real panel is taller than the 1440x900 frame, so the OUTPUT tray's rows sit below the
    // fold at boot. Scrolling to them is what a user reading the panel does; asserting
    // "in viewport" without that step would only prove the row exists in the DOM.
    assert.strictEqual(await page.evaluate(SCROLL_TO_HISTORY), true, "the Undo History row exists");
    await page.waitForTimeout(500);
    probe.idle = await page.evaluate(READ_PANEL);
    probe.idle.seamDepth = await readSeamDepth(ctx);
    assert.strictEqual(probe.idle.undoPresent, true, "the Undo control exists in the panel");
    assert.strictEqual(probe.idle.seamDepth, 0, "a fresh boot has an empty session stack");
    assert.strictEqual(probe.idle.disabled, true, "…so the control is disabled, as before");
    assert.strictEqual(probe.idle.badge, null, "no badge is fabricated for depth 0");
    assert.strictEqual(probe.idle.historyPresent, true, "the Undo History row exists");
    assert.strictEqual(
      probe.idle.historyInViewport,
      true,
      "…and it is actually on screen (a control scrolled out of the panel is discoverable in theory only)",
    );
    assert.match(
      String(probe.idle.historyTitle),
      /starts fresh each reload/,
      "at depth 0 the affordance says the history begins fresh — a bare '0' is what the judge could not read",
    );

    /* The depth-0 SURFACE: the post-reload sentence, not an empty box. */
    await page.evaluate(() => document.querySelector("#be-btn-undo-history").click());
    await page.waitForTimeout(600);
    probe.emptyHistory = await page.evaluate(READ_HISTORY);
    assert.ok(probe.emptyHistory, "the history surface opened from the panel row");
    assert.strictEqual(probe.emptyHistory.title, "Undo history");
    assert.match(
      String(probe.emptyHistory.status),
      /starts fresh each time the page loads/i,
      "the surface states the scope, which is the half of the finding a count cannot carry",
    );
    assert.match(
      String(probe.emptyHistory.status),
      /Restore backup/i,
      "…and where the older states live",
    );
    assert.strictEqual(probe.emptyHistory.rows.length, 0, "no fabricated rows at depth 0");
    await frame(page, "40-history-depth0.png");
    await page.evaluate(() => {
      const x = document.querySelector(".be-modal-close");
      if (x) x.click();
    });
    await page.waitForTimeout(400);

    /* ---- 2. DEFECT 2: real mutations, then the badge and the FULL labels. ---- */
    const made = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll(".be-compact-button"));
      if (buttons.length < 2) return { ok: false, count: buttons.length };
      buttons[0].click();
      buttons[1] ? buttons[1].click() : null;
      return { ok: true, count: buttons.length };
    });
    assert.strictEqual(made.ok, true, "the in-sheet compact controls exist (got " + made.count + ")");
    await page.waitForTimeout(1800);

    probe.afterMutations = await page.evaluate(READ_PANEL);
    probe.afterMutations.seamDepth = await readSeamDepth(ctx);
    assert.ok(
      probe.afterMutations.seamDepth >= 2,
      "two real changes are on the stack (depth " + probe.afterMutations.seamDepth + ")",
    );
    assert.strictEqual(
      probe.afterMutations.badge,
      String(probe.afterMutations.seamDepth),
      "the badge shows the SAME number the stack reports — two independent readings, so " +
        "the depth is visible without opening anything",
    );
    assert.match(
      String(probe.afterMutations.undoTitle),
      new RegExp(probe.afterMutations.seamDepth + " steps? available"),
      "…and the count is in the tooltip/accessible name too: " + probe.afterMutations.undoTitle,
    );
    assert.match(
      String(probe.afterMutations.historyTitle),
      new RegExp(probe.afterMutations.seamDepth + " undoable step"),
      "the history row names the depth it would explain: " + probe.afterMutations.historyTitle,
    );

    await page.evaluate(() => document.querySelector("#be-btn-undo-history").click());
    await page.waitForTimeout(600);
    probe.list = await page.evaluate(READ_HISTORY);
    assert.ok(probe.list, "the history surface opened again");
    assert.strictEqual(
      probe.list.rows.length,
      probe.afterMutations.seamDepth,
      "one row per undoable step (rows " + probe.list.rows.length + ")",
    );
    assert.match(String(probe.list.status), /newest first/, "the order is stated");
    assert.match(
      String(probe.list.status),
      /this session only/i,
      "and the scope is stated where the list is, not only in a tooltip",
    );
    // EVERY row carries its full name, both as text and as a tooltip.
    for (const row of probe.list.rows) {
      assert.match(String(row.text), /^Undo: /, "each row names the operation: " + row.text);
      assert.strictEqual(
        row.title,
        row.text,
        "each row keeps its full text in `title`, so a future stylesheet clip cannot lose it",
      );
    }
    assert.strictEqual(probe.list.rows[0].when, "next", "the top row says what 'Undo' would do NEXT");
    // THE CLIPPING CHECK, measured against the panel's own clamp rather than asserted in prose:
    // the control's visible copy may end in an ellipsis, and the row must then be strictly longer.
    const panelLabel = String(probe.afterMutations.labelText);
    const topRow = String(probe.list.rows[0].text);
    if (/…$/.test(panelLabel)) {
      assert.ok(
        topRow.length > panelLabel.length,
        "the panel clamped the label (" +
          panelLabel +
          ") so the surface must carry the full name: " +
          topRow,
      );
    }
    assert.ok(
      !/…$/.test(topRow),
      "the surface itself never ellipsizes: " + topRow,
    );
    await frame(page, "41-history-list.png");
    await page.evaluate(() => {
      const x = document.querySelector(".be-modal-close");
      if (x) x.click();
    });
    await page.waitForTimeout(400);

    /* ---- 3. DEFECT 3: an undo burst leaves ONE toast for the action class. ---- */
    const depthBeforeBurst = probe.afterMutations.seamDepth;
    const burst = Math.min(depthBeforeBurst, 3);
    for (let i = 0; i < burst; i++) {
      await page.evaluate(() => {
        const b = document.querySelector("#be-btn-undo");
        if (b) b.click();
      });
      await page.waitForTimeout(900);
    }
    probe.toasts = await page.evaluate(READ_TOASTS);
    const undoToasts = probe.toasts.filter((t) => t.toastClass === "undo");
    assert.strictEqual(
      undoToasts.length,
      1,
      "a burst of " + burst + " undos leaves ONE undo toast, not a stack over the sheet: " +
        JSON.stringify(probe.toasts.map((t) => [t.toastClass, t.msg])),
    );
    assert.match(String(undoToasts[0].msg), /Undid: /, "the surviving toast reports the newest undo");
    assert.strictEqual(undoToasts[0].countHidden, false, "the ×N counter is shown once it absorbed more");
    assert.match(String(undoToasts[0].count), /^×\d+$/, "…and reads as a count: " + undoToasts[0].count);
    assert.ok(
      Number(String(undoToasts[0].count).slice(1)) >= 2,
      "the counter says how many actions it collapsed: " + undoToasts[0].count,
    );
    assert.strictEqual(
      undoToasts[0].msgTitle,
      undoToasts[0].msg,
      "the toast's full text rides its tooltip (`be-feedback-msg` is CSS-ellipsized)",
    );
    probe.afterBurst = await page.evaluate(READ_PANEL);
    probe.afterBurst.seamDepth = await readSeamDepth(ctx);
    assert.strictEqual(
      probe.afterBurst.seamDepth,
      depthBeforeBurst - burst,
      "each press really popped a record — the depth badge cannot be cosmetic",
    );
    await frame(page, "42-toast-collapsed.png");
    // Let the pills drain before the reload arm so nothing stale is read back.
    await page.waitForTimeout(3600);

    /* ---- 4. DEFECT 1, the reload arm: the state after a reload is legible. ---- */
    const depthPreReload = probe.afterBurst.seamDepth;
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll(".be-compact-button"));
      if (buttons[0]) buttons[0].click();
    });
    await page.waitForTimeout(1200);
    assert.ok(
      (await readSeamDepth(ctx)) > 0,
      "there is undoable state in the session before the reload (" +
        depthPreReload +
        " + 1 or more)",
    );
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 });
    // The reloaded sheet re-renders lazily (measured: the harness's own scratch probe saw no
    // `#print-layout-wrapper` for 40 s), and an injection that lands too early boots the
    // enhancer against a sheet that is not there yet — which is why this wait is generous.
    await page.waitForTimeout(8000);
    await reinject(ctx, page);
    await page.waitForSelector("#print-enhance-controls", { timeout: 60000 });
    await page.waitForTimeout(1800);
    // …and the panel is a scroll root: the OUTPUT tray is below the fold again after a reload.
    await page.evaluate(SCROLL_TO_HISTORY);
    await page.waitForTimeout(500);

    probe.afterReload = await page.evaluate(READ_PANEL);
    probe.afterReload.seamDepth = await readSeamDepth(ctx);
    assert.strictEqual(
      probe.afterReload.seamDepth,
      0,
      "the session stack is genuinely empty after a reload",
    );
    assert.strictEqual(probe.afterReload.badge, null, "and no stale count survived the reload");
    assert.match(
      String(probe.afterReload.historyTitle),
      /starts fresh each reload/,
      "the affordance says WHY it is empty: " + probe.afterReload.historyTitle,
    );
    await page.evaluate(() => document.querySelector("#be-btn-undo-history").click());
    await page.waitForTimeout(600);
    probe.reloadHistory = await page.evaluate(READ_HISTORY);
    assert.ok(probe.reloadHistory, "the surface opens after a reload");
    assert.match(
      String(probe.reloadHistory.status),
      /starts fresh each time the page loads/i,
      "post-reload the user is TOLD what happened instead of meeting a zero: " +
        probe.reloadHistory.status,
    );
    assert.match(
      String(probe.reloadHistory.status),
      /Restore backup/i,
      "…and where the older states went",
    );
    await frame(page, "43-after-reload.png");
  });
});
