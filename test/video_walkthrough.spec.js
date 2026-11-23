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
 * The demo sheet is public. Every step is bounded and wrapped in `tryStep`: a section that cannot
 * run is logged and skipped, never allowed to stall the tour.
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

/** Run one narrated step; a failure is logged and skipped, never fatal. */
async function tryStep(label, fn) {
  console.log(`\n  ▸ ${label}`);
  try {
    await fn();
    console.log(`    ✓ ${label}`);
  } catch (e) {
    console.log(`    ⊘ skipped — ${String(e.message || e).split("\n")[0].slice(0, 150)}`);
  }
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
      await shot(page, "01-enhanced-sheet");
    });

    // ── 2. Panel anatomy: the four bands ────────────────────────────────
    await tryStep("2. Panel anatomy — LAYOUT / OUTPUT / PROPERTIES / CANVAS FILTERS", async () => {
      const bands = await page.evaluate(() =>
        ["layout-tray", "output-tray", "properties", "filters"].map((k) => k),
      );
      console.log("    bands: " + JSON.stringify(bands));
      await maybeTap(page, "#be-ctl-band-properties-head", "expand PROPERTIES");
      await shot(page, "02-properties-band");
      await maybeTap(page, "#be-ctl-band-filters-head", "expand CANVAS FILTERS");
      await shot(page, "02-filters-band");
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
      await shot(page, "04-layout-tools");
    });

    // ── 5. Add a shape ──────────────────────────────────────────────────
    await tryStep("5. Add a shape layer", async () => {
      const added = await maybeTap(page, "#be-btn-add-shape", "click Add Shape");
      if (!added) throw new Error("Add Shape not reachable");
      await page.waitForTimeout(1400);
      const after = await page.evaluate(
        () => document.querySelectorAll(".be-shape-wrapper").length,
      );
      console.log(`    shape wrappers now: ${after}`);
      await shot(page, "05-shape-added");
    });

    // ── 6. Manipulate a shape — select and drag ─────────────────────────
    await tryStep("6. Manipulate a shape — select, then drag it", async () => {
      const box = await page.evaluate(() => {
        const ws = Array.from(document.querySelectorAll(".be-shape-wrapper"));
        for (const w of ws) {
          const r = w.getBoundingClientRect();
          if (r.width > 40 && r.height > 40 && r.y > 0 && r.y < window.innerHeight) {
            return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
          }
        }
        return null;
      });
      if (!box) throw new Error("no on-screen .be-shape-wrapper to drag");
      await page.mouse.move(box.x, box.y);
      await page.waitForTimeout(500);
      await page.mouse.down();
      await page.mouse.move(box.x + 110, box.y + 70, { steps: 14 });
      await page.waitForTimeout(400);
      await page.mouse.up();
      await page.waitForTimeout(BEAT);
      await shot(page, "06-shape-dragged");
    });

    // ── 7. Canvas filters ───────────────────────────────────────────────
    await tryStep("7. Canvas filters — move a slider, then Reset All", async () => {
      await ensureExpanded(page, "#be-ctl-band-filters-head", "CANVAS FILTERS band open");
      const sliders = await page.evaluate(
        () => document.querySelectorAll("#be-ctl-band-filters input[type='range']").length,
      );
      console.log(`    filter sliders in the band: ${sliders}`);
      const slider = page.locator("#be-ctl-band-filters input[type='range']").first();
      if (await slider.count()) {
        await slider.fill("45", { timeout: STEP_TIMEOUT }).catch(() => {});
        // Range inputs need the change event the extension listens for.
        await slider
          .evaluate((el) => el.dispatchEvent(new Event("input", { bubbles: true })))
          .catch(() => {});
        await page.waitForTimeout(BEAT);
      }
      const painted = await page.evaluate(() => {
        const el =
          document.getElementById("print-enhance-sections-layer") ||
          document.getElementById("print-enhance-shapes-layer");
        return el ? getComputedStyle(el).filter : null;
      });
      console.log(`    computed filter on the layer: ${painted}`);
      await shot(page, "07-filter-applied");
      await maybeTap(page, "#be-reset-all-filters", "Reset All Filters");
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
      await shot(page, "08-high-contrast");
      await maybeTap(page, "#be-btn-high-contrast", "toggle High Contrast back OFF");
    });

    // ── 9. Undo ─────────────────────────────────────────────────────────
    await tryStep("9. Undo — the history stack", async () => {
      await ensureExpanded(page, "#be-ctl-tray-output-head", "OUTPUT tray open");
      const ok = await maybeTap(page, "#be-btn-undo", "Undo the drag from step 6");
      if (!ok) throw new Error("Undo not reachable");
      await page.waitForTimeout(900);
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

      // Show the PRINT rendering itself, not the print dialog.
      await page.emulateMedia({ media: "print" });
      await page.waitForTimeout(1400);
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
      await shot(page, "14-back-on");
    });

    // ── 15. Final state ─────────────────────────────────────────────────
    await tryStep("15. Final sheet", async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(BEAT);
      await shot(page, "15-final");
    });

    await context.tracing.stop({ path: path.join(VIDEO_DIR, "trace.zip") }).catch(() => {});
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
