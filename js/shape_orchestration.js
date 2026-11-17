/**
 * Shape Orchestration — extracted from js/main.js.
 *
 * Track `refactor_main_js_monolith_20261117` (Candidate A). The shape lifecycle
 * (create, rotate, asset application, Z-index management) is delegated here.
 * main.js resolves `window.Shapes` at call time, per the range's established
 * pattern (refineAiBorder resolves window.AiBorder at call time).
 *
 * SEAM. Exposed on `window.Shapes` beside the existing `window.Persistence` /
 * `window.LayoutScan` / `window.LayoutApply` family — a standalone module in the
 * injected list, booted before js/main.js, whose caller resolves it on `window`.
 *
 * DISCIPLINE. One top-level binding: `window.Shapes` (methods: createShape,
 * applyShapeAsset, calculateSnappedAngle, getAngleFromPoint, createDraggableContainer).
 * Module-locals are uniquely prefixed per the injected-scope rule
 * (js/border_refine.js header; js/undo.js, js/recovery_ui.js follow the same rule).
 * `test/unit/injected_scope_collision.test.js` fails the fast suite if this file
 * ever collides with another injected module.
 *
 * RESOLUTION. Every seam this module drives — `window.PeDom`, `window.Z`,
 * `window.AssetCatalog.ASSET_METADATA`, `window.initResizeLogic`,
 * `window.refreshLayers`, `window.updateLayoutBounds`, `window.showFeedback`,
 * `window.safeLog` — is resolved at CALL time through `window.*`. Two reasons:
 * the module is eval'd before js/main.js in the extension list, and the unit test
 * can drive BOTH branches of every seam (present / absent) without reordering.
 */
"use strict";

(function () {
  if (window.Shapes) return; // idempotent across re-injection

  // --- module-local logger (uniquely named — injected-scope rule) ------------

  /**
   * Resolve the ONE logger at CALL time, exactly as js/main.js's `safeLog` contract requires.
   *
   * There is deliberately NO `console` fallback: O-4 (track refactor_surface_20260911, AC-5) made
   * `no-console` an eslint ERROR for `js/`, because a per-module console bridge is a SECOND logger
   * implementation — and js/main.js's `safeLog` header calls the resulting drop "documented
   * degradation, not a hidden delta". This module is in the injected list before main.js, so the
   * seam is present in the product; in a harness that boots this file alone the line is dropped,
   * silently and by design.
   */
  function shapesSafeLog(method, ...args) {
    if (typeof window.safeLog === "function") window.safeLog(method, ...args);
  }

  // --- call-time seam resolution (fail-open, per the range's convention) -----

  /**
   * Resolve a seam at CALL time and run it fail-open.
   *
   * `path` is the name under `window` (e.g. "refreshLayers"); a step that is
   * absent is SKIPPED, not fatal — the harness and any partially-wired page still
   * run the rest of the sequence, and a throw in one operation cannot abort.
   */
  function shapesStep(path, args) {
    const fn = window[path];
    if (typeof fn !== "function") return undefined;
    try {
      return fn.apply(window, args || []);
    } catch (e) {
      shapesSafeLog("error", `[DDB Shapes] ${path} threw:`, e && e.message);
      return undefined;
    }
  }

  // --- pure helpers (no DOM, no seams) ---------------------------------------

  /**
   * Calculates a snapped angle based on the step size.
   * @param {number} angle
   * @param {number} step Default 15
   */
  function calculateSnappedAngle(angle, step = 15) {
    return Math.round(angle / step) * step;
  }

  /**
   * Calculates the angle in degrees between a center point and a pointer point.
   */
  function getAngleFromPoint(cx, cy, px, py) {
    const dy = py - cy;
    const dx = px - cx;
    let theta = Math.atan2(dy, dx);
    theta *= 180 / Math.PI;
    if (theta < 0) theta = 360 + theta;
    return theta;
  }

  // --- DOM helpers (call-time seam resolution) --------------------------------

  /**
   * Creates a standard draggable container for extracted content.
   * Also used by section orchestration (shared utility).
   */
  function createDraggableContainer(title, content, id) {
    const wrapper = document.createElement("div");
    wrapper.className = "be-section-wrapper";

    // Extract and apply a specific class based on content for CSS targeting
    const SectionUtils = window.SectionUtils || {};
    const { getSectionSlug } = SectionUtils;
    const slug = getSectionSlug ? getSectionSlug(content) : null;
    if (slug) {
      wrapper.classList.add(`be-section-${slug}`);
    } else {
      wrapper.classList.add("be-section-unknown");
    }

    wrapper.id = id ? `${id}-wrapper` : `wrapper-${Date.now()}`;
    wrapper.dataset.title = title; // Store title for identification

    const container = document.createElement("div");
    container.className = "print-section-container";
    container.id = id;
    container.style.left = "";
    container.style.top = "";

    const contentWrapper = document.createElement("div");
    contentWrapper.className = "print-section-content";
    contentWrapper.appendChild(content);
    container.appendChild(contentWrapper);

    wrapper.appendChild(container);

    return wrapper;
  }

  /**
   * Helper to apply asset to a shape container via class or inline style.
   */
  function applyShapeAsset(container, assetPath) {
    if (!container) return;

    // Type safety check
    if (typeof assetPath !== "string") {
      shapesSafeLog(
        "error",
        `[DDB Shapes] applyShapeAsset: assetPath must be a string, got ${typeof assetPath}`,
        assetPath,
      );
      // Try to recover if it's the result object
      if (assetPath && typeof assetPath.assetPath === "string") {
        assetPath = assetPath.assetPath;
      } else {
        return;
      }
    }

    // Remove existing classes from metadata
    const AssetCatalog = window.AssetCatalog || {};
    const ASSET_METADATA = AssetCatalog.ASSET_METADATA || {};
    Object.values(ASSET_METADATA).forEach((meta) => {
      if (meta.className) container.classList.remove(meta.className);
    });

    // Reset styles that might have been applied
    container.style.borderStyle = "";
    container.style.borderImageSource = "";
    container.style.borderImageSlice = "";
    container.style.borderImageWidth = "";
    container.style.borderImageOutset = "";
    container.style.borderImageRepeat = "";
    container.style.backgroundImage = "";
    container.style.backgroundSize = "";
    container.style.backgroundRepeat = "";
    container.style.backgroundPosition = "";
    container.style.border = "";
    container.style.backgroundColor = "transparent";
    container.innerHTML = ""; // Clear any existing img tags

    // Default to hiding the ::before border for shapes unless it's a "border" asset with a class
    container.classList.add("be-no-border");

    const isBase64 = assetPath && assetPath.startsWith("data:");
    const getUrl = (path) => {
      if (isBase64) return path;
      return typeof chrome !== "undefined" &&
        chrome.runtime &&
        chrome.runtime.getURL
        ? chrome.runtime.getURL(path)
        : path;
    };

    const meta = ASSET_METADATA[assetPath];
    if (isBase64 || meta) {
      if (isBase64 || meta.isBackground) {
        // Use <img> for print compatibility (background-graphics are often disabled)
        const img = document.createElement("img");
        img.className = "be-shape-asset";
        img.src = getUrl(assetPath);
        Object.assign(img.style, {
          width: "100%",
          height: "100%",
          objectFit: "contain",
          pointerEvents: "none",
          display: "block",
        });
        container.appendChild(img);
        container.style.border = "none";
      } else if (meta.className) {
        container.classList.add(meta.className);
        container.classList.remove("be-no-border"); // Show the ::before border
      } else if (meta.slice !== undefined) {
        container.style.borderStyle = "solid";
        container.style.borderImageSource = `url('${getUrl(assetPath)}')`;
        container.style.borderImageSlice = meta.slice.toString();
        container.style.borderImageWidth = meta.width || "20px";
        container.style.borderImageOutset = meta.outset || "0";
        container.style.borderImageRepeat = "round";
      } else {
        // Default border fallback if slice is missing
        container.style.borderStyle = "solid";
        container.style.borderImageSource = `url('${getUrl(assetPath)}')`;
        container.style.borderImageSlice = "33";
        container.style.borderImageWidth = "20px";
      }
    } else {
      // Fallback for unknown assets
      container.style.borderStyle = "solid";
      container.style.borderImageSource = `url('${getUrl(assetPath)}')`;
      container.style.borderImageSlice = "33";
      container.style.borderImageWidth = "20px";
    }
  }

  // --- Shape creation & orchestration -----------------------------------------

  /**
   * Creates a floating decorative shape.
   *
   * NO in-flight marker here, and that is a ruling rather than an omission (BEYOND-19 AC-6):
   * this function is SYNCHRONOUS. It builds the wrapper and appends it in one task, so a
   * `showProgress` marker raised at the top would be cleared before the browser ever painted a
   * frame — invisible to the user, and DOM churn in the product's hot path. The user-visible
   * feedback for this operation is the outcome, which `js/controls.js` already raises
   * ("Shape added"), plus the shape itself appearing. The certification's "no success feedback"
   * class is closed for the ASYNC operations (save, filter commit, AI round trips, print), which
   * is where a real latency boundary exists.
   */
  function createShape(assetPath, restoreData = null, targetLayerId = null) {
    const id = restoreData ? restoreData.id : `shape-${Date.now()}`;
    const content = document.createElement("div");
    content.className = "be-shape-content";

    // Create container using the existing helper
    const wrapper = createDraggableContainer("", content, id);
    wrapper.classList.add("be-shape-wrapper");

    const container = wrapper.querySelector(".print-section-container");
    container.classList.add("be-shape-container", "be-shape");
    // Ensure ID is set from restoreData or generated
    container.id = id;

    // Show rotate button for shapes
    const rotateBtn = wrapper.querySelector(".print-section-rotate");
    if (rotateBtn) {
      rotateBtn.style.display = "block";
    }

    // Action Buttons logic (specific for shapes) handled by injectCloneButtons
    shapesStep("injectCloneButtons", [wrapper]);

    // Asset Application
    //
    // track undo_stack_20260911 (contract.md §3): the assignment below used to run
    // unconditionally, so a restore whose recorded `assetPath` was ABSENT wrote the
    // STRING "undefined" into the DOM (`dataset` coerces), and the next scan reported
    // `assetPath: "undefined"` where the record had no `assetPath` at all — an
    // asymmetry, and one a faithful inverse cannot have. The attribute is now written
    // when the scan would read it and REMOVED when it would not, so absent stays absent
    // and empty stays empty.
    if (typeof assetPath === "string") container.dataset.assetPath = assetPath;
    else delete container.dataset.assetPath;
    applyShapeAsset(container, assetPath);

    // Z-Index Management (at least 100 higher than sections)
    let maxZ = window.Z?.SHAPE_DEFAULT ?? 110; // AC-5 (was 110)
    document.querySelectorAll(".be-section-wrapper").forEach((el) => {
      // Only count sections, not other shapes for the base 110 offset
      if (!el.classList.contains("be-shape-wrapper")) {
        const z = parseInt(el.style.zIndex) || (window.Z?.SECTION_DEFAULT ?? 10);
        if (z > maxZ - (window.Z?.SHAPE_STEP ?? 10)) maxZ = z + (window.Z?.SHAPE_STEP ?? 10);
      } else {
        // But shapes should also stack on top of each other
        const z = parseInt(el.style.zIndex) || (window.Z?.SHAPE_DEFAULT ?? 110);
        if (z > maxZ) maxZ = z;
      }
    });
    wrapper.style.zIndex = maxZ + 1;

    // Restore saved state.
    //
    // track undo_stack_20260911 (contract.md §3, D-2): these guards used to be
    // TRUTHINESS checks (`if (restoreData.width)`), which silently dropped a recorded
    // FALSY value — an element whose recorded `zIndex` was "" kept the freshly computed
    // `maxZ + 1` above instead of the value the record held, so the inverse wrote a
    // value the record never contained and `scanLayout` -> `applyLayout` was not exact.
    // They are now PRESENCE checks: a key that is present is written back even when its
    // value is empty, which is what a faithful inverse requires. `printZIndex` and
    // `fontSize` keep their truthiness form because an empty value there means "absent"
    // in the scan as well.
    if (restoreData) {
      const has = (k) => restoreData[k] !== undefined && restoreData[k] !== null;
      if (has("width"))
        container.style.setProperty("width", restoreData.width, "important");
      if (has("height"))
        container.style.setProperty("height", restoreData.height, "important");
      if (has("left"))
        wrapper.style.setProperty("left", restoreData.left, "important");
      if (has("top"))
        wrapper.style.setProperty("top", restoreData.top, "important");
      if (has("zIndex"))
        wrapper.style.setProperty("z-index", restoreData.zIndex, "important");
      if (restoreData.printZIndex)
        wrapper.dataset.printZ = restoreData.printZIndex;
      if (restoreData.fontSize) shapesStep("applyFontSize", [wrapper, restoreData.fontSize]);
    } else {
      wrapper.style.setProperty("left", "50px", "important");
      wrapper.style.setProperty("top", "160px", "important");
      container.style.setProperty("width", "200px", "important");
      container.style.setProperty("height", "200px", "important");
    }

    container.style.left = "";
    container.style.top = "";

    // Rotation Logic
    let currentRotation =
      restoreData && restoreData.rotation ? parseInt(restoreData.rotation) : 0;

    const applyRotation = (angle) => {
      currentRotation = calculateSnappedAngle(angle) % 360;
      // Apply rotation to container, not wrapper
      container.style.transform = `rotate(${currentRotation}deg)`;
      wrapper.dataset.rotation = currentRotation;

      // Clear wrapper transform to avoid conflict
      wrapper.style.transform = "";
    };

    if (currentRotation !== 0) {
      applyRotation(currentRotation);
    }

    // Listener for header rotate button - TOGGLE HANDLE
    wrapper.addEventListener("be-rotate-click", () => {
      const existingHandle = wrapper.querySelector(".be-rotation-handle");
      if (existingHandle) {
        existingHandle.remove();
        shapesStep("showFeedback", ["Rotation tool hidden"]);
      } else {
        addRotationHandle();
        shapesStep("showFeedback", ["Rotation tool shown"]);
      }
    });

    wrapper.addEventListener("click", (e) => {
      // Prevent handle click from re-triggering logic
      if (e.target.classList.contains("be-rotation-handle")) return;
      // Deselect others (auto-hide their handles if we want strict focus,
      // but user asked for button control. Let's keep button as the main toggle.)
      document.querySelectorAll(".be-shape-wrapper.selected").forEach((el) => {
        if (el !== wrapper) {
          el.classList.remove("selected");
        }
      });

      if (!wrapper.classList.contains("selected")) {
        wrapper.classList.add("selected");
      }
    });

    function addRotationHandle() {
      if (wrapper.querySelector(".be-rotation-handle")) return;

      const handle = document.createElement("div");
      handle.className = "be-rotation-handle";
      handle.title = "Drag to Rotate (15° snap)";
      wrapper.appendChild(handle);

      handle.addEventListener("mousedown", (mdE) => {
        mdE.preventDefault();
        mdE.stopPropagation();

        const rect = wrapper.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        // Phase 2b (track undo_stack_20260911): rotate requests NO persist today (U-4),
        // so its commit point is DEFINED as this gesture: capture at the handle's
        // mousedown, record at mouseup. `container` is the element the rotation is
        // applied to, and `dataset.rotation` is the persisted field (scanLayout reads it,
        // createShape re-applies it), so the inverse restores the angle.
        const rotationBefore = currentRotation;
        // Phase 2 (track refactor_surface_20260911): the reversible record starts HERE, on the
        // pristine pre-gesture DOM, and is pushed at mouseup through the ONE shared protocol
        // (`window.beginMutation` / `window.pushMutation`) — the same shape resize, nudge and
        // drag use. This site used to hand-roll the capture-and-push dance INLINE, and that is
        // why it drifted: its settled branch kept pushing a mid-gesture capture RAW. The shared
        // helper was fixed for exactly that in Phase 1 (F-9 for the helper, F-1 for this site).
        const rotateMut = window.beginMutation
          ? window.beginMutation({ rotation: String(rotationBefore) })
          : null;

        const onMouseMove = (mmE) => {
          // Calculate angle from center to mouse
          let angle = getAngleFromPoint(cx, cy, mmE.clientX, mmE.clientY);
          // Adjust by 90 because handle is at top (270 deg)
          // and CSS 0 is Right (East). Top is -90 or 270.
          applyRotation(angle + 90);
        };

        const onMouseUp = () => {
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
          shapesStep("showFeedback", [`Rotated to ${currentRotation}°`]);

          // No-op guard: a gesture that left the angle where it was pushes nothing.
          if (currentRotation === rotationBefore) return;

          // BEYOND-24 (track beyond24_rotate_keyboard): the GESTURE owns its persist, and rotate
          // was the one class that never armed it. Drag and keyboard-nudge both call the shared
          // debounced autosave (`js/dnd.js` — the drop path and `nudgeActiveWrapper`), so their
          // edits reach storage by themselves; this commit point did not, which meant an angle set
          // before any other saving action was silently lost on reload. MEASURED, not inferred:
          // `test/browser_e2e/rotate_roundtrip.spec.js` reported "90° before, 0° after; the
          // gesture's own autosave evidence: NONE" on the pre-fix tree (the test calls no save
          // seam), and the same case passes once this line exists.
          //
          // It sits BEFORE the undo guards below and outside them on purpose: whether the stack
          // can record the gesture must not decide whether the user's angle is saved.
          if (typeof window.scheduleAutosave === "function") window.scheduleAutosave();

          if (!rotateMut || typeof window.pushMutation !== "function") return;
          // The reference is PLAIN (`window.MUTATION_CLASSES.ROTATE`), exactly as it was in
          // js/main.js before the extraction: js/undo.js — the file that declares the frozen map —
          // is injected BEFORE this module in the production list and in the shared harness boot,
          // so the map is always defined at this call site. The `?.` shape would look defensive
          // but it silently defeats scripts/inventory_mutation_tags.py's REFERENCE classifier
          // (measured: the rotate tag dropped out of the inventory and capture_protocol_guard's
          // vocabulary assertion failed with "a recorded class lost its last site"), and every
          // other class-bearing site in the tree writes the plain form.
          window.pushMutation(
            rotateMut,
            'Rotate "' + wrapper.id + '"',
            window.MUTATION_CLASSES.ROTATE,
            (layout, snap) => {
              // A capture that settled after the rotation wrote holds the NEW angle; the repair
              // puts the pre-gesture one back so the inverse restores the old orientation. It now
              // runs for the SETTLED branch too (Phase 1) — which is the defect this site
              // carried, and the reason the repair is no longer duplicated here.
              if (window.patchCapturedFields) {
                window.patchCapturedFields(layout, container.id, {
                  rotation: String(snap.rotation),
                });
              }
            },
          );
        };

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });
    }

    // TARGET LAYER APPENDING
    const PeDom = () => window.DomManager?.getInstance?.();
    const layoutRoot = PeDom()?.getLayoutRoot?.()?.element;
    if (layoutRoot) {
      let layerContainer = null;
      if (targetLayerId) {
        layerContainer = document.getElementById(targetLayerId);
      }

      if (!layerContainer) {
        // Fallback to active shapes layer (guaranteed to be a shape layer now)
        layerContainer = PeDom()?.getActiveShapesLayer?.()?.element;
      }

      if (!layerContainer) {
        // Final fallback to the hardcoded default shapes layer
        layerContainer = PeDom()?.getShapesLayer?.()?.element;
      }

      if (layerContainer) {
        layerContainer.appendChild(wrapper);
      }
    }

    // Re-init resize logic for the new container
    shapesStep("initResizeLogic");
    shapesStep("refreshLayers");

    return wrapper;
  }

  // Export for testing and cross-script access.
  //
  // TWO SHAPES OF THE SAME SEAM, and both are needed. `window.Shapes` is the module
  // namespace (this track's new seam, the `window.AiBorder` shape); the three bare
  // names below are the PRE-EXISTING seams that non-modular callers already resolve
  // at CALL time and MUST keep resolving — measured before the move, not assumed:
  //   - `window.createShape`            js/controls.js:167, js/layout_apply.js:162,175
  //   - `window.createDraggableContainer` js/layout_ops.js:98,144,196,220,
  //                                       js/section_cloning.js:119,320, js/spells_ui.js:102
  //   - `window.applyShapeAsset`        js/main.js (shape-asset switch action)
  // Dropping them would have been a silent product break dressed as a tidy extraction
  // (a call-time seam that is absent is SKIPPED, not fatal), which is exactly the
  // failure mode js/boot.js's `bootStep` documents.
  window.Shapes = {
    createShape,
    applyShapeAsset,
    calculateSnappedAngle,
    getAngleFromPoint,
    createDraggableContainer,
  };
  window.createShape = createShape;
  window.applyShapeAsset = applyShapeAsset;
  window.createDraggableContainer = createDraggableContainer;
})();