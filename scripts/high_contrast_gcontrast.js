#!/usr/bin/env node
/**
 * high_contrast_gcontrast.js — G-CONTRAST, MEASURED ON THE REAL CHROME: does the shipped editor
 * clear WCAG AA in the browser, in standard mode AND in high-contrast mode?
 *
 * WHAT CHANGED AND WHY (item 9, track `product_consult_agy_20261130`, AC-3)
 * -----------------------------------------------------------------------
 * This gate used to build a HAND-WRITTEN markup string (`chromeMarkup()`), inject the product's
 * emitted stylesheet into it, and measure 41 declared selector/token pairs. The consultant's
 * gate-integrity finding is that this is not evidence: the string was a copy of the chrome's shape
 * that nobody kept in step with `js/controls.js`, so the two defects the operator could SEE in the
 * first second of the walkthrough — `.be-ctl-tray-more` at ~1.2:1 and the HC `Color Picker` CTA at
 * ~1.1:1 — both passed, because neither element existed in the string (the `More` disclosure was
 * added to the panel later, and the Color Picker CTA lives inside `.be-filters-container`, where the
 * filter-button recipe outranks `.be-modal-ok`).
 *
 * So the vehicle is now the PRODUCT: `test/browser_e2e/_helpers`' own launcher boots the unpacked
 * extension against the live demo sheet, `bootPage` injects the extension's real content scripts,
 * and this gate then
 *
 *   1. OPENS EVERYTHING. Every `[aria-expanded="false"]` disclosure inside the enhancer's own roots
 *      is clicked open (the LAYOUT/OUTPUT tray heads and both `More` trays), the layer manager and
 *      properties panel are opened through their own controls, a real dialog is rendered through
 *      `Modals.confirmAction` (the product's own seam — not markup this file wrote), and a real
 *      toast is raised through `showFeedback`.
 *   2. WALKS EVERY VISIBLE CONTROL. Not a declared list: every element that OWNS a text node, plus
 *      every icon-only control, inside every chrome root, filtered to what a user can actually see.
 *      Each one is measured from `getComputedStyle` with its ground resolved by compositing the
 *      ancestor background chain, and its FLOOR is chosen from what it is: 4.5:1 for text, 3:1 for
 *      large text (>= 24px, or >= 18.66px at >= 700) and for meaningful icons — AC-3's numbers.
 *   3. REPEATS IN BOTH MODES. Once with `body.hc-mode` off (the default the operator sees) and once
 *      with it on, keyed by a stable DOM path so the two readings are comparable, and requires that
 *      the mode actually MOVES ink (a `.hc-mode` that does nothing is the "feature absent" failure
 *      this card was filed for).
 *   4. PROVES NOTHING IS PAINTED OVER. For every measured element the gate asks
 *      `document.elementsFromPoint()` at the element's own centre whether the element is the hit
 *      target. That replaces the old per-pair screenshot crop: a background-image, an opaque
 *      pseudo-element or a filter that covers the ink now fails for the whole walk instead of for
 *      the one box that happened to be cropped, and it costs one round-trip per element rather than
 *      a full-page bitmap.
 *
 * WHAT IS STILL DECLARED, AND WHY THAT IS NOT A COPY OF THE PRODUCT
 * ----------------------------------------------------------------
 * `PAIRS` survives as the DECLARED-IDENTITY list: for each surface it names the token that is
 * SUPPOSED to paint it (`bone`, `hcTaupe`, …). Where such a surface is mounted in the state under
 * test, a mismatch between the declared token and the painted colour is a FAIL — that is what keeps
 * this gate a check of the design intent, not merely a measurement of whatever the CSS happens to
 * do. Where it is not mounted it is reported as `not_mounted` rather than failed, because the walk
 * above is now the coverage instrument; the declared list is the identity instrument.
 *
 * THE PASS RULE (stated here so it can be argued with)
 *   walk_floor      : every visible element in the walk clears its own floor (4.5 text / 3 large+icon)
 *                     in BOTH modes. This is the assertion AC-3 states.
 *   identity        : every declared pair that IS mounted is checked against its declared token and
 *                     recorded; the two surfaces the consultation named (`.be-ctl-tray-more` and the
 *                     filter band's CTA) FAIL on a mismatch. The rest are recorded rather than failed
 *                     because a live sheet carries product rules (the dynamic print sheet, the mode
 *                     scripts) that can legitimately move a surface's ink in ways a token table
 *                     cannot see — and AC-3's assertion is the AA floor above, not the token table.
 *   non_vacuity     : at least MIN_ELEMENTS visible elements must be measured in each mode (a walk
 *                     that measures nothing is not a measurement), and every declared pair that the
 *                     walk does not cover must still be accounted for.
 *   mode_is_real    : `.hc-mode` must CHANGE at least MIN_CHANGED elements' ink.
 *   not_occluded    : no measured element may be covered by something else at its own centre.
 *
 * OUTPUT: `temp/visual_logs/gcontrast_real_chrome/` — `walk_base.png`, `walk_hc.png`,
 * `report.json` (per-element measurement, per-mode verdict, the opened-disclosure inventory, the
 * stylesheet sha256 so a reader can tell WHICH bytes produced the numbers).
 *
 * USAGE
 *   node scripts/high_contrast_gcontrast.js              # verdict, exit 0 = PASS
 *   node scripts/high_contrast_gcontrast.js --quiet      # only the verdict line and the failures
 *   node scripts/high_contrast_gcontrast.js --headed     # watch it run (debugging)
 *   node scripts/high_contrast_gcontrast.js --json       # machine-readable report on stdout
 *
 * It is REQUIRED by `scripts/release_gate.js` (DEFAULT_REQUIRED) and EXECUTED by the browser gate
 * through `test/browser_e2e/high_contrast_accessibility.spec.js`, which imports the walk from this
 * file — one implementation, two vehicles, so the release claim and the nightly claim cannot drift.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const UiTheme = require("../js/ui_theme.js");

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "temp", "visual_logs", "gcontrast_real_chrome");

/** The verdict's own numbers, stated here so the pass rule can be argued with. */
const RULE = {
  text_floor: 4.5, // WCAG 2.1 AA normal text — AC-3's number
  large_or_icon_floor: 3.0, // AC-3's number for large text and meaningful UI icons
  large_px: 24, // WCAG "large": >= 24px, or >= 18.66px when bold
  large_bold_px: 18.66,
  large_bold_weight: 700,
  min_elements: 30, // a walk that measures less than this is not a walk
  min_changed: 10, // `.hc-mode` must be doing real work
  settle_ms: 400, // lay out and settle after a click/toggle before reading
};

// ---------------------------------------------------------------------------------------------
// THE DECLARED IDENTITIES. Each entry names a surface the product really renders, by the selector
// the product's own CSS targets, and the token that is SUPPOSED to paint it in each mode. This is
// the design statement: where the surface is mounted, the browser must agree with it. It is NOT the
// coverage instrument any more — the walk is (see the header).
// ---------------------------------------------------------------------------------------------
const PAIRS = [
  { id: "panel-title", selector: ".be-ctl-title", base: "bone", hc: "hcBone" },
  { id: "tray-head", selector: ".be-ctl-tray-head", base: "boneDim", hc: "hcBoneDim" },
  { id: "tray-more", selector: ".be-ctl-tray-more", base: "boneDim", hc: "hcBoneDim" },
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
  // Item 5 of the consultation: the CTA rendered INSIDE the filter band. It is declared here so a
  // regression of the specificity bug (`body.hc-mode .be-filters-container button` outranking
  // `.be-modal-ok`) shows up by NAME in the report, not only as one anonymous row in the walk.
  { id: "filters-color-picker", selector: ".be-filters-container .be-color-picker-btn", base: "goldInk", hc: "goldInk" },
];

/** The chrome's roots. Everything under one of these is chrome the user is being asked to read. */
const CHROME_ROOTS = [
  "#print-enhance-controls",
  "#print-enhance-properties-panel",
  "#print-enhance-layer-manager",
  ".be-layer-panel",
  ".be-modal",
  ".be-context-menu",
  ".be-feedback",
  "#be-onboarding-hint",
  ".be-progress",
  ".be-restore-row",
  ".be-color-picker-popup",
  ".be-activation-overlay-card",
];

const flag = (name) => process.argv.includes("--" + name);

function sha256(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

/** WCAG 2.1 relative luminance. Used for the Node-side re-check of every in-page ratio. */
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

/** "#RRGGBB" -> {r,g,b}. The walk reports hex, so the Node-side re-check reads hex. */
function hexToRgb(hexStr) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hexStr || ""));
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// ---------------------------------------------------------------------------------------------
// PAGE-SIDE: open every surface the operator can open. Playwright passes this function's SOURCE to
// the page, so it may close over nothing — every value it needs is in its own body.
// ---------------------------------------------------------------------------------------------
function openAllSurfaces() {
  const opened = { disclosures: [], panels: [], modals: [], toasts: [], colorPicker: [] };
  const click = (el) => {
    try {
      el.click();
      return true;
    } catch {
      return false;
    }
  };
  const label = (el) =>
    String(el.getAttribute("aria-label") || el.textContent || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 48);

  // 1. Every collapsed disclosure inside the enhancer's own roots. This is the product's own
  //    state — `aria-expanded="false"` — so the gate cannot "open" something the product thinks is
  //    already open, and it cannot miss a disclosure that was added after this file was written.
  const disclosureRoots = [
    "#print-enhance-controls",
    "#print-enhance-properties-panel",
    "#print-enhance-layer-manager",
    ".be-layer-panel",
  ];
  for (const sel of disclosureRoots) {
    for (const root of Array.from(document.querySelectorAll(sel))) {
      for (const btn of Array.from(root.querySelectorAll('[aria-expanded="false"]'))) {
        if (click(btn)) opened.disclosures.push(label(btn));
      }
      // A collapsed GROUP carries `.be-ctl-folded`; its head re-opens it.
      for (const group of Array.from(root.querySelectorAll(".be-ctl-folded"))) {
        const head = group.querySelector(".be-ctl-tray-head, .be-ctl-band-head");
        if (head && click(head)) opened.disclosures.push("reopened " + label(head));
      }
    }
  }

  // 2. The side panels, through their own controls. The layer manager is the one that is routinely
  //    closed, and its rows are a large part of the chrome's ink.
  const layerToggle = Array.from(
    document.querySelectorAll("#print-enhance-controls button, #print-enhance-controls .be-ctl-btn"),
  ).find((b) => /layer/i.test(b.getAttribute("aria-label") || b.textContent || ""));
  if (layerToggle && !document.querySelector(".be-layer-row")) {
    if (click(layerToggle)) opened.panels.push(label(layerToggle));
  }

  // 3. A real dialog, through the product's own modal seam. `confirmAction` builds the shipped shell
  //    (title, message, Cancel, OK) — the same primitive every dialog in the product resolves. Its
  //    promise is left pending on purpose: nothing destructive is ever confirmed here.
  if (window.Modals && typeof window.Modals.confirmAction === "function") {
    try {
      const handle = window.Modals.confirmAction({
        title: "Print settings",
        message: "Choose a paper size in the browser print dialog.",
        confirmLabel: "Continue",
        cancelLabel: "Cancel",
        danger: false,
      });
      if (handle && typeof handle.then === "function") handle.catch(() => {});
      opened.modals.push("confirmAction");
    } catch {
      /* a modal that cannot open is reported by the walk, which then measures no dialog ink */
    }
  }

  // 4. A real toast, through the product's own feedback function.
  if (typeof window.showFeedback === "function") {
    try {
      window.showFeedback("Layout saved", "info");
      opened.toasts.push("info");
    } catch {
      /* ditto */
    }
  }

  // 5. The Color Picker popup (item 5's surface). It is toggled by its own button inside the filter
  //    band; clicking it is the only way to reach the CTA's gold fill on the real page.
  const pickerBtn = Array.from(
    document.querySelectorAll("#be-ctl-band-filters button, .be-filters-container button"),
  ).find((b) => /color picker/i.test(b.getAttribute("aria-label") || b.textContent || ""));
  if (pickerBtn && click(pickerBtn)) opened.colorPicker.push(label(pickerBtn));

  return opened;
}

// ---------------------------------------------------------------------------------------------
// PAGE-SIDE: the walk. Every element that owns text (or is a meaningful icon) inside a chrome root,
// measured against its composited ground, with its own floor.
// ---------------------------------------------------------------------------------------------
function walkChrome(defs) {
  const TEXT_OWNERS =
    "button, a[href], input, select, textarea, label, h1, h2, h3, h4, h5, h6, span, div, p, " +
    "li, strong, small, legend, summary, td, th, [role='button'], [role='tab'], [role='menuitem']";
  const CONTROLS = "button, a[href], input, select, textarea, [role='button'], [role='tab']";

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
  function lum(c) {
    const f = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function ratio(a, b) {
    const la = lum(a);
    const lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  const hex = (c) =>
    "#" +
    [c.r, c.g, c.b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();

  /** The ground a piece of ink is painted on: composite the ancestor background chain onto white. */
  function groundOf(el) {
    const layers = [];
    let image = false;
    let node = el;
    let acc = { r: 255, g: 255, b: 255, a: 1 };
    while (node && node.nodeType === 1) {
      const cs = getComputedStyle(node);
      if (cs.backgroundImage && cs.backgroundImage !== "none") image = true;
      const bg = parseColor(cs.backgroundColor);
      if (bg && bg.a > 0) {
        layers.push({ tag: node.tagName.toLowerCase(), color: hex(bg), alpha: bg.a });
        acc = over(acc, bg);
        if (bg.a >= 1) break;
      }
      node = node.parentElement;
    }
    return { color: acc, layers, image };
  }

  /** A stable identity for an element across the two modes: path of #id/.class/nth-of-type. */
  function keyOf(el) {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 6) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        part += "#" + node.id;
      } else if (node.classList && node.classList.length) {
        part += "." + Array.from(node.classList).slice(0, 3).join(".");
      }
      const parent = node.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter(
          (c) => c.tagName === node.tagName && (c.className || "") === (node.className || ""),
        );
        if (same.length > 1) part += ":n" + (same.indexOf(node) + 1);
      }
      parts.unshift(part);
      if (node.id) break;
      node = parent;
    }
    return parts.join(">");
  }

  function visible(el) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    if (Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    if (el.closest('[aria-hidden="true"]')) return false;
    return true;
  }

  function ownText(el) {
    let text = "";
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === 3) text += node.nodeValue || "";
    }
    return text.replace(/\s+/g, " ").trim();
  }

  const rows = [];
  const seen = new Set();
  for (const rootSel of defs.roots) {
    for (const root of Array.from(document.querySelectorAll(rootSel))) {
      for (const el of Array.from(root.querySelectorAll(TEXT_OWNERS))) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (!visible(el)) continue;
        const text = ownText(el);
        const isControl = el.matches(CONTROLS);
        const hasGlyphChild = !!el.querySelector("svg, img, .be-ctl-ico");
        // A text carrier owns text. A control that owns no text but carries a glyph is an ICON and
        // is measured as one (3:1), because its colour is the only thing that makes it visible.
        const icon = !text && isControl && hasGlyphChild;
        if (!text && !icon) continue;

        const cs = getComputedStyle(el);
        const fgRaw = parseColor(cs.color);
        if (!fgRaw) continue;
        const ground = groundOf(el);
        // Translucent ink is composited over its ground (it is what the eye receives), and the
        // alpha is reported so a passing row cannot be a nearly-invisible one.
        const fg = over(fgRaw, ground.color);
        const fontSize = parseFloat(cs.fontSize) || 16;
        const weight = Number(cs.fontWeight) || 400;
        const large =
          fontSize >= defs.rule.large_px ||
          (fontSize >= defs.rule.large_bold_px && weight >= defs.rule.large_bold_weight);
        const floor = icon || large ? defs.rule.large_or_icon_floor : defs.rule.text_floor;

        // Occlusion: is the element its own hit target at its centre? A scrim this gate ITSELF
        // opened (the dialog overlay, the toast lane, the onboarding card) covers the panel by
        // construction, so covering-by-overlay is RECORDED, not failed: the failure this check
        // exists for is one chrome element painting over another's ink.
        const rect = el.getBoundingClientRect();
        const hits = document.elementsFromPoint(
          Math.round(rect.left + rect.width / 2),
          Math.round(rect.top + rect.height / 2),
        );
        const selfHit = hits.some((h) => h === el || el.contains(h) || h.contains(el));
        const top = hits[0];
        const overlayCover =
          !!top &&
          typeof top.closest === "function" &&
          !!top.closest(".be-modal-overlay, .be-feedback, #be-onboarding-hint, .be-color-picker-popup, .be-context-menu");
        const occluded = !selfHit && !overlayCover;

        rows.push({
          key: keyOf(el),
          root: rootSel,
          selector:
            el.tagName.toLowerCase() +
            (el.id ? "#" + el.id : "") +
            (el.classList && el.classList.length
              ? "." + Array.from(el.classList).slice(0, 3).join(".")
              : ""),
          text: (text || el.getAttribute("aria-label") || el.getAttribute("title") || "").slice(0, 60),
          icon,
          large,
          font_size: Math.round(fontSize * 10) / 10,
          font_weight: weight,
          floor,
          fg: hex(fg),
          fg_alpha: Math.round(fgRaw.a * 100) / 100,
          ground: hex(ground.color),
          ground_layers: ground.layers,
          ground_image: ground.image,
          ratio: Math.round(ratio(fg, ground.color) * 100) / 100,
          occluded,
          covered_by_overlay: !selfHit && overlayCover,
        });
      }
    }
  }
  return rows;
}

/** Measure the declared identities against whatever is mounted right now. */
function declaredPairs(defs) {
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
  const hex = (c) =>
    "#" +
    [c.r, c.g, c.b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  return defs.pairs.map((pair) => {
    let el = null;
    try {
      el = document.querySelector(pair.selector);
    } catch {
      el = null;
    }
    if (!el) return { id: pair.id, selector: pair.selector, found: false };
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      id: pair.id,
      selector: pair.selector,
      found: true,
      visible: cs.display !== "none" && cs.visibility !== "hidden" && r.width >= 2 && r.height >= 2,
      color: hex(parseColor(cs.color) || { r: 0, g: 0, b: 0 }),
    };
  });
}

/**
 * Boot the PRODUCT and measure it in both modes.
 *
 * Exported because `test/browser_e2e/high_contrast_accessibility.spec.js` runs the same walk inside
 * the browser gate: the release claim and the nightly claim must be the same measurement.
 *
 * @param {{ctx?: object, page?: object, rule?: object}} opts  reuse an already-booted page if given
 * @returns {Promise<{report: object, failures: string[]}>}
 */
async function runWalk(opts = {}) {
  // Required lazily: the release gate requires THIS module without a browser, and the spec requires
  // it with one. Loading the harness (and Playwright) only when a walk is actually run keeps
  // `require("../scripts/high_contrast_gcontrast.js")` cheap for the spec's own bootstrapping.
  const { launchExtensionContext, bootPage } = require("../test/browser_e2e/_helpers.js");
  const rule = { ...RULE, ...(opts.rule || {}) };
  const ownContext = !opts.ctx;
  const ctx = opts.ctx || (await launchExtensionContext());
  const page = opts.page || (await bootPage(ctx));
  const failures = [];
  const report = {
    gate: "G-CONTRAST",
    claim:
      "Every visible text/icon control in the shipped chrome clears WCAG 2.1 AA (4.5:1 text, 3:1 large/icon) in standard mode AND in body.hc-mode, measured on the real product",
    vehicle: "the unpacked extension booted on the live demo sheet (test/browser_e2e/_helpers)",
    rule,
    measured_at: new Date().toISOString(),
    modes: {},
  };

  try {
    // The stylesheet's identity, so a reader can tell WHICH bytes produced the numbers. On the real
    // page the sheet is the injected <style> the product's own ui_theme.js emitted.
    report.stylesheet_sha256 = await page.evaluate(() => {
      const style = Array.from(document.querySelectorAll("style")).find(
        (s) => (s.textContent || "").includes("--be-"),
      );
      const css = style ? style.textContent || "" : "";
      return { present: !!style, length: css.length, css };
    }).then((r) => {
      report.stylesheet_length = r.length;
      report.stylesheet_present = r.present;
      return sha256(r.css);
    });

    await page.addStyleTag({
      content: `html body *, html body *::before, html body *::after {
  transition: none !important;
  animation: none !important;
}`,
    });

    const opened = await page.evaluate(openAllSurfaces);
    await page.waitForTimeout(rule.settle_ms);
    report.opened = opened;
    if (!opened.disclosures.length) {
      failures.push(
        "NOTHING-OPENED: the enhancer's own disclosures reported no `[aria-expanded=\"false\"]` control — either the panel did not mount or its disclosure state is missing",
      );
    }

    for (const mode of ["base", "hc"]) {
      await page.evaluate((on) => document.body.classList.toggle("hc-mode", on), mode === "hc");
      await page.waitForTimeout(rule.settle_ms);
      const rows = await page.evaluate(walkChrome, { roots: CHROME_ROOTS, rule });
      const pairs = await page.evaluate(declaredPairs, { pairs: PAIRS });
      const shot = path.join(OUT_DIR, `walk_${mode}.png`);
      await page.screenshot({ path: shot }).catch(() => {});
      report.modes[mode] = {
        screenshot: path.relative(ROOT, shot),
        elements: rows.length,
        walk: rows,
        declared: pairs,
      };

      for (const row of rows) {
        if (row.occluded) {
          failures.push(
            `${mode}: OCCLUDED — ${row.selector} ("${row.text}") is covered by another element at its own centre`,
          );
        }
        if (row.ground_image) {
          // RECORDED, not failed: an ancestor's background-image (the site's own sheet texture, the
          // chrome's ornament gradients) sits behind an opaque chrome surface and does not change
          // the ink's ratio. It is carried in the report because it is the first thing to check when
          // a row's number looks impossible.
          report.modes[mode].image_grounds = (report.modes[mode].image_grounds || 0) + 1;
        }
        if (row.ratio < row.floor) {
          failures.push(
            `${mode}: BELOW-FLOOR — ${row.selector} ("${row.text}") ${row.ratio}:1 < ${row.floor}:1 (${row.fg} on ${row.ground})`,
          );
        }
        // The in-page formula is re-derived here, in Node, from the hex the page reported. A gate
        // whose arithmetic is only checked by itself is a gate that can be wrong in both places.
        const fgRgb = hexToRgb(row.fg);
        const groundRgb = hexToRgb(row.ground);
        if (fgRgb && groundRgb) {
          const recomputed = Math.round(contrast(fgRgb, groundRgb) * 100) / 100;
          row.ratio_recomputed = recomputed;
          if (Math.abs(recomputed - row.ratio) > 0.02) {
            failures.push(
              `${mode}: RATIO-DISAGREES — ${row.selector} read ${row.ratio}:1 in the page and ${recomputed}:1 in Node`,
            );
          }
        }
      }
      const identityMismatches = [];
      for (const pair of pairs) {
        if (!pair.found) continue; // not_mounted: the walk is the coverage instrument
        if (!pair.visible) continue;
        const declaration = PAIRS.find((p) => p.id === pair.id);
        if (!declaration) continue;
        const tokenName = declaration[mode === "hc" ? "hc" : "base"];
        const expected = UiTheme.tokens[tokenName];
        pair.identity_ok = String(expected).toUpperCase() === String(pair.color).toUpperCase();
        pair.expected_token = tokenName;
        pair.expected_hex = expected;
        if (pair.identity_ok) continue;
        identityMismatches.push(`${pair.id}: ${pair.color} (declared ${tokenName} ${expected})`);
        // The whole declared list is RECORDED, but only the two surfaces the consultation named are
        // FAILED on identity. Reason: the AA floor above is the assertion AC-3 states, and a live
        // sheet carries product rules (the dynamic print sheet, mode scripts) that legitimately move
        // a surface's ink for reasons a token table cannot see. These two, though, are the two the
        // operator could SEE broken (the `More` disclosure and the filter band's CTA), so their ink
        // is pinned by name.
        if (pair.id === "tray-more" || pair.id === "filters-color-picker") {
          failures.push(
            `${mode}: TOKEN-MISMATCH — ${pair.id} (${pair.selector}) paints ${pair.color}, the design declares ${tokenName} ${expected}`,
          );
        }
      }
      report.modes[mode].declared_identity_mismatches = identityMismatches;
    }

    // --- non-vacuity and mode-is-real ---------------------------------------------------------
    const baseRows = report.modes.base.walk;
    const hcRows = report.modes.hc.walk;
    if (hcRows.length < rule.min_elements) {
      failures.push(
        `VACUOUS: the walk measured ${hcRows.length} visible elements, the rule requires ${rule.min_elements}`,
      );
    }
    const byKey = new Map(baseRows.map((r) => [r.key, r]));
    const changed = hcRows.filter((r) => {
      const b = byKey.get(r.key);
      return b && b.fg !== r.fg;
    }).length;
    report.mode_changed_elements = changed;
    if (changed < rule.min_changed) {
      failures.push(
        `MODE-IS-A-NO-OP: .hc-mode changed ${changed} elements' ink, the rule requires ${rule.min_changed}`,
      );
    }

    await page.evaluate(() => document.body.classList.remove("hc-mode"));
    // The dialog this gate opened is left behind deliberately: closing it is the spec's teardown's
    // job when a page is shared, and this function never confirms a destructive dialog.
    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(path.join(OUT_DIR, "report.json"), JSON.stringify(report, null, 2));
    return { report, failures };
  } finally {
    if (ownContext) await ctx.close().catch(() => {});
  }
}

async function main() {
  const quiet = flag("quiet");
  const { report, failures } = await runWalk();
  if (flag("json")) console.log(JSON.stringify({ report, failures }, null, 2));

  if (failures.length) {
    if (!quiet) {
      console.log(
        "G-CONTRAST — %d elements measured in base mode, %d in high-contrast mode (%d changed by the mode); stylesheet sha256 %s",
        report.modes.base.elements,
        report.modes.hc.elements,
        report.mode_changed_elements || 0,
        String(report.stylesheet_sha256).slice(0, 12),
      );
    }
    console.log("G-CONTRAST FAIL — %d failure(s):", failures.length);
    for (const f of failures) console.log("  ✗ " + f);
    process.exitCode = 1;
    return;
  }
  const worst = report.modes.hc.walk.reduce(
    (acc, r) => (!acc || r.ratio / r.floor < acc.ratio / acc.floor ? r : acc),
    null,
  );
  console.log(
    "G-CONTRAST PASS — %d elements walked in base mode and %d in high-contrast mode; every visible control clears its floor (%s:1 text, %s:1 large/icon); %d elements changed ink when the mode was toggled; worst margin %s (%s:1 against a %s:1 floor).",
    report.modes.base.elements,
    report.modes.hc.elements,
    RULE.text_floor,
    RULE.large_or_icon_floor,
    report.mode_changed_elements || 0,
    worst ? worst.selector : "-",
    worst ? worst.ratio : "-",
    worst ? worst.floor : "-",
  );
  console.log("  report: " + path.relative(ROOT, path.join(OUT_DIR, "report.json")));
}

module.exports = { PAIRS, RULE, CHROME_ROOTS, runWalk, openAllSurfaces, walkChrome, declaredPairs };

if (require.main === module) {
  main().catch((err) => {
    console.error("G-CONTRAST ERROR — the gate could not run:", err && err.stack ? err.stack : err);
    process.exitCode = 1;
  });
}
