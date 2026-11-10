/* RED-state probe (scratch, gitignored): reproduce BEYOND-21's absent completion feedback.
 *
 * The shipped Print control raises `.be-progress` before window.print() and clears it on the
 * browser's own `afterprint`. Question: does ANYTHING tell the user the print session finished?
 * Measured here from the extension's own isolated world, BEFORE the fix.
 *
 * NOTE: no `eval` — MV3 extension pages carry `script-src 'self'`, so the in-tab function is written
 * inline in each sw.evaluate call (the shape `reinject()` in _helpers/dom.js already uses).
 *
 * Run: node temp/fleet/probe_repro_gap.js
 */
"use strict";

const { launchExtensionContext, bootPage } = require("../../test/browser_e2e/_helpers.js");

const SW_READ = async () => {
  const tabs = await chrome.tabs.query({});
  const tab = tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop();
  const r = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => ({
      marker: document.querySelectorAll(".be-progress").length,
      markerText: (document.querySelector(".be-progress") || {}).textContent || null,
      toasts: Array.from(document.querySelectorAll(".be-feedback")).map((n) => n.textContent.trim()),
      completionNotice: Array.from(document.querySelectorAll(".be-feedback")).some((n) =>
        /print/i.test(n.textContent),
      ),
      modal: !!document.querySelector(".be-modal-overlay"),
    }),
  });
  return r[0].result;
};

const SW_AFTERPRINT = async () => {
  const tabs = await chrome.tabs.query({});
  const tab = tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop();
  const r = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.dispatchEvent(new Event("afterprint"));
      return {
        marker: document.querySelectorAll(".be-progress").length,
        toasts: Array.from(document.querySelectorAll(".be-feedback")).map((n) =>
          n.textContent.trim(),
        ),
        completionNotice: Array.from(document.querySelectorAll(".be-feedback")).some((n) =>
          /print/i.test(n.textContent),
        ),
      };
    },
  });
  return r[0].result;
};

(async () => {
  const ctx = await launchExtensionContext();
  const page = await bootPage(ctx);
  const sw =
    ctx.serviceWorkers().find((w) => w.url().includes("background.js")) || ctx.serviceWorkers()[0];

  // 1. press the SHIPPED control (DOM click from the main world; DOM nodes are shared)
  await page.evaluate(() => document.getElementById("be-btn-print").click());
  await page.waitForTimeout(300);
  const afterClick = await sw.evaluate(SW_READ);

  // 2. deliver the browser's own "the print surface closed" signal
  const afterAfterprint = await sw.evaluate(SW_AFTERPRINT);

  console.log(JSON.stringify({ afterClick, afterAfterprint }, null, 2));
  await ctx.close();
})().catch((e) => {
  console.error("PROBE FAILED:", e && e.stack ? e.stack : e);
  process.exit(1);
});
