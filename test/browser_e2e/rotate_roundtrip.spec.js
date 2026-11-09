/**
 * Browser E2E — track beyond24_rotate_keyboard (BEYOND-24): "rotate + keyboard-nudge round trips
 * unwitnessed" (the ROTATE half).
 *
 * WHY THIS FILE EXISTS (measured before it was written, all on this worktree)
 * -------------------------------------------------------------------------
 * `grep -l "page.reload" test/browser_e2e/*.spec.js` → 6 specs, and `grep -n "rotation"` across those
 * same 6 → 0 matches. The two specs that DO drive a rotation (`rotation_picker.spec.js` case 4,
 * `undo_stack_class_verification.spec.js` case 5) never reload: the first asserts only the 15° snap,
 * the second round-trips rotate → undo inside one session. So "does a rotate survive a real reload"
 * was asserted NOWHERE — verbatim what BEYOND-24 was filed for.
 *
 * WHAT THE ROUND TRIP IS: UI → the product's own persisted layout record → reloaded UI.
 *   1. unlock the shapes layer through the panel's OWN lock control (a locked layer hides its
 *      handles, and dispatching straight onto a hidden handle would bypass that rule);
 *   2. show the rotation tool through the real `.be-shape-rotate` button;
 *   3. drag the handle with a REAL pointer gesture (`page.mouse`), and assert the committed angle is
 *      non-zero and a multiple of 15° (the product's snap, `calculateSnappedAngle`);
 *   4. let the gesture's OWN autosave land — THIS IS THE SUSPECT. `sed -n '1655,1760p' js/main.js |
 *      grep -c scheduleAutosave` → 0 on the pre-fix tree, while `js/dnd.js:654` (nudge) calls it. The
 *      case therefore records whether the product raised its own "Layout saved" toast, because that
 *      toast is `persistLayout`'s last line;
 *   5. REAL `page.reload()` + re-inject, then assert the angle AND the container transform came back.
 *
 * WHY BOTH `dataset.rotation` AND `transform`: `js/layout_scan.js:127,281` records
 * `wrapper.dataset.rotation`, and `js/main.js:1631-1636` re-applies it to the CONTAINER's transform.
 * A record that round-trips while the pixels do not would satisfy the first only.
 *
 * THE SAVE SEAM IS DELIBERATELY NOT CALLED. `persistLayoutNow`, `saveBrowserProbe`,
 * `handleSaveBrowser` and `scanLayout` are ABSENT from this file: an explicit flush would make this
 * file GREEN on a product that never persists a rotate, which is the false GREEN the OSD council's
 * consultant seat rejected in round 1
 * (`conductor/tracks/beyond24_rotate_keyboard/deliberation/council_round_01.md`).
 *
 * THE UNDO HALF IS SOMEBODY ELSE'S SUBJECT (`undo_stack_class_verification.spec.js` case 5).
 *
 * HOW TO RUN (deliberately NOT a per-file npm alias — `test/unit/e2e_plumbing_guard.test.js` pins
 * that roster; the recursive `npm run test:e2e` glob collects this file):
 *
 *   npx mocha test/browser_e2e/rotate_roundtrip.spec.js --timeout 900000
 */

"use strict";

const assert = require("assert");
const { bootPage, launchExtensionContext, reinject } = require("./_helpers.js");
const { contentCall } = require("./_helpers/inject.js");

/** The product's own autosave debounce (`js/dnd.js:451`), plus the write's own latency budget. */
const AUTOSAVE_DEBOUNCE_MS = 1000;
const AUTOSAVE_WAIT_MS = 8000;

describe("BEYOND-24 — rotate round trip through a real reload (beyond24_rotate_keyboard)", function () {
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

  /** The committed rotation, read off the live nodes (the wrapper's field + the container's paint). */
  function readRotation(page, sectionId) {
    return page.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const w = el.closest(".be-shape-wrapper") || el;
      return {
        rotation: parseInt(w.dataset.rotation, 10) || 0,
        transform: w.querySelector(".print-section-container")?.style.transform || "",
        found: true,
      };
    }, sectionId);
  }

  it("a real rotate gesture survives a real reload (the gesture's own autosave persists it)", async function () {
    const page = await bootPage(ctx);
    try {
      // The undo precedent drives rotate handles at a 1440x900 viewport
      // (`undo_stack_class_verification.spec.js` case 5, measured GREEN on this tree: 1 passing in
      // 41s on 2026-11-08), so the same viewport is used here — at the default 720px the demo
      // sheet's top shapes put their handles ABOVE the viewport (measured: handle y = -18), which
      // no pointer can reach.
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForTimeout(800);

      // The shapes layer starts LOCKED on the demo sheet, and a locked layer correctly hides its
      // handles — so it is unlocked through the panel's own control, exactly as a user would.
      const unlocked = await page.evaluate(() => {
        const row = Array.from(document.querySelectorAll(".be-layer-row")).find(
          (r) => r.dataset.layerId && r.dataset.layerId.startsWith("shapes"),
        );
        if (!row) return { error: "no shapes layer row" };
        const btn = row.querySelector('button[title="Toggle Edit Mode"]');
        if (!btn) return { error: "no lock control" };
        if (btn.dataset.state !== "locked") return { ok: true, alreadyUnlocked: true };
        btn.click();
        return { ok: true };
      });
      assert.ok(unlocked.ok, "the shapes layer was unlocked: " + JSON.stringify(unlocked));
      await page.waitForTimeout(1200);

      // Pick a shape whose handle is USABLE and open its rotation tool through the REAL control.
      //
      // WHY "USABLE" IS MEASURED AND NOT ASSUMED (scratch diagnostics, 2026-11-08 — 13 shape
      // wrappers enumerated on the demo sheet): the shapes that already carry an angle (45/315/330/
      // 75°) have a rotated CONTAINER whose bounding box covers their own handle —
      // `document.elementFromPoint(handleCentre)` returned the shape CONTAINER, so a pointer-down
      // there never reached the handle and the gesture was a silent no-op (the case failed on its
      // own vacuity guard, which is why the guard is there). Only 3 of the 13 wrappers had a handle
      // that is TOPMOST at its own centre AND inside the viewport. The precondition is therefore
      // measured per candidate instead of assumed of the first one.
      const pick = async () => {
        const ids = await page.evaluate(() =>
          Array.from(document.querySelectorAll(".be-shape-wrapper"))
            .filter(
              (w) =>
                w.querySelector(".be-shape-rotate") &&
                !(parseInt(w.dataset.rotation, 10) || 0),
            )
            .map((w) => w.id),
        );
        for (const id of ids) {
          const opened = await page.evaluate((wrapperId) => {
            const w = document.getElementById(wrapperId);
            if (!w) return { error: "wrapper gone" };
            w.querySelector(".be-shape-rotate").click();
            const h = w.querySelector(".be-rotation-handle");
            if (!h) return { error: "no handle after the control" };
            const hr = h.getBoundingClientRect();
            const wr = w.getBoundingClientRect();
            const hx = hr.width ? hr.left + hr.width / 2 : wr.left + wr.width / 2;
            const hy = hr.height ? hr.top + hr.height / 2 : wr.top - 40;
            const at = document.elementFromPoint(hx, hy);
            const container = w.querySelector(".print-section-container");
            return {
              wrapperId,
              sectionId: container ? container.id : null,
              hx,
              hy,
              cx: wr.left + wr.width / 2,
              cy: wr.top + wr.height / 2,
              topmostIsHandle: !!at && (at === h || h.contains(at)),
              inViewport: hy > 8 && hy < window.innerHeight - 40,
              rotation: parseInt(w.dataset.rotation, 10) || 0,
            };
          }, id);
          if (opened.topmostIsHandle && opened.inViewport) return opened;
          // Leave it as we found it: the next candidate must be measured on a clean sheet.
          await page.evaluate((wrapperId) => {
            const h = document
              .getElementById(wrapperId)
              ?.querySelector(".be-rotation-handle");
            if (h) h.remove();
          }, id);
        }
        return null;
      };
      const picked = await pick();
      assert.ok(
        picked && picked.sectionId,
        "an unrotated shape exposes a rotation handle that is TOPMOST at its own centre " +
          "(`document.elementFromPoint` must hit the handle, not a covering container)",
      );
      await page.waitForTimeout(400);

      const before = await readRotation(page, picked.sectionId);
      assert.ok(before && before.found, "the shape is readable before the gesture");

      // A stale "Layout saved" toast could only come from earlier activity — clear it, then prove
      // the surface is QUIET so any toast the gesture raises is the gesture's own.
      await contentCall(ctx, "clearToasts").catch(() => {});
      await page.waitForTimeout(AUTOSAVE_DEBOUNCE_MS + 800);
      assert.strictEqual(
        await page.evaluate(() =>
          Array.from(document.querySelectorAll(".be-feedback")).some((t) =>
            /Layout saved/.test(t.textContent || ""),
          ),
        ),
        false,
        "no autosave is pending before the rotate (a quiet baseline, so the next toast is the gesture's)",
      );

      // REAL pointer gesture on the handle. Re-measure first: the baseline wait above is two seconds
      // in which the sheet may still be settling, and a stale coordinate would silently miss the
      // handle (the exact no-op the picker's `elementFromPoint` precondition exists to prevent).
      const box = await page.evaluate((wrapperId) => {
        const w = document.getElementById(wrapperId);
        const h = w.querySelector(".be-rotation-handle");
        const hr = h.getBoundingClientRect();
        const wr = w.getBoundingClientRect();
        const hx = hr.width ? hr.left + hr.width / 2 : wr.left + wr.width / 2;
        const hy = hr.height ? hr.top + hr.height / 2 : wr.top - 40;
        const at = document.elementFromPoint(hx, hy);
        return {
          hx,
          hy,
          cx: wr.left + wr.width / 2,
          cy: wr.top + wr.height / 2,
          topmostIsHandle: !!at && (at === h || h.contains(at)),
        };
      }, picked.wrapperId);
      assert.strictEqual(
        box.topmostIsHandle,
        true,
        "the handle is still the topmost element at its own centre before the drag",
      );

      // Drag due EAST of the centre: atan2(0, +160) = 0°, and the product adds 90° because the
      // handle sits at the top (js/main.js's `applyRotation(angle + 90)`), so the committed angle is
      // ±90° of the start — an unambiguous change from an unrotated shape.
      await page.mouse.move(box.hx, box.hy);
      await page.waitForTimeout(300);
      await page.mouse.down();
      for (let i = 1; i <= 8; i += 1) {
        await page.mouse.move(box.hx + ((box.cx + 160 - box.hx) * i) / 8, box.hy + ((box.cy - box.hy) * i) / 8);
        await page.waitForTimeout(50);
      }
      await page.mouse.up();
      await page.waitForTimeout(400);

      const rotated = await readRotation(page, picked.sectionId);
      assert.notStrictEqual(
        rotated.rotation,
        before.rotation,
        "the gesture actually rotated the shape (otherwise the reload assertion is vacuous)",
      );
      assert.strictEqual(
        rotated.rotation % 15,
        0,
        "the committed angle is on the product's 15° snap grid: " + rotated.rotation,
      );
      assert.ok(
        /rotate\(\s*-?\d+deg\s*\)/.test(rotated.transform),
        "the container paints the rotation: " + rotated.transform,
      );

      // THE SUSPECT: does the ROTATE gesture arm the product's own autosave?
      const savedAfterRotate = await waitForLayoutSaved(page, AUTOSAVE_DEBOUNCE_MS + AUTOSAVE_WAIT_MS);

      await reloadAndReinject(page);

      const restored = await readRotation(page, picked.sectionId);
      assert.ok(restored, "the shape is still on the sheet after the reload");
      assert.strictEqual(
        restored.rotation,
        rotated.rotation,
        "the rotated angle survived the reload [" +
          rotated.rotation + "° before, " + restored.rotation + "° after; the gesture's own " +
          "autosave evidence: " + (savedAfterRotate ? "raised 'Layout saved'" : "NONE") + "]",
      );
      assert.strictEqual(
        restored.transform,
        rotated.transform,
        "the restored container paints the same angle [" + JSON.stringify(rotated.transform) +
          " before, " + JSON.stringify(restored.transform) + " after]",
      );
    } finally {
      await page.close();
    }
  });
});
