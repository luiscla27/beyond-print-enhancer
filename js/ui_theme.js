/**
 * UI theme: design-token layer for the extension chrome — "3.5 Codex on the
 * Workbench" identity (D&D 3.5 nostalgia look, dnd35_nostalgia_look_20260908,
 * ratified by the 3-round Muse Spark art-direction consultation in
 * vendor/docs/dnd35-nostalgia-20260908/).
 *
 * Replaces the 1.7.0 fantasy print-shop tokens (charcoal/parchment/brass)
 * with the locked leather-and-bone set: leather-black grounds, bone as text
 * only (never fill), antique gold as light (never flat fill outside the
 * Signet Print plaque), oxblood/ember retained for selected/destructive
 * semantics, blind-tooled seams, and the 2px antique-gold focus ring.
 *
 * Visual-only: it never changes behavior, DOM structure, ids or the class
 * contract tests rely on. Injects a single <style id="ddb-print-ui-theme">
 * carrying the token custom properties on :root plus component "skin" rules
 * for every chrome surface. Loaded by js/background.js after
 * js/print_styles.js and before js/main.js; mirrored in
 * test/unit/encapsulation_debt/debt_harness.js. Fail-open: the module only
 * appends a <style> when document.head exists.
 */

"use strict";

// Token palette + primitives (consult rounds 2-3; AA-guaranteed pairings —
// gold-shadow/taupe-faint are forbidden as text, icons/ticks only).
const TOKENS = {
  // Grounds — leather-black family (pure color, no grain; ratified 2026-09-08)
  groundPanel: "#191410", // left tray outer ground (replaces --panel)
  groundTray: "#221C16", // inner groups / rows (replaces --tray)
  groundWell: "#120D0A", // sockets, PROPERTIES empty state, picker card
  groundModal: "#1E1813", // modal shell
  // Seams / dividers
  seamDeep: "#0C0907", // outer edges + between tray groups (replaces --line)
  hairGold: "#4A3E2B", // 1px top-lights, row separators, slider rules
  hairBone: "#2E2820", // modal tab dividers, context-menu separators
  // Bone — text only, never fill
  bone: "#E9DDC2", // titles/body on leather (replaces --parchment)
  boneDim: "#CFC2A4", // secondary descriptions
  // Taupe — secondary tool text
  taupe: "#AB9F86", // tool labels, slider values (replaces --muted)
  taupeFaint: "#7E7460", // decorative ONLY — hairlines/seams; never ink (accessibility_rescore_20261112 moved its ink uses to taupe)
  // Antique gold — light, not fill
  gold: "#C6A15B", // hairlines, icon strokes, focus, Print plaque (replaces --brass)
  goldHi: "#E9D6A4", // hover light + focus ring + Print highlight (replaces --brass-hover)
  goldShadow: "#6B5A36", // Print lower bevel/pressed — never 11px text
  goldInk: "#2A1F12", // dark-on-gold text (Print plaque / TEMPLATES tag)
  // Oxblood — accent only (selected/active wash + danger)
  oxblood: "#5E1F1E", // replaces #7A1F1E
  oxbloodDeep: "#3A1211", // pressed selected, danger row hover wash
  // Ember — error / destructive
  ember: "#D86A3D", // replaces #B3402E
  emberDim: "#8A4430", // decorative ONLY — error hairline; never ink (ink uses take ember since accessibility_rescore_20261112)
  // Row states
  rowHover: "#2A231B", // + 1px hair-gold top line
  rowSelected: "#2B1A17", // oxblood-tinted wash + 2px gold left bar
  // Range chrome (all sliders)
  rangeTrack: "#2E2820",
  rangeFill: "#6B5A36",
  thumb: "#E9DDC2",
  thumbRing: "#0C0907",
  thumbInner: "#4A3E2B",
  // Focus ring
  focusRing: "#E9D6A4",
  focusInk: "#0C0907",
  // ---------------------------------------------------------------------------
  // High-contrast accessibility mode (track beyond11_high_contrast_a11y, BEYOND-11 / SC-H3).
  //
  // These are the SAME eight text/glyph families as above, lifted until every one of them clears
  // WCAG 2.1 AA 4.5:1 against the chrome grounds — measured, not chosen by eye
  // (temp/be11_probe/hc_design.py, and re-measured through the browser by
  // scripts/high_contrast_gcontrast.js, which is the gate). The base palette is NOT replaced: it
  // stays the identity, and HC is a second, opt-in reading of the same nine roles.
  //
  // NO NEW GROUNDS ARE ADDED, deliberately. "Backgrounds simplify" (the scored matrix's SC-H3
  // wording) is implemented as a FLATTENING in the override block below: the tray, well and modal
  // grounds all collapse onto groundPanel, so HC has one surface family instead of four and every
  // value here is measured against a single ground instead of four.
  //
  // goldShadow and taupeFaint are included precisely because the base values are the two families
  // this file's own comments forbid as text and the only ones that fail AA today (2.52-2.89:1 and
  // 3.66-4.19:1): those are the families HC exists to lift, so shipping HC without them would be
  // the "relabel" this card was filed against. (accessibility_rescore_20261112 Phase 1 later moved
  // the BASE-mode ink uses of these two families onto taupe/ember, which clear AA on every ground;
  // the dim values remain for decorative hairline/seam use where sub-AA contrast is legitimate.)
  hcBone: "#FFFFFF", // body/title ink — 19.3:1 on groundPanel
  hcBoneDim: "#F5EFE0", // secondary ink — 17.4:1
  hcTaupe: "#EDE3CB", // tool labels/values — 13.4:1
  hcTaupeFaint: "#D8CBAC", // icons/ticks/reset — 11.4:1 (base was 3.96:1: the AA failure this fixes)
  hcGold: "#F2D79A", // focus/light/plaque fill + gold text — 11.4:1
  hcGoldShadow: "#D3AE67", // hairlines/seams — 8.7:1 (AAA, and it is what "borders darken" means on a leather-black ground)
  hcEmber: "#FF9E72", // error ink — 9.6:1
  hcEmberDim: "#E08A64", // error hairline/dismissible ink — 6.9:1 (AA; NOT AAA, see the track's 7:1 report)
  // Radii (mostly-square, 3-4px buttons per trap 3)
  radius: "10px",
  radiusInner: "6px",
  shadowPanel: "0 6px 24px rgba(0,0,0,0.55)",
  // Type families (display = engraved serif lineage; tool = clean sans)
  fontDisplay:
    'Cinzel, "Trajan Pro", "Cormorant Garamond", "Times New Roman", serif',
  fontTool: 'Inter, "Source Sans 3", system-ui, sans-serif',
};

// ---------------------------------------------------------------------------
// Ornament primitives (track ornament_symmetry_20260910)
//
// Contract amendment to the 1.8.0 "3.5 Codex on the Workbench" identity the
// owner asked for ("golden ornamental double borders … plus spiky golden
// corners"): a DOUBLE 1px HAIRLINE WITH A 6px BARE-LEATHER GAP plus 12px
// corner L-terminations — never a gold fill, never a rule >= 2px. The
// consultant's failure mode for the literal request was "it will read as World
// of Warcraft"; every value below is derived from the locked palette, so no new
// hex enters the system. Geometry is pinned in spec.md AC-1/AC-2 and each
// number is asserted by test/unit/ui_ornament.test.js.
// ---------------------------------------------------------------------------
const ORNAMENT = {
  gap: 6, // border box -> inner hairline (rule C): the leather gap
  arm: 12, // corner-L arm length
  stroke: TOKENS.gold, // #C6A15B — corner strokes ONLY, always 1px
  highlight: TOKENS.goldHi, // #E9D6A4 — the 1px inner foil line
  innerPanel: TOKENS.hairGold, // #4A3E2B — rule C on the two docked panels
  innerModal: TOKENS.goldShadow, // #6B5A36 — rule C on the modal shell
  diamond: 5, // primary-ornament diamond size (panels + modal)
};

const ORNAMENT_CORNERS = {
  all: ["tl", "tr", "bl", "br"], // modal shell
  top: ["tl", "tr"], // docked panels (no bottom pair on the workbench side)
};

// The three surface sets are DISJOINT (spec.md AC-3, muse_review_2.md step 2):
// only `full` receives the ornament layer. `quiet` keeps its pre-existing single
// blind-tooled rule; `plain` is content inside an ornamented container and gets
// nothing — ornamenting it is the "fractal framing" failure the consultation
// named. The disjointness is asserted by test/unit/ui_ornament.test.js.
const ORNAMENT_SURFACES = {
  full: [
    "#print-enhance-controls",
    "#print-enhance-layer-manager, .be-layer-panel",
    ".be-modal",
  ],
  quiet: [
    ".be-context-menu",
    ".be-color-picker-popup",
    'div[style*="z-index: 20000"]',
  ],
  plain: [
    ".be-feedback",
    ".be-section-actions",
    // The centred drag handle is in-sheet chrome, in the same rank as the
    // section action bar it sits beside (ISSUE_drag_and_drop.md). Declared here
    // so the ornament hierarchy names it rather than leaving it unclassified:
    // ornamenting a node that floats over the CONTENT would be the "fractal
    // framing" failure muse_review_2 step 2 named.
    ".be-drag-handle",
    ".be-more-options-button",
    ".be-layer-item-card",
    ".be-modal-tags",
    ".be-modal-tabs",
    ".be-picker-search",
  ],
};

/** Corner-L background layers for one corner-box: 4 gradient layers per corner
 *  with coordinates relative to that box's own corners. Backgrounds cannot
 *  capture pointer events, never enter layout, and are clipped by the host
 *  radius — which is why this beats 4 positioned nodes (and border-image /
 *  clip-path, both rejected by the consultation). */
function cornerLayers(corners) {
  const a = ORNAMENT.arm;
  const image = [];
  const position = [];
  const size = [];
  const push = (color, pos, w, h) => {
    image.push(`linear-gradient(${color}, ${color})`);
    position.push(pos);
    size.push(`${w}px ${h}px`);
  };
  for (const corner of corners) {
    const v = corner.charAt(0) === "t" ? "top" : "bottom";
    const h = corner.charAt(1) === "l" ? "left" : "right";
    // the gold L, drawn where rule C turns the corner
    push(ORNAMENT.stroke, `${h} 0 ${v} 0`, a, 1);
    push(ORNAMENT.stroke, `${h} 0 ${v} 0`, 1, a);
    // its 1px foil highlight, offset 1px inward on both axes
    push(ORNAMENT.highlight, `${h} 1px ${v} 1px`, a, 1);
    push(ORNAMENT.highlight, `${h} 1px ${v} 1px`, 1, a);
  }
  return { image, position, size };
}

/** Emit one ornamented surface. The rule stack, verified by a raw-pixel
 *  scanline probe (vendor/docs/ornament-symmetry-20260910/pixel-probe.json, produced
 *  by temp/ornament_pixel_probe.js) and measured from the BORDER BOX edge:
 *
 *    [-1, 0]px  rule A  1px #0C0907  the outer BLIND TOOL (a box-shadow ring)
 *    [ 0, 1]px  rule B  1px #4A3E2B  the stamped hairline (the CSS border)
 *    [ 1, 6]px  bare leather ground (5px of ground; rule C starts 6px in)
 *    [ 6, 7]px  rule C  1px inner     (a pseudo-element, inset 5px of the
 *                                      padding box, which starts at 1px)
 *
 *  The blind tool must be OUTERMOST, per the consultation ("outer blind tool …
 *  outermost, creates depth"); a ring lives outside the border box, so the
 *  border itself carries the hairline. `rings` carries the surface's
 *  pre-existing shadow entries (the 12px/13px workbench buffer) so the single
 *  !important box-shadow declaration does not drop them. The corner Ls go on a
 *  SECOND layer ABOVE rule C, sharing its inset box, so the gold L lands
 *  exactly on rule C's corner instead of being painted over by it. */
function ornamentSurface(selectors, rings, corners, inner, extra) {
  const l = cornerLayers(corners);
  const parts = selectors.split(",").map((s) => s.trim());
  const pseudo = (suffix) => parts.map((s) => s + suffix).join(",\n");
  return `${selectors} {
  border-color: ${TOKENS.hairGold} !important;
  box-shadow: 0 0 0 1px ${TOKENS.seamDeep}, ${rings} !important;
  ${extra || ""}
}
${pseudo("::before")} {
  content: "";
  position: absolute;
  inset: ${ORNAMENT.gap - 1}px;
  border: 1px solid ${inner};
  border-radius: ${TOKENS.radiusInner};
  pointer-events: none;
}
${pseudo("::after")} {
  content: "";
  position: absolute;
  inset: ${ORNAMENT.gap - 1}px;
  /* SQUARE, deliberately. A radius here clips the L's own corner into two
   * detached 6px stubs (proven by the raw-pixel probe: the 12px arms never
   * met). The L must cap rule C's rounded corner as a crisp tool mark — that
   * IS the "spiky golden corner" — so its box stays square while the host and
   * rule C keep the radius family. */
  border-radius: 0;
  pointer-events: none;
  background-image: ${l.image.join(",\n    ")};
  background-position: ${l.position.join(", ")};
  background-size: ${l.size.join(", ")};
  background-repeat: no-repeat;
}`;
}

// ---------------------------------------------------------------------------
// Height tiers (track ornament_symmetry_20260910, spec.md AC-4/AC-5)
//
// The owner's report ("buttons with different heights") was measured, not
// impression: NINE distinct rendered heights across one control family
// (20/22/24/26/27/30/32/34/36px plus a 39.6px row outlier). The fix is FIXED
// heights in four tiers (O-5 = tier parity, ratified: every control inside a
// tier is pixel-identical; forcing pills and icon-only controls to the text
// button height would destroy the tray density). `height`, never `min-height` —
// a min-height silently grows when a label wraps, which is exactly how the
// asymmetry appeared.
// ---------------------------------------------------------------------------
const TIERS = {
  action: 32, // T1 — text/action buttons
  icon: 28, // T2 — icon-only square controls
  chip: 22, // T3 — chips, tag pills
  input: 32, // T4 — text inputs and search fields (aligns with T1 rows)
  row: 40, // list rows (not buttons: a row has its own fixed height)
  // The compressed layer-panel header is a 32px row with 4px padding, so its
  // control takes the CHIP size (22px) instead of the 28px T2 square — the
  // larger control would overflow the compressed row (spec.md AC-3C).
  compactIcon: 22,
};

const THEME_CSS = `
:root {
  --be-ground-panel: ${TOKENS.groundPanel};
  --be-ground-tray: ${TOKENS.groundTray};
  --be-ground-well: ${TOKENS.groundWell};
  --be-ground-modal: ${TOKENS.groundModal};
  --be-seam-deep: ${TOKENS.seamDeep};
  --be-hair-gold: ${TOKENS.hairGold};
  --be-hair-bone: ${TOKENS.hairBone};
  --be-bone: ${TOKENS.bone};
  --be-bone-dim: ${TOKENS.boneDim};
  --be-taupe: ${TOKENS.taupe};
  --be-taupe-faint: ${TOKENS.taupeFaint};
  --be-gold: ${TOKENS.gold};
  --be-gold-hi: ${TOKENS.goldHi};
  --be-gold-shadow: ${TOKENS.goldShadow};
  --be-gold-ink: ${TOKENS.goldInk};
  --be-oxblood: ${TOKENS.oxblood};
  --be-oxblood-deep: ${TOKENS.oxbloodDeep};
  --be-ember: ${TOKENS.ember};
  --be-ember-dim: ${TOKENS.emberDim};
  --be-row-hover: ${TOKENS.rowHover};
  --be-row-selected: ${TOKENS.rowSelected};
  --be-radius: ${TOKENS.radius};
  --be-radius-inner: ${TOKENS.radiusInner};
  --be-shadow-panel: ${TOKENS.shadowPanel};
  --be-font-display: ${TOKENS.fontDisplay};
  --be-font-tool: ${TOKENS.fontTool};
  --be-font-caps: 11px;
}

/* ---------- global chrome focus ring (2px antique gold + dark ink) ---------- */
#print-enhance-controls button:focus-visible,
#print-enhance-layer-manager button:focus-visible,
.be-modal button:focus-visible,
.be-context-menu button:focus-visible,
.be-more-options-button:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
  box-shadow: 0 0 0 1px ${TOKENS.focusInk} !important;
}

/* ---------- shared chrome surface language (leather grounds + seams) ---------- */
#print-enhance-controls {
  background: ${TOKENS.groundPanel} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  border-radius: 12px !important;
  /* ISSUE_shadows.md: NO box-shadow at all — the shared block used to carry
     TOKENS.shadowPanel here for all three panels; the two that were not
     complained about keep it, this one does not. */
  font-family: ${TOKENS.fontTool};
  max-height: calc(100vh - 20px) !important;
  overflow-y: auto !important;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: ${TOKENS.goldShadow} transparent;
}
#print-enhance-layer-manager,
.be-layer-panel {
  background: ${TOKENS.groundPanel} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  border-radius: 12px !important;
  box-shadow: ${TOKENS.shadowPanel} !important;
  font-family: ${TOKENS.fontTool};
  /* Same reachability rule as the control panel: the layer manager already
   * overflows at shorter viewports, and it is position:fixed too. Its floating
   * menus are appended to document.body (js/dom/layer_manager.js:1282) and the
   * drag ghost likewise (:561, :970), so scrolling the panel cannot clip them.
   * .be-layer-panel.minimized is more specific and keeps its own
   * overflow:hidden. */
  max-height: calc(100vh - 20px) !important;
  overflow-y: auto !important;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: ${TOKENS.goldShadow} transparent;
}
/* ---------- ISSUE_shadows.md: the control panel casts NO shadow ----------
 * The owner's words: "The shadows on #print-enhance-controls look bad, remove
 * them. they aren't necessary." FOUR declarations piled blurred black onto this
 * one element, which is why calming just one of them never worked: each is
 * !important and the LAST one in the sheet wins, so touching an earlier one
 * only lets a later one show through.
 *   1. an INLINE 0 4px 15px rgba(0,0,0,0.5) set in js/controls.js — deleted AT
 *      THE SOURCE, because an inline declaration outranks anything that is not
 *      also !important and was therefore invisible to every previous attempt;
 *   2. the shared chrome lift shadowPanel (0 6px 24px) directly
 *      above — the only surface that keeps it is the layer manager / layer
 *      panel, so the entry is now inert for this id (3 and 4 both name it later
 *      and outrank it);
 *   3. the same lift again inside the sheet-edge workbench buffer below;
 *   4. the same lift a third time inside the ornament ring stack emitted by
 *      ornamentSurface() — the one that actually painted.
 * shadowPanel is now ABSENT from every box-shadow list naming this panel
 * rather than being overridden with none: a final box-shadow: none would
 * have looked tidier but would also have deleted the panel's ornament frame,
 * which is the thing track ornament_symmetry_20260910 exists to pin.
 * WHAT SURVIVES is not shadow: a box-shadow with zero offset-blur is a frame.
 * The panel still gets 0 0 0 1px #0C0907 (rule A, the blind tool), the
 * 12px 0 0 / 13px 0 0 solid workbench buffer, rule B (its 1px hairGold border)
 * and rule C / the corner Ls. background, border, border-radius and the
 * hover transform are untouched. Net effect: the leather tray keeps its tooled
 * edge and stops floating a black smudge over the bone sheet. */
.be-layer-panel::-webkit-scrollbar,
.be-ctl-scroll::-webkit-scrollbar {
  width: 8px;
}
.be-layer-panel::-webkit-scrollbar-track,
.be-ctl-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.be-layer-panel::-webkit-scrollbar-thumb,
.be-ctl-scroll::-webkit-scrollbar-thumb {
  background: ${TOKENS.goldShadow};
  border-radius: 4px;
}
.be-layer-panel::-webkit-scrollbar-thumb:hover,
.be-ctl-scroll::-webkit-scrollbar-thumb:hover {
  background: ${TOKENS.gold};
}

/* ---------- sheet-edge workbench buffer (gate fix, round-3 spec) ----------
 * Never butt leather directly to bone: each floating tray carries a 12px
 * ground-well strip + 1px gold hairline on its sheet-facing side, so the
 * visible order is leather > dark well > hairline > bone sheet. The sheets
 * sit exactly at the tray edges (measured: sheet bone starts at the panel
 * right edge and ends at the layer-manager left edge).
 *
 * ISSUE_shadows.md (2026-09-14) — the control panel's entry lost its
 * shadowPanel lift and now carries ONLY the buffer. FOUR blurred
 * declarations used to pile up on #print-enhance-controls, each !important,
 * so the last one in the sheet won and calming any single earlier one changed
 * nothing:
 *   1. an INLINE 0 4px 15px rgba(0,0,0,0.5) in js/controls.js — deleted AT THE
 *      SOURCE, an inline declaration outranks anything not also !important and
 *      was therefore invisible to every previous attempt;
 *   2. the shared chrome lift in the surface block above (removed here too);
 *   3. this buffer rule;
 *   4. the ornament ring stack emitted by ornamentSurface() — the one that
 *      actually painted.
 * shadowPanel is now absent from every list naming this panel rather than
 * overridden with box-shadow: none: a final none would have looked tidier
 * and would also have deleted the panel's ornament frame, which is exactly what
 * track ornament_symmetry_20260910 exists to pin. What survives here is NOT a
 * shadow — a box-shadow with zero offset-blur is a frame: rule A (the 1px
 * #0C0907 blind tool), rules B and C (the hairlines) and the corner Ls all
 * stand, background / border / border-radius / the hover transform are
 * untouched. Net effect: the leather tray keeps its tooled edge and stops
 * floating a black smudge over the bone sheet. The layer manager keeps its
 * lift — it was not part of the complaint, and the two trays must not be
 * silently re-tiered by a fix aimed at one of them. */
#print-enhance-controls {
  box-shadow: 12px 0 0 ${TOKENS.groundWell}, 13px 0 0 ${TOKENS.hairGold} !important;
}
#print-enhance-layer-manager {
  box-shadow: ${TOKENS.shadowPanel}, -12px 0 0 ${TOKENS.groundWell}, -13px 0 0 ${TOKENS.hairGold} !important;
}

/* ---------- control panel surface (tome-spine tray IA) ---------- */
#print-enhance-controls {
  padding: 10px !important;
  gap: 6px !important;
  /* BEYOND-27/AC-1 (track beyond27_panel_real_estate): the tray's width is a PREFERENCE, not a
   * constant. The custom property is written by js/panel_resize.js from the seam gesture, and the
   * fallback keeps the shipped 248px for every reader that never sets it (unit jsdom, a probe, a
   * user whose storage is blocked). The narrow-viewport media queries below keep their !important
   * widths on purpose: below 900px the guard owns the panel, which is exactly the precedence a
   * normal custom property cannot beat — and should not. */
  width: var(--be-w-control, 248px);
  /* The panel's content is taller than a laptop viewport (measured 1156px in a
   * 900px window) and the panel is position:fixed, so the page cannot scroll to
   * what falls below the fold. Cap it and scroll the body instead. */
  max-height: calc(100vh - 20px) !important;
  overflow: hidden !important;
}
/* The scrollport under the pinned topbar. min-height:0 is required: a flex item
 * defaults to min-height:auto, which would refuse to shrink and defeat the
 * scrollbar. */
.be-ctl-scroll {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  /* leather-toned scrollbar (a default light one fights the identity) —
   * shared with the layer panel; the rules live with the panel surfaces */
  scrollbar-width: thin;
  scrollbar-color: ${TOKENS.goldShadow} transparent;
}
.be-ctl-topbar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px 6px 16px;
  margin-bottom: 8px;
  position: relative;
}
/* One row of the topbar. space-between + the title's flexible basis below
 * is what keeps every header on a single line. */
.be-ctl-topbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
/* Blind-tooled rule + center diamond — the ONE ornament per panel (round 3) */
.be-ctl-topbar::after {
  content: "";
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: 5px;
  height: 3px;
  pointer-events: none;
  background:
    linear-gradient(${TOKENS.seamDeep}, ${TOKENS.seamDeep}) 0 0 / 100% 1px no-repeat,
    linear-gradient(${TOKENS.hairGold}, ${TOKENS.hairGold}) 0 100% / 100% 1px no-repeat;
}
.be-ctl-topbar::before {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 4px;
  width: 5px;
  height: 5px;
  transform: translateX(-50%) rotate(45deg);
  background: ${TOKENS.goldShadow};
  border: 1px solid ${TOKENS.gold};
  pointer-events: none;
}
.be-ctl-title {
  color: ${TOKENS.bone};
  font-family: ${TOKENS.fontDisplay};
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  text-shadow: 0 1px 0 ${TOKENS.seamDeep};
  /* its own full-width line inside the topbar's first row: the title is the
   * longest header in the chrome and must never wrap (measured: it needs
   * ~141px and was being given 80px before, so it broke onto two lines) */
  flex: 1 1 auto;
  min-width: 0;
  padding: 2px 0 4px;
}
#be-ctl-collapse {
  background: transparent !important;
  border: none !important;
  color: ${TOKENS.taupe} !important;
  width: ${TIERS.icon}px; /* T2 (AC-4) */
  height: ${TIERS.icon}px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
}
#be-ctl-collapse:hover {
  background: ${TOKENS.rowHover} !important;
  color: ${TOKENS.bone} !important;
}
/* AC-2 (ux_gaps_20260911): the help control. Same T2 recipe as the collapse control beside it,
   so the header reads as one group rather than a bolted-on affordance; the "?" is text rather
   than an icon because the question mark IS the signifier — an info glyph here would be a
   weaker recognition target at 12px.

   AC-4 (first_run_and_panel_20260911): the turn-off control joins this recipe rather than getting
   its own. Same tier, same header row, same "the panel's own control" role — and an ID selector
   does not match a class, which is exactly how the first cut rendered at 30px: it carried the
   help control's CLASS while the rule was written as an ID. Measured in the browser suite
   (30 !== 28), which is the kind of thing a pixel test catches and a source read does not. */
#be-ctl-help,
#be-ctl-off {
  background: transparent !important;
  border: none !important;
  color: ${TOKENS.taupe} !important;
  width: ${TIERS.icon}px;
  height: ${TIERS.icon}px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  font-family: ${TOKENS.fontTool};
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
}
#be-ctl-help:hover,
#be-ctl-off:hover {
  background: ${TOKENS.rowHover} !important;
  color: ${TOKENS.goldHi || TOKENS.gold} !important;
}
#be-ctl-help:focus-visible,
#be-ctl-off:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
}
/* The help surface's own content (AC-2). A definition list, because that is what the content
   is: a gesture and how to perform it. */
.be-help-lead,
.be-help-note {
  color: ${TOKENS.boneDim} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  line-height: 1.45;
  margin: 0 0 10px 0;
}
.be-help-note {
  margin: 10px 0 0 0;
  padding-top: 8px;
  border-top: 1px solid ${TOKENS.seamDeep} !important;
}
.be-help-list {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 6px 14px;
  margin: 0;
}
.be-help-what {
  color: ${TOKENS.bone} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
}
.be-help-how {
  color: ${TOKENS.boneDim} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  margin: 0;
}
.be-ctl-templates {
  margin-left: auto;
  background: transparent !important;
  border: 1px solid ${TOKENS.gold} !important;
  color: ${TOKENS.bone} !important;
  border-radius: 999px;
  font-family: ${TOKENS.fontDisplay};
  font-size: 10px !important;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  height: ${TIERS.chip}px; /* T3 (AC-4) */
  padding: 0 12px !important;
  display: inline-flex;
  align-items: center;
  line-height: 1;
  cursor: pointer;
}
.be-ctl-templates:hover {
  border-color: ${TOKENS.goldHi} !important;
  color: ${TOKENS.goldHi} !important;
}
.be-ctl-templates:focus-visible {
  outline: 2px solid ${TOKENS.gold} !important;
  outline-offset: 2px;
}
.be-ctl-tray,
.be-ctl-band {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.be-ctl-tray-head {
  color: ${TOKENS.boneDim} !important;
  font-family: ${TOKENS.fontDisplay};
  font-size: 14px !important;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  padding: 12px 4px 8px;
  margin: 4px 0 6px;
  display: flex;
  align-items: center;
  gap: 7px;
  text-shadow: 0 1px 0 ${TOKENS.seamDeep};
  border-bottom: 1px solid ${TOKENS.seamDeep};
  box-shadow: 0 1px 0 ${TOKENS.hairBone};
}
/* AC-5 (first_run_and_panel_20260911): the fold control.
 *
 * The header is now a real BUTTON, because a disclosure control has to be keyboard-reachable and
 * carry aria-expanded — and because the only other option (a click handler on a div) is the
 * pattern whose keyboard failure this phase is explicitly forbidden from shipping. A button brings
 * browser defaults, so they are reset here while the MEASURED recipe above is preserved exactly:
 * "padding: 12px 4px 8px" and "margin: 4px 0 6px" are pinned by the pre-existing ui_headers
 * contract, which asserts one type recipe across every chrome header. width:100% and
 * text-align:left keep it spanning the tray as the label div did, and the transparent, borderless
 * treatment keeps the ornament rules (gold hairline + nail dot) unchanged.
 *
 * (NOTE, for whoever edits this file next: the CSS above lives inside a JS TEMPLATE LITERAL, so a
 * backtick anywhere in these comments TERMINATES THE STRING and the module fails to parse. It has
 * cost this track four full suite runs. Plain text only, in this file.) */
.be-ctl-fold {
  background: transparent !important;
  border: none !important;
  border-bottom: 1px solid ${TOKENS.seamDeep} !important;
  width: 100%;
  text-align: left;
  cursor: pointer;
  font: inherit;
  /* Item 4 (product_consult_agy_20261130): this rule declared a background but NO colour, so the
   * <button> fell back to the UA's black "buttontext" and the disclosure labels measured ~1.2:1
   * against the panel ground (#000 on #191410) — measured by the consultant, and invisible to a
   * gate that never mounted the panel. The ink is now declared, not inherited. */
  color: ${TOKENS.boneDim} !important;
}
.be-ctl-fold:hover {
  color: ${TOKENS.bone} !important;
}
.be-ctl-fold:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
}
/* The label takes the free space so the caret sits hard right, whatever the label's length. */
.be-ctl-fold-label {
  flex: 1 1 auto;
}
/* The caret is CSS-drawn rather than a shipped icon: it has to ROTATE to state the fold, and the
 * 16px icon set has no orientation variant. Unchanged at rest, pointing down when folded. */
.be-ctl-fold-caret {
  flex: 0 0 auto;
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 5px solid ${TOKENS.taupe};
  transition: transform 120ms ease;
}
.be-ctl-fold[aria-expanded="false"] .be-ctl-fold-caret {
  transform: rotate(-90deg);
}
/* A folded group hides its CONTENT and nothing else. display:none on the non-header children is
 * deliberate and is the mechanism AC-5's reachability clause depends on: the nodes stay in the DOM,
 * so re-expanding restores the SAME elements rather than rebuilt copies — and the suite proves it by
 * holding a reference across a fold/unfold cycle. Removing them (the naive way to "save space") is
 * an explicit AC-5 fail condition. */
.be-ctl-folded > :not(.be-ctl-tray-head) {
  display: none !important;
}

/* Candidate A (Phase 1, sidebar_controls_improvement_20261103): Progressive disclosure "More" button */
.be-ctl-tray-more {
  background: transparent !important;
  border: none !important;
  border-bottom: 1px solid ${TOKENS.seamDeep} !important;
  width: 100%;
  text-align: left;
  cursor: pointer;
  font: inherit;
  margin-top: 4px; /* subtle separation from tray head */
  /* Same defect as .be-ctl-fold just above, same fix: the label's ink is declared. */
  color: ${TOKENS.boneDim} !important;
}
/* The OPEN state is a state, not only an arrow rotation: the label's ink lifts to gold while the
 * tray's advanced half is showing, and both inks clear AA on the panel ground in their own mode. */
.be-ctl-tray-more[aria-expanded="true"] {
  color: ${TOKENS.gold} !important;
}
.be-ctl-tray-more:hover {
  color: ${TOKENS.bone} !important;
}
.be-ctl-tray-more:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
}

/* Advanced controls container — hidden by default, revealed when tray has .be-ctl-advanced-visible */
.be-ctl-advanced {
  display: none !important;
}
.be-ctl-advanced-visible .be-ctl-advanced {
  display: flex !important;
  flex-direction: column;
  gap: 4px;
  padding-top: 4px;
  border-top: 1px solid ${TOKENS.hairBone};
  margin-top: 4px;
}

/* The "More" button's caret rotates when advanced controls are visible */
.be-ctl-tray-more[aria-expanded="true"] .be-ctl-fold-caret {
  transform: rotate(180deg);
}

/* group-head nail dot (round 3) — gold-shadow square, no other row ornament */
.be-ctl-tray-head::before {
  content: "";
  flex: 0 0 auto;
  width: 5px;
  height: 5px;
  background: ${TOKENS.goldShadow};
  border: 1px solid ${TOKENS.hairGold};
}

/* Candidate B (Phase 2, sidebar_controls_improvement_20261103): Logical grouping headers */
.be-ctl-group-header {
  font-size: 10px !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.5px !important;
  color: ${TOKENS.taupe} !important;
  padding: 8px 0 4px !important;
  border-top: 1px solid ${TOKENS.hairBone} !important;
  margin-top: 4px !important;
}
.be-ctl-tray > .be-ctl-group-header:first-child {
  border-top: none !important;
  padding-top: 0 !important;
  margin-top: 0 !important;
}
.be-ctl-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  color: ${TOKENS.bone} !important;
  border-radius: ${TOKENS.radiusInner} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 13px !important;
  height: ${TIERS.action}px !important; /* T1 (AC-4) — fixed, never min-height */
  flex: 0 0 auto; /* the tier height is not negotiable (see the T4 note) */
  padding: 0 14px !important;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}
.be-ctl-btn:hover {
  border-color: ${TOKENS.goldShadow} !important;
  background: ${TOKENS.rowHover} !important;
}
.be-ctl-btn:active {
  background: rgba(91,77,40,0.18) !important;
}
.be-ctl-ico {
  display: inline-flex;
  flex: 0 0 auto;
  color: ${TOKENS.taupe};
}
.be-ctl-btn:hover .be-ctl-ico {
  color: ${TOKENS.goldHi};
}
/* --- a STATEFUL tray row (track beyond11_high_contrast_a11y, BEYOND-11 AC-1) ---
 * The OUTPUT tray's rows are stateless verbs; the high-contrast row is the panel's
 * first TOGGLE, so it needs an "on" reading that survives without colour alone
 * (an inset 2px gold bar, the same rank as a selected layer row) and mirrors it
 * into aria-pressed for assistive tech. The be-ctl-on class is what the row's own
 * handler keeps in sync; nothing here is HC-specific, so the state is legible in
 * the base theme too. */
.be-ctl-btn.be-ctl-on {
  background: ${TOKENS.rowSelected} !important;
  border-color: ${TOKENS.gold} !important;
  box-shadow: inset 2px 0 0 ${TOKENS.gold};
}
.be-ctl-btn.be-ctl-on .be-ctl-ico {
  color: ${TOKENS.goldHi};
}
/* --- a COUNT badge on a tray row (BEYOND-23, track beyond23_undo_stack) ---
 * The output tray's Undo row carries how many reversible steps this session holds, so the
 * undo DEPTH is visible without opening anything (deliberation A's surviving half). It is
 * appended to the row's innerHTML as a sibling of .be-ctl-label, so the row's own label
 * truncation budget (UNDO_LABEL_MAX, measured at 205px) is unchanged. Hidden by the
 * renderer at depth 0, so a fresh panel is byte-identical to before. */
.be-ctl-count {
  flex: 0 0 auto;
  margin-left: 6px;
  padding: 0 6px;
  border: 1px solid ${TOKENS.hairGold};
  border-radius: 999px;
  background: ${TOKENS.groundWell};
  color: ${TOKENS.taupe};
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}
/* AC-5: a long label can never change a tiered control's height. The label
 * lives in its own span (a flex item needs min-width:0 before it can shrink),
 * clips with an ellipsis, and the button carries the full text in its title. */
.be-ctl-btn .be-ctl-label,
.be-modal-actions button span,
.be-modal-tags button span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.be-ctl-hero-wrap {
  background: ${TOKENS.groundWell};
  border: 1px solid ${TOKENS.seamDeep};
  border-radius: 9px;
  padding: 4px;
  margin: 2px 0 1px;
}
.be-ctl-btn.be-ctl-hero {
  justify-content: center;
  background: ${TOKENS.gold} !important;
  border: 1px solid ${TOKENS.goldShadow} !important;
  box-shadow: inset 0 1px 0 ${TOKENS.goldHi}, inset 0 -1px 0 ${TOKENS.goldShadow};
  color: ${TOKENS.goldInk} !important;
  /* O-5: the hero is pulled from 36px to the common T1 height and
   * differentiated by being the ONLY gold fill + weight 700 + wider padding.
   * Height is never the differentiator. */
  height: ${TIERS.action}px !important;
  padding: 0 18px !important;
  font-family: ${TOKENS.fontDisplay};
  font-size: 13px !important;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-shadow: 0 1px 0 rgba(233,214,164,0.65);
  border-radius: 6px !important;
}
.be-ctl-btn.be-ctl-hero .be-ctl-ico {
  color: ${TOKENS.goldInk};
}
.be-ctl-btn.be-ctl-hero:hover {
  background: ${TOKENS.goldHi} !important;
  border-color: ${TOKENS.gold} !important;
}
.be-ctl-btn.be-ctl-hero:active {
  background: ${TOKENS.goldShadow} !important;
}
/* Add Shape = create action: ghost pill (transparent, 1px gold stroke, bone) —
 * visually distinct from the filled dark LAYOUT rows, matches TEMPLATES. */
#be-btn-add-shape {
  background: transparent !important;
  border: 1px solid ${TOKENS.gold} !important;
  color: ${TOKENS.bone} !important;
}
#be-btn-add-shape .be-ctl-ico {
  color: ${TOKENS.gold} !important;
}
#be-btn-add-shape:hover {
  border-color: ${TOKENS.goldHi} !important;
  background: rgba(91,77,40,0.08) !important;
}
#be-btn-add-shape:hover .be-ctl-ico {
  color: ${TOKENS.goldHi} !important;
}
#be-btn-add-shape:focus-visible {
  outline: 2px solid ${TOKENS.gold} !important;
  outline-offset: 2px;
}
/* AC-3 (first_run_and_panel_20260911): the .be-ctl-contribute rules were REMOVED with the row they
 * styled. The class no longer exists in js/controls.js, and an orphaned rule is the same class of
 * stale artifact as a dead export — it reads as a live surface to the next person who greps for it.
 * Its .be-ctl-collapsed .be-ctl-tray sibling immediately above is what the panel's minimise control
 * hides, which is why the tray CSS stays. */
.be-ctl-collapsed .be-ctl-tray,
.be-ctl-collapsed .be-ctl-band {
  display: none !important;
}
.be-ctl-band {
  border-top: 1px solid ${TOKENS.seamDeep};
  padding-top: 4px;
  margin-top: 2px;
}

/* ---------- properties panel ---------- */
#print-enhance-properties-panel {
  background: ${TOKENS.groundPanel} !important;
  border-top: 1px solid ${TOKENS.seamDeep} !important;
  border-radius: 8px !important;
}
#print-enhance-properties-panel label,
#print-enhance-properties-panel div {
  color: ${TOKENS.bone};
  font-family: ${TOKENS.fontTool};
}
#print-enhance-properties-panel h4 {
  color: ${TOKENS.bone} !important;
  font-family: ${TOKENS.fontDisplay};
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-left: 3px solid ${TOKENS.oxblood};
  padding-left: 8px;
  line-height: 1.3;
}
.be-prop-control {
  background: rgba(233,221,194,0.02);
  border: 1px solid transparent;
  border-radius: ${TOKENS.radiusInner};
  padding: 4px 6px;
}
.be-prop-control:hover {
  border-color: ${TOKENS.hairBone};
}
.be-prop-control button,
.be-prop-panel-empty + * button {
  color: ${TOKENS.bone} !important;
}
#be-font-size-value,
.be-prop-control span {
  font-variant-numeric: tabular-nums;
}
.be-prop-panel-empty {
  border: 1px dashed ${TOKENS.hairBone};
  border-radius: ${TOKENS.radiusInner};
  color: ${TOKENS.bone} !important;
  font-style: normal !important;
  padding: 12px 10px;
  font-size: 12px;
  line-height: 1.5;
  background: ${TOKENS.groundWell};
}

/* ---------- filters + sliders (unified bone/gold recipe) ---------- */
.be-filters-container {
  border-top: 1px solid ${TOKENS.seamDeep} !important;
}
.be-filters-container > div {
  margin-bottom: 10px !important;
}
.be-filters-container label {
  color: ${TOKENS.taupe} !important;
  font-family: ${TOKENS.fontTool};
  font-weight: 500 !important;
  font-size: 12px !important;
  letter-spacing: 0.01em;
}
.be-filters-container label span {
  font-variant-numeric: tabular-nums;
}
/* The :not(.be-color-picker-btn) and :not(.be-modal-ok) exclusions are NOT cosmetic (item 5,
 * product_consult_agy_20261130). The Color Picker CTA lives INSIDE this container, and this rule
 * is 0,1,1 while the HC CTA rule was 0,2,0-plus-a-fill — so the filter-button ink won and the CTA
 * painted cream on gold (~1.1:1). The CTA now carries its own class, the band's other confirm
 * plaque keeps the modal class, and BOTH are excluded here, in every mode. */
.be-filters-container button:not(.be-color-picker-btn):not(.be-modal-ok) {
  color: ${TOKENS.taupe} !important;
  background: none !important;
  border: none !important;
  font-size: 13px !important;
  min-width: 24px;
  min-height: 24px;
  border-radius: ${TOKENS.radiusInner};
}
.be-filters-container button:not(.be-color-picker-btn):not(.be-modal-ok):hover {
  color: ${TOKENS.goldHi} !important;
  background: rgba(91,77,40,0.12) !important;
}
/* ---------- the filter band's one CTA ----------
 * Decoupled from the modal's confirm class on purpose: the CTA's job is "confirm this colour", and
 * borrowing .be-modal-ok made its ink depend on where it was mounted. It declares the same
 * gold-fill/dark-ink recipe under its own name, so neither the filter-button selector nor the
 * modal's can outrank it. */
.be-color-picker-btn {
  background: ${TOKENS.gold} !important;
  border: 1px solid ${TOKENS.goldShadow} !important;
  box-shadow: inset 0 1px 0 ${TOKENS.goldHi};
  color: ${TOKENS.goldInk} !important;
  font-family: ${TOKENS.fontTool};
  font-weight: 600;
  border-radius: ${TOKENS.radiusInner} !important;
}
.be-color-picker-btn:hover {
  background: ${TOKENS.goldHi} !important;
  border-color: ${TOKENS.gold} !important;
  color: ${TOKENS.goldInk} !important;
}
/* custom range slider skin — 3px leather track, bone ringed thumb (unified) */
.be-filters-container input[type="range"],
.be-modal-slider,
#print-enhance-layer-manager input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  height: 3px !important;
  border-radius: 2px;
  background: ${TOKENS.rangeTrack} !important;
  outline: none;
}
.be-filters-container input[type="range"]::-webkit-slider-thumb,
.be-modal-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px; height: 12px;
  border-radius: 50%;
  background: ${TOKENS.thumb};
  border: 1px solid ${TOKENS.thumbRing};
  box-shadow: 0 0 0 1px ${TOKENS.thumbInner};
  cursor: pointer;
}
.be-filters-container input[type="range"]::-moz-range-thumb,
.be-modal-slider::-moz-range-thumb {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: ${TOKENS.thumb};
  border: 1px solid ${TOKENS.thumbRing};
  cursor: pointer;
}
.be-filters-container input[type="range"]::-moz-range-track,
.be-modal-slider::-moz-range-track {
  background: ${TOKENS.rangeTrack};
  height: 3px; border-radius: 2px;
}
.be-filters-container input[type="range"]:focus-visible::-webkit-slider-thumb {
  border: 1px solid ${TOKENS.gold};
}

/* ---------- color picker popup ---------- */
div[style*="z-index: 20000"],
.be-color-picker-popup {
  background: ${TOKENS.groundWell} !important;
  border: 1px solid ${TOKENS.hairGold} !important;
  border-radius: ${TOKENS.radius} !important;
  box-shadow: ${TOKENS.shadowPanel} !important;
}
div[style*="z-index: 20000"] label {
  color: ${TOKENS.taupe} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 10px !important;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* ---------- layer manager ---------- */
#print-enhance-layer-manager,
.be-layer-panel {
  color: ${TOKENS.bone};
}
.be-layer-panel-header {
  color: ${TOKENS.bone};
  font-family: ${TOKENS.fontDisplay};
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-shadow: 0 1px 0 ${TOKENS.seamDeep};
  position: relative;
  /* !important: js/print_styles.js re-injects its sheet on layout changes and
   * can land later in the document than this one, so these metrics cannot rely
   * on source order (measured: the 4px/8px values from that file were winning). */
  padding: 2px 4px 12px !important;
  margin: 0 0 6px !important;
  /* Item 11 (track product_consult_agy_20261130): the title and its control were
   * flush against each other, so the control's word ran into "LAYER MANAGEMENT".
   * the gap separates them; the title is the one that yields (min-width:0 +
   * ellipsis) because the control is an affordance and must not shrink. */
  display: flex;
  align-items: center;
  gap: 8px;
}
.be-layer-panel-header strong {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.be-layer-panel-header button {
  flex: 0 0 auto;
  color: ${TOKENS.taupe} !important;
  background: transparent !important;
  width: ${TIERS.icon}px; /* T2 (AC-4) */
  height: ${TIERS.icon}px;
  padding: 0 !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
/* AC-3C: the compressed panel header is a 32px row, so its control uses the
 * compact size instead of overflowing into the header's own padding. */
.be-layer-panel.minimized .be-layer-panel-header button {
  width: ${TIERS.compactIcon}px;
  height: ${TIERS.compactIcon}px;
}
.be-layer-panel-header button:hover {
  color: ${TOKENS.goldHi} !important;
}
.be-layer-panel-header::after {
  content: "";
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: 4px;
  height: 3px;
  pointer-events: none;
  background:
    linear-gradient(${TOKENS.seamDeep}, ${TOKENS.seamDeep}) 0 0 / 100% 1px no-repeat,
    linear-gradient(${TOKENS.hairGold}, ${TOKENS.hairGold}) 0 100% / 100% 1px no-repeat;
}
.be-layer-panel-header::before {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 3px;
  width: 5px;
  height: 5px;
  transform: translateX(-50%) rotate(45deg);
  background: ${TOKENS.goldShadow};
  border: 1px solid ${TOKENS.gold};
  pointer-events: none;
}
.be-layer-section-header {
  color: ${TOKENS.boneDim} !important;
  font-family: ${TOKENS.fontDisplay};
  font-size: 14px !important;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  font-weight: 700;
  text-shadow: 0 1px 0 ${TOKENS.seamDeep};
}
.be-layer-section-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 7px;
  padding: 12px 4px 8px;
  margin: 4px 0 6px;
  border-bottom: 1px solid ${TOKENS.seamDeep};
  box-shadow: 0 1px 0 ${TOKENS.hairBone};
}
.be-layer-section-header[data-group="sections"] {
  margin-top: 0;
}
.be-layer-section-header::before {
  content: "";
  flex: 0 0 auto;
  width: 5px;
  height: 5px;
  background: ${TOKENS.goldShadow};
  border: 1px solid ${TOKENS.hairGold};
}
.be-layer-row {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid transparent !important;
  border-radius: ${TOKENS.radiusInner} !important;
  color: ${TOKENS.bone} !important;
  /* AC-5: rows are list items, not buttons — one FIXED row height kills the
   * measured 32px vs 39.6px pair, which was a min-height + label-wrap bug. */
  height: ${TIERS.row}px !important;
  padding: 0 6px 0 9px !important;
  gap: 4px;
  margin-bottom: 2px;
}
/* AC-6 (BEYOND-15): smooth reorder. A layer restack — one drag drop OR one arrow-key
 * press — moves a row's slot, and the panel rebuild that follows (reorderShapeLayers to
 * rebuildPanel) re-creates the rows at their new slots. The AC-6 criterion names
 * "smooth animation"; the cheapest honest form here is not a FLIP transform (the rebuild
 * detaches the old row before a translate can be measured against it) but a transition on
 * the properties a restack actually changes — the row's background as it settles into
 * its new active/selection state — plus the 140ms place-opacity ramp on the row group so
 * a rebuilt panel fades in rather than popping. 60fps-safe: transform/opacity only, no
 * layout-triggering property is animated (animating width/height/top here would force a
 * reflow per frame on a panel that repaints on every keystroke). */
.be-layer-group {
  transition: opacity 140ms ease;
}
.be-layer-row {
  transition: background-color 140ms ease, border-color 140ms ease;
}
.be-layer-row > span:first-child {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.be-layer-row-hidden {
  opacity: 0.4;
}
.be-layer-row-hidden > span:first-child {
  color: ${TOKENS.taupe} !important;
  font-style: italic;
}
.be-layer-row:hover {
  border-color: ${TOKENS.hairGold} !important;
  background: ${TOKENS.rowHover} !important;
}
/* TWO layer-row signals, one writer each (selection_model_ia_20260910, AC-1).
 *
 * be-selection-layer — the layer that HOLDS THE SELECTED ELEMENT. This is the
 * layer panel's rendering of the one selection store, so it is present only while
 * something is selected (clearing removes it everywhere). The strong treatment
 * (rowSelected wash + gold left bar) belongs to it, because a selection is the
 * thing the user must be able to locate.
 *
 * be-active-layer — the INSERTION TARGET: the layer the next shape lands in
 * (moved by unlocking a layer or adding one). A different question with a
 * different lifetime, so it gets its own class and a deliberately QUIETER marker:
 * a dim hairline, no gold bar, no wash. Keeping one class for both meanings was
 * measured to make "a section is selected" and "nothing is selected" pixel-equal
 * on the layer panel (0 differing pixels) — see the phase-1 consultation.
 *
 * When both coincide (the common case: the selection lives in the insertion
 * target) the selection's treatment wins visually, which is correct. */
/* The insertion target FIRST and the selection SECOND: both rules set the same
 * property, so document order decides which wins when a row carries both — and
 * the selection must win (it is the state the user is acting on). */
.be-layer-row.be-active-layer {
  border-left: 2px solid ${TOKENS.hairGold} !important;
  padding-left: 7px !important;
}
.be-layer-row.be-selection-layer {
  background: ${TOKENS.rowSelected} !important;
  border-left: 2px solid ${TOKENS.gold} !important;
  padding-left: 7px !important;
}
.be-layer-row.be-layer-locked {
  opacity: 0.9;
}
.be-layer-controls button {
  background: transparent !important;
  border: none !important;
  border-radius: 4px;
  color: ${TOKENS.taupe} !important;
  width: ${TIERS.icon}px; /* T2 (AC-4) */
  height: ${TIERS.icon}px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
.be-layer-controls button:hover {
  background: ${TOKENS.rowHover} !important;
  color: ${TOKENS.goldHi} !important;
}
.be-layer-controls .be-delete-layer-btn:hover {
  background: ${TOKENS.oxbloodDeep} !important;
  color: ${TOKENS.ember} !important;
}
.be-layer-controls button[data-state="locked"] {
  color: ${TOKENS.taupe} !important;
}
.be-layer-controls button[data-state="off"],
.be-layer-controls button[data-state="hidden"] {
  color: ${TOKENS.ember} !important;
}
/* Cluster A follow-through (accessibility_rescore_20261112): the off/hidden state buttons' HOVER
   was ember ink on the generic hover wash (rowHover) — measured 4.47:1, below the 4.5:1 AA floor.
   The mechanism is the same one the error-toast dismiss hover shipped: the generic hover rule
   (above) declares the rowHover wash with !important, and the state rule keeps its ember ink
   (equal specificity, later in source) — so the hover painted ember on rowHover. The cure is the
   delete-layer recipe: the state's OWN hover rule, after the generic one, deepens the ground to
   the same oxblood wash the danger controls use and keeps the ember ink (ember on oxbloodDeep =
   4.75:1). The off/hidden reading stays in the ember family — it never goes gold on hover. */
.be-layer-controls button[data-state="off"]:hover,
.be-layer-controls button[data-state="hidden"]:hover {
  background: ${TOKENS.oxbloodDeep} !important;
  color: ${TOKENS.ember} !important;
}
.be-add-layer-btn {
  background: transparent !important;
  border: 1px dashed ${TOKENS.gold} !important;
  border-radius: ${TOKENS.radiusInner} !important;
  color: ${TOKENS.bone} !important;
  font-family: ${TOKENS.fontTool};
}
/* AC-1 (BEYOND-9, track ux_quick_wins_20261025) — the per-layer three-state control.
 *
 * It lives on its OWN LINE inside the layer group, not in the row's control cluster: MEASURED
 * 2026-10-26 in the real panel (248px panel, 229px row) adding anything beside the
 * printer/eye/lock cluster costs the label its text at every size tried (3x16px left the sections
 * label 66px for 83px of content; 3x28px left it 0). On its own line the literal AC-1 wording
 * "Print only / Both / Screen only" measures 172px of 229px available.
 *
 * The strips are buttons, not a <select>: a native select cannot show the three states AT ONCE,
 * and "which of the three am I in?" is the whole question this control answers. */
.be-layer-mode-strip {
  display: flex !important;
  align-items: center;
  gap: 2px;
  /* AC-2 (BEYOND-27): 1px, not 3px. The strip and the chip well are two adjacent, separately
   * bounded boxes (the strip is bordered segments, the well its own ground), so the gap between
   * them carries no meaning — it is air, and it is what the panel's founder complained about. */
  margin: 0 0 1px 0;
  padding: 0 0 0 1px;
}
.be-layer-mode-seg {
  flex: 0 0 auto;
  height: 20px;
  padding: 0 8px;
  margin: 0;
  font-family: ${TOKENS.fontTool};
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.02em;
  white-space: nowrap;
  background: transparent !important;
  border: 1px solid ${TOKENS.hairGold} !important;
  border-radius: 4px;
  color: ${TOKENS.taupe} !important;
  cursor: pointer;
}
.be-layer-mode-seg:hover {
  color: ${TOKENS.goldHi} !important;
  border-color: ${TOKENS.goldHi} !important;
}
.be-layer-mode-seg.be-layer-mode-on {
  background: ${TOKENS.rowSelected} !important;
  border-color: ${TOKENS.gold} !important;
  color: ${TOKENS.bone} !important;
  font-weight: 700;
}
.be-layer-mode-seg:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 1px;
}
/* A "Print only" layer is hidden ON SCREEN, so the row has to say which hidden it is. */
.be-layer-row-hidden[data-mode="print"] > span:first-child {
  font-style: normal;
}

.be-add-layer-btn:hover {
  color: ${TOKENS.goldHi} !important;
  border-color: ${TOKENS.goldHi} !important;
}
.be-add-layer-btn:focus-visible {
  outline: 2px solid ${TOKENS.gold} !important;
  outline-offset: 2px;
}
.be-add-layer-btn {
  width: 100% !important;
  margin-top: 6px;
  height: ${TIERS.action}px; /* T1 (AC-4) */
  flex: 0 0 auto; /* a tier height is not negotiable: no flex shrink */
  padding: 0 10px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 13px !important;
}
.be-layer-content-list {
  background: rgba(233,221,194,0.02) !important;
  border-radius: ${TOKENS.radiusInner} !important;
  border: 1px solid ${TOKENS.seamDeep};
}
.be-shape-layer-container .be-layer-item-card,
.be-layer-item-card {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  border-radius: ${TOKENS.radiusInner} !important;
}
.be-layer-item-card.be-selected {
  border-color: ${TOKENS.gold} !important;
  box-shadow: 0 0 0 1px ${TOKENS.gold} inset;
  background: ${TOKENS.rowSelected} !important;
}

/* ---------- context menu + section action bars ---------- */
.be-context-menu {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  box-shadow: 0 0 0 1px ${TOKENS.hairGold}, ${TOKENS.shadowPanel} !important;
  border-radius: ${TOKENS.radiusInner} !important;
  color: ${TOKENS.bone};
  overflow: hidden;
}
.be-context-menu-item {
  background: transparent !important;
  border: none !important;
  color: ${TOKENS.bone} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 13px !important;
  min-height: 28px;
  text-align: left;
  border-radius: 4px;
}
.be-context-menu-item:hover {
  background: ${TOKENS.rowHover} !important;
  color: ${TOKENS.bone} !important;
}
.be-context-menu-item.be-danger-item,
.be-context-menu-item[data-danger="true"] {
  color: ${TOKENS.ember} !important;
  border-top: 1px solid ${TOKENS.hairBone};
  margin-top: 2px;
  border-radius: 0;
}
.be-context-menu-item.be-danger-item:hover,
.be-context-menu-item[data-danger="true"]:hover {
  background: ${TOKENS.oxbloodDeep} !important;
  color: ${TOKENS.ember} !important;
}
.be-section-actions button[data-danger="true"]:hover,
.be-more-options-button[data-danger="true"]:hover {
  border-color: ${TOKENS.ember} !important;
  color: ${TOKENS.ember} !important;
}
.be-more-options-button,
.be-section-actions button {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  border-radius: ${TOKENS.radiusInner} !important;
  color: ${TOKENS.bone} !important;
  font-size: 13px;
  height: ${TIERS.action}px !important; /* T1 (AC-4) */
  padding: 0 6px !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.be-more-options-button:hover,
.be-section-actions button:hover {
  border-color: ${TOKENS.goldShadow} !important;
  color: ${TOKENS.goldHi} !important;
}

/* ---------- modals ---------- */
.be-modal-overlay {
  background: rgba(10,7,4,0.55) !important;
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}
.be-modal {
  background: ${TOKENS.groundModal} !important;
  border: 1px solid ${TOKENS.seamDeep} !important;
  box-shadow: 0 0 0 1px ${TOKENS.hairGold}, ${TOKENS.shadowPanel} !important;
  border-radius: 12px !important;
  color: ${TOKENS.bone};
  font-family: ${TOKENS.fontTool};
}
.be-modal {
  max-width: 640px;
  width: 92%;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}
.be-modal h3 {
  color: ${TOKENS.bone};
  font-family: ${TOKENS.fontDisplay};
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin: 2px 0 4px;
  text-shadow: 0 1px 0 ${TOKENS.seamDeep};
}
.be-modal p {
  color: ${TOKENS.taupe};
  font-size: 13px;
  margin: 0 0 10px;
}
.be-modal input[type="text"],
.be-modal input[type="number"],
.be-modal input[type="search"],
.be-modal textarea,
.be-picker-search {
  /* !important on the paint properties, for the same reason the rest of this
   * sheet uses it: the host page ships a CROSS-ORIGIN stylesheet we cannot read
   * (reading its cssRules throws SecurityError), and one of its rules was
   * winning the background of the migrated dialogs' text field — the input
   * rendered as the browser-default near-white rgb(249,250,250) on the dark
   * leather ground. Found by disabling sheets one at a time and watching the
   * computed background, since a cascade scan literally cannot see a
   * cross-origin sheet. */
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.hairBone} !important;
  color: ${TOKENS.bone} !important;
  border-radius: ${TOKENS.radiusInner};
  height: ${TIERS.input}px; /* T4 (AC-4) — aligns with the T1 row it sits in */
  /* A tier height is NOT negotiable: the picker modal is a column flex
   * container capped at 86vh, so without this the declared 32px was shrunk to
   * the input's 17px content height once the asset grid overflowed (measured
   * live, 2026-09-10 — a real defect the tier probe caught). */
  flex: 0 0 auto;
  padding: 0 9px;
  font-size: 13px;
  box-sizing: border-box;
}
/* The modal's inline message area. It carries BOTH the dialog's description and
 * validation errors, so the error state must be visually unmistakable — the
 * phase-1 visual gate rejected an earlier version where the rejected-submit
 * message was styled identically to ordinary help text, which is a fair finding:
 * a validation message that looks like the description does not tell the user
 * anything went wrong. */
.be-modal-message {
  color: ${TOKENS.taupe};
  font-size: 13px;
  margin: 0 0 10px;
}
.be-modal-message-error {
  color: ${TOKENS.ember} !important;
  font-weight: 600;
  border-left: 3px solid ${TOKENS.ember};
  padding-left: 8px;
}
/* BEYOND-20 (track beyond20_success_confirmation): the AI-settings dialog's own
 * confirmation line, which is a live region INSIDE the dialog and therefore cannot be a
 * toast — the toast lane sits at z-index 800 (js/ui_theme.js's .be-feedback) while
 * .be-modal-overlay sits at 100000 (js/print_styles.js:1596), so a toast raised from an
 * open modal is painted behind a 70%-black blurred overlay. The certified finding is that
 * the dialog's confirmation was typographically identical to its static help text
 * (.be-modal-hint = taupe 13px), so the state has to be carried by INK and WEIGHT, not by
 * words: these two rules are the success mirror of the error recipe above, using the
 * theme's own success ink (goldHi, the token the success toast tick already uses) and its
 * error ink. The state hook is the data-be-save-state attribute set by js/ai_settings.js. */
.be-ai-status-success {
  color: ${TOKENS.goldHi} !important;
  font-weight: 600;
  border-left: 3px solid ${TOKENS.goldHi};
  padding-left: 8px;
}
.be-ai-status-error {
  color: ${TOKENS.ember} !important;
  font-weight: 600;
  border-left: 3px solid ${TOKENS.ember};
  padding-left: 8px;
}
/* An invalid field is marked both for assistive tech (aria-invalid) and to the
 * eye — the same signal, not two. */
.be-modal input[aria-invalid="true"],
.be-modal textarea[aria-invalid="true"] {
  border-color: ${TOKENS.ember} !important;
  box-shadow: 0 0 0 1px ${TOKENS.ember};
}
.be-modal textarea {
  height: auto !important;
  min-height: 200px;
  padding: 10px !important;
  font-family: monospace;
  resize: vertical;
}
.be-modal input:focus {
  outline: 2px solid ${TOKENS.focusRing};
  outline-offset: 2px;
  box-shadow: 0 0 0 1px ${TOKENS.focusInk};
}
.be-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
}
.be-modal-actions button,
.be-modal-cancel,
.be-modal-ok,
.be-modal-button {
  border-radius: ${TOKENS.radiusInner} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 13px !important;
  height: ${TIERS.action}px !important; /* T1 (AC-4) */
  flex: 0 0 auto; /* the tier height is not negotiable (see the T4 note) */
  padding: 0 14px !important;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.be-modal-cancel {
  background: transparent !important;
  border: 1px solid ${TOKENS.taupe} !important;
  color: ${TOKENS.taupe} !important;
}
.be-modal-cancel:hover {
  border-color: ${TOKENS.bone} !important;
  color: ${TOKENS.bone} !important;
  background: rgba(233,221,194,0.04) !important;
}
.be-modal-ok,
.be-modal-actions .be-modal-ok {
  background: ${TOKENS.gold} !important;
  border: 1px solid ${TOKENS.goldShadow} !important;
  box-shadow: inset 0 1px 0 ${TOKENS.goldHi};
  color: ${TOKENS.goldInk} !important;
  font-weight: 600;
}
.be-modal-ok:hover {
  background: ${TOKENS.goldHi} !important;
  border-color: ${TOKENS.gold} !important;
}
/* ------------------------------------------------------------------------- *
 * BYOK settings dialog (track byok_ai_layout_20260915, Phase 2) — the form
 * primitives. This is the first modal body in the extension with more than one
 * field: showInputModal renders a bare input and puts its prompt in the shell's
 * message area, so there was no row/label rule to inherit and these are new.
 *
 * Why the credential field is named explicitly: the block above styles
 * input[type="text"], [type="number"], [type="search"] and textarea, and AC-4
 * requires the key field to be type=password from its first render — which that
 * selector list does NOT match. Left alone it renders as the browser-default white
 * box on the leather ground (the same cross-origin-sheet failure the comment above
 * the input block records for the migrated dialogs), so it is declared here rather
 * than left to the cascade. Heights carry !important for that same reason and
 * take T4 — a labelled row in a dialog is not a fifth tier.
 * ------------------------------------------------------------------------- */
.be-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}
.be-field-label {
  color: ${TOKENS.taupe};
  font-family: ${TOKENS.fontTool};
  font-size: 13px;
}
.be-modal select,
.be-modal input[type="password"] {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.hairBone} !important;
  color: ${TOKENS.bone} !important;
  border-radius: ${TOKENS.radiusInner};
  height: ${TIERS.input}px; /* T4 (AC-4) — the same tier as the other modal inputs */
  flex: 0 0 auto;
  padding: 0 9px;
  font-size: 13px;
  box-sizing: border-box;
}
/* Key field + its reveal toggle in one line. min-width: 0 is not decoration: a
 * flex item's content box cannot shrink below its text, so without it a long
 * pasted key pushes the reveal button out of the dialog. */
.be-ai-key-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
.be-ai-key-row .be-modal-input {
  flex: 1 1 auto;
  min-width: 0;
}
/* ---- track byok_ai_layout_20260915, Phase 4: the arrange surface ------------------
 * All four rules sit in the theme layer rather than inline at the call sites for the reason
 * controls.js documents for the panel's own shadow: an inline declaration outranks every
 * stylesheet rule, and the theme layer is the single writer of this product's surface language.
 * No color literal appears below - TOKENS only - which is what keeps the AI dialogs from being
 * the place the palette leaks.
 * (NOTE: this is CSS inside a template literal. A backtick here closes the stylesheet, so prose
 * in this region quotes with apostrophes like everyone else in the file.) */
/* The prompt is a textarea, so it needs the input chrome the '.be-modal input[type=...]' selector
 * does NOT match, plus resize:vertical - 'resize: both' lets a user drag the box wider than the
 * 400px dialog and break the shell's own measurement. */
.be-modal textarea.be-ai-instruction {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.hairBone} !important;
  color: ${TOKENS.bone} !important;
  border-radius: ${TOKENS.radiusInner};
  padding: 8px 9px;
  font-size: 13px;
  font-family: ${TOKENS.fontTool};
  line-height: 1.45;
  box-sizing: border-box;
  width: 100%;
  min-height: ${TIERS.input}px;
  resize: vertical;
}
.be-ai-prompt {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
/* The disabled AI Arrange row. The control is PRESENT and greyed rather than hidden (O-2), and a
   greyed button that still looks clickable is the trap, so the label dims to the icon tick colour
   and the cursor says "not this". */
.be-ctl-btn.be-ctl-ai-off {
  opacity: 0.45;
  cursor: not-allowed;
}
/* The preview's ghost layer. 'pointer-events: none' is set on the node inline too - belt and
   braces on purpose: a ghost you can click would sit over the real sheet and swallow a drag. */
.be-ai-ghost {
  pointer-events: none;
}
.be-ai-ghost-box {
  /* 3px + translucent fill: a 2px dashed line on the dimmed, blurred sheet under the modal overlay
     was too subtle to read as a proposal — the AC-V1 review could not discern it against the
     backdrop (Muse: "no ghost-box geometry discernible"). The fill makes the affected region read
     as "this will change" without duplicating the content: at 0.18 opacity the section's own text
     stays fully legible THROUGH it (it is not a second copy, so it neither prints nor scans). */
  border: 3px dashed ${TOKENS.gold} !important;
  border-radius: ${TOKENS.radiusInner};
  background: rgba(198, 161, 91, 0.18) !important;
  box-shadow: none !important;
  opacity: 0.95;
}
.be-ai-ghost-box-hidden {
  border-color: ${TOKENS.emberDim} !important;
}
.be-ai-ghost-label {
  position: absolute;
  top: 2px;
  left: 4px;
  font-family: ${TOKENS.fontTool};
  font-size: 11px;
  color: ${TOKENS.goldHi};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: calc(100% - 8px);
}
/* The in-flight marker. It must outlast the toast (~3.5 s) because a provider round trip does, and
   it sits at the top of the stack where the panel already draws - never centred, which would cover
   the section the user is watching. The literal below is the theme's own top rung, deliberately
   ABOVE the toast's 800 and above the panel's band (the map in js/section_utils.js puts it at
   10000): the
   busy marker has to be readable while the panel is open. It is a literal rather than a template
   of that map because js/ui_theme.js renders this stylesheet as a string and cannot read a seam
   that only exists on a page (the same reason .be-feedback above carries 800 outright). */
.be-ai-busy {
  position: fixed;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10001;
  background: ${TOKENS.groundModal};
  border: 1px solid ${TOKENS.hairGold};
  border-radius: ${TOKENS.radius};
  color: ${TOKENS.boneDim};
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  padding: 6px 12px;
  box-shadow: none !important;
}
/* The generic in-flight marker (BEYOND-19, track state-feedback-be19). .be-ai-busy above
   belongs to the AI flow and says so in its copy; this one is the SHARED affordance for any
   operation that crosses a latency boundary (a print preparation, an assembly rebuild, a
   store write). It is the same pill shape and the same top rung ON PURPOSE - two different
   in-flight markers on one screen would read as two different subsystems failing - but it is
   a separate class so a spec can tell WHICH operation is pending. It is print-hidden by the
   same @media print block every other chrome surface uses. */
.be-progress {
  position: fixed;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10001;
  background: ${TOKENS.groundModal};
  border: 1px solid ${TOKENS.hairGold};
  border-radius: ${TOKENS.radius};
  color: ${TOKENS.boneDim};
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  padding: 6px 12px;
  box-shadow: none !important;
}
.be-ai-preview-counts {
  font-weight: 600;
}
.be-ai-preview-list {
  margin: 4px 0 0;
  padding-left: 18px;
  font-size: 13px;
  color: ${TOKENS.boneDim};
}
.be-ai-preview-note {
  font-style: italic;
}
/* Activation overlay (BEYOND-18, track activation-overlay-be18). The certified
 * gap was ATTRIBUTION: during the plain-sheet -> enhanced-sheet transition the
 * only spinner on screen belonged to D&D Beyond, so a first-run user watched
 * the website load and then a wholly new UI appear with no indication an
 * extension did it. The overlay is the extension's own claim on that middle of
 * the boot — leather ground, bone text, antique-gold spinner, blind-tooled
 * seam — with a brass focus ring on its focusable, dismissible surface. It is
 * a full-viewport claim (z-index 2147483000, above the section-utils band's
 * 10000 and the feedback lane's 800: the transition owns the whole screen
 * until the sheet is enhanced), and it is print-reinforced hidden like every
 * other chrome surface below — the overlay must never reach paper. */
.be-activation-overlay {
  position: fixed;
  inset: 0;
  /* 2147483646 = one under INT32_MAX: the host page's own chrome (consent
   * banners, modals) can claim 2147483647, and this overlay must sit ABOVE
   * every one of them for the whole transition — the certified gap was the
   * extension being invisible during exactly this window. */
  z-index: 2147483646;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(18, 13, 10, 0.82);
  cursor: pointer;
}
.be-activation-overlay[data-be-activation-state="dismissed"] {
  display: none !important;
}
.be-activation-overlay-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 26px;
  background: ${TOKENS.groundModal};
  border: 1px solid ${TOKENS.hairGold};
  border-radius: ${TOKENS.radius};
  box-shadow: 0 0 0 4px ${TOKENS.seamDeep};
}
.be-activation-overlay:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px ${TOKENS.goldHi};
}
.be-activation-overlay-spinner {
  width: 20px;
  height: 20px;
  flex: none;
  border-radius: 50%;
  border: 2px solid ${TOKENS.hairGold};
  border-top-color: ${TOKENS.goldHi};
  animation: be-activation-spin 0.9s linear infinite;
}
@keyframes be-activation-spin {
  to {
    transform: rotate(360deg);
  }
}
.be-activation-overlay-line {
  color: ${TOKENS.bone};
  font-family: ${TOKENS.fontTitle};
  font-size: 18px;
}
.be-activation-overlay-sub {
  margin-top: 2px;
  color: ${TOKENS.taupe};
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
}
/* Print reinforcement lives with the chrome print block below — do not add a
 * second @media print rule here (see .be-activation-overlay there). */
/* The hint text used to be reachable only as a <p> (.be-modal p), which is why
 * it never needed a rule. The dialog's key-state line is a span inside a row, and
 * a status line is a live region — both must read as secondary text, not as the
 * modal's default 16px bone. */
.be-modal-hint {
  color: ${TOKENS.taupe};
  font-size: 13px;
}

.be-modal-tabs button {
  background: transparent !important;
  border: none !important;
  color: ${TOKENS.taupe} !important;
  border-bottom: 2px solid transparent !important;
  font-family: ${TOKENS.fontTool};
  font-size: 11px !important;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  /* Tabs are NOT buttons (consultation Q5): they keep the T1 height so the
   * strip aligns with the row, but the active state is a bottom-border
   * indicator, not a contained button. */
  height: ${TIERS.action}px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
}
.be-modal-tabs button:hover {
  color: ${TOKENS.bone} !important;
}
.be-modal-tabs {
  display: flex;
  gap: 2px;
  border-bottom: 1px solid ${TOKENS.hairBone};
  padding: 0 4px;
}
.be-modal-tabs button.be-active,
.be-modal-tabs button.active {
  color: ${TOKENS.gold} !important;
  border-bottom-color: ${TOKENS.gold} !important;
  font-weight: 700;
}
.be-modal-tags button,
.be-border-option button,
.be-border-options button {
  background: ${TOKENS.groundWell} !important;
  border: 1px solid ${TOKENS.hairBone} !important;
  border-radius: 999px !important;
  color: ${TOKENS.taupe} !important;
  font-size: 12px !important;
  height: ${TIERS.chip}px; /* T3 (AC-4) */
  padding: 0 10px !important;
  display: inline-flex;
  align-items: center;
  line-height: 1;
}
.be-modal-tags button:hover,
.be-border-option button:hover {
  border-color: ${TOKENS.gold} !important;
  color: ${TOKENS.bone} !important;
}
.be-border-option {
  background: ${TOKENS.groundWell} !important;
  border: 1px solid ${TOKENS.hairBone} !important;
  border-radius: 8px !important;
}
.be-border-option.be-selected,
.be-border-option.selected {
  border-color: ${TOKENS.gold} !important;
  box-shadow: 0 0 0 1px ${TOKENS.gold} inset;
  background: ${TOKENS.rowSelected} !important;
}

/* Reset All Filters lives inside the control panel (not a modal): it must not
 * reuse the gold modal-ok fill — PRINT is the chrome's only gold fill. */
#be-reset-all-filters {
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.hairBone} !important;
  color: ${TOKENS.boneDim} !important;
  border-radius: ${TOKENS.radiusInner} !important;
  box-shadow: none !important;
  font-weight: 600;
  height: ${TIERS.action}px; /* T1 (AC-4) */
  padding: 0 12px !important;
}
#be-reset-all-filters:hover {
  border-color: ${TOKENS.goldShadow} !important;
  color: ${TOKENS.bone} !important;
}

/* ---------- narrow-viewport guard (AC-10 / U-34) ----------
 * The two docked panels are fixed-width (248px control, 250px layer) and the
 * sheet's stack layers span the whole viewport, so below roughly 520px the panels
 * leave the sheet no usable band. The guard narrows both panels proportionally,
 * and the layer panel additionally rides MINIMIZED (header only) below 700px —
 * driven by the panel's own minimized state, so its own header control is the way
 * back and it is never a dead end. Earlier drafts hid the panel's rows with CSS
 * (no way back: the first phase-3 round measured exactly that) and removed the
 * panel entirely below 560px (also no way back); both were rejected.
 * The sheet is never moved: sections are absolutely positioned in content space,
 * so insetting the layers would relocate every existing layout. */
@media (max-width: 900px) {
  #print-enhance-controls {
    width: min(32vw, 248px) !important;
  }
  .be-layer-panel {
    width: min(32vw, 250px) !important;
  }
}
@media (max-width: 700px) {
  #print-enhance-controls {
    width: min(30vw, 220px) !important;
  }
  .be-layer-panel {
    width: min(30vw, 220px) !important;
  }
  /* The rail keeps its own fixed width otherwise (180px), which starves the sheet
     at the narrow end — the phase-3 capture measured a 135px band at 560px. */
  .be-layer-panel.minimized {
    width: min(28vw, 180px) !important;
  }
}
@media (max-width: 560px) {
  #print-enhance-controls {
    width: min(32vw, 170px) !important;
  }
  .be-layer-panel {
    width: min(30vw, 170px) !important;
  }
  .be-layer-panel.minimized {
    width: min(26vw, 150px) !important;
  }
}

/* ---------- first-run discoverability hint (AC-5 / U-28, O-1) ----------
 * One-time dismissible card. Locked identity only: the leather ground, a
 * hair-gold 1px seam, bone text and a T1-tier gold action button.
 * It lives INSIDE the control panel column rather than floating over the sheet:
 * the phase-2 visual gate measured the first version (a fixed card on the sheet's
 * bottom strip) covering sheet content that the dismissed frame showed
 * unobstructed, and "must not obscure the sheet content the user is trying to
 * arrange" is the criterion as written. */
#be-onboarding-hint {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  margin: 0 0 8px 0 !important;
  padding: 8px 10px !important;
  background: ${TOKENS.groundTray} !important;
  border: 1px solid ${TOKENS.hairGold} !important;
  border-radius: 8px !important;
  box-shadow: 0 0 0 1px ${TOKENS.seamDeep} !important;
  color: ${TOKENS.bone} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  line-height: 1.35;
}
#be-onboarding-hint .be-onboarding-hint-text {
  flex: 1 1 auto;
  color: ${TOKENS.bone} !important;
}
#be-onboarding-hint .be-onboarding-hint-dismiss {
  flex: 0 0 auto;
  height: ${TIERS.action}px;
  padding: 0 12px;
  background: ${TOKENS.gold} !important;
  color: ${TOKENS.goldInk} !important;
  border: 1px solid ${TOKENS.goldShadow} !important;
  border-radius: 4px !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  cursor: pointer;
}
#be-onboarding-hint .be-onboarding-hint-dismiss:hover {
  background: ${TOKENS.goldHi} !important;
}
#be-onboarding-hint .be-onboarding-hint-dismiss:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
}
/* AC-1b (first_run_and_panel_20260911): the card's path to the gestures reference. Sized and
 * styled on the ICON tier (28x28), the same treatment the panel header's own "?" gets, because
 * this row is a single line inside the panel's 232px tray — a wider text button would either wrap
 * the row or squeeze the hint down to two words. Quiet ground at rest so "Got it" stays the
 * primary action the user reaches for, with the gold hairline appearing on hover/focus. */
#be-onboarding-hint .be-onboarding-hint-more {
  flex: 0 0 auto;
  width: ${TIERS.icon}px;
  height: ${TIERS.icon}px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent !important;
  color: ${TOKENS.bone} !important;
  border: 1px solid ${TOKENS.hairGold} !important;
  border-radius: 4px !important;
  font-family: ${TOKENS.fontTool};
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}
#be-onboarding-hint .be-onboarding-hint-more:hover {
  background: ${TOKENS.rowHover} !important;
  color: ${TOKENS.goldHi} !important;
}
#be-onboarding-hint .be-onboarding-hint-more:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
}

/* ---------- destructive-recovery surfaces (track destructive_recovery_20260911) ----------
 * The undo offer (AC-3) and the restore list (AC-4). Locked identity only: the toast
 * pill's leather ground, the antique-gold action, bone/taupe text, T1 tier for the
 * control. The undo button is deliberately the ONE gold-filled control in the lane —
 * it is the affordance the user must be able to find without looking. */
.be-feedback-undo-btn {
  flex: 0 0 auto;
  height: ${TIERS.action}px;
  padding: 0 12px;
  background: ${TOKENS.gold} !important;
  color: ${TOKENS.goldInk} !important;
  border: 1px solid ${TOKENS.goldShadow} !important;
  border-radius: 4px !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  cursor: pointer;
}
.be-feedback-undo-btn:hover {
  background: ${TOKENS.goldHi} !important;
}
.be-feedback-undo-btn:focus-visible {
  outline: 2px solid ${TOKENS.focusRing} !important;
  outline-offset: 2px;
}
.be-restore-status {
  color: ${TOKENS.boneDim} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
  margin: 0 0 8px 0;
}
.be-restore-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 46vh;
  overflow-y: auto;
}
.be-restore-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  background: ${TOKENS.groundWell} !important;
  border: 1px solid ${TOKENS.hairGold} !important;
  border-radius: 6px;
}
.be-restore-what {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${TOKENS.bone} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 12px;
}
.be-restore-when {
  flex: 0 0 auto;
  color: ${TOKENS.taupe} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 11px;
}
.be-restore-apply {
  flex: 0 0 auto;
  height: ${TIERS.action}px;
  padding: 0 12px;
  cursor: pointer;
}
/* ---------- feedback toast (canvas lane) ---------- */
.be-feedback {
  background: ${TOKENS.groundWell} !important;
  color: ${TOKENS.bone} !important;
  border: 1px solid ${TOKENS.hairGold} !important;
  border-radius: 999px !important;
  padding: 8px 18px !important;
  top: 36px !important;
  box-shadow: ${TOKENS.shadowPanel} !important;
  font-family: ${TOKENS.fontTool};
  font-size: 13px;
  letter-spacing: 0.01em;
  z-index: 800 !important;
  position: relative;
  overflow: hidden;
  max-width: 70vw;
}
.be-feedback-tick {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: ${TOKENS.gold};
}
.be-feedback-msg {
  flex: 0 1 auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
/* BEYOND-23 (track beyond23_undo_stack, deliberation D): the ×N counter a coalesced
 * toast shows. Hidden until a second message of the same ACTION CLASS arrives, so a
 * single toast is byte-identical to what it was before the collapse. taupe is the
 * panel's own value ink, not a new colour. */
.be-feedback-count {
  flex: 0 0 auto;
  color: ${TOKENS.taupe};
  font-size: 11px;
  letter-spacing: 0.02em;
  border-left: 1px solid ${TOKENS.seamDeep};
  padding-left: 8px;
}
.be-feedback-drain {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  width: 100%;
  background: ${TOKENS.goldShadow};
  border-radius: 0 0 999px 999px;
  transition: width 2.8s linear;
}
/* AC-3 (U-10): typed toasts — an error must never read as a success. */
.be-feedback-error {
  background: ${TOKENS.oxbloodDeep} !important;
  border-color: ${TOKENS.ember} !important;
  color: ${TOKENS.bone} !important;
}
.be-feedback-error .be-feedback-tick {
  background: ${TOKENS.ember} !important;
}
.be-feedback-error .be-feedback-drain {
  background: ${TOKENS.ember} !important;
}
.be-feedback-success .be-feedback-tick {
  background: ${TOKENS.goldHi || TOKENS.gold} !important;
}
/* AC-1 (U-11): the toast's dismiss control. Same T2 28x28 icon-control recipe as
   the layer-row buttons (transparent ground, taupe at rest, rowHover + goldHi on
   hover/focus) so the affordance reads as part of the locked identity rather than
   bolted on. No new hex. */
.be-feedback-dismiss {
  flex: 0 0 auto;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: ${TOKENS.taupe};
  width: ${TIERS.icon}px; /* T2 (AC-4) */
  height: ${TIERS.icon}px;
  padding: 0;
  margin: -4px -10px -4px 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
}
.be-feedback-dismiss:hover,
.be-feedback-dismiss:focus-visible {
  background: ${TOKENS.rowHover};
  color: ${TOKENS.goldHi};
  outline: none;
}
.be-feedback-error .be-feedback-dismiss {
  color: ${TOKENS.ember};
}
/* Cluster A follow-through (accessibility_rescore_20261112): the error dismiss's HOVER was
   ember ink on the plain dismiss's rowHover wash — measured 4.47:1, below the 4.5:1 AA floor
   this track holds every ink to. The rest state is ember on the toast's own oxbloodDeep
   (4.75:1); the hover deepens the ground to the same oxblood wash the danger menu items use
   (ember on oxbloodDeep, 4.75:1) rather than swapping the ink to goldHi, which would make an
   error control read as a success control the moment the pointer lands on it. */
.be-feedback-error .be-feedback-dismiss:hover,
.be-feedback-error .be-feedback-dismiss:focus-visible {
  background: ${TOKENS.oxbloodDeep};
  color: ${TOKENS.ember};
}
.be-color-picker-title {
  color: ${TOKENS.bone};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding-bottom: 2px;
  border-bottom: 1px solid ${TOKENS.hairBone};
  margin-bottom: 6px;
}

/* A tier height is NEVER negotiable (AC-4, measured 2026-09-10): a column flex
 * container that overflows (the picker modal is capped at 86vh) will otherwise
 * shrink a declared height down to the control's content height — a 32px search
 * field rendered at 17px. No tiered control may be flex-shrunk.
 *
 * AC-4 (first_run_and_panel_20260911) added the header's help and turn-off controls
 * to this list, and the reason is the rule's own sentence: they are T2 tier controls
 * (28x28) and they were simply missing. It was not a theoretical gap — adding the
 * turn-off control to the header made the row tight enough to shrink it, and the
 * browser suite measured 23px where the declared tier said 28. The collapse control
 * was already here; its two neighbours were not. */
.be-ctl-btn,
.be-ctl-templates,
#be-ctl-collapse,
#be-ctl-help,
#be-ctl-off,
#be-reset-all-filters,
.be-add-layer-btn,
.be-layer-row,
.be-layer-controls button,
.be-layer-panel-header button,
.be-modal-actions button,
.be-modal-cancel,
.be-modal-ok,
.be-modal-button,
.be-modal-tags button,
.be-modal-tabs button,
.be-more-options-button,
.be-section-actions button,
.be-modal input,
.be-picker-search {
  flex-shrink: 0;
}

/* ==========================================================================
 * ONE HEADER RECIPE — every chrome header is a SINGLE LINE at ONE size.
 *
 * Measured before this rule: the panel title ("Beyond Print") was given 80px
 * for 131px of text and broke onto two lines, and the header sizes spanned
 * 12/13/14/18px (layer panel header 12, panel title 13, tray/section heads 14,
 * modal title 18). Now every header shares one family, size, weight, tracking,
 * casing and single-line behaviour; the remaining differences are structural
 * (the nail dot on group heads, the rule band + diamond on panel headers, the
 * bone/boneDim primary-vs-group colour split) rather than typographic.
 *
 * !important on these metrics is deliberate: js/print_styles.js re-injects
 * its sheet on layout changes and can end up later in the document than this
 * one, so source order is NOT a safe tie-break here (measured: that file's
 * padding/margin values were winning on the layer panel header, and its
 * .be-layer-panel { font-size: 12px } kept the layer header's own BOX at 12px
 * even after its inner strong was unified — so the header CONTAINERS are in
 * this list too, not only the text leaves).
 * ========================================================================== */
.be-ctl-title,
.be-ctl-tray-head,
.be-layer-panel-header,
.be-layer-panel-header > strong,
.be-layer-section-header,
.be-layer-section-header > span,
.be-modal > h3,
.be-modal h3 {
  font-family: ${TOKENS.fontDisplay} !important;
  font-size: 14px !important;
  font-weight: 700 !important;
  line-height: 1.25 !important;
  letter-spacing: 0.13em !important;
  text-transform: uppercase !important;
  text-shadow: 0 1px 0 ${TOKENS.seamDeep} !important;
  /* single line, always: a header that wraps is the defect this fixes */
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  min-width: 0 !important;
}

/* ==========================================================================
 * ORNAMENT LAYER (track ornament_symmetry_20260910) — three FULL surfaces only
 *
 * Rule stack per surface, measured from the BORDER BOX edge and verified with
 * a raw-pixel scanline probe (vendor/docs/ornament-symmetry-20260910/pixel-probe.json):
 *   A blind tool  1px #0C0907  at [-1, 0]px  (a box-shadow ring, OUTERMOST)
 *   B outer hair  1px #4A3E2B  at [ 0, 1]px  (the CSS border)
 *   C inner hair  1px          at [ 6, 7]px  (::before, inset 5px of the padding box)
 * Rule C starts 6px in from the border box, so the visible bare-leather run
 * between B and C is 5px. Never a gold fill, never a rule >= 2px.
 * HIERARCHY IS BINDING: the quiet surfaces (context menu, colour picker) and
 * every plain surface (toast, in-sheet action bars, cards, pills, tabs, inputs)
 * must keep matching NOTHING below.
 * ========================================================================== */

${ornamentSurface(
  ORNAMENT_SURFACES.full[0],
  // ISSUE_shadows.md: `${TOKENS.shadowPanel}` is NOT in this list. The
  // ornament's own ring stack was the LAST of the four declarations and
  // therefore the one that actually painted, which is why removing it anywhere
  // else in the sheet changed nothing. Rules A (the 1px #0C0907 blind tool
  // `0 0 0 1px`, emitted by ornamentSurface itself) and the zero-blur workbench
  // buffer stay: a shadow with no blur is the frame, and the frame is what this
  // track exists to pin. The other two full surfaces keep their lift.
  `12px 0 0 ${TOKENS.groundWell}, 13px 0 0 ${TOKENS.hairGold}`,
  ORNAMENT_CORNERS.top,
  ORNAMENT.innerPanel,
)}

${ornamentSurface(
  ORNAMENT_SURFACES.full[1],
  `${TOKENS.shadowPanel}, -12px 0 0 ${TOKENS.groundWell}, -13px 0 0 ${TOKENS.hairGold}`,
  ORNAMENT_CORNERS.top,
  ORNAMENT.innerPanel,
)}

${ornamentSurface(
  ORNAMENT_SURFACES.full[2],
  TOKENS.shadowPanel,
  ORNAMENT_CORNERS.all,
  ORNAMENT.innerModal,
  "position: relative !important;",
)}

/* Primary ornament on the modal shell (O-4 = B1, spec.md AC-3B): the SAME
 * blind-tooled rule + centre diamond construction the panels carry
 * (.be-ctl-topbar / .be-layer-panel-header). It sits under the modal title
 * rather than on the frame edge because a frame-edge marker is clipped by the
 * modals that set inline overflow:hidden (js/catalog_service.js:181). */
.be-modal > h3 {
  position: relative;
  padding-bottom: 14px;
  margin: 0 0 2px;
  /* The modal is a column flex container capped at max-height 86vh, and
   * overflow: hidden (from the shared header recipe) makes a flex item's
   * automatic minimum size ZERO — so the title was being shrunk from 31.5px to
   * 17.6px, silently eating its bottom padding and letting the ornament rule
   * band paint across the title text (measured 2026-09-10). The title's box is
   * not negotiable, exactly like the tiered controls. */
  flex: 0 0 auto;
}
.be-modal > h3::after {
  content: "";
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: 5px;
  height: 3px;
  pointer-events: none;
  background:
    linear-gradient(${TOKENS.seamDeep}, ${TOKENS.seamDeep}) 0 0 / 100% 1px no-repeat,
    linear-gradient(${TOKENS.hairGold}, ${TOKENS.hairGold}) 0 100% / 100% 1px no-repeat;
}
.be-modal > h3::before {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 4px;
  width: ${ORNAMENT.diamond}px;
  height: ${ORNAMENT.diamond}px;
  transform: translateX(-50%) rotate(45deg);
  background: ${TOKENS.goldShadow};
  border: 1px solid ${ORNAMENT.stroke};
  pointer-events: none;
}

/* AC-3C — compressed states drop the primary ornament (and, where the frame
 * itself would intersect content, the inset frame too). Both states are
 * reachable in production: .be-layer-panel.minimized is 32px tall with 4px
 * vertical padding (js/print_styles.js:581), so a 6px-inset rule and 12px
 * corner arms would cross the header text; the panel therefore degrades to the
 * OUTER pair of rules (A+B) and keeps its radius. */
.be-layer-panel.minimized::before,
.be-layer-panel.minimized::after,
.be-layer-panel.minimized .be-layer-panel-header::before,
.be-layer-panel.minimized .be-layer-panel-header::after {
  display: none !important;
}
/* The collapsed control panel keeps its height (the trays are display:none, the
 * topbar does not shrink) — the frame ornament stays, only the diamond is
 * dropped while the tray is closed, per spec.md AC-3C. Measured in the phase-1
 * probe. */
.be-ctl-collapsed .be-ctl-topbar::before {
  display: none !important;
}

/* ==========================================================================
 * HIGH CONTRAST MODE — track beyond11_high_contrast_a11y (BEYOND-11 / SC-H3)
 *
 * WHY A CLASS AND NOT ONLY A MEDIA QUERY. The card's AC-1 is a TOGGLE in the
 * settings surface, and this product has no options page: its settings live in
 * the injected control panel's trays (js/controls.js), so the mode must be
 * switchable by a click. The body.hc-mode class is that switch; the OS preference
 * (prefers-contrast: more) is honoured as the DEFAULT for a user who has never
 * chosen, in js/controls.js, rather than as the only path.
 *
 * WHY EVERY RULE BELOW RESTATES ITS SELECTOR. The component rules in this sheet
 * interpolate the palette at BUILD time — they carry literal hexes, not
 * var(--be-*) — so re-declaring custom properties alone would change nothing
 * on screen. The --be-hc-* vars exist so the nine HC values have ONE home in
 * this sheet; the selectors are the emitted sheet's own selector lists for every
 * color declaration it makes (95 of them, enumerated from the emitted CSS,
 * grouped by the token that produced each one). A base rule that later gains
 * !important and outranks this block turns the G-CONTRAST gate red rather than
 * silently shipping a sub-4.5:1 pair — that is why the gate measures the
 * browser and not this text.
 *
 * MEASURED FLOOR: every value here clears WCAG 2.1 AA 4.5:1 on the grounds it
 * is used against (temp/be11_probe/hc_design.py for the design, and
 * scripts/high_contrast_gcontrast.js for the rendered proof, which is the gate).
 * Seven of nine clear AAA 7:1; hcEmberDim is the one AA-only value (6.9:1) and
 * the gate reports it as such instead of rounding it up.
 *
 * NO @media screen GUARD, deliberately: AC-3 requires the mode to survive into
 * print, so these rules apply in every media. js/print_styles.js carries the
 * print-time half (the surface the extension actually paints on paper).
 * ========================================================================== */
body.hc-mode {
  --be-hc-bone: ${TOKENS.hcBone};
  --be-hc-bone-dim: ${TOKENS.hcBoneDim};
  --be-hc-taupe: ${TOKENS.hcTaupe};
  --be-hc-taupe-faint: ${TOKENS.hcTaupeFaint};
  --be-hc-gold: ${TOKENS.hcGold};
  --be-hc-gold-shadow: ${TOKENS.hcGoldShadow};
  --be-hc-ember: ${TOKENS.hcEmber};
  --be-hc-ember-dim: ${TOKENS.hcEmberDim};
}

/* ---------- 1. backgrounds simplify: four ground families become two ----------
 * The chrome used four grounds (panel, tray, well, modal). HC collapses the
 * CONTAINERS onto groundPanel and the INTERACTIVE surfaces onto groundTray, so
 * a user reads two surfaces instead of four and every text value below is
 * measured against a ground it actually sits on. */
body.hc-mode #print-enhance-controls,
body.hc-mode #print-enhance-layer-manager,
body.hc-mode .be-layer-panel,
body.hc-mode #print-enhance-properties-panel,
body.hc-mode .be-modal,
body.hc-mode .be-context-menu,
body.hc-mode .be-color-picker-popup,
body.hc-mode div[style*="z-index: 20000"],
body.hc-mode #be-onboarding-hint,
body.hc-mode .be-feedback,
body.hc-mode .be-progress,
body.hc-mode .be-ai-busy,
body.hc-mode .be-activation-overlay-card,
body.hc-mode .be-ctl-hero-wrap {
  background: ${TOKENS.groundPanel} !important;
}
body.hc-mode .be-modal-tags button,
body.hc-mode .be-border-option button,
body.hc-mode .be-border-options button,
body.hc-mode .be-border-option,
body.hc-mode .be-restore-row {
  background: ${TOKENS.groundTray} !important;
}

/* ---------- 2. borders gain contrast ("borders darken", on a dark ground) ----------
 * The matrix asks for darker borders; on leather-black the contrast-equivalent is
 * a brighter hairline. Decorative hairGold (1.6:1) would be invisible to a
 * low-vision user, so the chrome's frames take hcGoldShadow (8.7:1) — the same
 * direction of change (more non-text contrast), inverted pigment. */
body.hc-mode #print-enhance-controls,
body.hc-mode #print-enhance-layer-manager,
body.hc-mode .be-layer-panel,
body.hc-mode .be-modal,
body.hc-mode .be-context-menu,
body.hc-mode .be-feedback,
body.hc-mode .be-ctl-btn {
  border-color: ${TOKENS.hcGoldShadow} !important;
}

/* ---------- 3. ink, grouped by the token family it replaces ---------- */
/* hcBone (was bone) — titles, rows, controls, modal bodies */
body.hc-mode .be-ctl-title,
body.hc-mode #be-ctl-collapse:hover,
body.hc-mode .be-help-what,
body.hc-mode .be-ctl-templates,
body.hc-mode .be-ctl-fold:hover,
body.hc-mode .be-ctl-btn,
body.hc-mode #be-btn-add-shape,
body.hc-mode #print-enhance-properties-panel label,
body.hc-mode #print-enhance-properties-panel div,
body.hc-mode #print-enhance-properties-panel h4,
body.hc-mode .be-prop-control button,
body.hc-mode .be-prop-panel-empty + * button,
body.hc-mode .be-prop-panel-empty,
body.hc-mode #print-enhance-layer-manager,
body.hc-mode .be-layer-panel,
body.hc-mode .be-layer-panel-header,
body.hc-mode .be-layer-row,
body.hc-mode .be-add-layer-btn,
body.hc-mode .be-layer-mode-seg.be-layer-mode-on,
body.hc-mode .be-context-menu,
body.hc-mode .be-context-menu-item,
body.hc-mode .be-context-menu-item:hover,
body.hc-mode .be-more-options-button,
body.hc-mode .be-section-actions button,
body.hc-mode .be-modal,
body.hc-mode .be-modal h3,
body.hc-mode .be-modal input[type="text"],
body.hc-mode .be-modal input[type="number"],
body.hc-mode .be-modal input[type="search"],
body.hc-mode .be-modal textarea,
body.hc-mode .be-picker-search,
body.hc-mode .be-modal-cancel:hover,
body.hc-mode .be-modal select,
body.hc-mode .be-modal input[type="password"],
body.hc-mode .be-modal textarea.be-ai-instruction,
body.hc-mode .be-activation-overlay-line,
body.hc-mode .be-modal-tabs button:hover,
body.hc-mode .be-modal-tags button:hover,
body.hc-mode .be-border-option button:hover,
body.hc-mode #be-reset-all-filters:hover,
body.hc-mode #be-onboarding-hint,
body.hc-mode #be-onboarding-hint .be-onboarding-hint-text,
body.hc-mode #be-onboarding-hint .be-onboarding-hint-more,
body.hc-mode .be-restore-what,
body.hc-mode .be-feedback,
body.hc-mode .be-feedback-error,
body.hc-mode .be-color-picker-title {
  color: var(--be-hc-bone) !important;
}
/* hcBoneDim (was boneDim) — secondary/body copy */
body.hc-mode .be-help-lead,
body.hc-mode .be-help-note,
body.hc-mode .be-help-how,
body.hc-mode .be-ctl-tray-head,
body.hc-mode .be-layer-section-header,
body.hc-mode .be-ai-busy,
body.hc-mode .be-progress,
body.hc-mode .be-ai-preview-list,
body.hc-mode #be-reset-all-filters,
body.hc-mode .be-restore-status {
  color: var(--be-hc-bone-dim) !important;
}
/* hcTaupe (was taupe) — tool labels, values, modal prose */
body.hc-mode .be-ctl-ico,
body.hc-mode .be-filters-container label,
body.hc-mode div[style*="z-index: 20000"] label,
body.hc-mode .be-layer-row-hidden > span:first-child,
body.hc-mode .be-layer-controls button,
body.hc-mode .be-layer-mode-seg,
body.hc-mode .be-modal p,
body.hc-mode .be-modal-message,
body.hc-mode .be-modal-cancel,
body.hc-mode .be-field-label,
body.hc-mode .be-activation-overlay-sub,
body.hc-mode .be-modal-hint,
body.hc-mode .be-modal-tabs button,
body.hc-mode .be-modal-tags button,
body.hc-mode .be-border-option button,
body.hc-mode .be-border-options button,
body.hc-mode .be-restore-when {
  color: var(--be-hc-taupe) !important;
}
/* Item 4 (product_consult_agy_20261130): the disclosure labels' RESTING ink, in HC. The base rule
 * declares boneDim; without this branch the mode would repaint every other family and leave the
 * fold heads on the base palette — the "HC is a second reading of the SAME roles" rule the token
 * block states. The open state keeps its gold cue, lifted to hcGold. */
body.hc-mode .be-ctl-fold,
body.hc-mode .be-ctl-tray-more {
  color: var(--be-hc-bone-dim) !important;
}
body.hc-mode .be-ctl-tray-more[aria-expanded="true"] {
  color: var(--be-hc-gold) !important;
}
/* hcTaupeFaint (was taupeFaint) — the AA failure family the card was filed on:
 * 3.66-4.19:1 in the base theme, 11.4:1 here. Icons/ticks/reset controls are
 * meaningful glyphs, so they take the TEXT floor, not the 3:1 non-text floor. */
body.hc-mode #be-ctl-collapse,
body.hc-mode #be-ctl-help,
body.hc-mode #be-ctl-off,
body.hc-mode .be-filters-container button:not(.be-color-picker-btn):not(.be-modal-ok),
body.hc-mode .be-layer-panel-header button,
body.hc-mode .be-layer-controls button[data-state="locked"],
body.hc-mode .be-feedback-dismiss {
  color: var(--be-hc-taupe-faint) !important;
}
/* BEYOND-23: the two new value inks (the coalesced toast's ×N counter and the panel's
 * undo-depth badge) take the same rung as the other secondary ink — hcTaupe, 13.4:1 on the
 * HC ground, where base taupe would be the 3.96:1 AA failure this mode exists to fix. */
body.hc-mode .be-feedback-count,
body.hc-mode .be-ctl-count {
  color: var(--be-hc-taupe) !important;
  border-color: var(--be-hc-gold-shadow) !important;
}
/* hcGold (was gold / goldHi / focusRing) — light, focus and hover states */
body.hc-mode #be-btn-add-shape .be-ctl-ico,
body.hc-mode .be-modal-tabs button.be-active,
body.hc-mode .be-modal-tabs button.active,
body.hc-mode #be-ctl-help:hover,
body.hc-mode #be-ctl-off:hover,
body.hc-mode .be-ctl-templates:hover,
body.hc-mode .be-ctl-btn:hover .be-ctl-ico,
body.hc-mode #be-btn-add-shape:hover .be-ctl-ico,
body.hc-mode .be-filters-container button:not(.be-color-picker-btn):not(.be-modal-ok):hover,
body.hc-mode .be-layer-panel-header button:hover,
body.hc-mode .be-layer-controls button:hover,
body.hc-mode .be-layer-mode-seg:hover,
body.hc-mode .be-add-layer-btn:hover,
body.hc-mode .be-more-options-button:hover,
body.hc-mode .be-section-actions button:hover,
body.hc-mode .be-ai-ghost-label,
body.hc-mode #be-onboarding-hint .be-onboarding-hint-more:hover,
body.hc-mode .be-feedback-dismiss:hover,
body.hc-mode .be-feedback-dismiss:focus-visible {
  color: var(--be-hc-gold) !important;
}
/* hcEmber / hcEmberDim (was ember / emberDim) — error and destructive ink */
body.hc-mode .be-layer-controls .be-delete-layer-btn:hover,
body.hc-mode .be-layer-controls button[data-state="off"]:hover,
body.hc-mode .be-layer-controls button[data-state="hidden"]:hover,
body.hc-mode .be-context-menu-item.be-danger-item,
body.hc-mode .be-context-menu-item[data-danger="true"],
body.hc-mode .be-context-menu-item.be-danger-item:hover,
body.hc-mode .be-context-menu-item[data-danger="true"]:hover,
body.hc-mode .be-section-actions button[data-danger="true"]:hover,
body.hc-mode .be-more-options-button[data-danger="true"]:hover,
body.hc-mode .be-modal-message-error,
body.hc-mode .be-ai-status-error,
body.hc-mode .be-feedback-error .be-feedback-dismiss:hover,
body.hc-mode .be-feedback-error .be-feedback-dismiss:focus-visible {
  color: var(--be-hc-ember) !important;
}
/* BEYOND-20: the success confirmation's HC reading. HC is a second reading of the SAME
 * role families, never a subset (see the token block's own note), so a new success ink in
 * the base theme owes an HC twin — hcGold is the family's lifted "light/highlight" value. */
body.hc-mode .be-ai-status-success {
  color: var(--be-hc-gold) !important;
  border-left-color: var(--be-hc-gold);
}
body.hc-mode .be-layer-controls button[data-state="off"],
body.hc-mode .be-layer-controls button[data-state="hidden"],
body.hc-mode .be-feedback-error .be-feedback-dismiss {
  color: var(--be-hc-ember-dim) !important;
}

/* ---------- 4. the filled "light" plaques keep dark ink ON the fill ----------
 * goldInk is the one token that is SUPPOSED to be dark: it is text on a gold
 * fill. HC keeps it and brightens the fill instead (11.5:1), because swapping it
 * for light ink would invert the product's one gold-fill surface. */
body.hc-mode .be-ctl-btn.be-ctl-hero,
body.hc-mode .be-modal-ok,
body.hc-mode .be-modal-actions .be-modal-ok,
body.hc-mode .be-color-picker-btn,
body.hc-mode #be-onboarding-hint .be-onboarding-hint-dismiss,
body.hc-mode .be-feedback-undo-btn {
  background: ${TOKENS.hcGold} !important;
  color: ${TOKENS.goldInk} !important;
}
body.hc-mode .be-ctl-btn.be-ctl-hero:hover,
body.hc-mode .be-modal-ok:hover,
body.hc-mode .be-color-picker-btn:hover,
body.hc-mode #be-onboarding-hint .be-onboarding-hint-dismiss:hover,
body.hc-mode .be-feedback-undo-btn:hover {
  background: ${TOKENS.hcBone} !important;
  color: ${TOKENS.goldInk} !important;
}
body.hc-mode .be-ctl-btn.be-ctl-hero .be-ctl-ico {
  color: ${TOKENS.goldInk} !important;
}

/* ---------- 5. glyphs that are backgrounds, not text ----------
 * The toast tick/drain and the stateful row's gold bar are meaningful shapes; a
 * low-vision user must still see them, so they take the lifted values too. */
body.hc-mode .be-feedback-tick,
body.hc-mode .be-feedback-success .be-feedback-tick {
  background: ${TOKENS.hcGold} !important;
}
body.hc-mode .be-feedback-drain {
  background: ${TOKENS.hcGoldShadow} !important;
}
body.hc-mode .be-feedback-error .be-feedback-tick,
body.hc-mode .be-feedback-error .be-feedback-drain {
  background: ${TOKENS.hcEmber} !important;
}
body.hc-mode .be-ctl-btn.be-ctl-on {
  border-color: ${TOKENS.hcGold} !important;
  box-shadow: inset 2px 0 0 ${TOKENS.hcGold};
}

/* ---------- 6. opacity is a contrast multiplier, and the one place it hurt ----------
 * MEASURED by the gate (pair layer-row-hidden): the base sheet dims that row to opacity 0.4, so its
 * label PAINTED 3.01:1 while its computed color claimed 13.21:1. A computed-style audit cannot see
 * opacity; a user can. The label is a live control's label (a hidden layer row is still clickable),
 * so it takes the AA floor: HC removes the dimming and keeps the row's existing non-colour cues —
 * the italic label and the eye-off state button — which is what the state actually means. Disabled
 * controls (.be-ctl-btn.be-ctl-ai-off) are deliberately NOT lifted: WCAG 1.4.3 exempts inactive
 * components, and a disabled row that reads as enabled is its own defect. */
body.hc-mode .be-layer-row-hidden {
  opacity: 1 !important;
}

/* Print reinforcement: the ornament lives on chrome that is already hidden in
 * print (js/controls.js:635, js/print_styles.js:38) — this makes the guarantee
 * explicit for the overlay surfaces too, and is proven by a print-emulation
 * frame in the capture harness (spec.md AC-2/AC-3F). */
@media print {
  .be-modal-overlay,
  .be-modal,
  .be-context-menu,
  .be-color-picker-popup,
  .be-activation-overlay,
  .be-progress,
  div[style*="z-index: 20000"] {
    display: none !important;
  }
}
`;

function injectTheme() {
  if (typeof document === "undefined" || !document.head) return;
  if (document.getElementById("ddb-print-ui-theme")) return;
  const style = document.createElement("style");
  style.id = "ddb-print-ui-theme";
  style.textContent = THEME_CSS;
  document.head.appendChild(style);
}

injectTheme();

const UiTheme = {
  injectTheme,
  tokens: TOKENS,
  // Test seam (track ornament_symmetry_20260910): the emitted stylesheet, the
  // ornament primitives and the height tiers are asserted directly, instead of
  // by re-parsing the source text — the geometry claims are numeric.
  css: THEME_CSS,
  tiers: TIERS,
  ornament: {
    ...ORNAMENT,
    corners: ORNAMENT_CORNERS,
    surfaces: ORNAMENT_SURFACES,
    cornerLayers,
    surface: ornamentSurface,
  },
};
if (typeof module !== "undefined" && module.exports) {
  module.exports = UiTheme;
}
