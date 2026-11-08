/**
 * BEYOND-26 — the SPELLS tab, its spell rows, and the Details affordance, DEMONSTRATED.
 *
 * WHY THIS FILE EXISTS. The goal-grounded certification that filed BEYOND-26 could not price this
 * surface at all: *"The feature under certification — the spell Details affordance — is never
 * demonstrated"* and *"The SPELLS tab is not opened, so spell rows are never shown."* The suite that
 * was supposed to cover it (`spell_detail_sections.spec.js`) is green, MEASURED 4/4 on 2026-11-08 —
 * and that is the whole problem: it `click()`s `.be-spell-details-button` PROGRAMMATICALLY,
 * and those buttons are `display:none` until `.ct-spells-spell:hover` (`js/print_styles.js:405-422`).
 * A green run therefore proved nothing a camera could see.
 *
 * THE FALSIFIER (deliberation A1, one page instance, two measured phases): before the extension is
 * injected, the host sheet carries a SPELLS tab and renders ZERO spell rows; after the extension's
 * own boot step opens that tab (`js/boot.js:109` → `injectClonesIntoSpellsView` →
 * `navToSection("Spells")`, `js/main.js:299`), the same page shows rows and armed Details buttons.
 * MEASURED 2026-11-08 on this machine: 0 → 24 rows, 0 → 24 buttons, 0 → 0 VISIBLE buttons until a
 * row is hovered.
 *
 * What each case proves:
 *   1. the absence is real in-product (tab present, rows absent) — the card's card AC #1;
 *   2. the product's own boot makes the SPELLS view the visible one (rows rendered and visible);
 *   3. the affordance is armed per row but demonstrable only on hover (presence ≠ demonstrable);
 *   4. a USER-path click (hover → mouse) opens that spell's detail section, titled with its name,
 *      showing either real spell text or the product's own NAMED failure copy;
 *   5. re-clicking the same row does not duplicate the section (the product's own guard).
 *
 * Run: npm run test:e2e:spellstab   (never batch two e2e spec files in one mocha process)
 */
"use strict";

const assert = require("assert");
const {
  DEMO_URL,
  READY_SELECTOR,
  FILES,
  launchExtensionContext,
  serviceWorkerOf,
  bootPage,
} = require("./_helpers.js");

/** One in-page measurement of the spell surface. Self-contained: it is evaluated in the page. */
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
  const label = (row) => {
    const l = row.querySelector(".ct-spells-spell__label");
    return l ? (l.textContent || "").trim() : "";
  };
  return {
    spellsTabCount: document.querySelectorAll('button[data-testid="SPELLS"]').length,
    rowTotal: rows.length,
    rowVisible: rows.filter(vis).length,
    rowsInLayout: rows.filter((r) => !!r.closest("#print-layout-wrapper")).length,
    rowsWithLabel: rows.filter((r) => label(r).length > 0).length,
    detailsTotal: btns.length,
    detailsVisible: btns.filter(vis).length,
    layoutWrapper: !!document.getElementById("print-layout-wrapper"),
    sectionsLayer: !!document.getElementById("print-enhance-sections-layer"),
    firstLabel: rows.length ? label(rows[0]) : "",
  };
};

/** Open the demo sheet WITHOUT any extension code. Mirrors bootPage's navigation half only. */
async function openSheet(ctx) {
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept().catch(() => {}));
  await page.goto(DEMO_URL, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(4000);
  // The Ketch consent banner is a full-viewport fixed overlay; bootPage dismisses it the same way.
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
  // The tab strip renders after the character payload lands; MEASURED 2026-11-08 the SPELLS tab
  // button is not in the DOM at 5.5 s on a cold context, so wait for it instead of guessing.
  await page
    .waitForSelector('button[data-testid="SPELLS"]', { timeout: 60000 })
    .catch(() => {});
  return page;
}

/** Inject the PRODUCTION file list into `page` (the harness's stand-in for the toolbar click). */
async function injectProduction(ctx, page) {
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
}

/**
 * Hover the first spell row that carries a name, and measure that row's Details button plus a
 * NON-hovered row's button in the same snapshot (the hover contrast is the point).
 */
async function hoverFirstLabelledRow(page) {
  const index = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll(".ct-spells-spell"));
    return rows.findIndex((r) => {
      const l = r.querySelector(".ct-spells-spell__label");
      return !!l && (l.textContent || "").trim().length > 0;
    });
  });
  assert.ok(index >= 0, "a spell row with a name label exists");

  const row = page.locator(".ct-spells-spell").nth(index);
  await row.scrollIntoViewIfNeeded();
  await row.hover();
  await page.waitForTimeout(250);

  return page.evaluate((i) => {
    const rows = Array.from(document.querySelectorAll(".ct-spells-spell"));
    const row = rows[i];
    const labelEl = row.querySelector(".ct-spells-spell__label");
    const btn = row.querySelector(".be-spell-details-button");
    const otherRow = rows[(i + 1) % rows.length];
    const otherBtn = otherRow ? otherRow.querySelector(".be-spell-details-button") : null;
    const designOf = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        display: s.display,
        visible: r.width > 2 && r.height > 2 && s.display !== "none",
        text: (el.textContent || "").trim(),
        cx: Math.round(r.x + r.width / 2),
        cy: Math.round(r.y + r.height / 2),
      };
    };
    return {
      index: i,
      label: labelEl ? (labelEl.textContent || "").trim() : "",
      button: designOf(btn),
      otherRowButton: designOf(otherBtn),
    };
  }, index);
}

/**
 * Click the hovered row's revealed Details button through the USER path.
 *
 * Playwright's locator click hit-tests and dispatches a real CDP mouse event, so a blocked click
 * fails LOUDLY (naming the intercepting element) instead of silently doing nothing. MEASURED
 * 2026-11-08: a raw `page.mouse.click(cx, cy)` on the button's measured centre opened no section —
 * use this helper, not raw coordinates.
 */
async function clickRevealedDetails(page, index) {
  const btn = page
    .locator(".ct-spells-spell")
    .nth(index)
    .locator(".be-spell-details-button");
  await btn.click({ timeout: 15000 });
}

describe("BEYOND-26 — SPELLS tab, spell rows and the Details affordance (Playwright e2e)", function () {
  this.timeout(900000);

  let ctx;
  let sharedPage = null;

  before(async function () {
    ctx = await launchExtensionContext();
  });
  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  it("1. the host sheet has a SPELLS tab and shows NO spell rows until that tab is opened", async function () {
    sharedPage = await openSheet(ctx);
    const pre = await sharedPage.evaluate(SURFACE_PROBE);

    assert.strictEqual(
      pre.spellsTabCount,
      1,
      "the host sheet exposes exactly one SPELLS tab button (found: " +
        pre.spellsTabCount +
        ")",
    );
    assert.strictEqual(
      pre.rowTotal,
      0,
      "no spell rows are rendered while the SPELLS tab is closed (found: " +
        pre.rowTotal +
        ")",
    );
    assert.strictEqual(
      pre.rowVisible,
      0,
      "no spell row is visible while the SPELLS tab is closed (found: " +
        pre.rowVisible +
        ")",
    );
    assert.strictEqual(
      pre.detailsTotal,
      0,
      "the Details affordance is extension-owned: zero buttons before injection",
    );
    assert.strictEqual(
      pre.layoutWrapper,
      false,
      "no extension layout wrapper exists before injection",
    );
  });

  it("2. after the extension boots, the SPELLS view is OPEN and its rows are VISIBLE", async function () {
    assert.ok(sharedPage, "the pre-injection page is still open (same page instance)");
    await injectProduction(ctx, sharedPage);
    const post = await sharedPage.evaluate(SURFACE_PROBE);
    await sharedPage.close();
    sharedPage = null;

    assert.ok(
      post.rowTotal >= 5,
      "the SPELLS tab is open, so spell rows exist (found: " + post.rowTotal + ")",
    );
    assert.strictEqual(
      post.rowVisible,
      post.rowTotal,
      "every rendered spell row is VISIBLE, not merely present (" +
        post.rowVisible +
        "/" +
        post.rowTotal +
        ")",
    );
    assert.strictEqual(
      post.rowsInLayout,
      post.rowTotal,
      "every spell row lives in the extension's print layout wrapper",
    );
    assert.ok(
      post.rowsWithLabel >= 5 && post.firstLabel.length > 0,
      "spell rows carry readable names (labelled rows: " +
        post.rowsWithLabel +
        ", first: " +
        JSON.stringify(post.firstLabel) +
        ")",
    );
    assert.strictEqual(
      post.sectionsLayer,
      true,
      "the extension's sections layer exists (detail sections land there)",
    );
  });

  it("3. the Details affordance is armed on every row but is only VISIBLE on hover", async function () {
    const page = await bootPage(ctx);
    try {
      const armed = await page.evaluate(SURFACE_PROBE);
      assert.strictEqual(
        armed.detailsTotal,
        armed.rowTotal,
        "one Details button per spell row (" +
          armed.detailsTotal +
          " buttons / " +
          armed.rowTotal +
          " rows)",
      );

      const hovered = await hoverFirstLabelledRow(page);

      // Before the hover the row's button is deliberately display:none — that is WHY the
      // pre-existing programmatic-click coverage demonstrated nothing.
      assert.strictEqual(
        armed.detailsVisible,
        0,
        "no Details button is visible before any row is hovered (found: " +
          armed.detailsVisible +
          ") — presence is not demonstrability",
      );
      assert.strictEqual(
        hovered.button.display,
        "block",
        "hovering row #" + hovered.index + " reveals its Details button (display: block)",
      );
      assert.ok(
        hovered.button.visible,
        "the revealed Details button has a real box on screen: " +
          JSON.stringify(hovered.button),
      );
      assert.strictEqual(
        hovered.button.text,
        "Details",
        "the revealed affordance is labelled Details",
      );
      if (hovered.otherRowButton) {
        assert.strictEqual(
          hovered.otherRowButton.display,
          "none",
          "the non-hovered row's button stays hidden — the reveal is per row, not global",
        );
      }
    } finally {
      await page.close();
    }
  });

  it("4. a user click on the visible Details button opens that spell's detail section", async function () {
    const page = await bootPage(ctx);
    try {
      const hovered = await hoverFirstLabelledRow(page);
      assert.ok(
        hovered.button && hovered.button.visible,
        "the hovered row exposes a clickable Details button",
      );

      await clickRevealedDetails(page, hovered.index);
      await page.waitForFunction(
        () => document.querySelectorAll(".be-spell-detail").length > 0,
        null,
        { timeout: 25000 },
      );
      // Let the (possibly network) spell fetch resolve into content or the product's error card.
      await page.waitForTimeout(6000);

      const state = await page.evaluate(() => {
        const secs = Array.from(document.querySelectorAll(".be-spell-detail"));
        const sec = secs[0];
        const wrapper = sec ? sec.closest(".be-section-wrapper") : null;
        const text = sec ? (sec.textContent || "").replace(/\s+/g, " ").trim() : "";
        return {
          count: secs.length,
          wrapperClassed: !!wrapper && wrapper.classList.contains("be-spell-detail-wrapper"),
          title: wrapper ? wrapper.dataset.title : null,
          inSectionsLayer: !!sec && !!sec.closest("#print-enhance-sections-layer"),
          bodyChars: text.length,
          text,
          hasSpellText: /Level/.test(text) && /Range/.test(text),
          hasRetry: !!sec && !!sec.querySelector(".be-retry-button"),
        };
      });

      assert.strictEqual(state.count, 1, "exactly one spell detail section opened");
      assert.ok(state.wrapperClassed, "the section is a spell-detail wrapper");
      assert.strictEqual(
        state.title,
        hovered.label,
        "the section is titled with the clicked row's spell name (row: " +
          JSON.stringify(hovered.label) +
          ", section: " +
          JSON.stringify(state.title) +
          ")",
      );
      assert.ok(state.inSectionsLayer, "the section landed in the sections layer");

      const namedFailure =
        /is not in this character|No character is open|failed\./.test(state.text) &&
        state.hasRetry;
      assert.ok(
        state.hasSpellText || namedFailure,
        "the section names its outcome: real spell text (Level + Range) or the product's " +
          "own failure copy with a Retry control — body was " +
          state.bodyChars +
          " chars: " +
          JSON.stringify(state.text.slice(0, 220)),
      );
    } finally {
      await page.close();
    }
  });

  it("5. clicking the same row's Details again does not duplicate the section", async function () {
    const page = await bootPage(ctx);
    try {
      const hovered = await hoverFirstLabelledRow(page);
      await clickRevealedDetails(page, hovered.index);
      await page.waitForFunction(
        () => document.querySelectorAll(".be-spell-detail").length > 0,
        null,
        { timeout: 25000 },
      );
      await page.waitForTimeout(2000);
      const once = await page.evaluate(
        () => document.querySelectorAll(".be-spell-detail").length,
      );

      const again = await hoverFirstLabelledRow(page);
      await clickRevealedDetails(page, again.index);
      await page.waitForTimeout(2500);
      const twice = await page.evaluate(
        () => document.querySelectorAll(".be-spell-detail").length,
      );

      assert.ok(once >= 1, "the first click opened a section");
      assert.strictEqual(
        twice,
        once,
        "re-clicking the same row's Details must not duplicate the section (" +
          once +
          " → " +
          twice +
          ")",
      );
    } finally {
      await page.close();
    }
  });
});
