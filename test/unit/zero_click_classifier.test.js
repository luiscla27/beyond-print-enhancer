/**
 * Guard test for `scripts/measure_zero_click.js` — the zero-click gate's classifier
 * (track `zero_click_preview_improvement_20261103`).
 *
 * WHY THIS FILE EXISTS. The artifact it tests produced a 100% rate yesterday from captures that
 * contained NO PRODUCT: seven rows of `pages: 1, text_ops: 271` reproduce exactly when the demo sheet
 * is printed with the extension NOT injected, while the same sheet with the extension running is four
 * pages and 10,113 characters. Nothing checked the classifier, so a measurement that could not tell
 * those apart was scored as a pass and fed to the gate.
 *
 * So every arm below is FALSIFIED: it drives the violation the rule exists for and requires the
 * classifier to name it, then drives the healthy case and requires silence. A test that only asserted
 * "a clean sheet passes" would have blessed the very defect this suite was written after.
 *
 * The classifier is pure (no browser, no network), which is what makes it testable at all — that
 * purity is a design requirement of the artifact, not an accident.
 */
"use strict";

const assert = require("assert");
const {
  classifyBlockingDefects,
  REPRESENTATIVE_SHEETS,
  PAPER_SIZE_LEGS,
  MARGIN_LEGS,
  CHROME_MARKERS,
  MIN_RENDER_RATIO,
} = require("../../scripts/measure_zero_click.js");

/** A page as `measurePdf` reports it, with the fields the classifier reads. */
function page(over = {}) {
  return {
    page: 1,
    pageBoxPt: [612, 792],
    coverage: 12,
    inkBoxPt: { x: 6, y: 4, w: 600, h: 780 },
    marginsPt: { left: 6, top: 4, right: 6, bottom: 8 },
    textItems: 240,
    imageOps: 20,
    maxChroma: 210,
    inkBands: 1,
    ...over,
  };
}

/** A capture whose every precondition holds: injected, complete, chrome provably on screen. */
function healthy(over = {}) {
  return {
    pages: [page({ page: 1 }), page({ page: 2, coverage: 10 }), page({ page: 3, coverage: 8 })],
    capture: { injected: true, selector: ".ct-character-sheet-desktop", domChars: 10000, printedChars: 9000 },
    chrome: { onScreen: Object.keys(CHROME_MARKERS), inPdf: [] },
    ...over,
  };
}

const classes = (m) => classifyBlockingDefects(m).defects.map((d) => d.class);
const observations = (m) => classifyBlockingDefects(m).observations.map((o) => o.class);

describe("zero-click classifier — the gate's only scoring rule", function () {
  it("a healthy capture yields no defects and no observations", function () {
    const m = healthy();
    assert.deepStrictEqual(classes(m), []);
    assert.deepStrictEqual(observations(m), []);
  });

  it("REFUSES to score a page the product never reached", function () {
    // The exact defect the committed 2026-11-05 evidence shipped: no enhanced layer on the page.
    const m = healthy();
    m.capture.injected = false;
    assert.deepStrictEqual(classes(m), ["extension_not_injected"]);
    // …and it short-circuits: geometry of an un-injected tab describes the host, not the product.
    assert.deepStrictEqual(observations(m), []);
  });

  it("REFUSES a capture that lost most of the sheet (the not-injected signature)", function () {
    // Measured contrast on the demo sheet: injected 0.825-0.937, not injected 0.175.
    const m = healthy();
    m.capture.printedChars = 1750; // 0.175 of 10,000
    assert.ok(1750 / 10000 < MIN_RENDER_RATIO);
    assert.deepStrictEqual(classes(m), ["incomplete_capture"]);
  });

  it("does NOT flag the completeness floor that real captures sit on", function () {
    // 0.396 is the lowest measured injected ratio in the representative set (sheet 146810516). The
    // first version of this rule used 0.5 and failed that sheet for a correct capture.
    const m = healthy();
    m.capture.printedChars = 3960;
    assert.deepStrictEqual(classes(m), []);
  });

  it("says so when completeness cannot be measured at all", function () {
    const m = healthy();
    m.capture.domChars = 0;
    assert.deepStrictEqual(classes(m), ["completeness_unmeasurable"]);
  });

  it("separates a decoration spill page from rasterised content by INK SHARE", function () {
    // Measured 2026-11-05: seven sheets print a final page with no text operators and 2.7% ink
    // against a ~10% median text page (share 0.24-0.27). That page loses no content — every
    // section's text was found on the text pages — so it is an observation, not a blocker.
    const spill = healthy();
    spill.pages = [page({ page: 1, coverage: 19 }), page({ page: 2, coverage: 10 }),
      page({ page: 3, coverage: 3.84, textItems: 0 })];
    assert.deepStrictEqual(classes(spill), []);
    assert.deepStrictEqual(observations(spill), ["trailing_decoration_page"]);

    // A page with no text but FULL ink load is content that got rasterised — a blocker.
    const rasterized = healthy();
    rasterized.pages = [page({ page: 1, coverage: 19 }), page({ page: 2, coverage: 18, textItems: 0 })];
    assert.deepStrictEqual(classes(rasterized), ["text_rasterized"]);
  });

  it("flags a blank page below the measured ink floor", function () {
    const m = healthy();
    m.pages.push(page({ page: 4, coverage: 0.02, textItems: 0, inkBoxPt: { x: 0, y: 0, w: 4, h: 2 } }));
    assert.ok(classes(m).includes("blank_page"));
  });

  it("flags content that escapes its page box", function () {
    const m = healthy();
    m.pages[0] = page({ page: 1, inkBoxPt: { x: -3, y: 0, w: 620, h: 792 } });
    assert.deepStrictEqual(classes(m), ["clipped_content"]);
  });

  it("treats the chrome control as VACUOUS when nothing was on screen", function () {
    // A "the tool's UI did not print" pass is worthless if the UI was never up. This arm is the
    // reason the control cannot pass by absence.
    const m = healthy();
    m.chrome.onScreen = [];
    assert.deepStrictEqual(classes(m), ["chrome_control_vacuous"]);
  });

  it("flags the tool's own chrome when it reaches paper", function () {
    const m = healthy();
    m.chrome.inPdf = ["boot toast"];
    assert.deepStrictEqual(classes(m), ["chrome_leakage"]);
  });

  it("reports every independent defect, not just the first", function () {
    const m = healthy();
    m.chrome.inPdf = ["boot toast", "panel output tray"];
    m.pages[1] = page({ page: 2, coverage: 0.01, textItems: 0, inkBoxPt: { x: 0, y: 0, w: 2, h: 2 } });
    const found = classes(m);
    assert.ok(found.includes("chrome_leakage"));
    assert.ok(found.includes("blank_page"));
    assert.ok(found.length >= 3, `expected several defects, got ${found.join(", ")}`);
  });
});

describe("zero-click representative set — the measurement's own premises", function () {
  it("covers the seven character types the matrix names", function () {
    const types = new Set(REPRESENTATIVE_SHEETS.map((s) => s.type));
    for (const required of [
      "low_level",
      "mid_level",
      "high_level",
      "spell_heavy_caster",
      "multiclass",
      "inventory_heavy",
      "custom_content",
    ]) {
      assert.ok(types.has(required), `representative set is missing the "${required}" type`);
    }
  });

  it("has at least the ten sheets the matrix asks for, with unique ids", function () {
    assert.ok(REPRESENTATIVE_SHEETS.length >= 10,
      `matrix requires >= 10 character sheets; the set has ${REPRESENTATIVE_SHEETS.length}`);
    const ids = REPRESENTATIVE_SHEETS.map((s) => s.id);
    assert.strictEqual(new Set(ids).size, ids.length, "duplicate sheet id in the representative set");
    for (const id of ids) assert.match(id, /^\d{6,10}$/, `"${id}" is not a D&D Beyond character id`);
  });

  it("carries measured facts with every sheet, so a label can be checked against its payload", function () {
    for (const s of REPRESENTATIVE_SHEETS) {
      assert.ok(s.facts, `${s.id} (${s.type}) has no facts block`);
      for (const key of ["level", "classes", "inventory", "spells", "homebrew"]) {
        assert.ok(key in s.facts, `${s.id}.facts is missing "${key}"`);
      }
      assert.strictEqual(typeof s.facts.level, "number", `${s.id}.facts.level is not a number`);
    }
  });

  it("covers more than one paper size, and pins the box each request produced", function () {
    assert.ok(PAPER_SIZE_LEGS.length >= 2, "the matrix asks for multiple paper sizes");
    const boxes = PAPER_SIZE_LEGS.map((l) => l.expectPt.join("x"));
    assert.strictEqual(new Set(boxes).size, boxes.length, "two paper-size legs expect the same box");
    for (const leg of PAPER_SIZE_LEGS) {
      assert.strictEqual(leg.expectPt.length, 2, `${leg.label} has no expected page box`);
    }
  });

  it("measures at least two distinct margin requests", function () {
    assert.ok(MARGIN_LEGS.length >= 2, "the margin-override claim needs several legs to compare");
    const sigs = MARGIN_LEGS.map((l) => JSON.stringify(l.margin));
    assert.strictEqual(new Set(sigs).size, sigs.length, "duplicate margin leg");
  });

  it("asserts chrome markers that are actually distinguishable strings", function () {
    const values = Object.values(CHROME_MARKERS);
    assert.ok(values.length >= 3, "the chrome control needs several independent surfaces");
    assert.strictEqual(new Set(values).size, values.length, "two chrome markers share a string");
    for (const v of values) assert.ok(v.length > 5, `chrome marker "${v}" is too short to be distinctive`);
  });
});
