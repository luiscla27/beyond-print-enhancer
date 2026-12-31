/**
 * Template schema-integrity test (Item 3, track product_consult_agy_20261130).
 *
 * Verifies that assets/templates/archer_template.json is free of the structural
 * defects the consultant's review identified: no (0,0) overlap on INT section,
 * canonical ability order, LANGUAGES not clipped, no id="undefined" shape,
 * no leaked spell_cache.
 *
 * WHY THIS TEST IS HEADLESS
 * -------------------------
 * The template is static JSON committed to the repo. A DOM test would require
 * loading the extension and applying the template — this test runs in <5ms and
 * catches regressions at commit time.
 *
 * FIXTURES: the committed template itself is the single source of truth.
 */

"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const TEMPLATE_PATH = path.resolve(__dirname, "..", "..", "assets", "templates", "archer_template.json");

function loadTemplate() {
  const raw = fs.readFileSync(TEMPLATE_PATH, "utf8");
  return JSON.parse(raw);
}

describe("archer_template.json — schema integrity (Item 3, product_consult_agy_20261130)", function () {
  let tpl;

  before(function () {
    tpl = loadTemplate();
    assert.ok(tpl.sections, "template must have a sections object");
  });

  it("has no section at (0,0) — the INT overlap defect (regression guard)", function () {
    for (const [id, sec] of Object.entries(tpl.sections)) {
      const left = parseFloat(sec.left);
      const top = parseFloat(sec.top);
      assert.ok(!(left === 0 && top === 0),
        `section ${id} has (0,0) position — this is the INT overlap defect`);
    }
  });

  it("has no section with id containing 'undefined'", function () {
    for (const id of Object.keys(tpl.sections)) {
      assert.ok(!id.toLowerCase().includes("undefined"),
        `section id contains 'undefined': ${id}`);
    }
  });

  it("has no shape with leaked spell_cache key anywhere in its data", function () {
    const json = JSON.stringify(tpl);
    assert.ok(!json.includes("spell_cache"),
      "template JSON contains leaked 'spell_cache' key");
  });

  it("has the INT section (canonical ability order anchor) with valid geometry", function () {
    // The INT section is the ability section (section-Section-1 in current template)
    const abilitySec = tpl.sections["section-Section-1"];
    assert.ok(abilitySec, "INT/ability section (section-Section-1) must exist");
    const left = parseFloat(abilitySec.left);
    const top = parseFloat(abilitySec.top);
    const width = parseFloat(abilitySec.width);
    const height = parseFloat(abilitySec.height);
    assert.ok(left > 0 && top > 0 && width > 0 && height > 0,
      "ability section must have positive geometry");
  });

  it("has the Spells section with its authored height (>= 736px)", function () {
    const spellsSec = tpl.sections["section-Spells"];
    assert.ok(spellsSec, "Spells section must exist");
    const height = parseFloat(spellsSec.height);
    assert.ok(height >= 736,
      `Spells section height ${height}px — must be >= 736px (authored bounds)`);
  });

  it("has Proficiencies (Features & Traits) tall enough for LANGUAGES", function () {
    // LANGUAGES sits at the bottom of the Proficiencies block; the consultant
    // measured it clipped. The block must be at least 1856px tall and must not
    // run into the section below it.
    const feat = tpl.sections["section-Features_&_Traits"];
    assert.ok(feat, "Features & Traits (Proficiencies) section must exist");
    assert.ok(parseFloat(feat.height) >= 1856,
      `Proficiencies height ${feat.height} — must be >= 1856px so LANGUAGES is not clipped`);
    const bottom = parseFloat(feat.top) + parseFloat(feat.height);
    const extras = tpl.sections["section-Extras"];
    if (extras) {
      assert.ok(bottom <= parseFloat(extras.top),
        `Proficiencies bottom ${bottom} overlaps section-Extras at ${extras.top}`);
    }
  });

  it("has the Inventory (equipment) section with valid geometry", function () {
    // The runtime id for the equipment block is `section-Inventory` (js/main.js /
    // js/layout_scan.js); the consultant's prose calls it "Equipment".
    const equipSec = tpl.sections["section-Inventory"];
    assert.ok(equipSec, "Inventory/equipment section must exist");
    for (const f of ["left", "top", "width", "height"]) {
      const n = parseFloat(equipSec[f]);
      assert.ok(n > 0, `Inventory ${f} must be positive, got ${equipSec[f]}`);
    }
  });

  it("uses the six canonical runtime ability ids in STR/DEX/CON/INT/WIS/CHA x order", function () {
    // Runtime ids come from js/layout_ops.js separateAbilities(), which now mints
    // them through SectionUtils.uniqueSectionId(name, "section-ability") — i.e.
    // lowercase slugs. A template keyed `section-Ability-Ability 1` never matched
    // a live section, which is why the shipped coordinates silently never applied
    // (consultant item 3).
    const CANON = ["str", "dex", "con", "int", "wis", "cha"];
    const byId = {};
    for (const [k, v] of Object.entries(tpl.sections)) {
      if (k.startsWith("section-ability-")) byId[k.slice("section-ability-".length)] = v;
    }
    assert.deepStrictEqual(Object.keys(byId).sort(), CANON.slice().sort(),
      "exactly the six canonical ability ids must exist");

    const xs = CANON.map((n) => parseFloat(byId[n].left));
    assert.deepStrictEqual(xs, xs.slice().sort((a, b) => a - b),
      "ability x positions must ascend in STR/DEX/CON/INT/WIS/CHA order: " + JSON.stringify(xs));
    for (const n of CANON) {
      const rec = byId[n];
      assert.strictEqual(rec.top, "32px", `${n} must sit on the header row`);
      for (const f of ["width", "height"]) {
        assert.ok(parseFloat(rec[f]) > 0, `${n} ${f} must be positive`);
      }
    }
  });

  it("gives section-extra-tidbits a dedicated non-overlapping slot", function () {
    // The character name block is created at runtime with this exact id
    // (js/main.js addInteractiveTidbitSection) but was never in the template, so
    // it landed at (0,0) over INTELLIGENCE (consultant item 3).
    const tid = tpl.sections["section-extra-tidbits"];
    assert.ok(tid, "section-extra-tidbits must be positioned by the template");
    const L = parseFloat(tid.left), T = parseFloat(tid.top);
    const W = parseFloat(tid.width), H = parseFloat(tid.height);
    assert.ok(L >= 0 && T >= 0 && W > 0 && H > 0, "tidbits slot needs positive geometry");
    assert.ok(!(L === 0 && T === 0), "tidbits must not land at (0,0)");

    // No area overlap with any other positioned section.
    for (const [id, s] of Object.entries(tpl.sections)) {
      if (id === "section-extra-tidbits") continue;
      const l = parseFloat(s.left), tt = parseFloat(s.top);
      const w = parseFloat(s.width), h = parseFloat(s.height);
      const disjoint = L + W <= l || l + w <= L || T + H <= tt || tt + h <= T;
      assert.ok(disjoint, `tidbits overlaps ${id} (${s.left},${s.top} ${s.width}x${s.height})`);
    }
  });

  it("every bundled template is free of shipped personal data and broken ids", function () {
    // The consultant's gate: every JSON in assets/templates/ must pass the same
    // forbidden-key / broken-id scan, not just the Archer one.
    const dir = path.dirname(TEMPLATE_PATH);
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      const doc = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
      assert.ok(!("spell_cache" in doc) || doc.spell_cache.length === 0,
        `${file} ships a personal spell cache`);
      for (const s of doc.shapes || []) {
        assert.ok(s.id && s.id !== "undefined", `${file} has a shape with id ${JSON.stringify(s.id)}`);
      }
    }
  });

  it("all sections have required fields (left, top, width, height, zIndex, minimized, compact, borderStyle, innerWidths)", function () {
    const required = ["left", "top", "width", "height", "zIndex", "minimized", "compact", "borderStyle", "innerWidths"];
    for (const [id, sec] of Object.entries(tpl.sections)) {
      for (const field of required) {
        assert.ok(field in sec, `section ${id} missing required field: ${field}`);
      }
    }
  });

  it("version is present and >= 1.6.0", function () {
    assert.ok(tpl.version, "template must have a version");
    const [major, minor] = tpl.version.split(".").map(Number);
    assert.ok(major > 1 || (major === 1 && minor >= 6),
      `template version ${tpl.version} must be >= 1.6.0`);
  });
});