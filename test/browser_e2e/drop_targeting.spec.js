/**
 * Browser E2E — direct_manipulation_improvement_20261103, Cluster B
 * (Drop Targeting).
 *
 * This is the MEASUREMENT for the UX-matrix re-score. The unit suite
 * (test/unit/dnd/drop_targeting.test.js) pins the mechanism in jsdom; this
 * spec exercises it against the REAL demo sheet with raw pointer sequences
 * (the engine's own AC-1 drivability promise) and asserts the user-visible
 * behavior the matrix's direct_manipulation pairs score:
 *   - SC-C3 visual_feedback / reliability: drag a section and the drop zone
 *     indicator (#be-drop-zone-indicator) appears mid-drag, turns GOLD over a
 *     valid target wrapper, RED when the ghost leaves the container bounds,
 *     and is removed on drop AND on cancel.
 *   - SC-C3 time_efficiency: the released section lands exactly on the
 *     ghost's snapped slot (zero release jump — Phase 2 invariant holds).
 *   - Cluster B addition: the dropped wrapper carries the snap-to-slot
 *     transition (120ms ease-out on left/top) while it animates to the slot.
 *
 * Requires the real demo sheet + the unpacked MV3 extension in Chromium.
 * Run via: npm run test:e2e:droptargeting
 */

"use strict";

const assert = require("assert");
const { launchExtensionContext, bootPage } = require("./_helpers.js");

describe("Cluster B Drop Targeting (direct_manipulation_improvement_20261103)", function () {
  this.timeout(900000);

  let ctx;
  before(async function () {
    ctx = await launchExtensionContext();
  });
  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  it("drop zone indicator highlights a valid target gold mid-drag and is removed on drop", async function () {
    const page = await bootPage(ctx);
    try {
      const st = await page.evaluate(() => {
        const wrappers = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        if (wrappers.length < 2) throw new Error("need >=2 section wrappers on the demo sheet");
        const src = wrappers[0];
        // A different wrapper below/right of the source = the drop target.
        const tgt = wrappers[1];
        const sRect = src.getBoundingClientRect();
        const tRect = tgt.getBoundingClientRect();

        const grabX = sRect.left + 8;
        const grabY = sRect.top + 8;
        // Drag onto the TARGET's center. offsetX/offsetY = 8, so the ghost
        // top-left lands at (center - 8); the indicator is keyed to the
        // ghost center, which then sits over the target.
        const dropX = tRect.left + tRect.width / 2 - 8;
        const dropY = tRect.top + tRect.height / 2 - 8;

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

        const readIndicator = () => {
          const ind = document.getElementById("be-drop-zone-indicator");
          if (!ind) return null;
          return {
            cls: ind.className,
            left: ind.style.left,
            top: ind.style.top,
            width: ind.style.width,
            height: ind.style.height,
            bg: ind.style.getPropertyValue("background-color"),
            border: ind.style.getPropertyValue("border"),
          };
        };

        src.dispatchEvent(ev("pointerdown", grabX, grabY));
        // Commit the drag (threshold is 4px) and land over the target.
        src.dispatchEvent(ev("pointermove", grabX + 40, grabY + 30));
        const midCommitted = document.querySelector(".be-drag-ghost") !== null;
        src.dispatchEvent(ev("pointermove", dropX, dropY));
        const midIndicator = readIndicator();
        const midGhostBorder = document
          .querySelector(".be-drag-ghost")
          .style.getPropertyValue("border-color");
        const ghostLeft = document
          .querySelector(".be-drag-ghost")
          .style.left;
        const ghostTop = document
          .querySelector(".be-drag-ghost")
          .style.top;
        src.dispatchEvent(ev("pointerup", dropX, dropY));

        // The layout root's client offset: the ghost is position:fixed (client
        // space) while the wrapper lands in container CONTENT space, so the
        // zero-jump invariant is wrapper.left == ghost.left - containerRect.left
        // (scale 1 on this sheet). The engine's container is
        // DomManager.getLayoutRoot().element = #print-layout-wrapper (NOT a
        // test-harness-only #layout-root div).
        const layoutRoot =
          document.getElementById("print-layout-wrapper") ||
          document.querySelector(".ct-subsections");
        const cRect = layoutRoot ? layoutRoot.getBoundingClientRect() : { left: 0, top: 0 };

        return {
          srcId: src.id,
          tgtId: tgt.id,
          midCommitted,
          midIndicator,
          midGhostBorder,
          ghostLeft,
          ghostTop,
          postDropIndicator: readIndicator(),
          postLeft: src.style.left,
          postTop: src.style.top,
          transition: src.style.getPropertyValue("transition"),
          tgtRect: { left: tRect.left, top: tRect.top, width: tRect.width, height: tRect.height },
          containerRect: { left: cRect.left, top: cRect.top },
        };
      });

      // --- AC: drag commits and the indicator exists mid-drag (SC-C3 visual_feedback)
      assert.strictEqual(st.midCommitted, true, "drag committed (ghost shown)");
      assert.ok(st.midIndicator, "drop zone indicator exists mid-drag over a valid target");

      // --- AC: valid target -> GOLD indicator + gold ghost border
      assert.ok(
        st.midIndicator.cls.includes("be-drop-zone-valid"),
        `valid class on indicator mid-drag (got ${st.midIndicator.cls})`,
      );
      assert.ok(
        !st.midIndicator.cls.includes("be-drop-zone-invalid"),
        "invalid class absent for a valid target",
      );
      assert.ok(
        st.midIndicator.bg.includes("198") && st.midIndicator.bg.includes("161"),
        `indicator background carries gold rgb(198,161,91) (got ${st.midIndicator.bg})`,
      );
      assert.ok(
        st.midGhostBorder.includes("198") && st.midGhostBorder.includes("161"),
        `ghost border is gold for a valid target (got ${st.midGhostBorder})`,
      );

      // --- AC: indicator is positioned over the target wrapper (slot preview)
      const indLeft = parseFloat(st.midIndicator.left);
      const indTop = parseFloat(st.midIndicator.top);
      assert.ok(
        Math.abs(indLeft - st.tgtRect.left) < 2 && Math.abs(indTop - st.tgtRect.top) < 2,
        `indicator overlays the target wrapper (ind ${indLeft},${indTop} vs tgt ${st.tgtRect.left},${st.tgtRect.top})`,
      );

      // --- AC: zero release jump — the wrapper lands on the ghost's snapped
      // slot (ghost is client-space fixed; wrapper is content-space, so
      // compare ghost minus the container's client offset).
      const contentLeft = parseFloat(st.ghostLeft) - st.containerRect.left;
      const contentTop = parseFloat(st.ghostTop) - st.containerRect.top;
      assert.ok(
        Math.abs(parseFloat(st.postLeft) - contentLeft) < 1 &&
          Math.abs(parseFloat(st.postTop) - contentTop) < 1,
        `wrapper lands on the ghost's snapped slot (wrapper ${st.postLeft},${st.postTop} vs ghost-content ${contentLeft},${contentTop})`,
      );

      // --- AC: indicator removed on drop
      assert.strictEqual(
        st.postDropIndicator,
        null,
        "drop zone indicator removed after drop",
      );

      // --- AC (Cluster B): snap-to-slot transition applied at drop
      const tr = st.transition || "";
      assert.ok(
        tr.includes("left") && tr.includes("top") && tr.includes("120ms"),
        `snap-to-slot transition on left/top @120ms (got "${tr}")`,
      );
    } finally {
      await page.close();
    }
  });

  it("invalid position (ghost outside container bounds) shows RED indicator and red ghost border", async function () {
    const page = await bootPage(ctx);
    try {
      const st = await page.evaluate(() => {
        const wrappers = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        if (wrappers.length < 1) throw new Error("need >=1 section wrapper");
        const src = wrappers[0];
        const sRect = src.getBoundingClientRect();
        const grabX = sRect.left + 8;
        const grabY = sRect.top + 8;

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

        const readIndicator = () => {
          const ind = document.getElementById("be-drop-zone-indicator");
          if (!ind) return null;
          return {
            cls: ind.className,
            bg: ind.style.getPropertyValue("background-color"),
            border: ind.style.getPropertyValue("border"),
          };
        };

        src.dispatchEvent(ev("pointerdown", grabX, grabY));
        src.dispatchEvent(ev("pointermove", grabX + 40, grabY + 30)); // commit
        // Drag far outside the container (demo sheet container is ~viewport).
        src.dispatchEvent(ev("pointermove", 5000, 5000));
        const midIndicator = readIndicator();
        const midGhostBorder = document
          .querySelector(".be-drag-ghost")
          .style.getPropertyValue("border-color");
        src.dispatchEvent(ev("pointerup", 5000, 5000));

        return {
          midIndicator,
          midGhostBorder,
          postDropIndicator: readIndicator(),
        };
      });

      assert.ok(st.midIndicator, "indicator exists mid-drag outside bounds");
      assert.ok(
        st.midIndicator.cls.includes("be-drop-zone-invalid"),
        `invalid class on indicator outside bounds (got ${st.midIndicator.cls})`,
      );
      assert.ok(
        !st.midIndicator.cls.includes("be-drop-zone-valid"),
        "valid class absent for an invalid position",
      );
      assert.ok(
        st.midIndicator.bg.includes("198") && st.midIndicator.bg.includes("74"),
        `indicator background carries red rgb(198,74,74) (got ${st.midIndicator.bg})`,
      );
      assert.ok(
        st.midGhostBorder.includes("198") && st.midGhostBorder.includes("74"),
        `ghost border is red for an invalid position (got ${st.midGhostBorder})`,
      );
      assert.strictEqual(st.postDropIndicator, null, "indicator removed after the invalid drop");
    } finally {
      await page.close();
    }
  });

  it("indicator is removed on pointercancel and no drop is applied", async function () {
    const page = await bootPage(ctx);
    try {
      const st = await page.evaluate(() => {
        const wrappers = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        if (wrappers.length < 1) throw new Error("need >=1 section wrapper");
        const src = wrappers[0];
        const sRect = src.getBoundingClientRect();
        const grabX = sRect.left + 8;
        const grabY = sRect.top + 8;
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
        src.dispatchEvent(ev("pointermove", grabX + 40, grabY + 30)); // commit
        const midIndicator = document.getElementById("be-drop-zone-indicator") !== null;
        src.dispatchEvent(ev("pointercancel", grabX + 40, grabY + 30));

        return {
          midIndicator,
          postIndicator: document.getElementById("be-drop-zone-indicator") !== null,
          postLeft: src.style.left,
          postTop: src.style.top,
          preLeft,
          preTop,
          ghostAfter: document.querySelector(".be-drag-ghost") !== null,
        };
      });

      assert.strictEqual(st.midIndicator, true, "indicator present mid-drag");
      assert.strictEqual(st.postIndicator, false, "indicator removed on pointercancel");
      assert.strictEqual(st.ghostAfter, false, "ghost removed on cancel");
      assert.strictEqual(st.postLeft, st.preLeft, "cancel does not move the wrapper");
      assert.strictEqual(st.postTop, st.preTop, "cancel does not move the wrapper");
    } finally {
      await page.close();
    }
  });
});
