/**
 * Browser E2E — track beyond24_rotate_keyboard (BEYOND-24): "rotate + keyboard-nudge round trips
 * unwitnessed" (the KEYBOARD-NUDGE half).
 *
 * WHY THIS FILE EXISTS (measured before it was written, all on this worktree)
 * -------------------------------------------------------------------------
 * `grep -l "page.reload" test/browser_e2e/*.spec.js` → 6 specs, and `grep -nE
 * "ArrowRight|ArrowUp|shiftKey"` across those same 6 → 0 matches. The two specs that DO drive
 * arrow-key nudges (`drag_ux_visual_capture.spec.js` phase 4, `undo_stack_class_verification.spec.js`
 * case 2) never reload. So "does a nudge survive a real reload" was asserted NOWHERE, which is
 * verbatim what BEYOND-24 was filed for.
 *
 * WHAT THE ROUND TRIP IS: UI → the product's own persisted layout record → reloaded UI.
 *   1. select a section through the product's own UI (hover → the 🎯 select button), not by
 *      hand-setting a class;
 *   2. press REAL arrow keys through playwright's CDP keyboard channel (1 px, 16 px with Shift) and
 *      assert the EXACT px deltas — without this the reload assertion below would be vacuous;
 *   3. let the gesture's OWN autosave land (`js/dnd.js:654` — `nudgeActiveWrapper` calls
 *      `scheduleAutosave()`; 1000 ms debounce, `js/dnd.js:451`) and wait for the save evidence the
 *      product itself raises (`showFeedback('Layout saved')`, `js/dnd.js:532`);
 *   4. REAL `page.reload()` + re-inject, then assert the SAME section came back at the SAME px.
 *
 * THE SAVE SEAM IS DELIBERATELY NOT CALLED. `persistLayoutNow`, `saveBrowserProbe`,
 * `handleSaveBrowser` and `scanLayout` are all ABSENT from this file: an explicit flush would short
 * out the exact trigger under suspicion and turn this into "did storage keep what the test wrote",
 * the false GREEN the OSD council's consultant seat rejected in round 1
 * (`conductor/tracks/beyond24_rotate_keyboard/deliberation/council_round_01.md`). The only writer of
 * the record here is the gesture.
 *
 * THE UNDO HALF IS SOMEBODY ELSE'S SUBJECT: `undo_stack_class_verification.spec.js` case 2 already
 * round-trips nudge → undo in this same browser. Duplicating it here would make one subject assert
 * twice; the sibling-spec rule is the BEYOND-14/15 precedent
 * (`byok_settings_persistence_types.spec.js`, `layer_reorder_keyboard.spec.js` headers).
 *
 * ZERO NETWORK BEYOND THE SHEET: no relay dial, no fetch stub — these moves are pure DOM + storage.
 *
 * HOW TO RUN (deliberately NOT a per-file npm alias — `test/unit/e2e_plumbing_guard.test.js` pins
 * that roster, and the recursive `npm run test:e2e` glob collects this file):
 *
 *   npx mocha test/browser_e2e/keyboard_nudge_roundtrip.spec.js --timeout 900000
 */

"use strict";

const assert = require("assert");
const { bootPage, launchExtensionContext, reinject } = require("./_helpers.js");
const { contentCall } = require("./_helpers/inject.js");

/** The product's own autosave debounce (`js/dnd.js:451`), plus the write's own latency budget. */
const AUTOSAVE_DEBOUNCE_MS = 1000;
const AUTOSAVE_WAIT_MS = 8000;

describe("BEYOND-24 — keyboard-nudge round trip through a real reload (beyond24_rotate_keyboard)", function () {
  this.timeout(900000);

  let ctx;
  before(async function () {
    ctx = await launchExtensionContext();
  });
  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  /** THE reload: destroy the content world and re-inject, the harness's proven mechanism. */
  async function reloadAndReinject(page) {
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForTimeout(4000);
    await reinject(ctx, page);
    await page.waitForTimeout(1500);
    return page;
  }

  /** The product's own save evidence — `showFeedback("Layout saved")` at the end of persistLayout. */
  async function waitForLayoutSaved(page, timeout) {
    try {
      await page.waitForFunction(
        () =>
          Array.from(document.querySelectorAll(".be-feedback")).some((t) =>
            /Layout saved/.test(t.textContent || ""),
          ),
        { timeout: timeout || AUTOSAVE_WAIT_MS },
      );
      return true;
    } catch {
      return false;
    }
  }

  /** Select a sheet section the way a user does: hover it, then click its own select control. */
  async function selectSectionThroughUI(page) {
    const target = await page.evaluate(() => {
      const container = document.getElementById("print-layout-wrapper");
      const ws = Array.from(
        container.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
      );
      const w = ws.find((x) => {
        const r = x.getBoundingClientRect();
        return r.left > 140 && r.top > 140 && r.width > 80 && r.height > 40 &&
          !!x.querySelector(".be-select-section-button");
      });
      if (!w) return null;
      const r = w.getBoundingClientRect();
      const section = w.querySelector(".print-section-container");
      return {
        wrapperId: w.id,
        sectionId: section ? section.id : null,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
      };
    });
    assert.ok(target && target.sectionId, "an unlocked section with a select control exists");
    await page.mouse.move(target.x, target.y);
    await page.waitForTimeout(600);
    await page
      .locator(`#${target.wrapperId} .be-select-section-button`)
      .first()
      .click({ timeout: 15000 });
    await page.waitForTimeout(400);
    const active = await page.evaluate(
      (wrapperId) => document.getElementById(wrapperId)?.classList.contains("be-active-wrapper"),
      target.wrapperId,
    );
    assert.strictEqual(active, true, "the product's own select control made the section active");
    return target;
  }

  /** Read one section's live position, by the SITE's own container id (stable across reloads). */
  function readPosition(page, sectionId) {
    return page.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const w = el.closest(".be-section-wrapper") || el;
      return {
        left: parseInt(w.style.left, 10),
        top: parseInt(w.style.top, 10),
        found: true,
      };
    }, sectionId);
  }

  it("an arrow-key nudge (1px, and 16px with Shift) survives a real reload", async function () {
    const page = await bootPage(ctx);
    try {
      const sel = await selectSectionThroughUI(page);
      const before = await readPosition(page, sel.sectionId);
      assert.ok(
        before && Number.isFinite(before.left) && Number.isFinite(before.top),
        "the active section has a numeric inline position: " + JSON.stringify(before),
      );

      // A stale "Layout saved" toast from the harness's own boot work would be false evidence.
      await contentCall(ctx, "clearToasts").catch(() => {});

      // REAL keys: 5 px right, then one Shift press (16 px), then 3 px down.
      for (let i = 0; i < 5; i += 1) await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Shift+ArrowRight");
      for (let i = 0; i < 3; i += 1) await page.keyboard.press("ArrowDown");
      await page.waitForTimeout(300);

      const moved = await readPosition(page, sel.sectionId);
      assert.strictEqual(
        moved.left,
        before.left + 21,
        "5 × 1px + one 16px Shift press moved the section +21px on X (measured: " +
          before.left + " -> " + moved.left + ")",
      );
      assert.strictEqual(
        moved.top,
        before.top + 3,
        "3 × 1px moved the section +3px on Y (measured: " + before.top + " -> " + moved.top + ")",
      );

      // THE PERSIST IS THE GESTURE'S OWN: nudgeActiveWrapper -> scheduleAutosave -> persistLayout.
      assert.strictEqual(
        await waitForLayoutSaved(page, AUTOSAVE_DEBOUNCE_MS + AUTOSAVE_WAIT_MS),
        true,
        "the nudge armed the product's own autosave (a 'Layout saved' toast appeared without any " +
          "test-side save call)",
      );

      await reloadAndReinject(page);

      const restored = await readPosition(page, sel.sectionId);
      assert.ok(restored, "the section is still on the sheet after the reload");
      assert.strictEqual(
        restored.left,
        moved.left,
        "the nudged X survived the reload (record: " + restored.left + "px)",
      );
      assert.strictEqual(
        restored.top,
        moved.top,
        "the nudged Y survived the reload (record: " + restored.top + "px)",
      );
    } finally {
      await page.close();
    }
  });
});
