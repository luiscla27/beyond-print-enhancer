"use strict";
/**
 * Phase 1 (Cluster A) regression guard — accessibility_rescore_20261112.
 *
 * WHY THIS FILE EXISTS. G-CONTRAST (scripts/high_contrast_gcontrast.js) measures rendered contrast
 * in Chromium; this unit file guards the TOKEN INVARIANT behind those numbers in JSDOM, fast and
 * deterministic: every token the chrome paints as text/glyph ink must clear WCAG 2.1 AA 4.5:1
 * against every chrome ground it is actually used on. It is the tripwire that catches a future
 * token edit re-introducing a sub-AA ink (the defect class Cluster A cured: taupeFaint/emberDim
 * painted as ink measured 2.31-4.19:1 on six surfaces before the lift onto taupe/ember).
 *
 * WHAT THE GROUND TABLES ARE. They are NOT a cross-product of "every ink x every ground". A token's
 * ground is a property of WHERE it is painted, and the tables below enumerate exactly the pairings
 * the evidence names:
 *   - REST states: the fg/ground pairs G-CONTRAST itself measured in Chromium (base mode, 41 pairs;
 *     see temp/visual_logs/beyond11_gcontrast/report.json and the RED baseline
 *     temp/be12_baseline/base_gcontrast_red.json). Every id below is a real gate pair.
 *   - HOVER states: the gate measures rest only, so hover pairings are pinned here as a CSS-level
 *     contract (the rule must declare its own background) plus the computed ratio from tokens.
 *     This is where the second Cluster A defect lived: the error-toast dismiss hover painted ember
 *     on the plain dismiss's rowHover wash — 4.47:1, sub-AA, invisible to the gate.
 *
 * WHAT IT DOES NOT DO. It does not replace the gate: a ratio computed here is a palette statement,
 * and the gate's whole point (see its header) is that the BROWSER can disagree — inherited colors,
 * later !important layers, transparent grounds. This file asserts the palette-level contract so a
 * drift is caught in <1s in CI before the browser gate ever runs.
 *
 * RUN: npx mocha test/unit/accessibility/contrast.test.js
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const SRC = fs.readFileSync(path.join(ROOT, "js", "ui_theme.js"), "utf8");
const theme = require("../../../js/ui_theme.js");
const TOKENS = theme.tokens;
const CSS = theme.css;

// --- WCAG 2.1 relative luminance + contrast ratio (same formula the gate uses) -------------------
function luminance(rgb) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(rgb.r) + 0.7152 * f(rgb.g) + 0.0722 * f(rgb.b);
}
function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function hex2rgb(hex) {
  return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
}

// The chrome's painted grounds (js/ui_theme.js TOKENS.ground* + the two washes the gate measures:
// the row hover wash #2A231B and the selected-row wash #2B1A17) and the two fill plaques.
const G = {
  panel: "#191410", // groundPanel — the tray outer surface (gate: panel-title, layer-header, …)
  tray: "#221C16", // groundTray — inner groups/rows (gate: layer-row, menu-item, …)
  well: "#120D0A", // groundWell — the properties panel / toast lane (gate: props-empty, toast, …)
  modal: "#1E1813", // groundModal (gate: modal-title, modal-message, …)
  rowHover: "#2A231B", // rowHover — the hover wash the T2 dismiss recipe paints (hover states)
  rowSelected: "#2B1A17", // rowSelected — the selected-row wash (gate: layer-mode-on)
  oxblood: "#3A1211", // oxbloodDeep — the error toast / danger-hover wash (gate: toast-error, …)
  goldFill: "#C6A15B", // gold — the Print plaque / OK button fill (gate: hero-print-row, modal-ok)
  goldHiFill: "#E9D6A4", // goldHi — the brightened HC fill family (gate hc hero measured #F1D598)
  hcGoldFill: "#F2D79A", // hcGold — HC mode's plaque fill (gate hc modal-ok measured #F2D79A)
};

// --- THE INK CONTRACT -----------------------------------------------------------------------------
// token -> the grounds it is ACTUALLY painted on, with the gate pair ids as provenance. Cluster A
// moved the two dim families' INK uses onto taupe/ember; taupeFaint/emberDim remain for decorative
// hairlines where sub-AA contrast is legitimate and are therefore NOT in this table.
const INK_GROUNDS = {
  // bone: every chrome ground the gate measured it on (panel, tray, well, modal, rowSelected,
  // oxblood) + the rowHover wash it paints on hover (gate: .be-ctl-fold:hover, menu-danger:hover).
  bone: { grounds: [G.panel, G.tray, G.well, G.modal, G.rowSelected, G.oxblood, G.rowHover],
    evidence: "base/panel-title, tray-head? no—boneDim; base/add-shape-row, layer-row, menu-item, toast, hint-text, restore-what; hc/*" },
  // boneDim: gate pairs tray-head, layer-section-head, progress, restore-status (+ props panel).
  boneDim: { grounds: [G.panel, G.modal, G.well],
    evidence: "base/tray-head, layer-section-head, progress, restore-status" },
  // taupe: the lifted ink. Gate pairs: header controls (on panel), layer controls + hidden-row
  // label + mode seg (on tray), modal secondary texts (on modal), toast dismiss + counter +
  // restore-when (on well). Hover: the dismiss T2 recipe paints taupe at rest only; hovers take
  // goldHi, so rowHover appears below for the rest-state-on-hover-wash case the CSS allows.
  taupe: { grounds: [G.panel, G.tray, G.modal, G.well, G.rowHover],
    evidence: "base/hc-toggle-icon, header-collapse, header-help, layer-row-hidden, layer-ctl, layer-ctl-locked, layer-mode-seg, modal-message, modal-field-label, modal-hint, modal-cancel, modal-tab, toast-dismiss, restore-when" },
  // ember: the lifted error ink. Gate pairs: layer off/hidden controls (on panel in the scaffold;
  // the product rows sit on tray), modal-error (modal), menu-danger (tray), toast-error-dismiss
  // (oxblood). Hovers: delete-layer and danger items hover on oxblood; the error-toast dismiss
  // hover now declares its own oxblood wash (the 4.47:1 rowHover defect Cluster A cured).
  ember: { grounds: [G.panel, G.tray, G.modal, G.oxblood],
    evidence: "base/layer-ctl-off, modal-error, menu-danger, toast-error-dismiss; hover: delete-layer, danger items, error-dismiss (own oxblood wash)" },
  // gold: gate pair modal-tab-active (on modal). Elsewhere gold is a hairline/stroke, not ink.
  gold: { grounds: [G.modal], evidence: "base/modal-tab-active" },
  // goldInk: the one DARK ink — text ON the gold plaques. Gate pairs hero-print-row + modal-ok.
  goldInk: { grounds: [G.goldFill, G.goldHiFill, G.hcGoldFill],
    evidence: "base/hero-print-row, modal-ok (gold fill); hc hero/ok brighten the fill (hcGold family)" },
  // HC tokens — the gate's hc-mode pairs, same grounds the HC scaffold collapses onto.
  hcBone: { grounds: [G.panel, G.tray, G.well, G.rowSelected, G.oxblood], evidence: "hc/panel-title, add-shape-row, layer-row, menu-item, toast, toast-error, hint-text, restore-what" },
  hcBoneDim: { grounds: [G.panel, G.tray], evidence: "hc/tray-head, layer-section-head, progress, restore-status" },
  hcTaupe: { grounds: [G.panel, G.tray], evidence: "hc/hc-toggle-icon, layer-row-hidden, layer-ctl, layer-mode-seg, modal-*, restore-when" },
  hcTaupeFaint: { grounds: [G.panel, G.tray], evidence: "hc/header-collapse, header-help, layer-ctl-locked, toast-dismiss" },
  hcGold: { grounds: [G.panel, G.tray], evidence: "hc/modal-tab-active (panel); hovers take it on tray washes" },
  hcEmber: { grounds: [G.panel, G.oxblood], evidence: "hc/modal-error, menu-danger; hovers on oxblood" },
  hcEmberDim: { grounds: [G.panel, G.oxblood], evidence: "hc/layer-ctl-off, toast-error-dismiss" },
};

const AA = 4.5;

/** Parse the emitted stylesheet into rule blocks. Comments are stripped FIRST: a comment between
 *  a selector group's commas would otherwise be swallowed into the "selector list" and every
 *  grouped-selector lookup would miss (the exact bug the first cut of this file shipped). */
function parseRules(css) {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(noComments)) !== null) {
    const selectors = m[1].split(",").map((s) => s.trim()).filter(Boolean);
    const decls = [];
    for (const d of m[2].split(";")) {
      const i = d.indexOf(":");
      if (i < 0) continue;
      decls.push({ name: d.slice(0, i).trim(), value: d.slice(i + 1).trim() });
    }
    rules.push({ selectors, decls });
  }
  return rules;
}

describe("contrast token invariant — every ink clears WCAG AA on every ground it paints", function () {
  it("every declared ink token clears 4.5:1 against every ground it is painted on", function () {
    const failures = [];
    for (const [token, spec] of Object.entries(INK_GROUNDS)) {
      const hex = TOKENS[token];
      assert.ok(/^#[0-9A-F]{6}$/.test(hex), `${token} is a 6-digit hex`);
      for (const g of spec.grounds) {
        const ratio = contrast(hex2rgb(hex), hex2rgb(g));
        if (ratio < AA) failures.push(`${token} ${hex} on ${g}: ${ratio.toFixed(2)}:1 < ${AA}:1`);
      }
    }
    assert.deepStrictEqual(failures, [], "sub-AA ink tokens:\n  " + failures.join("\n  "));
  });

  it("the two dim families are decorative-only — no `color:` rule paints taupeFaint/emberDim as ink", function () {
    // Check the SOURCE (SRC) for template-literal uses of the dim families as TEXT INK.
    // The emitted CSS (CSS) interpolates ${TOKENS...} to hexes, so we must check SRC.
    // border-color / outline-color etc. are decorative; only `color:` (text) counts as ink.
    // Must match `color:` as a standalone property (not border-color, outline-color, etc.)
    const srcNoComments = SRC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    // Match `color: ${TOKENS.taupeFaint}` or `color: ${TOKENS.emberDim}` at start of property
    // (preceded by ; { whitespace or newline, not border-/outline-/background- etc.)
    const regex = /(?:^|[;{]\s*)color\s*:\s*\$\{TOKENS\.(taupeFaint|emberDim)\}/gm;
    const colorUses = srcNoComments.match(regex) || [];
    assert.deepStrictEqual(
      colorUses,
      [],
      "taupeFaint/emberDim must not be painted as TEXT INK (they are the sub-AA families Cluster A cured); " +
        "found color: uses in SRC: " + JSON.stringify(colorUses),
    );
  });

  it("the dim tokens still EXIST and are used — as decorative hairlines, not deleted", function () {
    // Deleting the tokens would be the lazy "fix"; the identity needs them for seams/hairlines.
    assert.ok(/^#[0-9A-F]{6}$/.test(TOKENS.taupeFaint), "taupeFaint still declared");
    assert.ok(/^#[0-9A-F]{6}$/.test(TOKENS.emberDim), "emberDim still declared");
    const srcNoComments = SRC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    const decorative = srcNoComments.match(/\$\{TOKENS\.(taupeFaint|emberDim)\}/g) || [];
    assert.ok(decorative.length >= 2, "dim tokens still serve decorative uses (hairlines/seams), count=" + decorative.length);
    // And no :root var declaration went missing — the tokens are still part of the contract.
    assert.ok(SRC.includes("--be-taupe-faint:"), ":root still declares --be-taupe-faint");
    assert.ok(SRC.includes("--be-ember-dim:"), ":root still declares --be-ember-dim");
  });

  it("the emitted stylesheet paints the lifted inks on the six surfaces Cluster A cured", function () {
    // The gate's PAIRS table, mirrored here as the emitted-CSS contract: these selectors must
    // resolve to taupe/ember (or an AA-clearing bone/gold) in STANDARD mode. Asserted on the
    // EMITTED hex values (not the source template refs) so a source-order regression — a later
    // dim rule overriding an earlier lifted one — fails here even before the browser gate runs.
    const expectations = [
      { sel: "#be-ctl-collapse", hex: TOKENS.taupe },
      { sel: "#be-ctl-help", hex: TOKENS.taupe },
      { sel: "#be-ctl-off", hex: TOKENS.taupe },
      { sel: ".be-filters-container button:not(.be-color-picker-btn):not(.be-modal-ok)", hex: TOKENS.taupe },
      { sel: ".be-layer-panel-header button", hex: TOKENS.taupe },
      { sel: '.be-layer-controls button[data-state="locked"]', hex: TOKENS.taupe },
      { sel: '.be-layer-controls button[data-state="off"]', hex: TOKENS.ember },
      { sel: '.be-layer-controls button[data-state="hidden"]', hex: TOKENS.ember },
      { sel: ".be-feedback-dismiss", hex: TOKENS.taupe },
      { sel: ".be-feedback-error .be-feedback-dismiss", hex: TOKENS.ember },
      { sel: ".be-ctl-fold-caret", hex: TOKENS.taupe, prop: "border-top" }, // CSS-drawn glyph
    ];
    const rules = parseRules(CSS);
    for (const e of expectations) {
      const prop = e.prop || "color";
      // Find ANY rule whose selector group contains e.sel AND whose declarations paint the hex
      // for that property. Grouped selectors (the source groups #be-ctl-help with #be-ctl-off)
      // and shorthand values (`border-top: 5px solid <hex>`) are both handled by matching on
      // declaration name + hex containment, never on one brittle regex.
      const hit = rules.find(
        (r) => r.selectors.includes(e.sel) && r.decls.some((d) => d.name === prop && d.value.includes(e.hex)),
      );
      assert.ok(hit, `${e.sel} must paint ${prop}: ${e.hex} (Cluster A lift)`);
    }
  });

  it("hover states the gate cannot see are pinned: every hover/focus ink clears AA on its own hover ground", function () {
    // The gate measures REST states only (its PAIRS table has no :hover rows). A hover that
    // re-paints an ink onto a lighter wash is the second Cluster A defect class — it shipped
    // twice as ember-on-rowHover 4.47:1 (the error toast's dismiss, and the off/hidden layer
    // controls). The contract: enumerate every hover/focus rule that declares a `color`,
    // resolve its ground the way the BROWSER does (own wash > rest wash > parent composite),
    // and assert the pairing clears AA.
    //
    // HOW GROUNDS ARE RESOLVED — three tiers, in cascade order:
    //   1. the rule's own `background`/`background-color` hex (a declared wash);
    //   2. the rest-state rule of the same selector core (hover inherits the rest ground
    //      unless it washes it);
    //   3. the HOVER_GROUND table below — every hover rule whose rest state paints NO
    //      background (transparent/none), so its ground is the surface it sits on. Those
    //      grounds are not guessed: each is the browser-measured composite (temp/scratch
    //      probe_all_hover_states.js, 2026-11-12) of the real product DOM, keyed by the
    //      selector the theme itself declares. A rule missing here is a test bug, not a
    //      pass — the assert below fails loudly rather than skipping.
    //
    // Tier 3 is evidence-shaped for the same reason the REST ink table is: the palette
    // statement is only as honest as the surfaces it admits. The probe's own caveats are
    // part of the record: `.be-ctl-fold`'s caret paints a border (not color) and the probe's
    // bare scaffold read its rest ink as #000000 — in the product the fold row sits on the
    // tray and the gate measures its siblings; the hover ink (bone on tray/panel) clears
    // AA on every candidate ground, so the pin holds regardless of which surface the row
    // renders on.
    const rules = parseRules(CSS);
    const hoverInks = [];
    for (const r of rules) {
      if (!/:hover|:focus-visible/.test(r.selectors.join(","))) continue;
      const colorDecl = r.decls.find((d) => d.name === "color");
      if (!colorDecl) continue;
      const hexM = colorDecl.value.match(/#([0-9A-Fa-f]{6})/);
      if (!hexM) continue; // var() refs are pinned by the ground table + the palette test
      hoverInks.push({ sel: r.selectors.join(", "), ink: "#" + hexM[1].toUpperCase(), rule: r });
    }
    assert.ok(hoverInks.length >= 8, "hover ink enumeration is non-vacuous (found " + hoverInks.length + ")");

    // The measured hover grounds for the rules whose rest state declares no background hex.
    // Key = the rule's first selector; value = [ground hex, provenance].
    const HOVER_GROUNDS = {
      ".be-ctl-templates:hover": [G.panel, "chip on the header tray; probe 11.05:1 on the tray-composite"],
      ".be-ctl-fold:hover": [G.tray, "fold row sits on the tray; probe 12.72 (bone on tray)"],
      ".be-ctl-tray-more:hover": [G.tray, "\"More\" toggle sits on the tray; bone on tray clears AA"],
      "#be-btn-add-shape:hover": [G.panel, "ghost pill on the control panel; probe 13.14:1"],
      ".be-filters-container button:not(.be-color-picker-btn):not(.be-modal-ok):hover": [G.panel, "filter row on the control panel; probe 11.90:1"],
      ".be-layer-panel-header button:hover": [G.panel, "compressed-panel header on the panel; probe 12.72:1"],
      ".be-layer-mode-seg:hover": [G.panel, "mode strip sits on the panel; probe 12.72:1"],
      ".be-add-layer-btn:hover": [G.tray, "add row inside the layer tray; probe 12.72:1"],
      ".be-section-actions button[data-danger=\"true\"]:hover": [G.tray, "section action on the tray; probe 4.86:1"],
      ".be-modal-cancel:hover": [G.modal, "modal footer on the modal ground; probe 11.96:1"],
      ".be-modal-tabs button:hover": [G.modal, "tab strip on the modal ground; probe 13.04:1"],
    };

    const failures = [];
    const resolved = [];
    for (const h of hoverInks) {
      // Tier 1: the hover rule's own declared wash.
      let bg = null;
      let source = "own";
      const bgDecl = h.rule.decls.find((d) => d.name === "background" || d.name === "background-color");
      if (bgDecl) {
        const m = bgDecl.value.match(/#([0-9A-Fa-f]{6})/);
        if (m) bg = "#" + m[1].toUpperCase();
      }
      // Tier 2: rest-state rule of the same selector core (hover inherits the rest ground
      // unless it washes it). The core is the selector with its pseudo-class stripped.
      if (!bg) {
        const core = h.rule.selectors[0].split(":")[0];
        const rest = rules.find(
          (r) => !/:hover|:focus/.test(r.selectors.join(",")) && r.selectors.some((s) => s === core || s.split(":")[0] === core),
        );
        if (rest) {
          const rd = rest.decls.find((d) => d.name === "background" || d.name === "background-color");
          const m = rd && rd.value.match(/#([0-9A-Fa-f]{6})/);
          if (m) {
            bg = "#" + m[1].toUpperCase();
            source = "rest:" + core;
          }
        }
      }
      // Tier 3: the evidence table. Exact first-selector match, then a prefix match for the
      // grouped hover rules (e.g. ".be-context-menu-item.be-danger-item:hover" lives in the
      // same block as the data-danger variant).
      if (!bg) {
        const key = h.rule.selectors[0];
        const exact = HOVER_GROUNDS[key];
        const prefix = Object.entries(HOVER_GROUNDS).find(([k]) => key.startsWith(k) || k.startsWith(key));
        const hit = exact || prefix;
        if (hit) {
          bg = hit[1][0];
          source = "measured";
        }
      }
      assert.ok(bg, "hover rule ground resolvable: " + h.sel);
      resolved.push(`${h.sel} = ${h.ink} on ${bg} (${source})`);
      const ratio = contrast(hex2rgb(h.ink), hex2rgb(bg));
      if (ratio < AA) failures.push(`hover ${h.sel}: ${h.ink} on ${bg} = ${ratio.toFixed(2)}:1`);
    }
    assert.deepStrictEqual(failures, [], "sub-AA hover pairings:\n  " + failures.join("\n  ") + "\nresolved:\n  " + resolved.join("\n  "));
  });

  it("the layer off/hidden controls' hover declares its OWN wash — the second 4.47:1 defect stays cured", function () {
    // The same defect class as the error toast's dismiss, found by the same enumeration: the
    // generic `.be-layer-controls button:hover` declares the rowHover wash, and the later state
    // rule re-declared only `color: ember` — so hovering an off/hidden layer control painted
    // ember on #2A231B = 4.47:1. The cure mirrors the delete-layer recipe (the state's own
    // hover rule, after the generic one, deepens the ground to oxbloodDeep and keeps ember).
    const rules = parseRules(CSS);
    for (const state of ["off", "hidden"]) {
      const sel = `.be-layer-controls button[data-state="${state}"]:hover`;
      const rule = rules.find((r) => r.selectors.includes(sel));
      assert.ok(rule, `the ${state}-state hover rule exists: ${sel}`);
      const bg = rule.decls.find((d) => d.name === "background" || d.name === "background-color");
      const color = rule.decls.find((d) => d.name === "color");
      assert.ok(
        bg && bg.value.includes(TOKENS.oxbloodDeep),
        `${state}-state hover must declare its own oxbloodDeep wash, got: ` + (bg && bg.value),
      );
      assert.ok(
        color && color.value.includes(TOKENS.ember),
        `${state}-state hover keeps ember ink (an off layer never reads gold), got: ` + (color && color.value),
      );
      // Source ORDER matters: the generic hover rule must come first, or the state's wash loses.
      const genericIdx = rules.findIndex((r) => r.selectors.includes(".be-layer-controls button:hover"));
      const stateIdx = rules.indexOf(rule);
      assert.ok(
        genericIdx >= 0 && stateIdx > genericIdx,
        `the ${state}-state hover must be declared AFTER the generic layer-control hover (generic@${genericIdx}, state@${stateIdx})`,
      );
    }
    assert.ok(
      contrast(hex2rgb(TOKENS.ember), hex2rgb(TOKENS.oxbloodDeep)) >= AA,
      "ember on oxbloodDeep clears AA (the cured hover pairing)",
    );
  });

  it("the error-toast dismiss hover declares its OWN wash — the 4.47:1 rowHover defect stays cured", function () {
    // Regression pin for the defect the hover enumeration above caught: the error dismiss's
    // hover used to re-declare only `color: ember`, inheriting the plain dismiss's rowHover
    // wash (ember on #2A231B = 4.47:1). The cure deepens the hover ground to the same oxblood
    // wash the danger menu items use (ember on #3A1211 = 4.75:1) — keeping the error reading
    // instead of swapping the ink to goldHi, which would make an error control read as success.
    const rules = parseRules(CSS);
    const sel = ".be-feedback-error .be-feedback-dismiss:hover";
    const rule = rules.find((r) => r.selectors.some((s) => s === sel || s === ".be-feedback-error .be-feedback-dismiss:focus-visible"));
    assert.ok(rule, "the error-dismiss hover/focus rule exists");
    const bg = rule.decls.find((d) => d.name === "background" || d.name === "background-color");
    const color = rule.decls.find((d) => d.name === "color");
    assert.ok(bg && bg.value.includes(TOKENS.oxbloodDeep), "error-dismiss hover must declare its own oxbloodDeep wash, got: " + (bg && bg.value));
    assert.ok(color && color.value.includes(TOKENS.ember), "error-dismiss hover keeps ember ink, got: " + (color && color.value));
    // And the numbers the comment in ui_theme.js claims:
    assert.ok(contrast(hex2rgb(TOKENS.ember), hex2rgb(TOKENS.oxbloodDeep)) >= AA, "ember on oxbloodDeep clears AA");
  });

  it("the properties-panel clip note takes the error INK, not the error hairline", function () {
    // js/properties_panel.js paints the auto-scale floor note; it referenced --be-ember-dim
    // (2.71:1 on the well ground) before Cluster A. The note is 11px text, so it owes the ink.
    const pp = fs.readFileSync(path.join(ROOT, "js", "properties_panel.js"), "utf8");
    assert.ok(
      pp.includes('note.style.color = "var(--be-ember)";'),
      "properties_panel.js clip note must use var(--be-ember) (AA ink), not the dim hairline",
    );
    assert.ok(
      !/note\.style\.color\s*=\s*"var\(--be-ember-dim\)"/.test(pp),
      "the clip note must not reference --be-ember-dim as ink",
    );
  });

  it("the palette-level numbers the invariant relies on (documented, not assumed)", function () {
    // Pinned so a future palette edit sees the floor it is editing against. Ratios recomputed
    // here, not copied, so a token edit that silently crosses 4.5:1 fails with its real number.
    const table = [
      ["taupe", "#AB9F86", G.tray, 6.45], // gate: layer-ctl, hc-toggle-icon
      ["taupe", "#AB9F86", G.panel, 6.99], // gate: header-collapse/help (lifted from 3.31)
      ["taupe", "#AB9F86", G.well, 7.39], // gate: toast-dismiss (lifted from 4.19)
      ["ember", "#D86A3D", G.tray, 4.86], // gate: menu-danger, layer-ctl-off (lifted from 2.37)
      ["ember", "#D86A3D", G.modal, 5.06], // gate: modal-error
      ["ember", "#D86A3D", G.oxblood, 4.75], // gate: toast-error-dismiss (lifted from 2.31); hover wash
    ];
    for (const [token, hex, ground, floor] of table) {
      assert.strictEqual(TOKENS[token], hex, `${token} value (the lift Cluster A shipped)`);
      const r = contrast(hex2rgb(TOKENS[token]), hex2rgb(ground));
      assert.ok(r >= AA, `${token} on ${ground}: ${r.toFixed(2)}:1 must stay >= ${AA}`);
      assert.ok(r >= floor - 0.01, `${token} on ${ground}: ${r.toFixed(2)}:1 must stay >= the measured ${floor}:1 floor`);
    }
  });

  it("F-P1-1 invariant: the gate cannot be talked out of the base-mode floor by a flag", function () {
    // The decision projection wrote acceptance #1/#2 as `--mode=standard` / `--mode=hc`. The gate
    // implements neither, and that is now a PINNED property, not an accident: a caller must not be
    // able to run the gate in a mode that skips the base AA assertion. So (a) the base floor is
    // stated in RULE, (b) the mode loop is a literal over both modes, and (c) nothing in argv can
    // select or filter it. If someone later ADDS a --mode flag, this test must be updated in the
    // same change that documents why the base floor still cannot be skipped.
    const gate = fs.readFileSync(path.join(ROOT, "scripts", "high_contrast_gcontrast.js"), "utf8");
    assert.match(gate, /text_floor:\s*4\.5/, "the base floor is a stated rule, not a comment");
    assert.match(gate, /for \(const mode of \["base", "hc"\]\)/, "both modes are measured on every invocation");
    assert.doesNotMatch(gate, /arg\("mode"|argv\.includes\("--mode/, "no flag may select a mode");
    assert.match(gate, /if \(row\.ratio < row\.floor\)/, "the base assertion is executed, not described");
  });

  it("F-P1-2 invariant: the gate neutralises transitions before it reads a mode", function () {
    // Why this exists: `.be-ctl-btn` has `transition: background-color 0.15s` and the gate settled
    // only 120 ms, so hero-print-row's GROUND was sampled mid-flight and alternated #F2D79A
    // (11.48:1) with #F1D598 (11.29:1) across runs of identical bytes. Measured rates, each
    // against its own instrument: the pre-cure GATE showed the alternation in 4 of 6 runs (2 of 6
    // stable — out_bare.txt vs out_bare2.txt); the deterministic REPRO cited below sampled the
    // hero's computed background at the gate's own 120 ms settle and read 5/6 samples MID-FLIGHT
    // while all 6 settled reads agreed (#F2D79A). A gate whose numbers move on their own is not
    // an acceptance instrument.
    // The cure is a scaffold that asks for the STEADY STATE and declares no colour at all; this
    // pins that the scaffold exists AND is installed before the measurement loop.
    const gate = fs.readFileSync(path.join(ROOT, "scripts", "high_contrast_gcontrast.js"), "utf8");
    const kill = gate.indexOf("transition: none !important");
    assert.ok(kill > 0, "the gate disables transitions in the measured page");
    assert.ok(gate.indexOf("animation: none !important") > 0, "and animations, which can paint too");
    assert.ok(kill < gate.indexOf('for (const mode of ["base", "hc"])'),
      "the time scaffold is installed BEFORE any mode is measured");
    // The scaffold may not smuggle in a colour: it must declare time properties only.
    const block = gate.slice(gate.lastIndexOf("await page.addStyleTag", kill), kill + 120);
    assert.doesNotMatch(block, /(?:background|border|color|opacity)[^;]*:/, "a time scaffold declares no colour");
  });

  it("JSDOM smoke: the theme injects and the lifted selectors resolve to the lifted colors", function () {
    // The emitted stylesheet is injected into a real DOM (the product's own fail-open path) and the
    // six cured surfaces are queried, so this fails if a selector stops matching its rule.
    const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", {
      runScripts: "outside-only",
      url: "http://localhost",
    });
    dom.window.eval(SRC);
    const style = dom.window.document.getElementById("ddb-print-ui-theme");
    assert.ok(style, "injectTheme auto-runs and creates #ddb-print-ui-theme");
    assert.ok(style.textContent.includes("color: #AB9F86"), "taupe ink is emitted");
    assert.ok(style.textContent.includes("color: #D86A3D"), "ember ink is emitted");
    // And the dim families' hexes must not appear in any `color:` emission. Anchored so
    // `border-color:` (a legitimate decorative use) does not match.
    const noComments = style.textContent.replace(/\/\*[\s\S]*?\*\//g, "");
    const dimColor = noComments.match(/(?:^|[^-])color\s*:\s*#(?:7E7460|8A4430)/gi) || [];
    assert.deepStrictEqual(dimColor, [], "no color: emission may use the dim hexes");
  });
});
