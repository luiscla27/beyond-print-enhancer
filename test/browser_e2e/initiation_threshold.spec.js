/**
 * Browser E2E — direct_manipulation_improvement_20261103, Phase 1 bis
 * (Candidate A recall: drag initiation threshold, DRAG_THRESHOLD 4 -> 8).
 *
 * This is the MEASUREMENT for the bis's no-accidental-drag claim. The unit
 * suite (test/unit/dnd.test.js, "8px threshold, Candidate A") pins the
 * mechanism in jsdom; this spec exercises it against the REAL demo sheet with
 * raw pointer sequences and asserts the user-visible behavior the matrix's
 * SC-C1/SC-C3 reliability cells are re-scored on:
 *   - a press whose travel stays in the 1-7px band (what a click or a scroll
 *     gesture produces) NEVER commits a drag: no ghost, no dragging class, no
 *     position change — while still showing the armed (grabbing) cursor state;
 *   - a press that reaches 8px DOES commit (the deliberate-drag path is intact);
 *   - the armed marker (.be-drag-armed) is present during the below-threshold
 *     window and gone on every exit path (release, cancel, commit).
 *
 * Requires the real demo sheet + the unpacked MV3 extension in Chromium.
 * Run via: npx playwright test test/browser_e2e/initiation_threshold.spec.js
 */

"use strict";

const assert = require("assert");
const { launchExtensionContext, bootPage } = require("./_helpers.js");

describe("Phase 1 bis Candidate A — initiation threshold 8px (direct_manipulation_improvement_20261103)", function () {
  this.timeout(900000);

  let ctx;
  before(async function () {
    ctx = await launchExtensionContext();
  });
  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  it("press travel in the 1-7px click band never commits a drag (no ghost, no move, armed then disarmed)", async function () {
    const page = await bootPage(ctx);
    try {
      const st = await page.evaluate(() => {
        const wrappers = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        if (wrappers.length < 1) throw new Error("need >=1 section wrapper");
        const src = wrappers[0];
        const sRect = src.getBoundingClientRect();
        const grabX = sRect.left + sRect.width / 2;
        const grabY = sRect.top + sRect.height / 2;
        const preLeft = src.style.left;
        const preTop = src.style.top;

        const ev = (t, x, y) =>
          new PointerEvent(t, {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: "mouse",
            isPrimary: true,
          });

        // A click's press-travel: 1, then 3, then 5, then 7 px — the whole
        // accidental-drag band a real click/scroll produces under the 8px bis.
        const defaultCursor = getComputedStyle(src).cursor;
        src.dispatchEvent(ev("pointerdown", grabX, grabY));
        const armedOnPress = src.classList.contains("be-drag-armed");
        // The armed state must be OBSERVABLE, not merely a class: the computed
        // cursor during the below-threshold window is the user-visible half of
        // Candidate A's mechanism (a headless screenshot cannot render the OS
        // cursor, so the computed style IS the honest measurement here).
        const armedCursor = getComputedStyle(src).cursor;
        src.dispatchEvent(ev("pointermove", grabX + 1, grabY));
        src.dispatchEvent(ev("pointermove", grabX + 3, grabY + 2));
        const armedMidBand = src.classList.contains("be-drag-armed");
        const armedCursorMidBand = getComputedStyle(src).cursor;
        src.dispatchEvent(ev("pointermove", grabX + 5, grabY + 1));
        src.dispatchEvent(ev("pointermove", grabX + 7, grabY + 3));
        const ghostInBand = document.querySelector(".be-drag-ghost") !== null;
        const draggingInBand = src.classList.contains("dragging");
        src.dispatchEvent(ev("pointerup", grabX + 7, grabY + 3));
        const cursorAfterRelease = getComputedStyle(src).cursor;

        return {
          defaultCursor,
          armedCursor,
          armedCursorMidBand,
          cursorAfterRelease,
          armedOnPress,
          armedMidBand,
          ghostInBand,
          draggingInBand,
          armedAfterRelease: src.classList.contains("be-drag-armed"),
          ghostAfterRelease: document.querySelector(".be-drag-ghost") !== null,
          postLeft: src.style.left,
          postTop: src.style.top,
          preLeft,
          preTop,
        };
      });

      // The armed marker IS observable during the below-threshold window.
      assert.strictEqual(st.armedOnPress, true, "press is armed on pointerdown (observable state)");
      assert.strictEqual(st.armedMidBand, true, "still armed mid-band");

      // ...and the observability is in the COMPUTED CURSOR, not just the class.
      assert.notStrictEqual(st.defaultCursor, "grabbing", "pre-press cursor is not grabbing");
      assert.strictEqual(st.armedCursor, "grabbing", "armed press shows cursor: grabbing");
      assert.strictEqual(st.armedCursorMidBand, "grabbing", "mid-band press still shows cursor: grabbing");
      assert.strictEqual(st.cursorAfterRelease, st.defaultCursor, "release restores the default cursor");

      // THE no-accidental-drag claim: nothing in the 1-7px band commits.
      assert.strictEqual(st.ghostInBand, false, "no ghost anywhere in the 1-7px band");
      assert.strictEqual(st.draggingInBand, false, "no dragging class in the band");

      // And the click leaves the sheet exactly as it found it.
      assert.strictEqual(st.ghostAfterRelease, false, "ghost gone after release");
      assert.strictEqual(st.armedAfterRelease, false, "armed marker cleared on release");
      assert.strictEqual(st.postLeft, st.preLeft, "click band does not move the wrapper (left)");
      assert.strictEqual(st.postTop, st.preTop, "click band does not move the wrapper (top)");
    } finally {
      await page.close();
    }
  });

  it("travel reaching 8px still commits the drag (deliberate path intact)", async function () {
    const page = await bootPage(ctx);
    try {
      const st = await page.evaluate(() => {
        const wrappers = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        if (wrappers.length < 1) throw new Error("need >=1 section wrapper");
        const src = wrappers[0];
        const sRect = src.getBoundingClientRect();
        const grabX = sRect.left + sRect.width / 2;
        const grabY = sRect.top + sRect.height / 2;

        const ev = (t, x, y) =>
          new PointerEvent(t, {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: "mouse",
            isPrimary: true,
          });

        src.dispatchEvent(ev("pointerdown", grabX, grabY));
        // 7px: still armed, not committed.
        src.dispatchEvent(ev("pointermove", grabX + 7, grabY));
        const at7 = {
          armed: src.classList.contains("be-drag-armed"),
          ghost: document.querySelector(".be-drag-ghost") !== null,
        };
        // 8px: commits.
        src.dispatchEvent(ev("pointermove", grabX + 40, grabY + 30));
        const committed = {
          ghost: document.querySelector(".be-drag-ghost") !== null,
          dragging: src.classList.contains("dragging"),
          armed: src.classList.contains("be-drag-armed"),
        };
        // Drop it back near the grab point so the sheet stays tidy.
        src.dispatchEvent(ev("pointerup", grabX + 40, grabY + 30));
        return { at7, committed, ghostAfter: document.querySelector(".be-drag-ghost") !== null };
      });

      assert.strictEqual(st.at7.armed, true, "7px: armed, below threshold");
      assert.strictEqual(st.at7.ghost, false, "7px: not committed");
      assert.strictEqual(st.committed.ghost, true, "8px+: ghost exists (committed)");
      assert.strictEqual(st.committed.dragging, true, "8px+: dragging class set");
      assert.strictEqual(st.committed.armed, false, "8px+: armed hands over to dragging (no double state)");
      assert.strictEqual(st.ghostAfter, false, "ghost removed after drop");
    } finally {
      await page.close();
    }
  });

  it("pointercancel inside the band disarms without dropping", async function () {
    const page = await bootPage(ctx);
    try {
      const st = await page.evaluate(() => {
        const wrappers = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        if (wrappers.length < 1) throw new Error("need >=1 section wrapper");
        const src = wrappers[0];
        const sRect = src.getBoundingClientRect();
        const grabX = sRect.left + sRect.width / 2;
        const grabY = sRect.top + sRect.height / 2;
        const preLeft = src.style.left;
        const preTop = src.style.top;

        const ev = (t, x, y) =>
          new PointerEvent(t, {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: "mouse",
            isPrimary: true,
          });

        src.dispatchEvent(ev("pointerdown", grabX, grabY));
        src.dispatchEvent(ev("pointermove", grabX + 4, grabY + 2));
        const armedMidBand = src.classList.contains("be-drag-armed");
        src.dispatchEvent(ev("pointercancel", grabX + 4, grabY + 2));

        return {
          armedMidBand,
          armedAfter: src.classList.contains("be-drag-armed"),
          ghostAfter: document.querySelector(".be-drag-ghost") !== null,
          postLeft: src.style.left,
          postTop: src.style.top,
          preLeft,
          preTop,
        };
      });

      assert.strictEqual(st.armedMidBand, true, "armed mid-band");
      assert.strictEqual(st.armedAfter, false, "disarmed on cancel");
      assert.strictEqual(st.ghostAfter, false, "no ghost after cancel");
      assert.strictEqual(st.postLeft, st.preLeft, "cancel does not move the wrapper");
      assert.strictEqual(st.postTop, st.preTop, "cancel does not move the wrapper");
    } finally {
      await page.close();
    }
  });
});
