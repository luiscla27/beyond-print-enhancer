/* Fleet probe (scratch, gitignored): can the browser-e2e harness boot here at all?
 * Run: node temp/fleet/probe_boot.js
 */
"use strict";

const path = require("path");
const { launchExtensionContext, bootPage } = require("../../test/browser_e2e/_helpers.js");

(async () => {
  const t0 = Date.now();
  const ctx = await launchExtensionContext();
  const page = await bootPage(ctx);
  const facts = await page.evaluate(() => ({
    url: location.href,
    print: !!document.getElementById("be-btn-print"),
    printSettings: !!document.getElementById("be-btn-print-settings"),
    sections: document.querySelectorAll("#print-enhance-sections-layer > *").length,
    progressApi: typeof window.showProgress,
  }));
  console.log(JSON.stringify({ ms: Date.now() - t0, ...facts }, null, 2));

  const pdfPath = path.resolve(__dirname, "probe.pdf");
  const t1 = Date.now();
  await page.pdf({ path: pdfPath, printBackground: false, preferCSSPageSize: true });
  const fs = require("fs");
  console.log(JSON.stringify({ pdfMs: Date.now() - t1, bytes: fs.statSync(pdfPath).size }));
  await ctx.close();
})().catch((e) => {
  console.error("PROBE FAILED:", e && e.stack ? e.stack : e);
  process.exit(1);
});
