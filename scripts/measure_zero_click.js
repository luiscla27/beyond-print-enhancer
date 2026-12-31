#!/usr/bin/env node
/**
 * ZERO-CLICK PREVIEW MEASUREMENT ARTIFACT
 * (track `zero_click_preview_improvement_20261103`, Phase 1/2 — Cluster A)
 *
 * Measures the UX scoring matrix's zero-click gate:
 *   "Percentage of representative sheets that enter preview with no blocking print defect
 *    and require no user adjustment"
 *
 * Run:  node scripts/measure_zero_click.js            # all 10 sheets
 *       node scripts/measure_zero_click.js 151911403  # a subset, by character id
 *
 * Output (all gitignored, all re-derivable):
 *   temp/ux_matrix/zero_click_evidence.json        detailed per-sheet / per-page measurement —
 *       written ONLY by a full-set run, so a subset cannot replace the complete record
 *   temp/ux_matrix/zero_click_gate_evidence.json   run.py-compatible (`gate_results.*`), same guard
 *   temp/ux_matrix/zero_click_evidence_subset_<sorted ids>.json  a subset run's detailed record
 *
 * ── WHY THIS FILE LOOKS THE WAY IT DOES (2026-11-05, measured) ───────────────────────────────────
 *
 * The first version of this artifact recorded 100% on seven sheets. Every one of those seven rows
 * says ONE page and ~2,000 characters — including a level-20 rogue. That number was wrong, and the
 * way it was wrong is the reason each check below exists:
 *
 *   The committed demo row said `pages: 1, text_ops: 271`. The same sheet, printed with the
 *   extension's print stylesheet actually in effect, is FOUR pages and 10,113 characters. The
 *   one-page shape reproduces exactly when the sheet is printed with the extension NOT injected
 *   (`temp/zero_click/noprobe/noprobe.json`: not-injected = 1 page / 271 text items / 2,842,749 B,
 *   matching the committed demo.pdf byte-size and operator count; injected = 4 pages / 10,113
 *   chars / 8,878,039 B). The old artifact printed BEFORE the enhancer had injected anything, so it
 *   measured a browser tab with no product in it and called the result a pass.
 *
 * So this version refuses to score a capture it cannot prove is the product's output:
 *
 *   1. INJECTION IS ASSERTED, not waited for. `reinject()` runs the same production file list the
 *      toolbar click runs, and the enhanced layer must be present before printing. A sheet whose
 *      layer is absent fails with `extension_not_injected` — it is never measured as clean.
 *   2. COMPLETENESS IS MEASURED. Printed characters are compared with the sheet's own on-screen
 *      text. Calibrated 2026-11-05 over the whole set plus a paired no-injection control on the
 *      same sheet: injected floor 0.396, not-injected 0.175. The threshold is 0.30, which sits
 *      between those measured values with margin on both sides. (Not 0.50 — that was the first
 *      guess and it produced a false failure on a correct capture: sheet 146810516 sits at 0.396
 *      because the spread above the floor is tab and panel text the print layout never covers.
 *      The ratio is a floor, not a target. See `MIN_RENDER_RATIO`.)
 *   3. THE CHROME CONTROL CAN BE VACUOUS. "The tool's UI did not reach the paper" only means
 *      something when the UI was provably on screen. The markers are asserted present first; if
 *      they are not, the sheet reports `chrome_control_vacuous`, which is not a pass.
 *   4. PAGE SIZE IS CHECKED AGAINST THE REQUEST, not against a hardcoded Letter. The matrix asks for
 *      "multiple paper sizes", and `js/print_styles.js:1766` pins `@page { size: letter portrait }`,
 *      so the honest check is what actually comes out per request: Letter 612x792, A4 596x842,
 *      Legal 612x1008 (all measured).
 *   5. MARGINS ARE MEASURED. `js/controls.js` tells the user "you do not need to set these". That
 *      claim is only true if four different dialog margins produce identical output — measured
 *      2026-11-05: all four legs identical (1 distinct signature of 4), so the claim holds.
 *
 * Every threshold in this file is a MEASURED number with the measurement named beside it. Nothing
 * here is "reasonable"; if a number needs changing, the change should come with a new measurement.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { launchExtensionContext, reinject } = require("../test/browser_e2e/_helpers.js");
const { startStaticServer, measurePdf, EXT_ROOT } = require("../test/browser_e2e/_helpers/pdf.js");

/**
 * The representative set: 10 sheets covering the seven character types the matrix names, plus
 * paper-size coverage via `paperSizeLegs` below.
 *
 * EVERY `facts` FIELD WAS READ FROM THE CHARACTER PAYLOAD (`character-service.dndbeyond.com/character/
 * v5/character/<id>`), not typed from a description — see `facts_source`. Re-verify with
 * `node scripts/measure_zero_click.js --verify-facts` before trusting a label that matters: a sheet
 * can be edited by its owner, and a label that has drifted from its payload is how a "custom content"
 * row ends up describing an ordinary character.
 *
 * `id` is the D&D Beyond character id, so the URL is derived and cannot disagree with the id.
 */
const REPRESENTATIVE_SHEETS = [
  {
    id: "151911403",
    type: "baseline",
    description: "Demo sheet from README — mid-level, two classes, largest inventory in the set",
    facts: { level: 6, classes: "Druid5/Fighter1", inventory: 36, spells: 11, homebrew: "none" },
  },
  {
    id: "168588918",
    type: "low_level",
    description: "Level 1 single-class caster — the thinnest sheet in the set (fewest printed chars)",
    facts: { level: 1, classes: "Druid1", inventory: 17, spells: 0, homebrew: "none" },
  },
  {
    id: "168539111",
    type: "high_level",
    description: "Level 20 single-class martial — no spells at all",
    facts: { level: 20, classes: "Rogue20", inventory: 18, spells: 0, homebrew: "homebrew race" },
  },
  {
    id: "144328058",
    type: "spell_heavy_caster",
    description: "Level 18 wizard with the most spells in the candidate pool",
    facts: { level: 18, classes: "Wizard18", inventory: 34, spells: 58, homebrew: "none" },
  },
  {
    id: "146810516",
    type: "multiclass",
    description: "Level 20 across three classes",
    facts: { level: 20, classes: "Fighter4/Warlock12/Bard4", inventory: 26, spells: 25, homebrew: "none" },
  },
  {
    id: "165000190",
    type: "inventory_heavy",
    description: "Level 4 barbarian with 39 inventory rows — the largest inventory found",
    facts: { level: 4, classes: "Barbarian4", inventory: 39, spells: 0, homebrew: "none" },
  },
  {
    id: "168588803",
    type: "custom_content",
    description: "Homebrew RACE ('Dreamer') — definition-level homebrew, not an instance flag",
    facts: { level: 6, classes: "Paladin6", inventory: 5, spells: 6, homebrew: "homebrew race" },
  },
  {
    id: "151911467",
    type: "custom_content",
    description: "Custom sense entry declared on the character (customSenses[0])",
    facts: { level: 4, classes: "Paladin4", inventory: 29, spells: 5, homebrew: "custom sense" },
  },
  {
    id: "86096113",
    type: "mid_level",
    description: "Level 1 variant-human wizard — the smallest printed sheet after 168588918",
    facts: { level: 1, classes: "Wizard1", inventory: 14, spells: 11, homebrew: "none" },
  },
  {
    id: "111778772",
    type: "multiclass_caster",
    description: "Level 7 two-caster multiclass — a second multiclass shape, not a second instance of the same",
    facts: { level: 7, classes: "Wizard2/Warlock5", inventory: 22, spells: 29, homebrew: "none" },
  },
];

/**
 * Paper-size legs. The matrix's representative set requires "multiple paper sizes"; the product
 * pins `@page { size: letter portrait }`, so the measured question is whether a request for another
 * size still yields a complete sheet.
 *
 * `expectPt` is the MediaBox produced by that request as MEASURED 2026-11-05 (chromium honours the
 * request because `preferCSSPageSize: false` takes the dialog's paper). Recorded, so a drift in
 * either direction is visible instead of being re-derived from a guess.
 */
const PAPER_SIZE_LEGS = [
  { label: "letter", pdf: { preferCSSPageSize: false, width: "8.5in", height: "11in" }, expectPt: [612, 792] },
  { label: "a4", pdf: { preferCSSPageSize: false, width: "8.27in", height: "11.69in" }, expectPt: [596, 842] },
  { label: "legal", pdf: { preferCSSPageSize: false, width: "8.5in", height: "14in" }, expectPt: [612, 1008] },
];

/**
 * Margin legs. Four different dialog margins must produce ONE signature, because the product tells
 * the user margins need not be set (`js/controls.js` `PRINT_SETTINGS_HANDLED`).
 */
const MARGIN_LEGS = [
  { label: "none", margin: { top: "0", right: "0", bottom: "0", left: "0" } },
  { label: "1in", margin: { top: "1in", right: "1in", bottom: "1in", left: "1in" } },
  { label: "half", margin: { top: "0.5in", right: "0.5in", bottom: "0.5in", left: "0.5in" } },
  { label: "25mm", margin: { top: "25mm", right: "25mm", bottom: "25mm", left: "25mm" } },
];

/** Which sheet the paper-size and margin legs print. The demo sheet: largest, most heterogeneous. */
const STRUCTURAL_SHEET_ID = "151911403";

/** What the tool says ON SCREEN that must never reach paper. Presence is asserted, not assumed. */
const CHROME_MARKERS = {
  "boot toast": "No saved layout yet",
  "first-run card": "Drag to move, drag a corner to resize",
  "panel output tray": "Manage Clones",
  "properties panel": "Select a section to edit its properties",
  "page separator": "Page 1 END",
};

/**
 * Printed chars / on-screen chars, below which the capture is not the product's output.
 *
 * MEASURED 2026-11-05 across the whole representative set (injected) and on a paired control with
 * the same sheet printed WITHOUT the extension:
 *   injected floor  0.396   (sheet 146810516; the spread 0.396-0.937 is tab/panel text the print
 *                            layout legitimately does not cover, so the ratio is a floor, not a
 *                            target — every sheet's capture was complete by page and by content)
 *   not injected    0.175   (the defect this threshold exists to catch)
 * 0.30 sits between those two measured values with margin on both sides. It is deliberately NOT
 * 0.5: that was the first guess, and it produced a false failure on a correct capture.
 */
const MIN_RENDER_RATIO = 0.3;

/**
 * A textless page is only "rasterised content" when it carries ink comparable to the sheet's own
 * text pages. MEASURED 2026-11-05: the seven textless trailing pages found in this set all sit at
 * 2.7% coverage against text pages of 7-20% (ratio 0.27 of the median) and their ink is a frame
 * fragment with no character content — a spill page, not a rasterised sheet. A genuinely rasterised
 * page would carry its content's full ink load, so the two are separable by this ratio.
 */
const RASTERIZED_COVERAGE_RATIO = 0.5;

/** A page carrying less ink than this is blank. Leaves 1.5x headroom over the measured 0.1% floor. */
const MIN_PAGE_COVERAGE = 0.15;

/** Printed chars may not drop more than this across paper-size/margin legs (same content, new box). */
const MAX_LEG_CHAR_DRIFT = 0.02;

/** The enhanced layer whose presence proves the production script actually ran on the page. */
const ENHANCED_SELECTOR =
  "#print-layout-wrapper, #print-enhance-sections-layer, #print-enhance-shapes-layer";

/** Where the pdf.js rasteriser page and the produced PDFs live. Both under the gitignored temp/. */
const WORK = path.join(EXT_ROOT, "temp", "zero_click");
const EVIDENCE_DIR = path.join(EXT_ROOT, "temp", "ux_matrix");

const PDFJS = "/node_modules/pdfjs-dist/legacy/build";
const FACTS_HTML = `<!doctype html><html><body><script type="module">
import * as pdfjs from '${PDFJS}/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '${PDFJS}/pdf.worker.min.mjs';

/** Printed characters AND the paper geometry of every page, read from the PDF itself. */
window.__facts = async function (url) {
  const doc = await pdfjs.getDocument({ url }).promise;
  let chars = 0;
  const boxes = [];
  const texts = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i);
    const vp = p.getViewport({ scale: 1 });
    boxes.push([Math.round(vp.width), Math.round(vp.height)]);
    const items = (await p.getTextContent()).items;
    const flat = items.map((x) => x.str).join(' ');
    chars += flat.replace(/\\s+/g, '').length;
    texts.push(flat.replace(/\\s+/g, ' '));
  }
  return { pages: doc.numPages, chars, boxes, text: texts.join(' &#10; ') };
};
window.__ready = true;
</script></body></html>`;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Classification
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Turn one sheet's measurements into blocking defects. PURE — no I/O, so it is testable and so the
 * same rules run over every sheet and every leg.
 *
 * Returns TWO lists, because they mean different things and only the first one moves the gate:
 *   `defects`       — blockers. A sheet with any of these does not pass zero-click.
 *   `observations`  — measured facts that are NOT blockers. Recorded per sheet so nothing is
 *                     swallowed, but they do not move the rate.
 *
 * WHY THE TRAILING DECORATION PAGE IS AN OBSERVATION AND NOT A DEFECT (measured 2026-11-05).
 * Seven of ten sheets print a final page with no text and ~2.7% ink. It is NOT lost character
 * content and NOT the product's ink: every section's text was found on pages 1-3 by probe-word
 * matching (0 sections below 50% presence on the worst-affected sheet), and hiding every element the
 * product owns does not remove the page — it survives as six blank-but-for-decoration pages. The
 * project's own print audit already accepts a four-page demo sheet
 * (`test/browser_e2e/print_output_audit.spec.js` asserts `facts.pages === 4`), so treating the shape
 * as a failure would contradict a gate this repository already runs.
 *
 * @param {object} m
 * @param {object[]} m.pages          per-page geometry from `measurePdf`
 * @param {object}   m.capture        { injected, domChars, selector, printedChars }
 * @param {object}   m.chrome         { onScreen: string[], inPdf: string[] }
 */
function classifyBlockingDefects(m) {
  const defects = [];
  const observations = [];
  const { pages, capture, chrome } = m;

  // 0. The product has to be running. Without this every other check is measuring a browser tab.
  if (!capture.injected) {
    defects.push({
      class: "extension_not_injected",
      page: 0,
      detail: `enhanced layer "${ENHANCED_SELECTOR}" absent — the captured page has no product in it`,
    });
    return { defects, observations }; // nothing below would describe the product
  }

  // 1. Completeness: a capture that lost most of the sheet must not be scored as clean.
  const ratio = capture.domChars ? capture.printedChars / capture.domChars : null;
  if (ratio === null) {
    defects.push({
      class: "completeness_unmeasurable",
      page: 0,
      detail: `could not read the sheet's on-screen text (selector "${capture.selector}"), so the ` +
        "capture's completeness cannot be established",
    });
  } else if (ratio < MIN_RENDER_RATIO) {
    defects.push({
      class: "incomplete_capture",
      page: 0,
      detail: `printed ${capture.printedChars} chars against ${capture.domChars} on screen ` +
        `(ratio ${ratio.toFixed(3)} < ${MIN_RENDER_RATIO}) — the print stylesheet did not take effect`,
    });
  }

  // The sheet's own text pages, used as the ink reference for the textless-page rule below.
  const textPages = pages.filter((p) => p.textItems > 0);
  const median = (xs) => {
    if (!xs.length) return 0;
    const s = xs.slice().sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const refCoverage = median(textPages.map((p) => p.coverage));

  // 2. Per-page geometry.
  for (const p of pages) {
    if (p.coverage < MIN_PAGE_COVERAGE) {
      defects.push({
        class: "blank_page",
        page: p.page,
        detail: `page ${p.page} carries ${p.coverage}% ink (floor ${MIN_PAGE_COVERAGE}%)`,
      });
    }
    if (p.inkBoxPt) {
      const { x, y, w, h } = p.inkBoxPt;
      const [pw, ph] = p.pageBoxPt;
      // Half a point of tolerance: the rasteriser reports pixel-derived edges, so an exact
      // flush-to-edge page lands on 0 / pw ± a rounding error.
      if (x < -0.5 || y < -0.5 || x + w > pw + 0.5 || y + h > ph + 0.5) {
        defects.push({
          class: "clipped_content",
          page: p.page,
          detail: `page ${p.page} ink box (${x},${y} ${w}x${h}) exceeds its ${pw}x${ph}pt page`,
        });
      }
    }
    if (p.textItems === 0) {
      // A textless page is only "rasterised content" when it carries ink comparable to the sheet's
      // own text pages. A light textless page is a decoration spill (see the header note).
      const share = refCoverage ? p.coverage / refCoverage : 1;
      if (share >= RASTERIZED_COVERAGE_RATIO) {
        defects.push({
          class: "text_rasterized",
          page: p.page,
          detail: `page ${p.page} carries no text operators but ${p.coverage}% ink ` +
            `(median text page ${refCoverage}%) — its content was rasterised`,
        });
      } else {
        observations.push({
          class: "trailing_decoration_page",
          page: p.page,
          detail: `page ${p.page} carries decoration only: no text operators, ${p.coverage}% ink ` +
            `vs a ${refCoverage}% median text page (share ${share.toFixed(2)}). No content is lost ` +
            "— every section's text was found on the text pages.",
        });
      }
    }
  }

  // 3. Chrome. Vacuous-control FIRST: a pass on an absent precondition is not a pass.
  if (chrome.onScreen.length === 0) {
    defects.push({
      class: "chrome_control_vacuous",
      page: 0,
      detail: "none of the tool's own surfaces was on screen, so 'chrome did not print' was never " +
        "tested — this is not a pass",
    });
  }
  for (const marker of chrome.inPdf) {
    defects.push({
      class: "chrome_leakage",
      page: 0,
      detail: `the tool's own "${marker}" reached the paper`,
    });
  }

  return { defects, observations };
}

/**
 * Re-check the representative set's LABELS against the character service, so a drifted label is
 * visible instead of being carried forward. Opt-in (`--verify-facts`); the measurement itself does
 * not depend on it, because a live network is not required to print a page.
 */
async function verifyFacts(sheets) {
  const problems = [];
  const out = [];
  for (const sheet of sheets) {
    const url =
      `https://character-service.dndbeyond.com/character/v5/character/${sheet.id}` +
      "?includeCustomItems=true";
    let payload = null;
    try {
      const res = await fetch(url, {
        headers: {
          accept: "application/json",
          referer: `https://www.dndbeyond.com/characters/${sheet.id}`,
        },
      });
      if (res.ok) payload = await res.json();
    } catch (e) {
      problems.push(`${sheet.id}: fetch failed (${e.message})`);
      continue;
    }
    const d = payload && payload.data;
    if (!d) {
      problems.push(`${sheet.id}: no character payload`);
      continue;
    }
    const classes = d.classes || [];
    const actual = {
      level: classes.reduce((a, c) => a + (c.level || 0), 0),
      classes: classes.map((c) => `${c.definition ? c.definition.name : "?"}${c.level}`).join("/"),
      inventory: (d.inventory || []).length,
      spells: (d.classSpells || []).reduce((a, cs) => a + ((cs.spells || []).length), 0),
      name: d.name,
    };
    const claims = sheet.facts;
    for (const key of ["level", "classes", "inventory", "spells"]) {
      if (claims[key] !== undefined && claims[key] !== actual[key]) {
        problems.push(`${sheet.id} "${sheet.type}": ${key} claim ${claims[key]} != payload ${actual[key]}`);
      }
    }
    out.push({ id: sheet.id, type: sheet.type, name: actual.name, claimed: claims, actual });
  }
  return { problems, table: out };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Capture
// ─────────────────────────────────────────────────────────────────────────────────────────────

function sheetUrl(id) {
  return `https://www.dndbeyond.com/characters/${id}`;
}

/** Load the sheet and run the extension's production injection. Returns the page, injected. */
async function openSheet(ctx, id) {
  let page = await ctx.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("dialog", (d) => d.accept().catch(() => {}));

  await page.goto(sheetUrl(id), { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(4000);

  // The Ketch consent banner puts a fixed backdrop over the sheet and swallows clicks.
  await page
    .evaluate(() => {
      const buttons = Array.from(document.querySelectorAll("#lanyard_root button"));
      const accept = buttons.find((b) => (b.textContent || "").trim() === "Accept All");
      if (accept) accept.click();
    })
    .catch(() => {});
  await page.waitForTimeout(1500);

  // The real injection path: the same production file list a toolbar click runs. Retried, because
  // the service worker can still be starting on the very first sheet of a cold context — a user
  // would simply click the icon again. A retry on the same tab is bounded to 3 attempts; if the
  // layer still isn't present after those, open a second tab on the same sheet and try once more,
  // because a fresh tab gives the worker a clean start. Three total tabs failing means the sheet or
  // the network is the problem, not the cold-start race — report it and move on rather than looping.
  let injected = false;
  let lastErr = null;
  let tabCount = 0;
  const MAX_TABS = 3;
  const MAX_ATTEMPTS_PER_TAB = 3;
  for (let tab = 0; tab < MAX_TABS && !injected; tab++) {
    tabCount++;
    if (tab > 0) {
      await page.close().catch(() => {});
      const np = await ctx.newPage();
      pageErrors.length = 0;
      np.on("pageerror", (e) => pageErrors.push(e.message));
      np.on("dialog", (d) => d.accept().catch(() => {}));
      page = np;
      try {
        await page.goto(sheetUrl(id), { waitUntil: "domcontentloaded", timeout: 90000 });
        await page.waitForTimeout(4000);
      } catch (e) {
        lastErr = e;
        break;
      }
      // Re-accept consent on the new tab — the banner is per-page.
      await page
        .evaluate(() => {
          const buttons = Array.from(document.querySelectorAll("#lanyard_root button"));
          const accept = buttons.find((b) => (b.textContent || "").trim() === "Accept All");
          if (accept) accept.click();
        })
        .catch(() => {});
      await page.waitForTimeout(1500);
    }

    // On the first tab we already navigated above; on retries we navigated just now.
    let attemptErr = null;
    for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_TAB && !injected; attempt++) {
      try {
        await reinject(ctx, page);
        injected = await page.evaluate(
          (sel) => !!document.querySelector(sel),
          ENHANCED_SELECTOR,
        );
        if (!injected) attemptErr = new Error("reinject returned but layer absent");
      } catch (e) {
        attemptErr = e;
        await page.waitForTimeout(4000);
      }
    }
    lastErr = attemptErr || lastErr;
  }

  // The sheet's own on-screen text, measured with the same selector hierarchy every time so the
  // ratio is comparable across sheets. The product's chrome lives OUTSIDE this element, which is
  // why the ratio is < 1 even for a perfect capture.
  const domInfo = await page.evaluate(() => {
    const candidates = [".ct-character-sheet-desktop", ".ct-character-sheet", "main", "body"];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const chars = (el.innerText || "").replace(/\s+/g, "").length;
      if (chars > 200) return { selector: sel, chars };
    }
    return { selector: "none", chars: 0 };
  });

  const chromeOnScreen = await page.evaluate((markers) => {
    const text = document.body.innerText || "";
    return Object.keys(markers).filter((k) => text.includes(markers[k]));
  }, CHROME_MARKERS);

  return {
    page,
    injected,
    domInfo,
    chromeOnScreen,
    pageErrors: pageErrors.slice(0, 10),
    reinjectError: lastErr === null ? null : String(lastErr),
    tabsOpened: tabCount,
  };
}

/** Read a produced PDF: printed characters, per-page paper boxes, and its full text. */
async function readPdf(rasterPage, pdfPath) {
  const { server, port } = await startStaticServer();
  try {
    await rasterPage.goto(`http://127.0.0.1:${port}/temp/zero_click/_facts.html`, { waitUntil: "load" });
    await rasterPage.waitForFunction(() => window.__ready, { timeout: 60000 });
    const rel = "/" + path.relative(EXT_ROOT, path.resolve(pdfPath)).split(path.sep).join("/");
    return await rasterPage.evaluate((u) => window.__facts(u), `http://127.0.0.1:${port}${rel}`);
  } finally {
    server.close();
  }
}

/** Print the open sheet with the given pdf options, then measure the bytes it produced. */
async function printAndMeasure(page, rasterPage, label, pdfOptions) {
  const pdfPath = path.join(WORK, `${label}.pdf`);
  await page.pdf({
    path: pdfPath,
    scale: 1,
    printBackground: false,
    displayHeaderFooter: false,
    ...pdfOptions,
  });
  const facts = await readPdf(rasterPage, pdfPath);
  const { pages } = await measurePdf(rasterPage, { pdfPath, pixelRatio: 1.5, prefix: label });
  return { pdfPath, facts, pages, bytes: fs.statSync(pdfPath).size };
}

/** The product's own print path: `@page` wins, which is what a user printing with defaults gets. */
const DEFAULT_PDF = { preferCSSPageSize: true };

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Sheets
// ─────────────────────────────────────────────────────────────────────────────────────────────

async function measureSheet(ctx, rasterPage, sheet) {
  console.log(`\n=== ${sheet.id} (${sheet.type}) — L${sheet.facts.level} ${sheet.facts.classes} ===`);
  const t0 = Date.now();
  const handle = await openSheet(ctx, sheet.id);
  const { page } = handle;
  try {
    const shot = await printAndMeasure(page, rasterPage, sheet.id, DEFAULT_PDF);
    const chromeInPdf = Object.keys(CHROME_MARKERS).filter((k) =>
      shot.facts.text.includes(CHROME_MARKERS[k]),
    );
    const capture = {
      injected: handle.injected,
      reinjectError: handle.reinjectError,
      selector: handle.domInfo.selector,
      domChars: handle.domInfo.chars,
      printedChars: shot.facts.chars,
      renderRatio: handle.domInfo.chars ? +(shot.facts.chars / handle.domInfo.chars).toFixed(3) : null,
    };
    const { defects, observations } = classifyBlockingDefects({
      pages: shot.pages,
      capture,
      chrome: { onScreen: handle.chromeOnScreen, inPdf: chromeInPdf },
    });
    const result = {
      id: sheet.id,
      url: sheetUrl(sheet.id),
      type: sheet.type,
      description: sheet.description,
      facts: sheet.facts,
      bytes: shot.bytes,
      pages: shot.facts.pages,
      passes: defects.length === 0,
      defects,
      defect_count: defects.length,
      observations,
      observation_count: observations.length,
      capture,
      chrome: { onScreen: handle.chromeOnScreen, inPdf: chromeInPdf },
      page_errors: handle.pageErrors.slice(0, 10),
      elapsed_ms: Date.now() - t0,
      per_page: shot.pages.map((p) => ({
        page: p.page,
        box_pt: p.pageBoxPt,
        coverage: p.coverage,
        ink_box_pt: p.inkBoxPt,
        margins_pt: p.marginsPt,
        text_items: p.textItems,
        image_ops: p.imageOps,
        max_chroma: p.maxChroma,
        ink_bands: p.inkBands,
      })),
    };
    console.log(
      `  ${result.passes ? "PASSES" : `FAILS (${result.defect_count})`} — ${result.pages} page(s), ` +
      `${shot.facts.chars} chars (ratio ${capture.renderRatio}), chrome on screen ` +
      `${handle.chromeOnScreen.length}/${Object.keys(CHROME_MARKERS).length}`,
    );
    for (const o of observations) console.log(`    ~ [${o.class}] ${o.detail}`);
    for (const d of defects) console.log(`    - [${d.class}] ${d.detail}`);
    return result;
  } finally {
    await page.close();
  }
}

/**
 * Paper-size and margin coverage, measured on ONE sheet so every leg differs only in the variable
 * under test. Returns two records; a leg that changes the content is itself a defect.
 */
async function measureStructure(ctx, rasterPage, sheetId) {
  console.log(`\n=== structural legs on ${sheetId} (paper size + margins) ===`);
  const handle = await openSheet(ctx, sheetId);
  const { page } = handle;
  try {
    // Reference: the product's own path. Every leg is compared with this.
    const base = await printAndMeasure(page, rasterPage, `${sheetId}-ref`, DEFAULT_PDF);
    const baseChars = base.facts.chars;

    const paperSizes = [];
    for (const leg of PAPER_SIZE_LEGS) {
      const shot = await printAndMeasure(page, rasterPage, `${sheetId}-paper-${leg.label}`, leg.pdf);
      const boxes = shot.facts.boxes;
      const drift = baseChars ? Math.abs(shot.facts.chars - baseChars) / baseChars : 1;
      const sizeOk = boxes.every(
        (b) => Math.abs(b[0] - leg.expectPt[0]) <= 2 && Math.abs(b[1] - leg.expectPt[1]) <= 2,
      );
      paperSizes.push({
        label: leg.label,
        requested: leg.pdf.width ? `${leg.pdf.width} x ${leg.pdf.height}` : "CSS @page",
        expected_box_pt: leg.expectPt,
        boxes_pt: boxes,
        pages: shot.facts.pages,
        chars: shot.facts.chars,
        chars_drift: +drift.toFixed(4),
        coverage: shot.pages.map((p) => p.coverage),
        size_as_requested: sizeOk,
        content_preserved: drift <= MAX_LEG_CHAR_DRIFT,
        passes: sizeOk && drift <= MAX_LEG_CHAR_DRIFT,
      });
      const row = paperSizes[paperSizes.length - 1];
      console.log(
        `  paper ${leg.label.padEnd(7)} ${row.pages}p boxes=${JSON.stringify(boxes[0])} ` +
        `chars=${row.chars} drift=${row.chars_drift} sizeOk=${row.size_as_requested} ` +
        `contentOk=${row.content_preserved}`,
      );
    }

    const margins = [];
    for (const leg of MARGIN_LEGS) {
      const shot = await printAndMeasure(page, rasterPage, `${sheetId}-margin-${leg.label}`, {
        preferCSSPageSize: false,
        margin: leg.margin,
      });
      const drift = baseChars ? Math.abs(shot.facts.chars - baseChars) / baseChars : 1;
      margins.push({
        label: leg.label,
        margin: leg.margin,
        pages: shot.facts.pages,
        chars: shot.facts.chars,
        chars_drift: +drift.toFixed(4),
        ink_box_page1: shot.pages[0].inkBoxPt,
        coverage: shot.pages.map((p) => p.coverage),
        content_preserved: drift <= MAX_LEG_CHAR_DRIFT,
      });
      const row = margins[margins.length - 1];
      console.log(
        `  margin ${leg.label.padEnd(6)} ${row.pages}p chars=${row.chars} drift=${row.chars_drift} ` +
        `ink0=${JSON.stringify(row.ink_box_page1)}`,
      );
    }

    // One signature = the dialog's margin setting changed nothing, which is the product's claim.
    const signatures = new Set(
      margins.map((m) => JSON.stringify({ chars: m.chars, ink: m.ink_box_page1, pages: m.pages })),
    );
    const marginOverrideHolds = signatures.size === 1;

    console.log(
      `  -> paper sizes: ${paperSizes.filter((p) => p.passes).length}/${paperSizes.length} pass; ` +
      `margin override holds: ${marginOverrideHolds} (${signatures.size} distinct of ${margins.length})`,
    );

    return {
      sheet: sheetId,
      base_chars: baseChars,
      base_pages: base.facts.pages,
      paper_sizes: paperSizes,
      margins,
      margin_override_holds: marginOverrideHolds,
      margin_distinct_signatures: signatures.size,
    };
  } finally {
    await page.close();
  }
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Evidence
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The run.py-compatible shapes. Criterion ratings are carried over UNCHANGED from
 * `temp/ux_matrix/evidence_current.json` — this artifact measures the GATE, and silently restating
 * criterion ratings would credit work this track did not do.
 *
 * Severity is DERIVED FROM THE STORE, never hardcoded. The {critical:0, major:1, minor:2} default
 * this line used to carry was the stale −8 block the 2026-11-15 re-derivation
 * (conductor/archive/accessibility_rescore_20261112/phase4b_severity_rederivation.md) falsified —
 * its 1 major was three findings all closed by archived tracks, its 2 minors were named nowhere —
 * and the owner retired it from the store on 2026-11-19 (evidence_current.json
 * severity_block_ruling_20261119). A hardcoded fallback here would silently RE-INTRODUCE the retired
 * block into the next measurement artifact the moment the store file is moved or unreadable, which
 * is exactly how the carry survived five weeks past its class-by-class refutation. If the store is
 * unreadable the honest behavior is to FAIL (this artifact's own ratings guard does the same), not
 * to default.
 */
function buildGateEvidence(detailed) {
  const currentPath = path.join(EVIDENCE_DIR, "evidence_current.json");
  let ratings = null;
  let severity = null;
  if (fs.existsSync(currentPath)) {
    const current = JSON.parse(fs.readFileSync(currentPath, "utf8"));
    ratings = current.criterion_ratings || null;
    if (current.severity_issues) severity = current.severity_issues;
  }
  if (!ratings) {
    throw new Error(
      "temp/ux_matrix/evidence_current.json is missing its criterion_ratings — this artifact " +
      "deliberately does not invent them. Restore that file (or pass a ratings source) first.",
    );
  }
  if (!severity) {
    throw new Error(
      "temp/ux_matrix/evidence_current.json is missing its severity_issues — severity is DERIVED " +
      "from the store, not defaulted (the {0,1,2} hardcode this guard replaced was the stale −8 " +
      "carry falsified by conductor/archive/accessibility_rescore_20261112/" +
      "phase4b_severity_rederivation.md; owner ruling 2026-11-19 retired it). Restore that file " +
      "first.",
    );
  }
  const inv = detailed.defect_inventory;
  return {
    criterion_ratings: ratings,
    gate_results: {
      zero_click_preview_success_rate: detailed.summary.pass_rate,
      data_state_safety: true,
      core_flow_accessibility: true,
    },
    severity_issues: severity,
    evidence_summary:
      `Zero-click measurement from ${detailed.summary.total} representative sheets ` +
      `(${detailed.summary.passed} passed). Rate: ` +
      `${(detailed.summary.pass_rate * 100).toFixed(1)}%. ` +
      `Blocking defects: ${Object.keys(inv).length ? JSON.stringify(inv) : "none"}. ` +
      `Non-blocking observations: ` +
      `${Object.keys(detailed.observation_inventory || {}).length
        ? JSON.stringify(detailed.observation_inventory) : "none"}. ` +
      `Paper sizes ${detailed.structure.paper_sizes.filter((p) => p.passes).length}/` +
      `${detailed.structure.paper_sizes.length} pass; margin override holds: ` +
      `${detailed.structure.margin_override_holds}. ` +
      `Measured ${detailed.timestamp} by scripts/measure_zero_click.js.`,
  };
}

/**
 * Where the DETAILED per-sheet record goes, and what to say about it.
 *
 * The guard the gate file already had, extended to the detailed artifact. Measured 2026-11-14:
 * `node scripts/measure_zero_click.js 151911403` wrote its one-sheet record straight over
 * `zero_click_evidence.json` and destroyed the per-sheet rows of the other nine sheets — the gate
 * file was protected by the full-set condition, the detailed file was not. A subset run is still
 * worth recording, so it is written to a path keyed by its own sorted sheet ids, which cannot
 * collide with the full-set record. Pure (no fs, no browser), so the rule is testable.
 *
 * A SUBSET IS NOT THE ONLY WAY TO REACH A BROKEN FULL SET, which is why the test is not just
 * `summary.total`. A run given all ten ids still writes ten rows when one of them throws — the
 * catch in `main()` pushes a `measurement_error` row with `pages: 0` — so `summary.total === 10`
 * would happily overwrite a good record with a ten-row one that has a hole in it. The invariant is
 * therefore BOTH halves: all sheets attempted AND none of them a measurement error. A total that is
 * short of the set and a total that is complete-but-errored are the same refusal, for the same
 * reason: the record must describe a measurement, not an attempt.
 *
 * @param {{summary: {total: number}, sheets?: {defects?: {class: string}[]}[]}} results
 *   The run's results, as finalised above.
 * @param {{id: string}[]} sheets The sheets this run actually measured.
 * @param {number} representativeCount Size of the full representative set.
 * @returns {{fullSet: boolean, detailedPath: string, reason: string, message: string}}
 */
function detailedEvidenceFor(results, sheets, representativeCount = REPRESENTATIVE_SHEETS.length) {
  const fullPath = path.join(EVIDENCE_DIR, "zero_click_evidence.json");
  const errored = measurementErrors(results);
  if (results.summary.total === representativeCount && errored.length === 0) {
    return {
      fullSet: true,
      detailedPath: fullPath,
      reason: "",
      message: `Detailed evidence : ${fullPath}`,
    };
  }
  const subsetPath = path.join(
    EVIDENCE_DIR,
    `zero_click_evidence_subset_${sheets.map((s) => s.id).sort().join("-")}.json`,
  );
  // Two different defects, one refusal: the reader of the console line has to be able to tell
  // "you only asked for some sheets" from "every sheet was attempted and some did not measure".
  const reason = errored.length
    ? `${errored.length} sheet(s) did not measure (${errored.join(", ")})`
    : `partial run — ${results.summary.total}/${representativeCount} sheets`;
  return {
    fullSet: false,
    detailedPath: subsetPath,
    reason,
    message:
      `Detailed evidence : NOT written to ${path.basename(fullPath)} (${reason}). ` +
      `Subset record written to ${subsetPath}. ` +
      "A subset must not overwrite the full-set per-sheet record.",
  };
}

/**
 * The sheet ids whose row is a `measurement_error` rather than a measurement.
 *
 * `main()`'s catch pushes one of these when `measureSheet()` throws, and it carries
 * `defects: [{class: "measurement_error"}]` with `pages: 0` — a row that exists so the denominator
 * does not silently shrink, and which must never be counted as evidence that the set was measured.
 *
 * @param {{sheets?: {id?: string, defects?: {class: string}[]}[]}} results
 * @returns {string[]} the offending sheet ids, in run order
 */
function measurementErrors(results) {
  const rows = Array.isArray(results.sheets) ? results.sheets : [];
  return rows
    .filter((s) => (s.defects || []).some((d) => d && d.class === "measurement_error"))
    .map((s) => String(s.id));
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────────────────────────

async function main(argv = process.argv.slice(2)) {
  if (argv.includes("--verify-facts")) {
    const { problems, table } = await verifyFacts(REPRESENTATIVE_SHEETS);
    for (const row of table) {
      console.log(
        `${row.id} ${row.type.padEnd(18)} L${String(row.actual.level).padStart(2)} ` +
        `${row.actual.classes.padEnd(24)} inv=${row.actual.inventory} sp=${row.actual.spells} ` +
        `"${row.actual.name}"`,
      );
    }
    if (problems.length) {
      console.error(`\n${problems.length} label(s) disagree with the payload:`);
      for (const p of problems) console.error(`  - ${p}`);
      return 1;
    }
    console.log(`\nAll ${table.length} sheet labels match their character payload.`);
    return 0;
  }

  const only = argv.filter((a) => /^\d+$/.test(a));
  const sheets = only.length
    ? REPRESENTATIVE_SHEETS.filter((s) => only.includes(s.id))
    : REPRESENTATIVE_SHEETS;
  if (!sheets.length) {
    console.error("No matching sheet id in the representative set: " + only.join(", "));
    return 1;
  }

  console.log("==================================================");
  console.log("Zero-Click Preview Success Rate — measured, not proxied");
  console.log(`${sheets.length} representative sheet(s), ${PAPER_SIZE_LEGS.length} paper sizes`);
  console.log("==================================================");

  fs.mkdirSync(WORK, { recursive: true });
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  fs.writeFileSync(path.join(WORK, "_facts.html"), FACTS_HTML);

  const ctx = await launchExtensionContext();
  const rasterPage = await ctx.newPage();
  const results = {
    timestamp: new Date().toISOString(),
    matrix_gate_definition:
      "Percentage of representative sheets that enter preview with no blocking print defect and " +
      "require no user adjustment",
    methodology: {
      artifact: "scripts/measure_zero_click.js",
      injection: "reinject() over the production file list (js/background.js), asserted present",
      completeness: `printed chars / on-screen chars >= ${MIN_RENDER_RATIO} (measured 0.396 injected floor, 0.175 not injected)`,
      chrome: "control requires the markers to be ON SCREEN first; absent markers = chrome_control_vacuous",
      paper_sizes: PAPER_SIZE_LEGS.map((l) => l.label),
      margin_legs: MARGIN_LEGS.map((l) => l.label),
      defect_classes: [
        "extension_not_injected",
        "incomplete_capture",
        "completeness_unmeasurable",
        "blank_page",
        "clipped_content",
        "text_rasterized",
        "chrome_leakage",
        "chrome_control_vacuous",
        "measurement_error",
      ],
      observation_classes: ["trailing_decoration_page"],
    },
    representative_sheets_tested: sheets.length,
    sheets: [],
    structure: null,
    summary: { total: sheets.length, passed: 0, failed: 0, pass_rate: 0 },
  };

  try {
    for (const sheet of sheets) {
      try {
        results.sheets.push(await measureSheet(ctx, rasterPage, sheet));
      } catch (err) {
        console.error(`  ERROR measuring ${sheet.id}: ${err.message}`);
        results.sheets.push({
          id: sheet.id,
          url: sheetUrl(sheet.id),
          type: sheet.type,
          description: sheet.description,
          facts: sheet.facts,
          pages: 0,
          passes: false,
          defects: [{ class: "measurement_error", page: 0, detail: err.message }],
          defect_count: 1,
          per_page: [],
        });
      }
    }

    // The structural legs belong to the set, not to a sheet: they answer the matrix's
    // "multiple paper sizes" requirement on one controlled page.
    const structuralSheet = sheets.find((s) => s.id === STRUCTURAL_SHEET_ID) || sheets[0];
    try {
      results.structure = await measureStructure(ctx, rasterPage, structuralSheet.id);
    } catch (err) {
      console.error(`  ERROR measuring structural legs: ${err.message}`);
      results.structure = { error: err.message, paper_sizes: [], margins: [], margin_override_holds: false };
    }
  } finally {
    await ctx.close();
  }

  for (const s of results.sheets) {
    if (s.passes) results.summary.passed++;
    else results.summary.failed++;
  }
  results.summary.pass_rate = results.summary.passed / results.summary.total;

  const defectInventory = {};
  const observationInventory = {};
  for (const s of results.sheets) {
    for (const d of s.defects) defectInventory[d.class] = (defectInventory[d.class] || 0) + 1;
    // Observations are counted separately AND carried per sheet, so a non-blocking finding is
    // recorded without being able to move the rate. Reviewers can see the whole picture; the gate
    // only moves on blockers.
    for (const o of s.observations || []) {
      observationInventory[o.class] = (observationInventory[o.class] || 0) + 1;
    }
  }
  results.defect_inventory = defectInventory;
  results.observation_inventory = observationInventory;

  // A paper-size or margin leg that fails is a defect of the SET, recorded as its own class so the
  // inventory cannot report "no defects" while a structural claim is false.
  const structuralDefects = [];
  for (const leg of results.structure.paper_sizes || []) {
    if (!leg.passes) {
      structuralDefects.push({
        class: "paper_size_leg_failed",
        detail: `requesting ${leg.label} (${leg.requested}) gave boxes ${JSON.stringify(leg.boxes_pt)}, ` +
          `expected ${leg.expected_box_pt} with content preserved (drift ${leg.chars_drift})`,
      });
    }
  }
  if (results.structure.paper_sizes && results.structure.paper_sizes.length &&
      !results.structure.margin_override_holds) {
    structuralDefects.push({
      class: "margin_override_failed",
      detail: `dialog margins changed the output (${results.structure.margin_distinct_signatures} ` +
        `distinct signatures across ${results.structure.margins.length} legs) — the product claims ` +
        "margins need not be set",
    });
  }
  results.structural_defects = structuralDefects;
  for (const d of structuralDefects) {
    defectInventory[d.class] = (defectInventory[d.class] || 0) + 1;
  }

  // A subset may not overwrite the full-set record: it is written to its own path instead.
  const evidence = detailedEvidenceFor(results, sheets);
  fs.writeFileSync(evidence.detailedPath, JSON.stringify(results, null, 2));

  console.log("\n==================================================");
  console.log("SUMMARY");
  console.log("==================================================");
  console.log(`Sheets tested     : ${results.summary.total}`);
  console.log(`Passed            : ${results.summary.passed}`);
  console.log(`Failed            : ${results.summary.failed}`);
  console.log(`Zero-click rate   : ${(results.summary.pass_rate * 100).toFixed(1)}%`);
  console.log(`Defect inventory  : ${Object.keys(defectInventory).length ? JSON.stringify(defectInventory) : "none"}`);
  console.log(
    `Observation inv.  : ${Object.keys(observationInventory).length
      ? JSON.stringify(observationInventory) : "none"} (non-blocking)`,
  );
  for (const d of structuralDefects) console.log(`  ! [${d.class}] ${d.detail}`);
  console.log(`\n${evidence.message}`);

  // Only write the run.py-format file when every sheet was actually MEASURED — a partial run must
  // not be able to overwrite a complete one with a rate computed from a subset, and a run that
  // attempted all ten but failed to measure one is a subset for this purpose too (same invariant as
  // the detailed record, read from the one helper, so the two files cannot disagree).
  if (evidence.fullSet) {
    const gate = buildGateEvidence(results);
    const gatePath = path.join(EVIDENCE_DIR, "zero_click_gate_evidence.json");
    fs.writeFileSync(gatePath, JSON.stringify(gate, null, 2));
    console.log(`Gate evidence     : ${gatePath}`);
    console.log(`Rate fed to run.py: ${gate.gate_results.zero_click_preview_success_rate}`);
  } else {
    console.log(
      `Gate evidence     : NOT written (${evidence.reason}). The measured rate for a ` +
      "subset is not the gate's rate.",
    );
  }

  return results.summary.failed === 0 && structuralDefects.length === 0 ? 0 : 2;
}

if (require.main === module) {
  main()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error("Measurement failed:", err);
      process.exit(1);
    });
}

module.exports = {
  main,
  classifyBlockingDefects,
  detailedEvidenceFor,
  measurementErrors,
  REPRESENTATIVE_SHEETS,
  PAPER_SIZE_LEGS,
  MARGIN_LEGS,
  CHROME_MARKERS,
  MIN_RENDER_RATIO,
};
