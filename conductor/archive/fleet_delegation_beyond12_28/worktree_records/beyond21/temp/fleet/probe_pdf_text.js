/* Probe 4 (scratch, gitignored): what exactly is IN the printed page for the live demo sheet?
 * Grounds the e2e spec's "the sheet reached the paper" assertion in measured text, not a guess.
 * Run: node temp/fleet/probe_pdf_text.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { launchExtensionContext, bootPage } = require("../../test/browser_e2e/_helpers.js");
const { startStaticServer, EXT_ROOT } = require("../../test/browser_e2e/_helpers/pdf.js");

const PDFJS = "/node_modules/pdfjs-dist/legacy/build";
const WORK = path.join(EXT_ROOT, "temp", "beyond21-print");

(async () => {
  fs.mkdirSync(WORK, { recursive: true });
  fs.writeFileSync(
    path.join(WORK, "facts.html"),
    `<!doctype html><html><body><script type="module">
import * as pdfjs from '${PDFJS}/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '${PDFJS}/pdf.worker.min.mjs';
window.__pdfFacts = async function (url) {
  const doc = await pdfjs.getDocument({ url }).promise;
  const out = { pages: doc.numPages, textOps: 0, imageOps: 0, pathOps: 0, perPage: [] };
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i);
    const o = await p.getOperatorList();
    let t = 0, im = 0;
    for (const f of o.fnArray) {
      if (f === pdfjs.OPS.showText || f === pdfjs.OPS.showSpacedText) { out.textOps++; t++; }
      if (f === pdfjs.OPS.paintImageXObject || f === pdfjs.OPS.paintInlineImageXObject) { out.imageOps++; im++; }
      if (f === pdfjs.OPS.fill || f === pdfjs.OPS.stroke) out.pathOps++;
    }
    const box = p.getViewport({ scale: 1 });
    const txt = (await p.getTextContent()).items.map((x) => x.str).join("").replace(/\\s+/g, " ").trim();
    out.perPage.push({ page: i, boxPt: [Math.round(box.width), Math.round(box.height)], textOps: t, imageOps: im, chars: txt.length, text: txt.slice(0, 400) });
  }
  return out;
};
window.__factsReady = true;
</script></body></html>`,
  );

  const ctx = await launchExtensionContext();
  const page = await bootPage(ctx);
  const raster = await ctx.newPage();

  const titles = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".be-section-wrapper"))
      .map((w) => (w.innerText || "").trim().split("\n")[0].trim())
      .filter((t) => t.length > 2)
      .slice(0, 8),
  );
  console.log("section titles on screen:", JSON.stringify(titles));

  const pdfPath = path.join(WORK, "probe.pdf");
  await page.pdf({ path: pdfPath, printBackground: false, preferCSSPageSize: true, displayHeaderFooter: false });

  const { server, port } = await startStaticServer();
  let facts;
  try {
    await raster.goto(`http://127.0.0.1:${port}/temp/beyond21-print/facts.html`, { waitUntil: "load" });
    await raster.waitForFunction(() => window.__factsReady, { timeout: 60000 });
    facts = await raster.evaluate(
      (u) => window.__pdfFacts(u),
      `http://127.0.0.1:${port}/temp/beyond21-print/probe.pdf`,
    );
  } finally {
    server.close();
  }
  console.log(
    JSON.stringify(
      {
        bytes: fs.statSync(pdfPath).size,
        pages: facts.pages,
        textOps: facts.textOps,
        imageOps: facts.imageOps,
        pathOps: facts.pathOps,
        perPage: facts.perPage,
      },
      null,
      2,
    ),
  );
  await ctx.close();
})().catch((e) => {
  console.error("PROBE FAILED:", e && e.stack ? e.stack : e);
  process.exit(1);
});
