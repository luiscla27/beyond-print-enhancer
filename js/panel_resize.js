/**
 * Panel resize — the two docked panels' widths are the user's (BEYOND-27, AC-1).
 *
 * Track `beyond27_panel_real_estate`. The card: "two large side panels". Both panels were
 * FIXED-width before this module: the control tray at 248px (`js/ui_theme.js`) and the layer rail
 * at 250px (`js/print_styles.js`), i.e. 498px of permanent chrome around a sheet whose content is
 * the thing being arranged. The panel could be folded (the header's minimize control) or its trays
 * collapsed, but neither answers "this panel is too wide for MY sheet at MY zoom" — those are
 * all-or-nothing, and they are the same for everyone.
 *
 * WHAT THIS ADDS, and nothing else: a visible seam on the inner edge of each docked panel that the
 * user can drag (or drive from the keyboard) to set that panel's width, clamped to a declared
 * min/max, with the choice surviving a reload through the `be.ui` preference record. The seam is a
 * real focusable element with `role="separator"` + `aria-valuenow/min/max`, so the width is not a
 * pointer-only affordance.
 *
 * WHY A SEAM RATHER THAN A WIDER/NARROWER DEFAULT. A new default relayouts every existing layout for
 * everyone and is not reversible by the user; a preference is (`deliberation/evaluation_matrix.md`
 * D1, where the narrower-default rival was rejected).
 *
 * WHY IT IS A SEPARATE MODULE. The two panels have different owners (`js/controls.js` builds the
 * control tray, `js/dom/layer_manager.js` the rail); a width preference owned by either one would
 * have to reach into the other's DOM. Both are resolved by SELECTOR at call time instead, and both
 * writers are the same two CSS custom properties, so neither owner learns about the other.
 *
 * NARROW-VIEWPORT PRECEDENCE (deliberate, not an oversight). `js/ui_theme.js`'s media queries keep
 * their `!important` widths below 900px — the guard that stops the panels starving the sheet on a
 * small window. A custom property in a normal declaration cannot beat `!important`, which is the
 * correct precedence: on a narrow window the guard owns the width. The seam is hidden in exactly
 * that range rather than pretending to work.
 *
 * INJECTED-SCOPE DISCIPLINE: one top-level binding (`window.PanelResize`); every module-local is
 * `pr`-prefixed (`js/border_refine.js` header states the rule, and
 * `test/unit/injected_scope_collision.test.js` enforces it). No `console` (eslint makes it an error
 * for `js/`): the logger is `window.safeLog`, resolved at CALL time and dropped when absent.
 */
"use strict";

(function () {
  if (window.bootPanelResize) return; // idempotent across re-injection

  /** The `be.ui` record shared with the high-contrast preference (js/controls.js owns that field).
   *  Read-MERGE on write, so this writer can never be the reason `highContrast` disappears. */
  const PR_UI_KEY = "be.ui";
  /** The counter size for the seam control. Big enough to hit with a mouse, small enough that the
   *  seam reads as a seam rather than a divider bar. */
  const SEAM_SIZE = 6;
  /** One step of the keyboard gesture. 8px is two arrow presses to the smallest useful change;
   *  Shift multiplies it so a whole panel can be crossed in a handful of presses. */
  const STEP = 8;
  const STEP_LARGE = 24;

  /**
   * The two docked panels. `edge` is the panel's INNER edge — the tray is docked left (it grows to
   * the right, so its seam is on its right edge) and the rail is docked right (seam on its left).
   * The min/max pair is DECLARED here and asserted by the e2e spec: below the min the row's
   * label+count+four-button cluster measured as clipped (the 229px row record at
   * `js/ui_theme.js`), above the max the panel is a wall again, which is the bug being fixed.
   */
  const PR_PANELS = [
    {
      key: "control",
      selector: "#print-enhance-controls",
      cssVar: "--be-w-control",
      label: "Beyond Print panel width",
      edge: "right",
      min: 200,
      max: 420,
      fallback: 248,
    },
    {
      key: "layer",
      selector: "#print-enhance-layer-manager",
      cssVar: "--be-w-layer",
      label: "Layer panel width",
      edge: "left",
      min: 200,
      max: 460,
      fallback: 250,
    },
  ];

  /** Seam state per panel key: the element plus the panel it drives. Rebuilt only if the panel is
   *  rebuilt (the rail is re-created by `LayerManager.createPanel` on a re-parent), which is why the
   *  mount is idempotent per panel node rather than per call. */
  const prSeams = new Map();
  /** Last applied width per key, in px. The single in-frame truth for "what did the user ask for". */
  const prWidths = {};
  /** ResizeObserver + listeners are installed once. */
  let prWired = false;

  // --- logging (call-time seam, dropped when absent) ------------------------

  function prLog(method, ...args) {
    try {
      if (typeof window.safeLog === "function") window.safeLog(method, ...args);
    } catch {
      /* logging is a courtesy, never a condition */
    }
  }

  // --- storage (the be.ui record, read-merge, host-origin fallback) ---------

  function prStore() {
    try {
      const c = window.chrome;
      if (c && c.storage && c.storage.local) return c.storage.local;
    } catch {
      /* no extension runtime: the host-origin key carries the choice */
    }
    return null;
  }

  function prLocalStorage() {
    try {
      if (typeof window.localStorage !== "undefined") return window.localStorage;
    } catch {
      /* blocked storage */
    }
    return null;
  }

  function prLsKey(key) {
    return `ddbPrintEnhancer.panelWidth.${key}`;
  }

  /** Clamp into the DECLARED range. A stored or dragged value outside it lands exactly on the end. */
  function prClamp(spec, px) {
    const n = Math.round(Number(px));
    if (!isFinite(n)) return spec.fallback;
    if (n < spec.min) return spec.min;
    if (n > spec.max) return spec.max;
    return n;
  }

  function prWidthFromLocal(spec) {
    const ls = prLocalStorage();
    if (!ls) return null;
    try {
      const raw = ls.getItem(prLsKey(spec.key));
      if (raw === null) return null;
      const n = Number(raw);
      return isFinite(n) ? n : null;
    } catch {
      return null;
    }
  }

  /**
   * Read the stored widths. Resolves to an object keyed by panel key; a panel with no recorded
   * choice is simply absent, which is what makes the default the default.
   *
   * The read-through rule is transcribed from `js/controls.js`'s high-contrast preference: a store
   * that answers EMPTY is not proof the user never chose (that is also the state of a user whose
   * choice was written under the localStorage fallback), so an empty record falls through rather
   * than ending the lookup.
   */
  function prReadWidths() {
    const finish = (rec) => {
      const widths = {};
      const obj = rec && typeof rec === "object" ? rec : {};
      PR_PANELS.forEach((spec) => {
        const stored = obj[spec.key];
        const value = typeof stored === "number" ? stored : prWidthFromLocal(spec);
        if (typeof value === "number" && isFinite(value)) widths[spec.key] = prClamp(spec, value);
      });
      return widths;
    };
    const store = prStore();
    if (store && typeof store.get === "function") {
      try {
        const maybe = store.get(PR_UI_KEY);
        if (maybe && typeof maybe.then === "function") {
          return maybe.then(
            (res) => finish(res && res[PR_UI_KEY] && res[PR_UI_KEY].panelWidths),
            () => finish(null),
          );
        }
        return new Promise((resolve) => {
          try {
            store.get(PR_UI_KEY, (res) =>
              resolve(finish(res && res[PR_UI_KEY] && res[PR_UI_KEY].panelWidths)),
            );
          } catch {
            resolve(finish(null));
          }
        });
      } catch {
        /* an unreadable store falls through to the host-origin key */
      }
    }
    return Promise.resolve(finish(null));
  }

  /** Persist one panel's width in BOTH stores, merged over any other `be.ui` field. */
  function prWriteWidths() {
    const panelWidths = {};
    PR_PANELS.forEach((spec) => {
      if (typeof prWidths[spec.key] === "number") {
        panelWidths[spec.key] = prWidths[spec.key];
        const ls = prLocalStorage();
        if (ls) {
          try {
            ls.setItem(prLsKey(spec.key), String(prWidths[spec.key]));
          } catch {
            /* blocked storage: the in-memory width still holds for this session */
          }
        }
      }
    });
    const store = prStore();
    if (!store || typeof store.set !== "function") return;
    const merge = (res) => {
      const prev = (res && res[PR_UI_KEY]) || {};
      const next = Object.assign({}, prev, { panelWidths });
      try {
        const maybe = store.set({ [PR_UI_KEY]: next });
        if (maybe && typeof maybe.catch === "function") maybe.catch(() => {});
      } catch {
        /* a store that cannot persist must not break the gesture */
      }
    };
    try {
      const maybe = store.get(PR_UI_KEY);
      if (maybe && typeof maybe.then === "function") maybe.then(merge, () => merge(null));
      else merge(null);
    } catch {
      merge(null);
    }
  }

  // --- geometry -------------------------------------------------------------

  function prPanelOf(spec) {
    try {
      return document.querySelector(spec.selector);
    } catch {
      return null;
    }
  }

  /** The guard owns the width below this breakpoint (`js/ui_theme.js` media queries). */
  function prGuardActive() {
    try {
      return window.innerWidth <= 900;
    } catch {
      return false;
    }
  }

  /** Apply one width to the panel's CSS custom property. The panel's own stylesheet consumes it. */
  function prApply(spec, px) {
    const next = prClamp(spec, px);
    prWidths[spec.key] = next;
    try {
      document.documentElement.style.setProperty(spec.cssVar, `${next}px`);
    } catch {
      /* no documentElement (non-browser harness): nothing to paint */
    }
    const seam = prSeams.get(spec.key);
    if (seam && seam.el) {
      seam.el.setAttribute("aria-valuenow", String(next));
    }
    return next;
  }

  /**
   * Place the seam on the panel's inner edge. The seam is `position: fixed` and LIVES IN `<body>`
   * rather than inside the panel: both panels are scroll containers (`overflow-y: auto`) with
   * `overflow: hidden` on the tray, so a seam child at the edge would be clipped away — the exact
   * class of bug that makes a control look present in the DOM and be unreachable in the frame.
   */
  function prSyncSeam(spec, seam) {
    const panel = prPanelOf(spec);
    if (!panel || !seam.el) return;
    const hidden = prGuardActive() || panel.classList.contains("minimized");
    seam.el.style.display = hidden ? "none" : "block";
    if (hidden) return;
    const r = panel.getBoundingClientRect();
    if (!r || r.height <= 0) {
      seam.el.style.display = "none";
      return;
    }
    const left = spec.edge === "right" ? r.right - SEAM_SIZE / 2 : r.left - SEAM_SIZE / 2;
    seam.el.style.top = `${Math.round(r.top)}px`;
    seam.el.style.height = `${Math.round(r.height)}px`;
    seam.el.style.left = `${Math.round(left)}px`;
  }

  function prSyncAll() {
    PR_PANELS.forEach((spec) => {
      const seam = prSeams.get(spec.key);
      if (seam) prSyncSeam(spec, seam);
    });
  }

  // --- the gesture ----------------------------------------------------------

  function prCommit(spec) {
    return prWidths[spec.key];
  }

  /**
   * Wire one seam. Pointer events use capture on `window` so a drag that leaves the 6px seam — which
   * every real drag does — keeps tracking, and the drag is torn down on `pointerup`/`pointercancel`
   * rather than being left half-open.
   */
  function prBindSeam(spec, seam) {
    const el = seam.el;
    let dragging = false;
    let startX = 0;
    let startWidth = 0;

    const onMove = (e) => {
      if (!dragging) return;
      const dx = spec.edge === "right" ? e.clientX - startX : startX - e.clientX;
      prApply(spec, startWidth + dx);
      prSyncSeam(spec, seam);
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("be-seam-dragging");
      const panel = prPanelOf(spec);
      if (panel) panel.style.transition = "";
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      prWriteWidths();
      prLog("log", `[DDB Print] ${spec.label}: ${prCommit(spec)}px`);
    };

    el.addEventListener("pointerdown", (e) => {
      if (prGuardActive()) return;
      e.preventDefault();
      dragging = true;
      startX = e.clientX;
      startWidth = typeof prWidths[spec.key] === "number" ? prWidths[spec.key] : spec.fallback;
      el.classList.add("be-seam-dragging");
      // The rail CSS carries `transition: width 0.3s ease` for its minimize gesture; a drag under a
      // 300ms ease chases the pointer and reads as broken, so it is suspended for the duration and
      // restored on pointerup (the inline style, not the stylesheet, so a re-inject is not needed).
      const panel = prPanelOf(spec);
      if (panel) panel.style.transition = "none";
      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onUp, true);
      window.addEventListener("pointercancel", onUp, true);
    });

    el.addEventListener("keydown", (e) => {
      if (prGuardActive()) return;
      const current = typeof prWidths[spec.key] === "number" ? prWidths[spec.key] : spec.fallback;
      const step = e.shiftKey ? STEP_LARGE : STEP;
      let next = null;
      if (e.key === "ArrowLeft") next = current + (spec.edge === "right" ? -step : step);
      else if (e.key === "ArrowRight") next = current + (spec.edge === "right" ? step : -step);
      else if (e.key === "Home") next = spec.min;
      else if (e.key === "End") next = spec.max;
      if (next === null) return;
      e.preventDefault();
      prApply(spec, next);
      prSyncSeam(spec, seam);
      prWriteWidths();
    });

    // Double-click resets: a clamped width preference with no way back to the shipped default is a
    // trap, and the panel's default is the value every other spec measures.
    el.addEventListener("dblclick", (e) => {
      e.preventDefault();
      prApply(spec, spec.fallback);
      prSyncSeam(spec, seam);
      prWriteWidths();
    });
  }

  /** Create the seam element for one panel, once per panel NODE (the rail is rebuilt on restore). */
  function prMountSeam(spec) {
    const panel = prPanelOf(spec);
    if (!panel) return false;
    const existing = prSeams.get(spec.key);
    if (existing && existing.panel === panel) return true;

    if (existing && existing.el && existing.el.parentNode) existing.el.parentNode.removeChild(existing.el);

    const el = document.createElement("div");
    el.className = "be-panel-seam";
    el.dataset.panel = spec.key;
    el.setAttribute("role", "separator");
    el.setAttribute("aria-orientation", "vertical");
    el.setAttribute("aria-label", spec.label);
    el.setAttribute("aria-valuemin", String(spec.min));
    el.setAttribute("aria-valuemax", String(spec.max));
    el.setAttribute("aria-valuenow", String(prWidths[spec.key] || spec.fallback));
    if (panel.id) el.setAttribute("aria-controls", panel.id);
    el.tabIndex = 0;
    el.title = `${spec.label} — drag or use the arrow keys; double-click resets`;
    Object.assign(el.style, {
      position: "fixed",
      width: `${SEAM_SIZE}px`,
      zIndex: "31006", // above both panels (31000) so the edge is always the thing under the pointer
      cursor: "col-resize",
      touchAction: "none",
      background: "transparent",
    });

    // The visible mark is a child, not the hit area: a 6px hit area that is also 6px of solid gold
    // reads as a divider between two panels. This is a 2px hairline centred in the hit area.
    const mark = document.createElement("span");
    mark.className = "be-panel-seam-mark";
    Object.assign(mark.style, {
      position: "absolute",
      top: "0",
      bottom: "0",
      left: `${SEAM_SIZE / 2 - 1}px`,
      width: "2px",
      background: "var(--be-gold, #C8A96A)",
      opacity: "0.35",
      borderRadius: "1px",
      pointerEvents: "none",
    });
    el.appendChild(mark);

    document.body.appendChild(el);
    const seam = { el, panel, mark };
    prSeams.set(spec.key, seam);
    prBindSeam(spec, seam);
    prApply(spec, typeof prWidths[spec.key] === "number" ? prWidths[spec.key] : spec.fallback);
    prSyncSeam(spec, seam);
    return true;
  }

  /** Keep every seam glued to its panel while the layout moves (viewport resize, rail minimize,
   *  panel rebuild). ResizeObserver covers the panels' own geometry; the window listener covers the
   *  breakpoint where the guard takes the width over. */
  function prWire() {
    if (prWired) return;
    prWired = true;
    try {
      if (typeof window.ResizeObserver === "function") {
        const ro = new window.ResizeObserver(() => prSyncAll());
        PR_PANELS.forEach((spec) => {
          const panel = prPanelOf(spec);
          if (panel) ro.observe(panel);
        });
      }
    } catch {
      /* no ResizeObserver: the window listeners below still keep the seams on the edges */
    }
    // Item 6 (product_consult_agy_20261130): bound through the extension's own
    // seam — a plain addEventListener("resize") is refused by the suppression
    // js/main.js installs BEFORE this module boots.
    (window.__beAddResizeListener ||
      ((fn) => window.addEventListener("resize", fn)))(prSyncAll);
    window.addEventListener("scroll", prSyncAll, true);
  }

  /**
   * Boot: restore the widths, mount both seams, keep them glued. Called once from
   * `js/boot.js` immediately after `createControls`, which is the step that creates BOTH panels
   * (the tray directly, the rail through `getLayerManager()`), so no polling is needed.
   */
  function prBoot() {
    return prReadWidths().then((widths) => {
      PR_PANELS.forEach((spec) => {
        prApply(spec, typeof widths[spec.key] === "number" ? widths[spec.key] : spec.fallback);
      });
      PR_PANELS.forEach((spec) => prMountSeam(spec));
      prWire();
      prSyncAll();
      return prWidths;
    });
  }

  // ONE seam, and its NAME is a contract: `bootStep("<path>")` in `js/boot.js` resolves
  // `window[path]` and calls it (`js/boot.js:66-75`), so the symbol the boot sequence invokes must
  // be the function itself — a namespace (`window.PanelResize.boot`) would have to be special-cased
  // in the boot list. Measured this session: exporting only the namespace left the real page with
  // 0 seams while `window.PanelResize` was present in the isolated world, i.e. the step silently
  // no-oped (bootStep returns undefined for a non-function). One NAME, one reader (`js/boot.js`),
  // and the whole module behind it.
  window.bootPanelResize = prBoot;
})();
