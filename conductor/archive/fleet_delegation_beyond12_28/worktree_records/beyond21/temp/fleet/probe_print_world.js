/* Fleet probe 2 (scratch, gitignored): what does the PRINT control actually do in this harness?
 *  (a) can we stub window.print from the extension's OWN isolated world (via the SW)?
 *  (b) does a real window.print() block / fire beforeprint / leave the marker mounted?
 * Run: node temp/fleet/probe_print_world.js
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../test/browser_e2e/_helpers.js");

(async () => {
  const ctx = await launchExtensionContext();
  const page = await bootPage(ctx);
  const sw =
    ctx.serviceWorkers().find((w) => w.url().includes("background.js")) || ctx.serviceWorkers()[0];
  console.log("sw:", sw && sw.url());

  // (a) install a counter in the extension's isolated world
  const installed = await sw.evaluate(async () => {
    const tabs = await chrome.tabs.query({});
    const tab = tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop();
    const r = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        window.__printCalls = 0;
        window.__progressAtCall = null;
        window.__realPrint = window.print;
        window.print = function () {
          window.__printCalls += 1;
          window.__progressAtCall = document.querySelectorAll(".be-progress").length;
        };
        return { ok: true, sameWorld: typeof window.showProgress };
      },
    });
    return { tab: tab.id, result: r[0].result };
  });
  console.log("installed:", JSON.stringify(installed));

  // click Print from the MAIN world (DOM is shared) and read the isolated-world counters back
  await page.evaluate(() => document.getElementById("be-btn-print").click());
  await page.waitForTimeout(400);
  const afterClick = await sw.evaluate(async () => {
    const tabs = await chrome.tabs.query({});
    const tab = tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop();
    const r = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        calls: window.__printCalls,
        progressAtCall: window.__progressAtCall,
        progressNow: document.querySelectorAll(".be-progress").length,
        progressText: (document.querySelector(".be-progress") || {}).textContent || null,
        modal: !!document.querySelector(".be-modal-overlay"),
        toast: document.querySelectorAll(".be-feedback").length,
      }),
    });
    return r[0].result;
  });
  console.log("after click (stubbed):", JSON.stringify(afterClick));

  // (b) real print: does it block, and does it fire before/afterprint in headless?
  const realPrint = await page.evaluate(async () => {
    const seen = [];
    window.addEventListener("beforeprint", () => seen.push("beforeprint"));
    window.addEventListener("afterprint", () => seen.push("afterprint"));
    const t0 = Date.now();
    let threw = null;
    try {
      window.print();
    } catch (e) {
      threw = String(e && e.message ? e.message : e);
    }
    const blockedMs = Date.now() - t0;
    await new Promise((r) => setTimeout(r, 1500));
    return { blockedMs, threw, events: seen, progress: document.querySelectorAll(".be-progress").length };
  });
  console.log("real window.print() from MAIN world:", JSON.stringify(realPrint));
  await ctx.close();
})().catch((e) => {
  console.error("PROBE FAILED:", e && e.stack ? e.stack : e);
  process.exit(1);
});
