/**
 * BEYOND-26 closure camera — the SPELLS tab, its rows and the Details affordance, ON CAMERA.
 *
 * The card's second criterion: *"Closure evidence is attached to the issue (screenshot, e2e result,
 * or build artifact) demonstrating the new affordance."* The absence that filed BEYOND-26 was priced
 * from VIDEO PIXELS by a vision seat, so the closure has to be re-priceable the same way: three
 * frames that a camera can see, plus the numbers behind them.
 *
 *   1. `be26-01-host-tab-no-rows.png`     — the host sheet BEFORE injection: the SPELLS tab exists,
 *                                           nothing of the spell surface is rendered (the absence,
 *                                           reproduced in-product).
 *   2. `be26-02-spells-rows-details-armed.png` — after the extension boots: the SPELLS view is open,
 *                                           its rows are visible and the hovered row's "Details"
 *                                           button is on screen WITH the cursor on it.
 *   3. `be26-03-details-open.png`          — after a real mouse click: the floating spell detail
 *                                           section, titled with the spell's name.
 *   4. `be26-measurements.json`            — the measured numbers behind those three frames.
 *
 * Artifacts land in THIS TRACK's folder, not `vendor/docs/`: `git ls-files vendor` is 0 in this repo
 * (`vendor/` is gitignored), so evidence parked there would live only on disk — the BEYOND-7 class.
 * Deliberation B1 (`deliberation/candidates.md`). Precedent for in-track pixels:
 * `conductor/archive/activation-overlay-be18/artifacts/`.
 *
 * Run: SPELL_SHOTS=1 npx mocha test/browser_e2e/beyond26_spells_details_capture.spec.js --timeout 900000
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const {
  DEMO_URL,
  READY_SELECTOR,
  FILES,
  launchExtensionContext,
  serviceWorkerOf,
} = require("./_helpers.js");

const ENABLED = process.env.SPELL_SHOTS === "1";
const ARTIFACTS = path.resolve(
  __dirname,
  "..",
  "..",
  "conductor",
  "tracks",
  "beyond26_spells_ui",
  "artifacts",
);

const SHOT_MAX_BYTES = 600 * 1024;

const SURFACE_PROBE = () => {
  const vis = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return (
      r.width > 2 && r.height > 2 && s.display !== "none" && s.visibility !== "hidden"
    );
  };
  const rows = Array.from(document.querySelectorAll(".ct-spells-spell"));
  const btns = Array.from(document.querySelectorAll(".be-spell-details-button"));
  return {
    spellsTabCount: document.querySelectorAll('button[data-testid="SPELLS"]').length,
    rowTotal: rows.length,
    rowVisible: rows.filter(vis).length,
    detailsTotal: btns.length,
    detailsVisible: btns.filter(vis).length,
  };
};

/** Screenshot that stays under the repo's size budget: clip to `clip`, else the viewport. */
async function shot(page, file, clip) {
  const target = path.join(ARTIFACTS, file);
  await page.screenshot(clip ? { clip, path: target } : { path: target });
  const bytes = fs.statSync(target).size;
  assert.ok(
    bytes <= SHOT_MAX_BYTES,
    `${file} stayed under the artifact size budget (${bytes} bytes <= ${SHOT_MAX_BYTES})`,
  );
  return { file, bytes };
}

describe("BEYOND-26 closure camera — the SPELLS tab and Details on screen", function () {
  this.timeout(900000);

  let ctx;

  before(async function () {
    if (!ENABLED) this.skip();
    ctx = await launchExtensionContext();
    fs.mkdirSync(ARTIFACTS, { recursive: true });
  });
  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  it("captures the reproduced absence, the armed rows and the opened detail section", async function () {
    const page = await ctx.newPage();
    page.on("dialog", (d) => d.accept().catch(() => {}));
    try {
      await page.goto(DEMO_URL, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForTimeout(4000);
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
      await page
        .waitForSelector('button[data-testid="SPELLS"]', { timeout: 60000 })
        .catch(() => {});

      // FRAME 1 — the absence, on the live host sheet.
      const pre = await page.evaluate(SURFACE_PROBE);
      const tabClip = await page.evaluate(() => {
        const t = document.querySelector('button[data-testid="SPELLS"]');
        if (!t) return null;
        t.scrollIntoView({ block: "center" });
        const r = t.getBoundingClientRect();
        const pad = 200;
        const x = Math.max(0, Math.round(r.x - pad));
        const y = Math.max(0, Math.round(r.y - pad / 2));
        return { x, y, width: Math.round(r.width + pad * 2), height: Math.round(r.height + pad) };
      });
      const frame1 = await shot(page, "be26-01-host-tab-no-rows.png", tabClip || undefined);

      // Inject the production file list into THIS page — the harness's toolbar-click stand-in.
      const sw = await serviceWorkerOf(ctx);
      const inj = await sw.evaluate(
        async ({ files }) => {
          const tabs = await chrome.tabs.query({});
          const tab =
            tabs.filter((t) => t.url && t.url.includes("dndbeyond.com/characters/")).pop() ||
            tabs[0];
          if (!tab) return { ok: false, error: "no tab" };
          await chrome.scripting.executeScript({ target: { tabId: tab.id }, files });
          return { ok: true };
        },
        { files: FILES },
      );
      assert.ok(inj && inj.ok, "extension injection failed: " + JSON.stringify(inj));
      await page.waitForSelector(READY_SELECTOR, { timeout: 60000 });
      await page.waitForFunction(
        () => document.querySelectorAll(".be-more-options-button").length > 0,
        { timeout: 60000 },
      );
      await page.waitForTimeout(2500);

      const armed = await page.evaluate(SURFACE_PROBE);

      // Hover the first named row so the "Details" button is IN the pixels.
      const index = await page.evaluate(() => {
        const rows = Array.from(document.querySelectorAll(".ct-spells-spell"));
        return rows.findIndex((r) => {
          const l = r.querySelector(".ct-spells-spell__label");
          return !!l && (l.textContent || "").trim().length > 0;
        });
      });
      assert.ok(index >= 0, "a named spell row exists after boot");
      const row = page.locator(".ct-spells-spell").nth(index);
      await row.scrollIntoViewIfNeeded();
      await row.hover();
      await page.waitForTimeout(300);

      const hovered = await page.evaluate((i) => {
        const rows = Array.from(document.querySelectorAll(".ct-spells-spell"));
        const r = rows[i];
        const lbl = r.querySelector(".ct-spells-spell__label");
        const btn = r.querySelector(".be-spell-details-button");
        const rb = r.getBoundingClientRect();
        const bb = btn ? btn.getBoundingClientRect() : null;
        const vis = (el) => {
          if (!el) return false;
          const q = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return q.width > 2 && q.height > 2 && s.display !== "none";
        };
        return {
          label: lbl ? (lbl.textContent || "").trim() : "",
          buttonVisible: vis(btn),
          buttonDisplay: btn ? getComputedStyle(btn).display : null,
          click: bb ? { cx: Math.round(bb.x + bb.width / 2), cy: Math.round(bb.y + bb.height / 2) } : null,
          clip: {
            x: Math.max(0, Math.round(rb.x - 40)),
            y: Math.max(0, Math.round(rb.y - 40)),
            width: Math.min(1400, Math.round(rb.width + 80)),
            height: Math.min(700, Math.round(rb.height + 80)),
          },
        };
      }, index);
      assert.ok(hovered.buttonVisible, "the hovered row shows its Details button on camera");

      // FRAME 2 — the SPELLS rows on screen, Details armed on the hovered row.
      const frame2 = await shot(page, "be26-02-spells-rows-details-armed.png", hovered.clip);

      // A real mouse click on the revealed button. Playwright hit-tests, so a click that something
      // else would swallow fails loudly; MEASURED 2026-11-08 raw page.mouse.click(cx, cy) did NOT
      // open the section, so element-level clicking is the honest user path here.
      await page
        .locator(".ct-spells-spell")
        .nth(index)
        .locator(".be-spell-details-button")
        .click({ timeout: 15000 });
      await page.waitForFunction(
        () => document.querySelectorAll(".be-spell-detail").length > 0,
        null,
        { timeout: 25000 },
      );
      await page.waitForTimeout(6000);

      const opened = await page.evaluate(() => {
        const sec = document.querySelector(".be-spell-detail");
        const wrapper = sec ? sec.closest(".be-section-wrapper") : null;
        const text = sec ? (sec.textContent || "").replace(/\s+/g, " ").trim() : "";
        const r = sec ? sec.getBoundingClientRect() : null;
        return {
          title: wrapper ? wrapper.dataset.title : null,
          bodyChars: text.length,
          spellText: /Level/.test(text) && /Range/.test(text),
          namedFailure: /is not in this character|No character is open|failed\./.test(text),
          retry: !!sec && !!sec.querySelector(".be-retry-button"),
          clip: r
            ? {
                x: Math.max(0, Math.round(r.x - 20)),
                y: Math.max(0, Math.round(r.y - 20)),
                width: Math.min(900, Math.round(r.width + 40)),
                height: Math.min(700, Math.round(r.height + 40)),
              }
            : null,
        };
      });
      const frame3 = await shot(page, "be26-03-details-open.png", opened.clip || undefined);

      const record = {
        measuredUtc: new Date().toISOString(),
        demoUrl: DEMO_URL,
        ticket: "BEYOND-26",
        track: "beyond26_spells_ui",
        pre: {
          spellsTabCount: pre.spellsTabCount,
          rowTotal: pre.rowTotal,
          rowVisible: pre.rowVisible,
          detailsTotal: pre.detailsTotal,
        },
        post: {
          rowTotal: armed.rowTotal,
          rowVisible: armed.rowVisible,
          detailsTotal: armed.detailsTotal,
          detailsVisibleBeforeHover: armed.detailsVisible,
          detailsVisibleAfterHover: hovered.buttonVisible ? 1 : 0,
          hoveredRowLabel: hovered.label,
          buttonDisplayOnHover: hovered.buttonDisplay,
        },
        section: {
          sectionTitle: opened.title,
          bodyChars: opened.bodyChars,
          outcome: opened.spellText
            ? "spell-text"
            : opened.namedFailure
              ? "named-failure"
              : "unexpected",
          retryControl: opened.retry,
        },
        frames: [frame1, frame2, frame3],
      };
      const recPath = path.join(ARTIFACTS, "be26-measurements.json");
      fs.writeFileSync(recPath, JSON.stringify(record, null, 2) + "\n", "utf8");
      console.log("BEYOND-26 evidence: " + JSON.stringify(record, null, 2));

      // The frames must not describe a different tree than the assertions: re-state the core facts.
      assert.ok(record.pre.rowTotal === 0, "frame 1 is the absence: zero spell rows pre-injection");
      assert.ok(record.post.rowVisible === record.post.rowTotal, "frame 2 shows every row");
      assert.strictEqual(record.section.sectionTitle, hovered.label, "frame 3 is titled with the spell");
      assert.ok(
        record.section.outcome === "spell-text" || record.section.outcome === "named-failure",
        "the opened section named its outcome: " + record.section.outcome,
      );
    } finally {
      await page.close();
    }
  });
});
