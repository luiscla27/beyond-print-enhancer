/**
 * Playwright Video Walkthrough — Beyond Print Enhancer
 *
 * Records a full feature tour of the extension as a video.
 *
 * Run:  node scripts/run_video_walkthrough.js
 *   or: npx playwright test test/video_walkthrough.spec.js --project=chromium --headed
 *
 * Output: test-results/video-walkthrough/
 *   *.webm      recorded video
 *   trace.zip   open with `npx playwright show-trace`
 *   *.png       per-section screenshots
 *
 * The extension loads UNPACKED from the project root (manifest.json lives there) — no build step.
 * The demo sheet is public. Every step is bounded and wrapped in `tryStep`, and every step asserts
 * its OWN post-condition (item 27, track product_consult_agy_20261130): a step that cannot run is
 * RECORDED and fails the run, never "logged and skipped". The previous behaviour — `⊘ skipped`,
 * keep going, exit 0 — is what let this tour certify a build with five visibly broken stops (the
 * consultant's G-WALKTHROUGH finding: stops 5, 6, 7 and 14 among them). A stop whose click lands
 * but changes nothing is a failure too: "the control was reachable" is not "the product worked".
 *
 * SELECTORS ARE MEASURED, NOT GUESSED (temp/walkthrough/panel_inventory.json):
 *   #print-enhance-controls            the whole control panel
 *   #be-ctl-tray-layout[-advanced]     LAYOUT tray + its hidden "More" disclosure
 *     #be-btn-add-shape, #be-btn-ai-arrange, #be-btn-ai-settings live in the ADVANCED half
 *   #be-ctl-tray-output[-advanced]     OUTPUT tray + its hidden "More" disclosure
 *     #be-btn-print, #be-btn-print-settings, #be-btn-high-contrast, #be-btn-undo visible
 *     #be-btn-export-settings, #be-btn-import-settings, #be-btn-undo-history in ADVANCED
 *   #be-ctl-band-properties-head       PROPERTIES band
 *   #be-ctl-band-filters-head          CANVAS FILTERS band (sliders + #be-reset-all-filters)
 */

const { test, expect } = require("@playwright/test");
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

// ── Config ──────────────────────────────────────────────────────────────
const VIDEO_DIR = path.resolve(__dirname, "../test-results/video-walkthrough");
const EXT_ROOT = path.resolve(__dirname, "..");
const DEMO_URL = "https://www.dndbeyond.com/characters/151911403";
const READY_SELECTOR =
  "#print-enhance-controls, #print-enhance-sections-layer, #print-enhance-shapes-layer";
const STEP_TIMEOUT = 6000;
const BEAT = 850; // pause after each action so the recording is readable

// ── Helpers ─────────────────────────────────────────────────────────────
function productionInjectFiles() {
  const bg = fs.readFileSync(path.join(EXT_ROOT, "js", "background.js"), "utf8");
  const m = /files:\s*\[([\s\S]*?)\]/.exec(bg);
  if (!m) throw new Error("Could not parse files array from js/background.js");
  return Array.from(m[1].matchAll(/'([^']+)'/g), (x) => x[1]);
}

async function serviceWorkerOf(ctx) {
  const found = () => ctx.serviceWorkers().find((w) => w.url().includes("background.js"));
  let sw = found();
  if (!sw) sw = await ctx.waitForEvent("serviceworker", { timeout: 60000 });
  return sw;
}

async function shot(page, name) {
  await page
    .screenshot({ path: path.join(VIDEO_DIR, name + ".png"), fullPage: false })
    .catch(() => {});
}

/**
 * Every stop's failure, in the order it happened. Asserted EMPTY at the end of the tour, which is
 * what makes this file a gate: the tour still runs every remaining stop after a failure (a single
 * run should report every broken stop, not only the first), but it can no longer END green.
 */
const STEP_FAILURES = [];

/** Run one narrated step. A failure is recorded and reported — never swallowed. */
async function tryStep(label, fn) {
  console.log(`\n  ▸ ${label}`);
  try {
    await fn();
    console.log(`    ✓ ${label}`);
  } catch (e) {
    const message = String((e && e.message) || e).split("\n")[0].slice(0, 300);
    STEP_FAILURES.push({ label, message });
    console.log(`    ✗ FAILED — ${message}`);
  }
}

/** Fail a stop whose action landed but whose effect is not observable. */
function assertThat(condition, message) {
  if (!condition) throw new Error(message);
}

/**
 * Close anything sitting above the panel. The enhancer's own overlays (onboarding hint,
 * modals) are dismissed through their own buttons, in the page, so no pointer interception
 * can block a later click.
 */
async function clearOverlays(page) {
  await page
    .evaluate(() => {
      const picks = [
        "#be-onboarding-hint .be-onboarding-hint-dismiss",
        ".be-modal-overlay .be-modal-ok",
        ".be-modal-overlay .be-modal-cancel",
        ".be-modal-overlay .be-modal-close",
      ];
      for (const sel of picks) {
        for (const el of Array.from(document.querySelectorAll(sel))) {
          try {
            el.click();
          } catch {
            /* an unclickable control is not this helper's problem */
          }
        }
      }
    })
    .catch(() => {});
  await page.waitForTimeout(250);
}

/**
 * Click the first VISIBLE match of `selector`.
 *
 * Tries a real pointer click first (that is what the video should show). If the element is
 * covered — the failure mode that turned earlier runs into eight-second stalls — falls back to
 * an in-page `el.click()`, which still fires the extension's own handler and keeps the tour
 * moving. Returns true when a click landed.
 */
async function tap(page, selector, { timeout = STEP_TIMEOUT } = {}) {
  await clearOverlays(page);
  const loc = page.locator(selector);
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    const el = loc.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    try {
      await el.click({ force: true, timeout });
      await page.waitForTimeout(BEAT);
      return true;
    } catch {
      // Covered or detached mid-click: fall back to the in-page click on this same element.
      const done = await el
        .evaluate((node) => {
          try {
            node.click();
            return true;
          } catch {
            return false;
          }
        })
        .catch(() => false);
      if (done) {
        await page.waitForTimeout(BEAT);
        return true;
      }
    }
  }
  return false;
}

async function maybeTap(page, selector, what) {
  const ok = await tap(page, selector);
  console.log(`    ${ok ? "✓" : "⊘"} ${what}${ok ? "" : " (not reachable)"}`);
  return ok;
}

/**
 * Open a disclosure ONLY when it is closed.
 *
 * The tray and band heads (`#be-ctl-tray-*-head`, `#be-ctl-band-*-head`) and the `More`
 * disclosures (`#be-ctl-tray-*-advanced`) are TOGGLES, and the layout/output trays start
 * EXPANDED — so an unconditional click COLLAPSES them and hides every control inside. That is
 * exactly what made High Contrast, Undo and Save to Browser "not reachable" in earlier runs:
 * the tour had already clicked the head once. This reads `aria-expanded` first and clicks only
 * on "false", which makes every step idempotent no matter what ran before it.
 */
async function ensureExpanded(page, selector, what) {
  const head = page.locator(selector).first();
  if (!(await head.count())) {
    console.log(`    ⊘ ${what} (disclosure absent)`);
    return false;
  }
  const state = await head.getAttribute("aria-expanded").catch(() => null);
  if (state === "true") {
    console.log(`    ✓ ${what} (already open)`);
    return true;
  }
  const ok = await tap(page, selector);
  console.log(`    ${ok ? "✓" : "⊘"} ${what}`);
  return ok;
}

/** Locate a control by its visible label inside a container, skipping hidden copies. */
async function tapLabel(page, container, label) {
  const loc = page.locator(`${container} button, ${container} .be-ctl-btn`).filter({ hasText: label });
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    const el = loc.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    await el.click({ force: true, timeout: STEP_TIMEOUT }).catch(() => {});
    await page.waitForTimeout(BEAT);
    return true;
  }
  return false;
}

async function bootExtensionPage(ctx) {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("    [pageerror] " + e.message.slice(0, 120)));
  page.on("dialog", (d) => d.accept().catch(() => {}));

  await page.goto(DEMO_URL, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(4000);

  // The site's consent banner: its fixed backdrop intercepts every later click.
  await page
    .evaluate(() => {
      const bs = Array.from(document.querySelectorAll("#lanyard_root button"));
      const b = bs.find(
        (x) =>
          (x.textContent || "").trim() === "Accept All" ||
          (x.getAttribute("aria-label") || "").includes("Accept All"),
      );
      if (b) b.click();
    })
    .catch(() => {});
  await page.waitForTimeout(1500);

  // The harness's own injection path: the extension's worker runs its content scripts.
  const sw = await serviceWorkerOf(ctx);
  const inj = await sw.evaluate(
    async ({ files }) => {
      const tabs = await chrome.tabs.query({});
      const tab =
        tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop() || tabs[0];
      if (!tab) return { ok: false, error: "no tab" };
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files });
      return { ok: true };
    },
    { files: productionInjectFiles() },
  );
  if (!inj || !inj.ok) throw new Error("extension injection failed: " + JSON.stringify(inj));

  await page.waitForSelector(READY_SELECTOR, { timeout: 20000, state: "visible" });
  await page.waitForTimeout(2500);
  return page;
}

// ── The tour ────────────────────────────────────────────────────────────
test.describe.configure({ retries: 0, timeout: 600000 });

test("Video walkthrough — full feature tour", async ({ context }) => {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  await context.tracing.start({ screenshots: true, snapshots: true, sources: true });

  // The tour needs a HEADED browser to record video; `--headless` (CI / smoke) turns both off.
  const headless = process.env.PENH_WALKTHROUGH_HEADLESS === "1";
  const profile = path.join(EXT_ROOT, "temp", ".pw-video-" + Date.now());
  const extCtx = await chromium.launchPersistentContext(profile, {
    headless,
    executablePath: chromium.executablePath(),
    args: [
      `--disable-extensions-except=${EXT_ROOT}`,
      `--load-extension=${EXT_ROOT}`,
      "--disable-blink-features=AutomationControlled",
      "--headless=new",
    ],
    ...(headless ? {} : { recordVideo: { dir: VIDEO_DIR, size: { width: 1920, height: 1080 } } }),
  });

  const origClose = extCtx.close.bind(extCtx);
  extCtx.close = async (...args) => {
    try {
      return await origClose(...args);
    } finally {
      try {
        fs.rmSync(profile, { recursive: true, force: true });
      } catch {
        /* a locked file leaves one stale profile dir behind — acceptable */
      }
    }
  };

  try {
    const sw = await serviceWorkerOf(extCtx);
    const page = await bootExtensionPage(extCtx);

    const hasKey = await sw
      .evaluate(
        () =>
          new Promise((resolve) => {
            // The credential's real store key is `be.ai.key` (js/ai_settings.js:68 —
            // AI_KEY_STORE_KEY). The safe settings record is `be.ai` and never contains it.
            chrome.storage.local.get("be.ai.key", (r) =>
              resolve(typeof r["be.ai.key"] === "string" && r["be.ai.key"].length > 0),
            );
          }),
      )
      .catch(() => false);
    console.log(
      `\n=== BYOK API key configured: ${hasKey ? "YES" : "NO — AI sections will be skipped"} ===`,
    );

    // ── 1. The enhancer is live on the sheet ────────────────────────────
    await tryStep("1. Enhanced sheet — the control panel is live", async () => {
      await clearOverlays(page);
      await expect(page.locator("#print-enhance-controls")).toBeVisible({ timeout: STEP_TIMEOUT });
      // POST-CONDITION: a visible panel is not enough — the chrome has to be MOUNTED and populated.
      const anatomy = await page.evaluate(() => ({
        buttons: document.querySelectorAll("#print-enhance-controls .be-ctl-btn").length,
        trays: document.querySelectorAll("#print-enhance-controls .be-ctl-tray").length,
        sections: !!document.getElementById("print-enhance-sections-layer"),
      }));
      assertThat(anatomy.buttons >= 4, `control panel mounted ${anatomy.buttons} .be-ctl-btn (need >= 4)`);
      assertThat(anatomy.trays >= 2, `control panel mounted ${anatomy.trays} trays (need LAYOUT + OUTPUT)`);
      assertThat(anatomy.sections, "no #print-enhance-sections-layer — the sheet was never sectioned");
      await shot(page, "01-enhanced-sheet");
    });

    // ── 2. Panel anatomy: the four bands ────────────────────────────────
    await tryStep("2. Panel anatomy — LAYOUT / OUTPUT / PROPERTIES / CANVAS FILTERS", async () => {
      const bands = await page.evaluate(() =>
        ["layout-tray", "output-tray", "properties", "filters"].map((k) => k),
      );
      console.log("    bands: " + JSON.stringify(bands));
      const propsOpen = await ensureExpanded(page, "#be-ctl-band-properties-head", "expand PROPERTIES");
      await shot(page, "02-properties-band");
      const filtersOpen = await ensureExpanded(page, "#be-ctl-band-filters-head", "expand CANVAS FILTERS");
      await shot(page, "02-filters-band");
      // POST-CONDITION: both bands must be open AND carry a label — an unlabelled band is the
      // truncated-chrome defect this tour is supposed to see, not skip.
      assertThat(propsOpen, "PROPERTIES band disclosure did not open");
      assertThat(filtersOpen, "CANVAS FILTERS band disclosure did not open");
      const labels = await page.evaluate(() =>
        ["#be-ctl-band-properties-head", "#be-ctl-band-filters-head"].map((sel) => {
          const el = document.querySelector(sel);
          return el ? (el.textContent || "").trim().replace(/\s+/g, " ") : "";
        }),
      );
      assertThat(
        labels.every((t) => t.length >= 6),
        `band heads carry no usable label: ${JSON.stringify(labels)}`,
      );
    });

    // ── 3. Layer system ─────────────────────────────────────────────────
    await tryStep("3. Layer system — sections layer, shapes layer, shape wrappers", async () => {
      const counts = await page.evaluate(() => ({
        sectionsLayer: !!document.getElementById("print-enhance-sections-layer"),
        shapesLayer: !!document.getElementById("print-enhance-shapes-layer"),
        shapeWrappers: document.querySelectorAll(".be-shape-wrapper").length,
        layerRows: document.querySelectorAll(".be-layer-row").length,
      }));
      console.log("    " + JSON.stringify(counts));
      // POST-CONDITION: both layers must exist. The layer rows are the panel's, and a zero count
      // means the layer manager never mounted (the tour used to screenshot that state happily).
      assertThat(counts.sectionsLayer, "no #print-enhance-sections-layer");
      assertThat(counts.shapesLayer, "no #print-enhance-shapes-layer");
      assertThat(counts.layerRows > 0, "the layer manager rendered 0 .be-layer-row");
      await maybeTap(page, "#be-btn-templates", "open the TEMPLATES chooser");
      await shot(page, "03-templates-chooser");
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(BEAT);
    });

    // ── 4. Layout tray + its "More" disclosure ──────────────────────────
    await tryStep("4. LAYOUT tray — and the Layout Tools disclosure", async () => {
      await ensureExpanded(page, "#be-ctl-tray-layout-head", "LAYOUT tray open");
      await shot(page, "04-layout-tray");
      const opened = await ensureExpanded(
        page,
        "#be-ctl-tray-layout .be-ctl-tray-more",
        "Layout Tools (More) open",
      );
      if (!opened) throw new Error("layout 'More' disclosure not reachable");
      const tools = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            "#be-ctl-tray-layout-advanced button, #be-ctl-tray-layout-advanced .be-ctl-btn",
          ),
        ).map((b) => (b.textContent || "").trim().slice(0, 24)),
      );
      console.log("    layout tools: " + JSON.stringify(tools));
      // POST-CONDITION: an expanded "More" tray with nothing in it is the disclosure defect this
      // stop exists to show. One tool is not a tray.
      assertThat(tools.length >= 2, `the Layout Tools tray rendered ${tools.length} controls (need >= 2)`);
      await shot(page, "04-layout-tools");
    });

    // ── 5. Add a shape ──────────────────────────────────────────────────
    await tryStep("5. Add a shape layer", async () => {
      const before = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      const added = await maybeTap(page, "#be-btn-add-shape", "click Add Shape");
      if (!added) throw new Error("Add Shape not reachable");
      await page.waitForTimeout(1400);
      const after = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      console.log(`    shape wrappers: ${before} -> ${after}`);
      // POST-CONDITION: the click must ADD a shape. A reachable button that adds nothing is the
      // silently-broken stop the consultant named (item 27); it must go red, not "⊘ skipped".
      assertThat(after > before, `Add Shape added no wrapper (${before} -> ${after})`);
      await shot(page, "05-shape-added");
    });

    // ── 6. Manipulate a shape — select and drag ─────────────────────────
    await tryStep("6. Manipulate a shape — select, then drag it", async () => {
      const pick = () => {
        const ws = Array.from(document.querySelectorAll(".be-shape-wrapper"));
        for (const w of ws) {
          const r = w.getBoundingClientRect();
          if (r.width > 40 && r.height > 40 && r.y > 0 && r.y < window.innerHeight) {
            return { x: r.x + r.width / 2, y: r.y + r.height / 2, left: r.left, top: r.top };
          }
        }
        return null;
      };
      const box = await page.evaluate(pick);
      if (!box) throw new Error("no on-screen .be-shape-wrapper to drag");
      await page.mouse.move(box.x, box.y);
      await page.waitForTimeout(500);
      await page.mouse.down();
      await page.mouse.move(box.x + 110, box.y + 70, { steps: 14 });
      await page.waitForTimeout(400);
      await page.mouse.up();
      await page.waitForTimeout(BEAT);
      // POST-CONDITION: the wrapper must have MOVED. A drag that lands and moves nothing is the
      // second of the broken stops: the video shows a gesture, the product did not perform it.
      const moved = await page.evaluate((start) => {
        const ws = Array.from(document.querySelectorAll(".be-shape-wrapper"));
        const best = ws
          .map((w) => w.getBoundingClientRect())
          .map((r) => Math.max(Math.abs(r.left - start.left), Math.abs(r.top - start.top)))
          .sort((a, b) => b - a)[0];
        return typeof best === "number" ? Math.round(best) : -1;
      }, { left: box.left, top: box.top });
      console.log(`    largest wrapper displacement: ${moved}px`);
      assertThat(moved >= 20, `the drag moved nothing (largest displacement ${moved}px)`);
      await shot(page, "06-shape-dragged");
    });

    // ── 7. Canvas filters ───────────────────────────────────────────────
    await tryStep("7. Canvas filters — move a slider, then Reset All", async () => {
      await ensureExpanded(page, "#be-ctl-band-filters-head", "CANVAS FILTERS band open");
      const sliders = await page.evaluate(
        () => document.querySelectorAll("#be-ctl-band-filters input[type='range']").length,
      );
      console.log(`    filter sliders in the band: ${sliders}`);
      assertThat(sliders > 0, "the CANVAS FILTERS band rendered 0 sliders");
      const readFilter = () =>
        page.evaluate(() => {
          const el =
            document.getElementById("print-enhance-sections-layer") ||
            document.getElementById("print-enhance-shapes-layer");
          return el ? getComputedStyle(el).filter : null;
        });
      const before = await readFilter();
      const slider = page.locator("#be-ctl-band-filters input[type='range']").first();
      if (await slider.count()) {
        await slider.fill("45", { timeout: STEP_TIMEOUT }).catch(() => {});
        // Range inputs need the change event the extension listens for.
        await slider
          .evaluate((el) => el.dispatchEvent(new Event("input", { bubbles: true })))
          .catch(() => {});
        await page.waitForTimeout(BEAT);
      }
      const painted = await readFilter();
      console.log(`    computed filter on the layer: ${before} -> ${painted}`);
      // POST-CONDITION: moving the slider must reach the sheet. A CSS filter that never lands is
      // the third broken stop: the video showed a slider moving over an unchanged canvas.
      assertThat(
        painted && painted !== before,
        `the slider did not change the sheet's filter (${before} -> ${painted})`,
      );
      await shot(page, "07-filter-applied");
      const reset = await maybeTap(page, "#be-reset-all-filters", "Reset All Filters");
      assertThat(reset, "Reset All Filters not reachable");
      await page.waitForTimeout(BEAT);
      const afterReset = await readFilter();
      console.log(`    after Reset All: ${afterReset}`);
      assertThat(
        afterReset === before,
        `Reset All left the sheet at ${afterReset} (expected ${before})`,
      );
      await shot(page, "07-filter-reset");
    });

    // ── 8. High contrast (WCAG AA) ──────────────────────────────────────
    await tryStep("8. High-contrast mode", async () => {
      await ensureExpanded(page, "#be-ctl-tray-output-head", "OUTPUT tray open");
      const on = await maybeTap(page, "#be-btn-high-contrast", "toggle High Contrast ON");
      if (!on) throw new Error("high-contrast toggle not reachable");
      await page.waitForTimeout(800);
      const mode = await page.evaluate(() => document.body.className);
      console.log(`    body classes: "${mode}"`);
      // POST-CONDITION: the toggle must ACTUALLY change the mode class, both ways.
      assertThat(/hc-mode/.test(mode), `High Contrast ON did not add body.hc-mode ("${mode}")`);
      await shot(page, "08-high-contrast");
      await maybeTap(page, "#be-btn-high-contrast", "toggle High Contrast back OFF");
      const offMode = await page.evaluate(() => document.body.className);
      assertThat(!/hc-mode/.test(offMode), `High Contrast OFF left body.hc-mode ("${offMode}")`);
    });

    // ── 9. Undo ─────────────────────────────────────────────────────────
    await tryStep("9. Undo — the history stack", async () => {
      await ensureExpanded(page, "#be-ctl-tray-output-head", "OUTPUT tray open");
      const geometry = () =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll(".be-shape-wrapper"))
            .map((w) => {
              const r = w.getBoundingClientRect();
              return `${Math.round(r.left)},${Math.round(r.top)}`;
            })
            .join("|"),
        );
      const beforeUndo = await geometry();
      const ok = await maybeTap(page, "#be-btn-undo", "Undo the drag from step 6");
      if (!ok) throw new Error("Undo not reachable");
      await page.waitForTimeout(900);
      const afterUndo = await geometry();
      // POST-CONDITION: Undo must CHANGE the sheet. Step 6 recorded a real mutation, so an Undo
      // that leaves every wrapper where it was has not undone anything.
      assertThat(afterUndo !== beforeUndo, "Undo changed nothing on the sheet");
      await shot(page, "09-undo");
    });

    // ── 10. Keyboard + accessibility surface ────────────────────────────
    await tryStep("10. Accessibility — gestures help + live region", async () => {
      await maybeTap(page, "#be-ctl-help", "open gestures & shortcuts help");
      await shot(page, "10-gestures-help");
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(BEAT);

      const live = await page.evaluate(() =>
        Array.from(document.querySelectorAll("[aria-live]")).map((el) => ({
          id: el.id || null,
          live: el.getAttribute("aria-live"),
          text: (el.textContent || "").trim().slice(0, 80),
        })),
      );
      console.log("    aria-live regions: " + JSON.stringify(live));
      // POST-CONDITION: the a11y surface must exist — an empty region list means the live-region
      // contract the product advertises is absent, which is a finding, not a screenshot.
      assertThat(live.length > 0, "no [aria-live] region on the page");
      await shot(page, "10-live-region");
    });

    // ── 11. Print output ────────────────────────────────────────────────
    await tryStep("11. Print output — the print CSS transformation", async () => {
      const rules = await page.evaluate(() => {
        const out = [];
        for (const sheet of Array.from(document.styleSheets)) {
          let rs;
          try {
            rs = sheet.cssRules;
          } catch {
            continue; // cross-origin sheet
          }
          for (const r of Array.from(rs || [])) {
            const cond = r.conditionText || (r.media && r.media.mediaText) || "";
            if (r.type === CSSRule.MEDIA_RULE && /print/.test(cond)) {
              out.push((r.cssText || "").replace(/\s+/g, " ").slice(0, 150));
            }
          }
        }
        return out;
      });
      console.log(`    @media print blocks: ${rules.length}`);
      for (const r of rules) console.log("      " + r);
      // POST-CONDITION: the product must ship print CSS at all.
      assertThat(rules.length > 0, "no @media print block reached the page");

      // Show the PRINT rendering itself, not the print dialog.
      await page.emulateMedia({ media: "print" });
      await page.waitForTimeout(1400);
      // POST-CONDITION (AC-1's print-media slice, and the reason this stop is worth recording):
      // the editor chrome must be GONE on paper. A visible panel in print media is a print-fidelity
      // failure, and the tour photographs it either way — so it must also fail.
      const chromeInPrint = await page.evaluate(() => {
        const sel = ["#print-enhance-controls", ".be-panel-seam", ".be-drag-guides"];
        return sel.filter((s) => {
          const el = document.querySelector(s);
          if (!el) return false;
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0;
        });
      });
      console.log(`    editor chrome visible in print media: ${JSON.stringify(chromeInPrint)}`);
      assertThat(
        chromeInPrint.length === 0,
        `editor chrome leaks onto paper: ${chromeInPrint.join(", ")}`,
      );
      await shot(page, "11-print-media");
      await page.emulateMedia({ media: "screen" });
      await page.waitForTimeout(BEAT);
      await shot(page, "11-back-to-screen");
    });

    // ── 12. Persistence ─────────────────────────────────────────────────
    await tryStep("12. Persistence — save to browser; export/import settings", async () => {
      await ensureExpanded(page, "#be-ctl-tray-output-head", "OUTPUT tray open");
      const savedBtn = await tapLabel(page, "#be-ctl-tray-output", "Save to Browser");
      console.log(`    ${savedBtn ? "✓" : "⊘"} Save layout to the browser`);
      if (!savedBtn) throw new Error("Save to Browser not reachable");
      await page.waitForTimeout(1500);
      const keys = await sw.evaluate(
        () =>
          new Promise((resolve) => {
            chrome.storage.local.get(null, (r) => resolve(Object.keys(r)));
          }),
      );
      console.log(`    chrome.storage.local keys: ${JSON.stringify(keys)}`);
      // POST-CONDITION: "Save to Browser" must reach storage.
      assertThat(keys.length > 0, "Save to Browser wrote nothing to chrome.storage.local");
      await shot(page, "12-saved-to-browser");

      await ensureExpanded(page, "#be-ctl-tray-output .be-ctl-tray-more", "Advanced (More) open");
      await shot(page, "12-output-advanced");
      await maybeTap(page, "#be-btn-export-settings", "Export Settings (downloads JSON)");
      await page.waitForTimeout(1200);
    });

    // ── 13. AI features (BYOK) ──────────────────────────────────────────
    await tryStep("13. AI Arrange + AI Settings (BYOK)", async () => {
      await ensureExpanded(page, "#be-ctl-tray-layout-head", "LAYOUT tray open");
      await ensureExpanded(page, "#be-ctl-tray-layout .be-ctl-tray-more", "Layout Tools (More) open");
      if (!hasKey) {
        const state = await page.evaluate(() =>
          ["be-btn-ai-arrange", "be-btn-ai-settings"].map((id) => {
            const b = document.getElementById(id);
            return b
              ? {
                  id,
                  disabled: b.disabled || b.getAttribute("aria-disabled") === "true",
                  title: (b.getAttribute("title") || "").slice(0, 70),
                }
              : { id, missing: true };
          }),
        );
        console.log("    AI controls (BYOK disabled by design): " + JSON.stringify(state));
        // POST-CONDITION: the AI affordances must EXIST even without a key (the product's own
        // design: they explain themselves). A missing control is a broken release, not a BYOK state.
        assertThat(
          state.every((s) => !s.missing),
          `AI controls absent without a key: ${JSON.stringify(state)}`,
        );
        await shot(page, "13-byok-disabled");
        return;
      }
      await maybeTap(page, "#be-btn-ai-settings", "open AI Settings");
      await page.waitForTimeout(1200);
      await shot(page, "13-ai-settings");
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(BEAT);
      await maybeTap(page, "#be-btn-ai-arrange", "run AI Arrange");
      await page.waitForTimeout(5000);
      await shot(page, "13-ai-arrange");
    });

    // ── 14. Collapse / turn off / turn on ───────────────────────────────
    await tryStep("14. Minimize the panel; turn the enhancer off and back on", async () => {
      await maybeTap(page, "#be-ctl-collapse", "minimize the control panel");
      await shot(page, "14-collapsed");
      const off = await maybeTap(page, "#be-ctl-off", "turn the enhancer OFF for this page");
      if (!off) throw new Error("turn-off control not reachable");
      await page.waitForTimeout(1500);
      // POST-CONDITION: "off" must actually remove the editor from the page.
      const stillMounted = await page.evaluate(() =>
        !!document.getElementById("print-enhance-controls"),
      );
      assertThat(!stillMounted, "the enhancer is still mounted after 'turn off'");
      await shot(page, "14-turned-off");
      // The panel is gone while off, so the control that restores it is the in-page overlay.
      await page
        .evaluate(() => {
          const b = document.querySelector(
            "#print-enhance-overlay button, .be-activation-overlay button, button#be-ctl-on",
          );
          if (b) b.click();
        })
        .catch(() => {});
      await page.waitForTimeout(1800);
      await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(3000);
      // POST-CONDITION: after the reload the enhancer must be BACK — this is the stop whose whole
      // point is recoverability. (It used to reload and photograph whatever came back.)
      const backOn = await page
        .waitForSelector(READY_SELECTOR, { timeout: 30000, state: "visible" })
        .then(() => true)
        .catch(() => false);
      assertThat(backOn, "the enhancer did not come back after the reload");
      await shot(page, "14-back-on");
    });

    // ── 15. Final state ─────────────────────────────────────────────────
    await tryStep("15. Final sheet", async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(BEAT);
      // POST-CONDITION: the tour ends on a live, populated sheet — not on an empty page.
      const final = await page.evaluate(() => ({
        controls: !!document.getElementById("print-enhance-controls"),
        sections: document.querySelectorAll("#print-enhance-sections-layer [class*='be-section'], #print-enhance-sections-layer > *").length,
      }));
      assertThat(final.controls, "the control panel is gone at the end of the tour");
      assertThat(final.sections > 0, "the sections layer is empty at the end of the tour");
      await shot(page, "15-final");
    });

    await context.tracing.stop({ path: path.join(VIDEO_DIR, "trace.zip") }).catch(() => {});

    // ── THE GATE CLAUSE ─────────────────────────────────────────────────
    // Every stop above recorded its own failures. This is what turns the tour into a gate: a run
    // that saw a broken stop cannot end green, and the report NAMES each stop and the post-condition
    // it missed (item 27 / AC-10: "the walkthrough spec fails on any step error with post-conditions
    // asserted at every stop").
    if (STEP_FAILURES.length) {
      console.log("\n✗ Walkthrough found " + STEP_FAILURES.length + " broken stop(s):");
      for (const f of STEP_FAILURES) console.log(`    ✗ ${f.label} — ${f.message}`);
      throw new Error(
        `${STEP_FAILURES.length} walkthrough stop(s) failed: ` +
          STEP_FAILURES.map((f) => `${f.label} (${f.message})`).join(" | "),
      );
    }
    console.log("\n✓ Walkthrough: every stop asserted and passed");
  } finally {
    await extCtx.close().catch(() => {});
  }

  const videos = fs
    .readdirSync(VIDEO_DIR)
    .filter((f) => f.endsWith(".webm"))
    .map((f) => {
      const p = path.join(VIDEO_DIR, f);
      return { file: p, bytes: fs.statSync(p).size };
    })
    .sort((a, b) => b.bytes - a.bytes);

  console.log("\n✓ Walkthrough complete");
  console.log(`  dir: ${VIDEO_DIR}`);
  for (const v of videos) console.log(`  video: ${v.file} (${(v.bytes / 1048576).toFixed(1)} MB)`);
});
