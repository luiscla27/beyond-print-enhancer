/**
 * Shape Orchestration — concrete DOM-outcome unit tests.
 *
 * Track `refactor_main_js_monolith_20261117` (Candidate A).
 * Proves the extracted module is isolable and testable in jsdom.
 */
"use strict";

const { boot, wrapSections, waitFor } = require("./debt_harness");
const assert = require("assert");

describe("Shape Orchestration (js/shape_orchestration.js)", function () {
  this.timeout(10000);

  let ctx;

  beforeEach(async function () {
    ctx = boot();
    wrapSections(ctx.document);
    // Ensure window.Shapes is available
    await waitFor(() => typeof ctx.window.Shapes === "object");
  });

  afterEach(function () {
    ctx.cleanup();
  });

  it("exposes window.Shapes with all required methods", function () {
    const Shapes = ctx.window.Shapes;
    assert.ok(Shapes, "window.Shapes exists");
    assert.strictEqual(typeof Shapes.createShape, "function", "createShape");
    assert.strictEqual(typeof Shapes.applyShapeAsset, "function", "applyShapeAsset");
    assert.strictEqual(typeof Shapes.calculateSnappedAngle, "function", "calculateSnappedAngle");
    assert.strictEqual(typeof Shapes.getAngleFromPoint, "function", "getAngleFromPoint");
    assert.strictEqual(typeof Shapes.createDraggableContainer, "function", "createDraggableContainer");
  });

  it("calculateSnappedAngle snaps to 15° steps", function () {
    const { calculateSnappedAngle } = ctx.window.Shapes;
    assert.strictEqual(calculateSnappedAngle(7), 0);
    assert.strictEqual(calculateSnappedAngle(8), 15);
    assert.strictEqual(calculateSnappedAngle(22), 15);
    assert.strictEqual(calculateSnappedAngle(23), 30);
    assert.strictEqual(calculateSnappedAngle(180), 180);
    assert.strictEqual(calculateSnappedAngle(359), 360);
    // Custom step
    assert.strictEqual(calculateSnappedAngle(7, 10), 10);
    assert.strictEqual(calculateSnappedAngle(14, 10), 10);
    assert.strictEqual(calculateSnappedAngle(15, 10), 20);
  });

  it("getAngleFromPoint returns correct angle (0° = East, CCW)", function () {
    const { getAngleFromPoint } = ctx.window.Shapes;
    // Center at (100, 100)
    assert.strictEqual(getAngleFromPoint(100, 100, 110, 100), 0);    // East
    assert.strictEqual(getAngleFromPoint(100, 100, 100, 90), 270);   // North
    assert.strictEqual(getAngleFromPoint(100, 100, 90, 100), 180);   // West
    assert.strictEqual(getAngleFromPoint(100, 100, 100, 110), 90);   // South
    assert.strictEqual(getAngleFromPoint(100, 100, 110, 90), 315);   // NE
    assert.strictEqual(getAngleFromPoint(100, 100, 110, 110), 45);   // SE
  });

  it("createDraggableContainer builds correct DOM structure", function () {
    const { createDraggableContainer } = ctx.window.Shapes;
    const content = ctx.document.createElement("div");
    content.textContent = "Test Content";
    const wrapper = createDraggableContainer("Test Title", content, "test-id");

    assert.ok(wrapper.classList.contains("be-section-wrapper"));
    assert.strictEqual(wrapper.id, "test-id-wrapper");
    assert.strictEqual(wrapper.dataset.title, "Test Title");

    const container = wrapper.querySelector(".print-section-container");
    assert.ok(container);
    assert.strictEqual(container.id, "test-id");

    const contentWrapper = wrapper.querySelector(".print-section-content");
    assert.ok(contentWrapper);
    assert.strictEqual(contentWrapper.firstChild.textContent, "Test Content");
  });

  it("createShape creates a shape wrapper with correct classes and structure", async function () {
    const { createShape } = ctx.window.Shapes;

    // Ensure Z constants exist (from controls.js)
    ctx.window.Z = { SHAPE_DEFAULT: 110, SHAPE_STEP: 10, SECTION_DEFAULT: 10 };

    // Mock PeDom / DomManager for layer access
    const mockLayer = ctx.document.createElement("div");
    mockLayer.id = "shapes-layer";
    ctx.window.DomManager = {
      getInstance: () => ({
        getLayoutRoot: () => ({ element: ctx.document.body }),
        getActiveShapesLayer: () => ({ element: mockLayer }),
        getShapesLayer: () => ({ element: mockLayer }),
      }),
    };

    const wrapper = createShape("assets/shapes/rectangle.png", null, null);

    assert.ok(wrapper);
    assert.ok(wrapper.classList.contains("be-shape-wrapper"));
    assert.ok(wrapper.querySelector(".be-shape-container"));
    // NOTE: `.be-shape-content` is NOT asserted here. `applyShapeAsset` clears the
    // container (`container.innerHTML = ""`, pre-existing behaviour preserved verbatim
    // from js/main.js) so the placeholder content node is gone once the asset is applied.

    const container = wrapper.querySelector(".print-section-container");
    assert.ok(container.classList.contains("be-shape"));
    assert.ok(container.classList.contains("be-shape-container"));
    assert.strictEqual(container.dataset.assetPath, "assets/shapes/rectangle.png");

    // Should have been appended to the shapes layer
    assert.ok(mockLayer.contains(wrapper));
  });

  it("createShape with restoreData restores position, size, rotation", async function () {
    const { createShape } = ctx.window.Shapes;

    ctx.window.Z = { SHAPE_DEFAULT: 110, SHAPE_STEP: 10, SECTION_DEFAULT: 10 };

    const mockLayer = ctx.document.createElement("div");
    mockLayer.id = "shapes-layer";
    ctx.window.DomManager = {
      getInstance: () => ({
        getLayoutRoot: () => ({ element: ctx.document.body }),
        getActiveShapesLayer: () => ({ element: mockLayer }),
        getShapesLayer: () => ({ element: mockLayer }),
      }),
    };

    const restoreData = {
      id: "restored-shape-1",
      width: "300px",
      height: "150px",
      left: "200px",
      top: "100px",
      zIndex: "200",
      rotation: "45",
      assetPath: "assets/shapes/circle.png",
    };

    const wrapper = createShape("assets/shapes/circle.png", restoreData, null);

    assert.strictEqual(wrapper.id, "restored-shape-1-wrapper");
    const container = wrapper.querySelector(".print-section-container");
    assert.strictEqual(container.style.width, "300px");
    assert.strictEqual(container.style.height, "150px");
    assert.strictEqual(wrapper.style.left, "200px");
    assert.strictEqual(wrapper.style.top, "100px");
    assert.strictEqual(wrapper.style.zIndex, "200");
    assert.strictEqual(wrapper.dataset.rotation, "45");
    assert.strictEqual(container.dataset.assetPath, "assets/shapes/circle.png");
  });

  it("applyShapeAsset applies background image for base64 assets", function () {
    const { applyShapeAsset } = ctx.window.Shapes;
    const container = ctx.document.createElement("div");
    container.className = "print-section-container";

    const base64Asset = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    applyShapeAsset(container, base64Asset);

    const img = container.querySelector("img.be-shape-asset");
    assert.ok(img);
    assert.strictEqual(img.src, base64Asset);
    // `border: none` is asserted through `borderStyle`, not the `border` shorthand:
    // jsdom normalizes the shorthand to "medium" (the width slot), while every engine
    // reports the style slot as "none" — the slot the code actually means.
    assert.strictEqual(container.style.borderStyle, "none");
    assert.ok(container.classList.contains("be-no-border"));
  });

  it("applyShapeAsset handles unknown assets with fallback border", function () {
    const { applyShapeAsset } = ctx.window.Shapes;
    const container = ctx.document.createElement("div");
    container.className = "print-section-container";

    applyShapeAsset(container, "assets/shapes/unknown.png");

    assert.ok(container.style.borderStyle === "solid");
    assert.ok(container.style.borderImageSource.includes("unknown.png"));
    assert.strictEqual(container.style.borderImageSlice, "33");
    assert.strictEqual(container.style.borderImageWidth, "20px");
  });

  it("createShape calls injectCloneButtons and initResizeLogic via seams", async function () {
    const { createShape } = ctx.window.Shapes;
    let injectCloneButtonsCalled = false;
    let initResizeLogicCalled = false;

    ctx.window.Z = { SHAPE_DEFAULT: 110, SHAPE_STEP: 10, SECTION_DEFAULT: 10 };
    ctx.window.injectCloneButtons = () => { injectCloneButtonsCalled = true; };
    ctx.window.initResizeLogic = () => { initResizeLogicCalled = true; };

    const mockLayer = ctx.document.createElement("div");
    mockLayer.id = "shapes-layer";
    ctx.window.DomManager = {
      getInstance: () => ({
        getLayoutRoot: () => ({ element: ctx.document.body }),
        getActiveShapesLayer: () => ({ element: mockLayer }),
        getShapesLayer: () => ({ element: mockLayer }),
      }),
    };

    createShape("assets/shapes/rectangle.png");

    assert.ok(injectCloneButtonsCalled, "injectCloneButtons called");
    assert.ok(initResizeLogicCalled, "initResizeLogic called");
  });
});