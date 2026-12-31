/**
 * BEYOND-25 — "upload lifecycle states not demonstrated (file-selection,
 * placed, cancel-after-upload)" (track `beyond25_upload_lifecycle`).
 *
 * The unit suite (`test/unit/upload_lifecycle.test.js`) owns the transition
 * TABLE. This file owns the DEMONSTRATION: the same states witnessed in the
 * shipped unpacked extension on a real sheet — the panel's announced status
 * region while the modal is open, and the post-close `placed` snapshot, which
 * cannot be read from the DOM at all because the overlay is removed in the
 * same click that places the shape (deliberation D1/F1).
 *
 * Requires the real demo sheet + the unpacked MV3 extension in Chromium.
 * Run via: `npx mocha test/browser_e2e/upload_lifecycle_states.spec.js --timeout 900000`
 * (it is also collected by `npm run test:e2e`).
 */

"use strict";

const assert = require("assert");
const path = require("path");
const {
  launchExtensionContext,
  bootPage,
  domClick,
  contentCall,
} = require("./_helpers.js");

describe("BEYOND-25 upload lifecycle states (Playwright e2e)", function () {
  this.timeout(900000);

  let ctx;
  before(async function () {
    ctx = await launchExtensionContext();
  });
  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  /** Read the machine from the world that owns it (content-script world). */
  const life = () => contentCall(ctx, "uploadLifecycleProbe");

  /** Unlock the default shape layer so the Add Shape button is usable. */
  async function unlockShapes(page) {
    await domClick(
      page,
      '.be-layer-row[data-layer-id="shapes-default"] button[title="Toggle Edit Mode"]',
    ).catch(() => {});
    await page.waitForTimeout(400);
  }

  async function openCustomTab(page) {
    await unlockShapes(page);
    await page.evaluate(() => {
      document.getElementById("be-btn-add-shape").click();
    });
    await page.waitForSelector(".be-modal-overlay .be-modal-tab", {
      timeout: 15000,
    });
    await page.evaluate(() => {
      const t = Array.from(document.querySelectorAll(".be-modal-tab")).find(
        (x) => x.textContent === "Custom",
      );
      if (t) t.click();
    });
    await page.waitForTimeout(500);
  }

  function makeTinyPng(file) {
    return new Promise((resolve, reject) => {
      const sharp = require("sharp");
      sharp({
        create: { width: 6, height: 6, channels: 3, background: { r: 60, g: 90, b: 170 } },
      })
        .png()
        .toFile(file)
        .then(() => resolve(file))
        .catch(reject);
    });
  }

  /** Click "Upload from disk" and hand back the open file chooser. */
  async function startUpload(page) {
    const fcPromise = page.waitForEvent("filechooser", { timeout: 20000 });
    await page.evaluate(() => {
      const b = Array.from(
        document.querySelectorAll(".be-modal-overlay button"),
      ).find((x) => x.textContent.trim() === "Upload from disk");
      b.click();
    });
    return fcPromise;
  }

  it("file-selection: the panel announces the state, and `selecting` is witnessed while the file dialog is open", async function () {
    const page = await bootPage(ctx);
    try {
      await openCustomTab(page);
      // The surface the card says never existed: an ANNOUNCED status region,
      // not just a disabled button.
      const idle = await life();
      assert.strictEqual(idle.ok, true, "the lifecycle seam is present: " + JSON.stringify(idle));
      assert.strictEqual(idle.state, "idle", "a fresh picker is idle");
      assert.ok(idle.dom, "the upload panel renders a status region");
      assert.strictEqual(idle.dom.role, "status", "the region is announced");
      assert.strictEqual(idle.dom.live, "polite", "announcements are polite");
      assert.strictEqual(idle.dom.state, "idle");
      assert.ok(idle.dom.text.length > 0, "idle carries copy: " + idle.dom.text);

      // The FIRST state on the card. Witnessed with the native dialog open —
      // i.e. after the click and before any file has been chosen.
      const chooser = await startUpload(page);
      const selecting = await life();
      assert.strictEqual(selecting.state, "selecting", "the click opens the lifecycle");
      assert.strictEqual(selecting.dom.state, "selecting", "and the panel says so");
      assert.match(selecting.dom.text, /Choosing a file/, "user-facing copy: " + selecting.dom.text);

      // …and the chosen file carries the flow to `uploaded`, visibly.
      const png = path.join(path.resolve("."), "temp", "e2e-lifecycle-select.png");
      await makeTinyPng(png);
      await chooser.setFiles(png);
      await page.waitForSelector('.be-upload-status[data-upload-state="uploaded"]', {
        timeout: 25000,
      });
      const uploaded = await life();
      assert.strictEqual(uploaded.state, "uploaded");
      assert.match(uploaded.dom.text, /Uploaded .*e2e-lifecycle-select/);
      assert.strictEqual(
        uploaded.cancelAffordance,
        true,
        "the cancel-after-upload affordance is armed exactly in `uploaded`",
      );
      assert.deepStrictEqual(
        uploaded.history.slice(-3),
        ["selecting", "processing", "uploaded"],
        "the witnessed sequence: " + uploaded.history.join(" → "),
      );

      await page.evaluate(() => {
        document.querySelector(".be-modal-overlay .be-modal-cancel").click();
      });
      await page.waitForFunction(() => !document.querySelector(".be-modal-overlay"), {
        timeout: 20000,
      });
    } finally {
      await page.close();
    }
  });

  it("placed: the state is reached by OK and is readable AFTER the modal closed", async function () {
    const page = await bootPage(ctx);
    try {
      const shapesBefore = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      await openCustomTab(page);
      const chooser = await startUpload(page);
      const png = path.join(path.resolve("."), "temp", "e2e-lifecycle-placed.png");
      await makeTinyPng(png);
      await chooser.setFiles(png);
      await page.waitForSelector('.be-upload-status[data-upload-state="uploaded"]', {
        timeout: 25000,
      });
      // OK is what places it (and is enabled by the upload's own preselect).
      await page.evaluate(() => {
        document.querySelector(".be-modal-overlay .be-modal-ok").click();
      });
      await page.waitForFunction(() => !document.querySelector(".be-modal-overlay"), {
        timeout: 20000,
      });
      // The DOM is gone — this is why the snapshot getter is the vehicle.
      const placed = await life();
      assert.strictEqual(placed.state, "placed", "the third state, read after close");
      assert.strictEqual(placed.reason, "ok-placed");
      assert.strictEqual(placed.dom, null, "the overlay (and its status region) is gone");
      assert.ok(placed.lastUpload && /e2e-lifecycle-placed/.test(placed.lastUpload.name));
      assert.strictEqual(placed.history.slice(-1)[0], "placed");
      const shapesAfter = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      assert.strictEqual(
        shapesAfter,
        shapesBefore + 1,
        "`placed` is not a label — a shape reached the sheet",
      );
    } finally {
      await page.close();
    }
  });

  it("cancel-after-upload: the staged shape is discarded from the grid and the library, and the sheet is untouched", async function () {
    const page = await bootPage(ctx);
    try {
      await openCustomTab(page);
      const cellsBefore = (await life()).cells;
      const shapesBefore = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      const chooser = await startUpload(page);
      const png = path.join(path.resolve("."), "temp", "e2e-lifecycle-cancel.png");
      await makeTinyPng(png);
      await chooser.setFiles(png);
      await page.waitForSelector('.be-upload-status[data-upload-state="uploaded"]', {
        timeout: 25000,
      });
      const stagedCellCount = (await life()).cells;
      assert.strictEqual(
        stagedCellCount,
        cellsBefore + 1,
        "the upload added exactly one Custom cell",
      );

      // The named act: a DISTINCT discard affordance (the picker's Cancel stays
      // library-only — that contract is asserted by custom_shapes_upload.spec.js).
      await page.evaluate(() => {
        document.querySelector('[data-upload-action="cancel-upload"]').click();
      });
      await page.waitForSelector('.be-upload-status[data-upload-state="cancelled"]', {
        timeout: 25000,
      });
      const cancelled = await life();
      assert.strictEqual(cancelled.state, "cancelled");
      assert.strictEqual(cancelled.reason, "discard");
      assert.strictEqual(cancelled.staged, null, "nothing is staged after the discard");
      assert.match(cancelled.dom.text, /removed from your custom shapes/);
      // The Custom grid renders `Storage.getCustomShapes()`, so a cell that is
      // gone IS a library row that is gone.
      assert.strictEqual(cancelled.cells, cellsBefore, "the uploaded cell was removed");
      assert.strictEqual(cancelled.cancelAffordance, false, "the affordance disarms");
      // …and NO shape reached the sheet (cancel is not a placement).
      const shapesAfter = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      assert.strictEqual(shapesAfter, shapesBefore, "cancel-after-upload placed nothing");

      await page.evaluate(() => {
        document.querySelector(".be-modal-overlay .be-modal-cancel").click();
      });
      await page.waitForFunction(() => !document.querySelector(".be-modal-overlay"), {
        timeout: 20000,
      });
    } finally {
      await page.close();
    }
  });
});
