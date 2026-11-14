#!/usr/bin/env node
/**
 * high_contrast_gcontrast.js — G-CONTRAST, MEASURED: does high-contrast mode actually clear WCAG AA
 * in the browser?
 *
 * WHAT THE GATE IS, in this project's own vocabulary: "Gate G-CONTRAST passes with measured 4.5:1
 * minimum ratio" (BEYOND-11 AC-5, `conductor/tracks/beyond11_high_contrast_a11y/spec.md`). That
 * claim is about PIXELS AND INK, so it cannot be answered by reading a token table: a palette value
 * that clears 4.5:1 in a Node calculator can still paint a 3.7:1 pair on the page — an inherited
 * color, a later `!important` in another layer, a ground that is transparent where the table assumed
 * a surface. This script boots real Chromium, injects THE PRODUCT'S OWN emitted stylesheet
 * (`require("../js/ui_theme.js").css` — not a copy), builds the chrome's class contract, toggles the
 * product's own `body.hc-mode` class, and reads `getComputedStyle` per pair with the ground resolved
 * by compositing the ancestor background chain.
 *
 * It also reads the PAINTED PIXELS: one screenshot per mode is taken and each visible pair's text
 * box is cropped, so a rule that computes to the right color while something paints over it (an
 * opaque pseudo-element, a background-image, a filter) fails instead of passing.
 *
 * WHAT IS ASSERTED (the pass rule, stated here so it can be argued with)
 * ---------------------------------------------------------------------
 *   ratio_floor    : every measured pair with `.hc-mode` ON must be >= 4.5:1 — WCAG 2.1 AA for
 *                    normal text, which is the card's own AC-2/AC-5 number.
 *   base_floor     : every measured pair with `.hc-mode` OFF (standard mode — the default the
 *                    operator actually sees) must ALSO be >= 4.5:1. Extended by
 *                    accessibility_rescore_20261112 Phase 1: the two dim families (taupeFaint,
 *                    emberDim) were painted as ink on six base-mode surfaces (collapse/help
 *                    header buttons, locked/off layer controls, toast dismiss buttons) and
 *                    measured 2.31-4.19:1. Their ink uses now take taupe/ember, which clear AA
 *                    on every chrome ground; the dim tokens remain for decorative hairlines.
 *   aaa_report     : every pair also reports its 7:1 (AAA) status. AAA is NOT the floor: the scored
 *                    matrix's SC-H3 text says 7:1 while the card says 4.5:1, and the AC wins. A pair
 *                    that cannot reach 7:1 is named with its number rather than rounded up.
 *   pair_identity  : each pair declares the token that is supposed to paint it, and the measured
 *                    color must BE that token's value. This is what makes the gate a check of the
 *                    product rather than of this script's expectations.
 *   non_vacuity    : a pair that cannot be found, has no resolved ground, or has a translucent
 *                    foreground FAILS the run (it is never silently skipped), the pair count must be
 *                    at least MIN_PAIRS, and at least MIN_VISIBLE_PAIRS must actually render.
 *   mode_is_real   : `.hc-mode` must CHANGE at least MIN_CHANGED pairs. A run where the class does
 *                    nothing is the "feature absent" failure this card was filed for, and it must
 *                    not be reportable as a pass.
 *   paint_agrees   : for each visible pair, the strongest pixel in the cropped text box must reach
 *                    at least 90% of the weaker of (its computed ratio, the 4.5:1 floor). This is
 *                    deliberately tolerant of anti-aliasing; it fails when the ink does not paint at
 *                    all (max pixel contrast ~1.0).
 *
 * OUTPUT: `temp/visual_logs/beyond11_gcontrast/` — one screenshot per mode and `report.json` (every
 * pair's expected token, measured color, ground, ratio, AAA status and pixel agreement, plus the
 * verdict and the stylesheet's sha256, so a reader can tell WHICH bytes produced the numbers).
 *
 * USAGE
 *   node scripts/high_contrast_gcontrast.js            # verdict, exit 0 = PASS
 *   node scripts/high_contrast_gcontrast.js --quiet    # only the verdict line and the failures
 *   node scripts/high_contrast_gcontrast.js --headed   # watch it run (debugging)
 */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { chromium } = require("playwright");
const { PNG } = require("pngjs");
const UiTheme = require("../js/ui_theme.js");

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "temp", "visual_logs", "beyond11_gcontrast");

/** The verdict's own numbers, stated here so the pass rule can be argued with. */
const RULE = {
  ratio_floor: 4.5, // WCAG 2.1 AA normal text — the card's AC-2/AC-5 floor
  aaa_ratio: 7.0, // reported per pair, NOT enforced (see the header)
  min_pairs: 30, // a run that measures less than this is not a run
  min_visible_pairs: 26, // and this many must actually render on the page
  require_hc_to_change_at_least: 20, // `.hc-mode` must be doing real work
  paint_agreement: 0.9, // see paint_agrees
  // Phase 1 of accessibility_rescore_20261112 (Cluster A): the floor the HC-mode card
  // established now also applies to STANDARD (base) mode. The base palette is the identity
  // the operator sees by default, so a base pair below AA is the same defect HC mode was
  // filed to cure — measured, not chosen by eye. Base mode asserts the floor directly; HC
  // mode keeps its own (stricter) token-identity + paint checks.
  base_ratio_floor: 4.5,
  // F-P1-2 (2026-11-12, accessibility_rescore_20261112 Phase 4): the settle the modes are read
  // after, stated here because a run that reads mid-transition is not a repeatable run.
  // Transitions/animations are disabled in the page (see the GATE SCAFFOLD (time) block) so this
  // wait only settles layout; measured stability: hero-print-row's ground is #F2D79A on 4/4
  // consecutive runs of unchanged bytes (temp/scratch/be12_phase4/stability.js), vs 4/6 before.
  settle_ms: 120,
};

// ---------------------------------------------------------------------------------------------
// THE PAIRS. Each one is a text (or meaningful-glyph) surface the product really renders, named by
// the selector the product's own CSS targets, with the token that is supposed to paint it in each
// mode. The `hc` column is the design statement; a mismatch is a FAIL, and the fix is the CSS, never
// this table.
// ---------------------------------------------------------------------------------------------
const PAIRS = [
  { id: "panel-title", selector: ".be-ctl-title", base: "bone", hc: "hcBone" },
  { id: "tray-head", selector: ".be-ctl-tray-head", base: "boneDim", hc: "hcBoneDim" },
  { id: "hc-toggle-row", selector: "#be-btn-high-contrast", base: "bone", hc: "hcBone" },
  { id: "hc-toggle-icon", selector: "#be-btn-high-contrast .be-ctl-ico", base: "taupe", hc: "hcTaupe" },
  { id: "hero-print-row", selector: ".be-ctl-btn.be-ctl-hero", base: "goldInk", hc: "goldInk" },
  { id: "add-shape-row", selector: "#be-btn-add-shape", base: "bone", hc: "hcBone" },
  { id: "header-collapse", selector: "#be-ctl-collapse", base: "taupe", hc: "hcTaupeFaint" },
  { id: "header-help", selector: "#be-ctl-help", base: "taupe", hc: "hcTaupeFaint" },
  { id: "props-label", selector: "#print-enhance-properties-panel label", base: "bone", hc: "hcBone" },
  { id: "props-empty", selector: ".be-prop-panel-empty", base: "bone", hc: "hcBone" },
  { id: "layer-header", selector: ".be-layer-panel-header", base: "bone", hc: "hcBone" },
  { id: "layer-section-head", selector: ".be-layer-section-header", base: "boneDim", hc: "hcBoneDim" },
  { id: "layer-row", selector: ".be-layer-row", base: "bone", hc: "hcBone" },
  { id: "layer-row-hidden", selector: ".be-layer-row-hidden > span:first-child", base: "taupe", hc: "hcTaupe" },
  { id: "layer-ctl", selector: ".be-layer-controls button:not([data-state])", base: "taupe", hc: "hcTaupe" },
  { id: "layer-ctl-locked", selector: '.be-layer-controls button[data-state="locked"]', base: "taupe", hc: "hcTaupeFaint" },
  { id: "layer-ctl-off", selector: '.be-layer-controls button[data-state="off"]', base: "ember", hc: "hcEmberDim" },
  { id: "layer-mode-seg", selector: ".be-layer-mode-seg:not(.be-layer-mode-on)", base: "taupe", hc: "hcTaupe" },
  { id: "layer-mode-on", selector: ".be-layer-mode-seg.be-layer-mode-on", base: "bone", hc: "hcBone" },
  { id: "add-layer", selector: ".be-add-layer-btn", base: "bone", hc: "hcBone" },
  { id: "modal-title", selector: ".be-modal h3", base: "bone", hc: "hcBone" },
  { id: "modal-message", selector: ".be-modal-message", base: "taupe", hc: "hcTaupe" },
  { id: "modal-field-label", selector: ".be-field-label", base: "taupe", hc: "hcTaupe" },
  { id: "modal-hint", selector: ".be-modal-hint", base: "taupe", hc: "hcTaupe" },
  { id: "modal-cancel", selector: ".be-modal-cancel", base: "taupe", hc: "hcTaupe" },
  { id: "modal-ok", selector: ".be-modal-ok", base: "goldInk", hc: "goldInk" },
  { id: "modal-error", selector: ".be-modal-message-error", base: "ember", hc: "hcEmber" },
  { id: "modal-tab-active", selector: ".be-modal-tabs button.be-active", base: "gold", hc: "hcGold" },
  { id: "modal-tab", selector: ".be-modal-tabs button:not(.be-active)", base: "taupe", hc: "hcTaupe" },
  { id: "menu-item", selector: ".be-context-menu-item", base: "bone", hc: "hcBone" },
  { id: "menu-danger", selector: '.be-context-menu-item[data-danger="true"]', base: "ember", hc: "hcEmber" },
  { id: "toast", selector: ".be-feedback", base: "bone", hc: "hcBone" },
  { id: "toast-dismiss", selector: ".be-feedback .be-feedback-dismiss", base: "taupe", hc: "hcTaupeFaint" },
  { id: "toast-error", selector: ".be-feedback-error", base: "bone", hc: "hcBone" },
  { id: "toast-error-dismiss", selector: ".be-feedback-error .be-feedback-dismiss", base: "ember", hc: "hcEmberDim" },
  { id: "hint-text", selector: "#be-onboarding-hint .be-onboarding-hint-text", base: "bone", hc: "hcBone" },
  { id: "hint-more", selector: "#be-onboarding-hint .be-onboarding-hint-more", base: "bone", hc: "hcBone" },
  { id: "progress", selector: ".be-progress", base: "boneDim", hc: "hcBoneDim" },
  { id: "restore-what", selector: ".be-restore-what", base: "bone", hc: "hcBone" },
  { id: "restore-status", selector: ".be-restore-status", base: "boneDim", hc: "hcBoneDim" },
  { id: "restore-when", selector: ".be-restore-when", base: "taupe", hc: "hcTaupe" },
];

// ---------------------------------------------------------------------------------------------
// The chrome's class contract. This is markup, not a copy of the stylesheet: the CSS under test is
// the product's own emitted sheet, injected verbatim, and the state under test is the product's own
// body class. The structure mirrors what js/controls.js, js/modals.js, js/dom/layer_manager.js,
// js/context_menu.js and the onboarding card build, so every selector in PAIRS is exercised on the
// element type it really lives on (a row is a button, a value is a span, an input is an input).
// ---------------------------------------------------------------------------------------------
function chromeMarkup() {
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>G-CONTRAST</title></head>
<body>
  <div id="print-enhance-controls">
    <div class="be-ctl-topbar">
      <span class="be-ctl-title">Beyond Print</span>
      <button id="be-ctl-help" class="be-ctl-btn">?</button>
      <button id="be-ctl-off" class="be-ctl-btn">&#x23FB;</button>
      <button id="be-ctl-collapse" class="be-ctl-btn">&#x2013;</button>
    </div>
    <div class="be-ctl-scroll">
      <div class="be-ctl-tray be-ctl-tray-output">
        <div class="be-ctl-tray-head">OUTPUT</div>
        <div class="be-ctl-hero-wrap">
          <button class="be-ctl-btn be-ctl-hero"><span class="be-ctl-ico">&#x25AE;</span><span class="be-ctl-label">Print</span></button>
        </div>
        <button class="be-ctl-btn" id="be-btn-high-contrast" aria-pressed="false">
          <span class="be-ctl-ico">&#x25C9;</span><span class="be-ctl-label">High Contrast</span>
        </button>
        <button class="be-ctl-btn" id="be-btn-add-shape">
          <span class="be-ctl-ico">+</span><span class="be-ctl-label">Add Shape</span>
        </button>
      </div>
    </div>
  </div>

  <div id="print-enhance-properties-panel">
    <h4>PROPERTIES</h4>
    <label>Opacity</label>
    <div class="be-prop-panel-empty">Nothing selected</div>
  </div>

  <div id="print-enhance-layer-manager" class="be-layer-panel">
    <div class="be-layer-panel-header"><strong>Layers</strong><button>x</button></div>
    <div class="be-layer-section-header"><span>BACKGROUND</span></div>
    <div class="be-layer-row">
      <span>Backdrop</span>
      <div class="be-layer-controls">
        <button class="be-layer-eye">E</button>
        <button data-state="locked">L</button>
        <button data-state="off">O</button>
      </div>
    </div>
    <div class="be-layer-row be-layer-row-hidden"><span>Hidden layer</span></div>
    <div class="be-layer-mode-seg be-layer-mode-on">Edit</div>
    <div class="be-layer-mode-seg">View</div>
    <button class="be-add-layer-btn">Add layer</button>
  </div>

  <div class="be-modal">
    <h3>Print settings</h3>
    <p class="be-modal-message">Choose paper size in the browser dialog.</p>
    <div class="be-field-label">Paper</div>
    <input type="text" value="Letter" />
    <div class="be-modal-hint">The extension prints at 100% scale.</div>
    <div class="be-modal-message-error">That file could not be read.</div>
    <div class="be-modal-tabs"><button class="be-active">Page</button><button>Margins</button></div>
    <div class="be-modal-actions">
      <button class="be-modal-cancel">Cancel</button>
      <button class="be-modal-ok">OK</button>
    </div>
  </div>

  <div class="be-context-menu">
    <button class="be-context-menu-item">Duplicate</button>
    <button class="be-context-menu-item" data-danger="true">Delete</button>
  </div>

  <div class="be-feedback">
    <span class="be-feedback-tick"></span><span class="be-feedback-msg">Layout saved</span>
    <button class="be-feedback-dismiss">x</button>
  </div>
  <div class="be-feedback be-feedback-error">
    <span class="be-feedback-tick"></span><span class="be-feedback-msg">Save failed</span>
    <button class="be-feedback-dismiss">x</button>
  </div>

  <div id="be-onboarding-hint">
    <div class="be-onboarding-hint-text">Drag a block to move it</div>
    <button class="be-onboarding-hint-more">More</button>
    <button class="be-onboarding-hint-dismiss">Got it</button>
  </div>

  <div class="be-progress">Saving...</div>

  <div class="be-restore-row">
    <span class="be-restore-what">Restore backup</span>
    <span class="be-restore-status">2 backups found</span>
    <span class="be-restore-when">3 days ago</span>
  </div>
</body></html>`;
}

function arg(name, fallback) {
  const i = process.argv.indexOf("--" + name);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
}

const flag = (name) => process.argv.includes("--" + name);

function sha256(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

/** WCAG 2.1 relative luminance + contrast ratio (used for the PIXEL stage; the pair stage does its
 *  arithmetic in the page so it can read the live computed styles). */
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

/** The in-page measurement. Stringified into the page (MV3-safe, no closure over Node state). */
async function measureInPage(page, pairs) {
  return page.evaluate((defs) => {
    function parseColor(str) {
      if (!str) return null;
      if (str === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
      const m = /rgba?\(([^)]+)\)/.exec(str);
      if (!m) return null;
      const parts = m[1]
        .split(/[,/\s]+/)
        .filter((x) => x !== "")
        .map(Number);
      if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
      return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
    }
    function over(src, dst) {
      const a = src.a + dst.a * (1 - src.a);
      if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
      const mix = (s, d) => (s * src.a + d * dst.a * (1 - src.a)) / a;
      return { r: mix(src.r, dst.r), g: mix(src.g, dst.g), b: mix(src.b, dst.b), a };
    }
    /** The ground a text node really sits on: composite every ancestor background, bottom-up. The
     *  page itself is white, which is what an unpainted document shows. */
    function groundFor(el) {
      const layers = [];
      let node = el;
      while (node && node.nodeType === 1) {
        const cs = getComputedStyle(node);
        let c = parseColor(cs.backgroundColor);
        if ((!c || c.a === 0) && cs.backgroundImage && cs.backgroundImage !== "none") {
          const grad = /rgba?\([^)]+\)/.exec(cs.backgroundImage);
          if (grad) c = parseColor(grad[0]);
        }
        if (c && c.a > 0) layers.push(c);
        node = node.parentElement;
      }
      let out = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = layers.length - 1; i >= 0; i -= 1) out = over(layers[i], out);
      return { ground: out, layerCount: layers.length };
    }
    function lum(c) {
      const f = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    }
    const hex = (c) =>
      "#" +
      [c.r, c.g, c.b]
        .map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();

    return defs.map((d) => {
      const el = document.querySelector(d.selector);
      if (!el) return { id: d.id, found: false };
      const cs = getComputedStyle(el);
      const fg = parseColor(cs.color);
      if (!fg || fg.a < 1) return { id: d.id, found: true, translucentInk: true, fg: cs.color };
      const { ground, layerCount } = groundFor(el);
      const la = lum(fg);
      const lb = lum(ground);
      const ratio = (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
      const rect = el.getBoundingClientRect();
      const visible = el.getClientRects().length > 0 && rect.width > 2 && rect.height > 2 && cs.visibility !== "hidden" && cs.display !== "none";
      return {
        id: d.id,
        found: true,
        fg: hex(fg),
        fgRaw: cs.color,
        ground: hex(ground),
        groundLayers: layerCount,
        ratio: Math.round(ratio * 100) / 100,
        visible,
        fontSize: cs.fontSize,
        rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
      };
    });
  }, pairs);
}

/** Crop one pair's text box out of a mode screenshot and report the strongest ink pixel's contrast
 *  against the measured ground. Anti-aliasing is expected; a pair whose ink never paints is not. */
function paintAgreement(png, measured) {
  if (!measured.visible || !measured.rect) return { ok: false, reason: "not visible" };
  const { x, y, width, height } = measured.rect;
  const pad = 1;
  const x0 = Math.max(0, x + pad);
  const y0 = Math.max(0, y + pad);
  const x1 = Math.min(png.width, x + width - pad);
  const y1 = Math.min(png.height, y + height - pad);
  if (x1 <= x0 || y1 <= y0) return { ok: false, reason: "box outside the screenshot" };
  const ground = {
    r: parseInt(measured.ground.slice(1, 3), 16),
    g: parseInt(measured.ground.slice(3, 5), 16),
    b: parseInt(measured.ground.slice(5, 7), 16),
  };
  let best = 1;
  let bestPixel = null;
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      const idx = (png.width * py + px) << 2;
      const p = { r: png.data[idx], g: png.data[idx + 1], b: png.data[idx + 2] };
      const c = contrast(p, ground);
      if (c > best) {
        best = c;
        bestPixel = p;
      }
    }
  }
  return {
    ok: true,
    maxPixelRatio: Math.round(best * 100) / 100,
    pixel: bestPixel ? "#" + [bestPixel.r, bestPixel.g, bestPixel.b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase() : null,
  };
}

async function main() {
  const quiet = flag("quiet");
  // `--stylesheet <path>` exists so the gate's RED evidence is reproducible: point it at any
  // version of the theme (e.g. `git show HEAD~1:js/ui_theme.js > temp/…/ui_theme_pre.js`) and it
  // must FAIL. A gate that has never failed is not evidence.
  const stylesheetPath = arg("stylesheet", null);
  const themeModule = stylesheetPath ? require(path.resolve(ROOT, stylesheetPath)) : UiTheme;
  const css = themeModule.css;
  const tokens = themeModule.tokens;
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: !flag("headed") });
  const failures = [];
  const report = {
    gate: "G-CONTRAST",
    claim: "High-contrast mode meets WCAG 2.1 AA 4.5:1 on every measured text/glyph pair (BEYOND-11 AC-2/AC-5)",
    rule: RULE,
    tokens_relevant: Object.fromEntries(
      Object.entries(tokens).filter(([k]) => /^hc/.test(k) || ["bone", "boneDim", "taupe", "taupeFaint", "gold", "goldHi", "goldInk", "ember", "emberDim"].includes(k)),
    ),
    stylesheet_sha256: sha256(css),
    measured_at: new Date().toISOString(),
    modes: {},
  };

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
    await page.setContent(chromeMarkup(), { waitUntil: "load" });
    await page.addStyleTag({ content: css });
    // GATE SCAFFOLD (geometry) — not product CSS. Where a scaffold is needed it must be the kind
    // that cannot move a contrast number, and every scaffold this gate installs is listed here and
    // below (the second one neutralises TIME, not colour: see F-P1-2).
    // The chrome's surfaces are position:fixed/absolute because in the product they float over the
    // sheet; rendered together they would stack on top of each other and every pixel crop would
    // sample a neighbour. This puts them in normal flow so each pair's box is its own paint.
    // It declares geometry ONLY (position/margin/inset): no color, background, border, font or
    // opacity, so it cannot move a contrast number.
    await page.addStyleTag({
      content: `html body #print-enhance-controls,
html body #print-enhance-layer-manager,
html body .be-layer-panel,
html body #print-enhance-properties-panel,
html body .be-modal,
html body .be-modal-overlay,
html body .be-context-menu,
html body .be-feedback,
html body #be-onboarding-hint,
html body .be-progress,
html body .be-restore-row,
html body .be-activation-overlay-card,
html body .be-activation-overlay {
  position: static !important;
  inset: auto !important;
  transform: none !important;
  margin: 10px !important;
  max-height: none !important;
}`,
    });
    // GATE SCAFFOLD, second half — TIME, not colour (F-P1-2, accessibility_rescore_20261112).
    // `.be-ctl-btn` declares `transition: border-color 0.15s, background-color 0.15s`, and the
    // settle wait below is 120 ms, so toggling `.hc-mode` could be sampled MID-FLIGHT:
    // `hero-print-row`'s ground alternated #F2D79A (11.48:1) and #F1D598 (11.29:1, an interpolated
    // frame) across runs of the SAME bytes. Measured rates, each against its own instrument: the
    // pre-cure GATE showed the alternation in 4 of 6 runs (2 of 6 stable, temp/scratch/be12_phase4/
    // out_bare.txt vs out_bare2.txt); the deterministic root-cause REPRO (transition_race.js, exit
    // 0) sampled the hero's computed background at the gate's own 120 ms settle and read 5 of 6
    // samples MID-FLIGHT while all 6 settled reads agreed (#F2D79A). A gate whose numbers move on
    // their own cannot be the acceptance instrument for a contrast claim. Killing transitions asks the page for its STEADY STATE,
    // which is what every pair in this gate declares; it changes no colour value, only when the
    // value is read. The wait below stays because pseudo-element layout still needs a frame.
    await page.addStyleTag({
      content: `html body *, html body *::before, html body *::after {
  transition: none !important;
  animation: none !important;
}`,
    });
    await page.emulateMedia({ media: "screen" });

    for (const mode of ["base", "hc"]) {
      await page.evaluate((on) => document.body.classList.toggle("hc-mode", on), mode === "hc");
      // One frame settles pseudo-element/transition work before the screenshot.
      await page.waitForTimeout(120);
      const measured = await measureInPage(page, PAIRS);
      const shot = path.join(OUT_DIR, `chrome_${mode}.png`);
      const buffer = await page.screenshot({ path: shot, fullPage: true });
      const png = PNG.sync.read(buffer);
      report.modes[mode] = { screenshot: path.relative(ROOT, shot), pairs: [] };

      for (let i = 0; i < PAIRS.length; i += 1) {
        const def = PAIRS[i];
        const m = measured[i];
        const expectedToken = def[mode];
        const expectedHex = tokens[expectedToken];
        const row = { id: def.id, selector: def.selector, expected_token: expectedToken, expected_hex: expectedHex, mode };
        if (!m || !m.found) {
          row.verdict = "MISSING";
          failures.push(`${mode}/${def.id}: selector ${def.selector} rendered nothing`);
          report.modes[mode].pairs.push(row);
          continue;
        }
        if (m.translucentInk) {
          row.verdict = "TRANSLUCENT_INK";
          failures.push(`${mode}/${def.id}: foreground ${m.fg} is not opaque`);
          report.modes[mode].pairs.push(row);
          continue;
        }
        row.measured_hex = m.fg;
        row.ground_hex = m.ground;
        row.ground_layers = m.groundLayers;
        row.ratio = m.ratio;
        row.aaa = m.ratio >= RULE.aaa_ratio;
        row.font_size = m.fontSize;
        row.visible = m.visible;
        row.token_matches = String(expectedHex).toUpperCase() === m.fg.toUpperCase();
        const pix = paintAgreement(png, m);
        row.paint = pix;
        if (mode === "hc") {
          const floor = Math.min(m.ratio, RULE.ratio_floor) * RULE.paint_agreement;
          row.paint_required = Math.round(floor * 100) / 100;
          if (!pix.ok) {
            row.verdict = "NOT_PAINTED";
            failures.push(`hc/${def.id}: ${pix.reason}`);
          } else if (pix.maxPixelRatio < floor) {
            row.verdict = "PAINT_DISAGREES";
            failures.push(
              `hc/${def.id}: the box paints ${pix.maxPixelRatio}:1 but the computed style says ${m.ratio}:1 (floor ${Math.round(floor * 100) / 100})`,
            );
          } else if (!row.token_matches) {
            row.verdict = "TOKEN_MISMATCH";
            failures.push(`hc/${def.id}: expected ${expectedToken} ${expectedHex} but the browser painted ${m.fg}`);
          } else if (m.ratio < RULE.ratio_floor) {
            row.verdict = "BELOW_AA";
            failures.push(`hc/${def.id}: ${m.ratio}:1 < ${RULE.ratio_floor}:1 (${m.fg} on ${m.ground})`);
          } else {
            row.verdict = "PASS";
          }
        } else {
          row.verdict = row.token_matches ? "BASE_AS_DESIGNED" : "BASE_TOKEN_MISMATCH";
          if (!row.token_matches) failures.push(`base/${def.id}: expected ${expectedToken} ${expectedHex} but the browser painted ${m.fg}`);
          // Base-mode AA floor (accessibility_rescore_20261112 Phase 1). Token identity says the
          // browser painted what the palette declares; this says what the palette declares is
          // actually legible. A pair can pass identity and still fail here — that is the defect
          // class this extension exists to catch.
          if (m.ratio < RULE.base_ratio_floor) {
            row.verdict = "BASE_BELOW_AA";
            failures.push(
              `base/${def.id}: ${m.ratio}:1 < ${RULE.base_ratio_floor}:1 (${m.fg} on ${m.ground}) — standard-mode pair is below WCAG AA`,
            );
          }
        }
        report.modes[mode].pairs.push(row);
      }
    }

    const hcPairs = report.modes.hc.pairs;
    const basePairs = report.modes.base.pairs;

    // --- non-vacuity and mode-is-real -------------------------------------------------------
    const measuredCount = hcPairs.filter((p) => typeof p.ratio === "number").length;
    const visibleCount = hcPairs.filter((p) => p.visible).length;
    const changed = hcPairs.filter((p, i) => {
      const b = basePairs[i];
      return typeof p.measured_hex === "string" && b && p.measured_hex !== b.measured_hex;
    }).length;

    if (measuredCount < RULE.min_pairs) {
      failures.push(`VACUOUS: measured ${measuredCount} pairs, the rule requires ${RULE.min_pairs}`);
    }
    if (visibleCount < RULE.min_visible_pairs) {
      failures.push(`VACUOUS: only ${visibleCount} pairs rendered, the rule requires ${RULE.min_visible_pairs}`);
    }
    if (changed < RULE.require_hc_to_change_at_least) {
      failures.push(
        `MODE-IS-A-NO-OP: .hc-mode changed ${changed} pairs, the rule requires ${RULE.require_hc_to_change_at_least} — the mode is not doing real work`,
      );
    }

    const below = hcPairs.filter((p) => typeof p.ratio === "number" && p.ratio < RULE.ratio_floor);
    const belowAaa = hcPairs.filter((p) => typeof p.ratio === "number" && p.ratio < RULE.aaa_ratio);
    const worst = hcPairs.filter((p) => typeof p.ratio === "number").sort((a, b) => a.ratio - b.ratio)[0];

    report.summary = {
      pairs_declared: PAIRS.length,
      pairs_measured: measuredCount,
      pairs_visible: visibleCount,
      pairs_changed_by_hc: changed,
      min_ratio: worst ? worst.ratio : null,
      min_ratio_pair: worst ? worst.id : null,
      below_aa: below.map((p) => `${p.id}=${p.ratio}`),
      below_aaa: belowAaa.map((p) => `${p.id}=${p.ratio}`),
      aaa_met: PAIRS.length - belowAaa.length,
      failures,
      verdict: failures.length === 0 ? "PASS" : "FAIL",
    };

    fs.writeFileSync(path.join(OUT_DIR, "report.json"), JSON.stringify(report, null, 2));

    // --- console report ---------------------------------------------------------------------
    if (!quiet) {
      const pct = (r) => `${r.toFixed(2)}:1`;
      console.log("G-CONTRAST — measured in %s Chromium, %d pairs, stylesheet sha256 %s", "headless", PAIRS.length, report.stylesheet_sha256.slice(0, 12));
      console.log("");
      console.log("  %s", "PAIR".padEnd(20) + "TOKEN".padEnd(14) + "ON".padEnd(9) + "RATIO".padEnd(10) + "AAA".padEnd(5) + "PX".padEnd(9) + "VERDICT");
      for (let i = 0; i < hcPairs.length; i += 1) {
        const p = hcPairs[i];
        const b = basePairs[i];
        const px = p.paint && p.paint.ok ? pct(p.paint.maxPixelRatio) : "-";
        console.log(
          "  %s",
          String(p.id).padEnd(20) +
            String(p.expected_token).padEnd(14) +
            String(p.ground_hex || "-").padEnd(9) +
            String(typeof p.ratio === "number" ? pct(p.ratio) : "-").padEnd(10) +
            (p.aaa ? "yes" : "no").padEnd(5) +
            px.padEnd(9) +
            p.verdict +
            (b && typeof b.ratio === "number" ? `   (base ${pct(b.ratio)})` : ""),
        );
      }
      console.log("");
      console.log("  AAA (7:1) met on %d of %d pairs — %d are AA-only: %s", report.summary.aaa_met, PAIRS.length, belowAaa.length, belowAaa.map((p) => `${p.id} ${p.ratio}:1`).join(", ") || "none");
      console.log("  .hc-mode changed %d of %d measured pairs", changed, PAIRS.length);
      console.log("  report: %s", path.relative(ROOT, path.join(OUT_DIR, "report.json")));
      console.log("");
    }
    if (failures.length) {
      console.log("G-CONTRAST FAIL — %d failure(s):", failures.length);
      for (const f of failures) console.log("  - %s", f);
    } else {
      const baseBelow = basePairs.filter((p) => typeof p.ratio === "number" && p.ratio < RULE.base_ratio_floor);
      console.log(
        `G-CONTRAST PASS — every measured pair clears ${RULE.ratio_floor}:1 in high-contrast mode (worst ${worst.id} at ${worst.ratio.toFixed(2)}:1, ${belowAaa.length} pair(s) AA-only); standard mode clears the same ${RULE.base_ratio_floor}:1 floor on all ${basePairs.length - baseBelow.length}/${basePairs.length} pairs.`,
      );
    }
    return failures.length === 0 ? 0 : 1;
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error("G-CONTRAST ERROR — the gate could not run:", err && err.stack ? err.stack : err);
      process.exit(2);
    });
}

module.exports = { PAIRS, RULE, contrast, luminance };
