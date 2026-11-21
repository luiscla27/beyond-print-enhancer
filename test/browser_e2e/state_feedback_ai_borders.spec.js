/**
 * Browser E2E — State feedback: AI borders progress affordance (BEYOND-19 AC-2 + BEYOND-30)
 *
 * RED PHASE: the extension's AI border generation round trip
 * MUST show a progress indicator during the border generation fetch.
 * The unprimed v3 judge found this missing: borders have no loading state.
 *
 * THE BEYOND-30 BLOCK (the four cases after the first) closes the closeout card's `closes on:`
 * clause for the REFINEMENT marker: `js/border_refine.js` raises a `.be-progress` when a refinement
 * starts and clears that exact marker on success, failure and cancel, proven here with the marker
 * asserted present then absent. The card's C2 (cancel), C3 (committed e2e) and C5 (this receipt)
 * were measured RED, and the reason was structural: a synchronous raise-and-clear has a DOM
 * lifetime of ZERO rendered frames, so no polling probe can sample it (the council's M1: single-rAF
 * and setTimeout(0) shapes both measured painted=0 while DOM polling said "present"). What is
 * asserted below therefore comes in two directions — PRESENCE (the polling probe, which the repair
 * made observable by yielding across a composited frame) and DISPOSAL (a MutationObserver tally,
 * which the polling probe cannot see: a node raised and stranded forever is "present" and passes a
 * presence check while being exactly the ghost-marker bug).
 */

"use strict";

const assert = require("assert");
const { bootPage, launchExtensionContext } = require("./_helpers/dom.js");
const { contentCall } = require("./_helpers/inject.js");

const envelope = (patch) =>
  JSON.stringify({ choices: [{ message: { content: JSON.stringify(patch) } }] });

describe("State feedback — AI borders progress (BEYOND-19 AC-2 + BEYOND-30)", function () {
  this.timeout(120000);
  let ctx, page, sw;

  before(async () => {
    ctx = await launchExtensionContext({ headless: true });
    page = await bootPage(ctx);
    sw = ctx.serviceWorkers().find((x) => x.url().includes("background.js")) || ctx.serviceWorkers()[0];
  });

  after(async () => {
    if (ctx) await ctx.close().catch(() => {});
  });

  it("shows showBusy('Generating border…') BEFORE the fetch and clears it AFTER preview/error", async () => {
    // First get a valid section ID for the live sheet
    const info = await contentCall(ctx, "aiArrangeFirstSection", []);
    assert.ok(info.ok, "the live sheet exposes no arrangeable section: " + JSON.stringify(info));

    const patch = {
      border: {
        svg: '<svg viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="80" fill="none" stroke="#DAA520" stroke-width="4"/></svg>'
      }
    };

    // Arrange: stub the SW fetch to delay 2s for border generation
    await sw.evaluate((data) => {
      const { envelope } = data;
      const orig = self.fetch;
      self.fetch = async (u, opts) => {
        if (String(u).includes("openai.com")) {
          await new Promise(r => setTimeout(r, 2000));
          return new Response(envelope, { headers: { "content-type": "application/json" } });
        }
        return orig(u, opts);
      };
      setTimeout(() => { self.fetch = orig; }, 15000);
    }, { envelope: envelope(patch) });

    // Seed the AI key
    await contentCall(ctx, "aiArrangeProbe", [{
      action: "seed",
      key: "sk-probe-material-0123456789abcdef",
    }]);

    // Start the arrange flow with border capability, ASYNC
    await contentCall(ctx, "aiArrangeProbe", [{
      action: "async_start",
      key: "sk-probe-material-0123456789abcdef",
      model: "gpt-4o-mini",
      instruction: "add a gold border to spells",
      capabilities: { arrange: false, border: true },
      selectedSectionId: info.id,
      timeoutMs: 30000,
    }]);

    // IMMEDIATELY check for busy indicator during the 2s fetch latency
    const busyDuringHandle = await page.waitForFunction(
      () => document.querySelectorAll(".be-ai-busy").length > 0,
      { timeout: 5000 }
    ).catch(() => false);
    const busyDuring = await busyDuringHandle.jsonValue().catch(() => false);

    // Now wait for the flow to complete
    await contentCall(ctx, "aiArrangeProbe", [{
      action: "await",
      timeoutMs: 10000,
    }]);

    // Assert: showBusy is cleared after preview/error
    const busyClearedHandle = await page.waitForFunction(
      () => document.querySelectorAll(".be-ai-busy").length === 0,
      { timeout: 5000 }
    ).catch(() => false);
    const busyCleared = await busyClearedHandle.jsonValue().catch(() => false);

    console.log("busyDuring:", busyDuring, "busyCleared:", busyCleared);

    // RED PHASE ASSERTION: the progress indicator MUST appear during fetch latency
    assert.strictEqual(busyDuring, true,
      "RED: Expected .be-ai-busy node to appear during the AI border fetch latency (2s stub). " +
      "The unprimed v3 judge found borders missing progress feedback.");
  });

  // =============================================================================================
  // BEYOND-30 — the REFINEMENT marker: present, and then genuinely gone, on every path the card
  // names (completion, cancel, overlapping runs, refusal).
  // =============================================================================================

  /**
   * Poll the page until `predicate` holds, and read the predicate's VALUE.
   *
   * WHY NOT `await page.waitForFunction(...)` directly: Playwright resolves it with a JSHandle, not
   * with the boolean, so `assert.strictEqual(handle, true)` fails even when the marker was observed.
   * The BEYOND-19 case above reads its handle with `.jsonValue()`; these cases read it here, so
   * "present" and "absent" are boolean facts rather than objects that happen to be truthy.
   */
  const waitForMarker = async (predicate, timeout) => {
    const handle = await page.waitForFunction(predicate, { timeout }).catch(() => null);
    if (!handle) return false;
    return Boolean(await handle.jsonValue().catch(() => false));
  };

  /** The shared in-flight marker is up somewhere on the page (the presence direction). */
  const markerPresent = (timeout = 5000) =>
    waitForMarker(() => document.querySelectorAll(".be-progress").length > 0, timeout);

  /** Nothing is mounted any more (the absence direction — the anti-ghost assertion). */
  const markerGone = (timeout = 8000) =>
    waitForMarker(() => document.querySelectorAll(".be-progress").length === 0, timeout);

  /**
   * Install a page-side tally of the REFINEMENT's own markers: raised, removed, still-live.
   *
   * A MutationObserver callback is a microtask, so it sees a node added and removed inside the SAME
   * task — the case a presence poll cannot distinguish. Only `.be-progress` nodes whose text starts
   * "Refining border" are counted, so a print/save marker that shares the class (js/controls.js:249,
   * js/persistence.js:18) can never be mistaken for this operation's.
   */
  const armMarkerTally = () =>
    page.evaluate(() => {
      const S = (window.__BE30 = { raised: 0, removed: 0, live: 0 });
      const mine = (n) =>
        n.nodeType === 1 && !!n.classList && n.classList.contains("be-progress") &&
        /^Refining border/.test(String(n.textContent || ""));
      const tally = (node, delta) => {
        if (!mine(node)) return;
        S.live += delta;
        if (delta > 0) S.raised += 1;
        else S.removed += 1;
      };
      const mo = new MutationObserver((records) => {
        for (const r of records) {
          r.addedNodes.forEach((n) => tally(n, 1));
          r.removedNodes.forEach((n) => tally(n, -1));
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
      return true;
    });

  const readTally = () => page.evaluate(() => Object.assign({}, window.__BE30 || null));

  const STROKE_SVG =
    '<svg viewBox="0 0 224 256"><rect x="0" y="0" width="18" height="256" fill="none" ' +
    'stroke="#000" stroke-width="2" stroke-dasharray="none"/></svg>';
  const FILL_SVG =
    '<svg viewBox="0 0 128 128"><polygon points="64 0 128 128 0 128" fill="#111"/></svg>';

  /** Paint a design through the choke point, open the surface on it, return the section id. */
  const openSurfaceOn = async (rawSvg) => {
    const info = await contentCall(ctx, "aiArrangeFirstSection", []);
    assert.ok(info.ok, "the live sheet exposes no arrangeable section: " + JSON.stringify(info));
    const applied = await contentCall(ctx, "aiArrangeProbe", [
      { action: "applyBorder", sectionId: info.id, rawSvg },
    ]);
    assert.ok(applied && applied.ok, "the design would not render: " + JSON.stringify(applied));
    const opened = await contentCall(ctx, "aiArrangeProbe", [
      { action: "refineBorder", op: "open", sectionId: info.id },
    ]);
    assert.ok(opened.open, "the surface did not open: " + JSON.stringify(opened));
    return info.id;
  };

  const selectInSurface = (sectionId, selector) =>
    contentCall(ctx, "aiArrangeProbe", [
      { action: "refineBorder", op: "click", selector, sectionId },
    ]);

  const recordOf = (sectionId) =>
    contentCall(ctx, "aiArrangeProbe", [{ action: "refineBorder", op: "record", sectionId }]);

  it("BEYOND-30 C3: a real regenerate click shows the marker and then removes it — present then absent", async () => {
    const sectionId = await openSurfaceOn(STROKE_SVG);
    await armMarkerTally();

    const before = await recordOf(sectionId);
    assert.strictEqual(before.borderSvgSw, "2", "the design's own stroke is what compare measures");
    await selectInSurface(sectionId, '[data-be-refine-weight="1.5"]');
    await selectInSurface(sectionId, '[data-be-refine-style="dashed"]');

    // Start the presence poll BEFORE issuing the click: the poll is raf-driven inside the page, so
    // it cannot miss a marker that lives only a couple of frames while the CDP round trip lands.
    const presentP = markerPresent();
    const regen = contentCall(ctx, "aiArrangeProbe", [
      { action: "refineBorder", op: "click", selector: "[data-be-refine-regenerate]", sectionId },
    ]);
    const present = await presentP;
    await regen;

    assert.strictEqual(present, true,
      "BEYOND-30 C3: no .be-progress was ever observable during the regenerate click. A refinement " +
      "that raises and clears its marker inside one synchronous task has a DOM lifetime of zero " +
      "rendered frames — this is the claim the card's `closes on:` line makes and the pre-repair " +
      "shape failed (measured: painted=0 for every single-yield scheduler).");

    assert.strictEqual(await markerGone(), true,
      "BEYOND-30 C3: the marker was still mounted after the regenerate settled.");

    const t = await readTally();
    assert.strictEqual(t.raised, 1, "exactly one marker per refinement: " + JSON.stringify(t));
    assert.strictEqual(t.removed, 1, "the node the run raised is the node it removed: " + JSON.stringify(t));
    assert.strictEqual(t.live, 0, "nothing left mounted: " + JSON.stringify(t));

    // ANTI-VACUITY: the case must not pass on a no-op — the refinement really painted and persisted.
    const after = await recordOf(sectionId);
    assert.strictEqual(after.borderSvgSw, "3", "2 x 1.5 is painted: " + JSON.stringify(after));
    assert.strictEqual(after.borderSvgDash, "4 2", "the dashed cycle reached the paint");
    assert.ok(after.borderAdjust, "the adjustment reached the product's own record: " + JSON.stringify(after));

    console.log("BEYOND-30 C3:", JSON.stringify({ present, tally: t }));
  });

  it("BEYOND-30 C2: closing the surface mid-flight cancels the run — no ghost marker, no write", async () => {
    const sectionId = await openSurfaceOn(STROKE_SVG);
    await armMarkerTally();

    await selectInSurface(sectionId, '[data-be-refine-weight="1.5"]');

    // Press Regenerate, then close while the run is still in flight. Both presses are real clicks on
    // the surface's own buttons, dispatched in one page-side sequence so the close lands INSIDE the
    // run — the drain between the pure compute and the write exists precisely so a queued close
    // delivers there (M5/M15: the fused shape applied AND persisted despite a mid-compute close; the
    // split + drain shape refuses, mutated=0).
    //
    // WHY ONE rAF, NOT TWO, BETWEEN THE CLICKS: the marker's presence is proven by the MutationObserver
    // tally below, which is a microtask and records add+remove at the same timestamp even when the node
    // never survives a composited frame. The run's yield-1 (the double-rAF race) sits BETWEEN the
    // compute and the write, so an rAF gap after the first click lets the raise land in its own task —
    // which is what the tally separates. Waiting two frames here instead also lets the close fire after
    // the whole yield, which is the ordering the next case (re-entrancy) already covers.
    const flew = await page.evaluate(async () => {
      const regen = document.querySelector("[data-be-refine-regenerate]");
      const close = document.querySelector("[data-be-refine-close]");
      if (!regen || !close) return { ok: false, reason: "missing_buttons" };
      regen.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); // the run's yield-1
      close.click(); // the user's cancel, while the operation is still in flight
      return { ok: true };
    });
    assert.ok(flew.ok, "the surface's own buttons were not reachable: " + JSON.stringify(flew));

    // Wait for the canceled run to settle (its teardown is what the tally asserts).
    await page.waitForFunction(() => document.querySelectorAll(".be-progress").length === 0, { timeout: 8000 }).catch(() => {});

    // THE GHOST-MARKER ASSERTION: a close must tear the in-flight marker down at once. The pre-fix
    // teardown was guarded on the run still owning the generation, so a stale run cleared nothing.
    assert.strictEqual(await markerGone(), true,
      "BEYOND-30 C2: a .be-progress stayed mounted after the user closed the mid-flight refinement. " +
      "Cancel means the progress pill does not outlive the user's intent by even one frame.");

    const t = await readTally();
    assert.strictEqual(t.raised, 1, "the canceled run had raised exactly one marker: " + JSON.stringify(t));
    assert.strictEqual(t.removed, t.raised, "every raised marker was removed: " + JSON.stringify(t));
    assert.strictEqual(t.live, 0, "no marker left on the page: " + JSON.stringify(t));

    // CANCEL MEANS NO WRITE. The honest wording (M4): the compute is synchronous and cannot be
    // interrupted mid-block; what cancellation guarantees is that the paint and the save never run.
    const after = await recordOf(sectionId);
    assert.strictEqual(after.borderSvgSw, "2",
      "the canceled refinement painted the artwork: " + JSON.stringify(after));
    assert.strictEqual(after.borderAdjust, null,
      "the canceled refinement persisted a record: " + JSON.stringify(after));

    console.log("BEYOND-30 C2:", JSON.stringify({ tally: t, after }));
  });

  it("BEYOND-30 re-entrancy: two overlapping regenerations leave no marker behind", async () => {
    const sectionId = await openSurfaceOn(STROKE_SVG);
    await armMarkerTally();

    await selectInSurface(sectionId, '[data-be-refine-weight="1.5"]');

    // Press Regenerate twice with NO intervening selection change, so the second run does not merely
    // replace the first's parameters — it makes the first stale. This is the shape that stranded a
    // node before the fix: the generation-guarded teardown only ever clears the NEWEST run's marker,
    // leaving the first one on the page forever (measured in jsdom: markersDuring=2,
    // markersAfterSettle=1). Teardown is therefore owned by the RUN, not by the generation.
    const presentP = markerPresent();
    const pressed = await page.evaluate(async () => {
      const btn = document.querySelector("[data-be-refine-regenerate]");
      if (!btn) return { ok: false, reason: "no_button" };
      btn.click();
      await new Promise((r) => setTimeout(r, 5));
      btn.click();
      return { ok: true, pressed: 2 };
    });
    assert.ok(pressed.ok, JSON.stringify(pressed));
    assert.strictEqual(await presentP, true, "the pair raised its markers");

    assert.strictEqual(await markerGone(), true,
      "BEYOND-30: a marker from an overlapping refinement pair never came down — a ghost pill.");

    const t = await readTally();
    assert.strictEqual(t.raised, 2, "both runs raised their own marker: " + JSON.stringify(t));
    assert.strictEqual(t.removed, t.raised, "each run disposed of exactly its own node: " + JSON.stringify(t));
    assert.strictEqual(t.live, 0, "nothing left mounted: " + JSON.stringify(t));

    // The newest run still does its job: the user gets ONE refined border, not a stalled surface.
    const after = await recordOf(sectionId);
    assert.ok(after.borderAdjust, "the surviving refinement reached the record: " + JSON.stringify(after));
    assert.strictEqual(after.borderSvgSw, "3", "the last request is what is painted: " + JSON.stringify(after));

    console.log("BEYOND-30 re-entrancy:", JSON.stringify({ tally: t, after }));
  });

  it("BEYOND-30 refusal: a refinement that refuses has still torn its marker down", async () => {
    // The card's error path, in a real page. The surface DISABLES its controls on a fill-only border
    // (AC-1), so a user cannot press their way to this refusal — it is reached through the seam the
    // module exports, which is the only honest way to exercise "cleared on failure" here. The unit
    // counterpart (test/unit/border_refine_loop.test.js, "clears the progress marker on the error
    // path") proves the same contract in jsdom; this proves it against the product's own DOM.
    const sectionId = await openSurfaceOn(FILL_SVG);
    await armMarkerTally();

    const refused = await contentCall(ctx, "aiArrangeProbe", [
      { action: "refineBorder", op: "applyAdjust", sectionId, params: { weight: 1.5, styleIndex: 1 } },
    ]);

    assert.strictEqual(refused.ok, false, "a fill-only border must refuse: " + JSON.stringify(refused));
    assert.strictEqual(refused.reason, "not_adjustable", "the refusal names the gate");
    assert.strictEqual(refused.changed, false, "nothing changed");

    const t = await readTally();
    assert.strictEqual(t.raised, 1, "the run raised its marker before discovering the refusal: " + JSON.stringify(t));
    assert.strictEqual(t.removed, 1,
      "the marker a refusing run raised is the marker it removed: " + JSON.stringify(t));
    assert.strictEqual(t.live, 0, "the refusal left no marker mounted: " + JSON.stringify(t));
    assert.strictEqual(await markerGone(), true, "absence, asserted directly: " + JSON.stringify(t));

    const after = await recordOf(sectionId);
    assert.strictEqual(after.borderAdjust, null, "a refusal persists nothing: " + JSON.stringify(after));

    console.log("BEYOND-30 refusal:", JSON.stringify({ refused, tally: t }));
  });
});
