/**
 * Progressive disclosure + logical grouping in the control panel
 * (track sidebar_controls_improvement_20261103, Phases 1 and 2).
 *
 * WHAT THIS FILE PINS, AND WHY IT IS A SEPARATE SUITE. The two phases changed the SHAPE of the
 * panel without changing what it can DO: Phase 1 put the non-primary rows behind a per-tray "More"
 * disclosure, Phase 2 wrapped the rows in labelled groups. Both are additive, which is exactly the
 * kind of change that rots silently — a later edit can drop a row into the hidden container (the
 * control still exists in the DOM, so a census passes) or move a group header out of the container
 * its rows live in (a header naming nothing). Neither is visible to the certificates that count
 * controls, so they are asserted here against the RENDERED panel.
 *
 * THE CENSUS CLAUSE IS THE IMPORTANT ONE. `reducible_panel.test.js` already proves nothing was
 * removed; this file proves the layout cannot hide a PRIMARY row behind "More", and cannot leave an
 * advanced header on screen while its rows sit folded away.
 */
"use strict";

const assert = require("assert");
const { boot } = require("./encapsulation_debt/debt_harness.js");

/** The primary (always-visible) rows each tray must show WITHOUT opening "More". */
const PRIMARY_BY_TRAY = {
  "be-ctl-tray-layout": ["Load", "Reset to Default", "Manage Clones"],
  "be-ctl-tray-output": [
    "Print",
    "Print settings",
    "High Contrast",
    "Save to Browser",
    "Save to PC",
    "Undo",
  ],
};

/** The rows that must live behind "More" — reachable, but not on the resting surface. */
const ADVANCED_LABELS = [
  "Add Shape",
  "Manage Compact",
  "AI Arrange",
  "AI Settings",
  "Export Settings",
  "Import Settings",
  "Undo History",
  "Restore backup...",
];

const labelOf = (btn) => btn.textContent.trim();

describe("sidebar controls — progressive disclosure and logical grouping", function () {
  let ctx, window, document;

  beforeEach(function () {
    ctx = boot();
    window = ctx.window;
    document = ctx.document;
    window.createControls();
  });
  afterEach(function () {
    if (ctx.cleanup) ctx.cleanup();
  });

  it("Phase 1: each tray carries one 'More' disclosure wired to its own advanced container", function () {
    Object.keys(PRIMARY_BY_TRAY).forEach((trayId) => {
      const tray = document.getElementById(trayId);
      assert.ok(tray, `${trayId} exists`);
      const toggles = tray.querySelectorAll(".be-ctl-tray-more");
      assert.strictEqual(toggles.length, 1, `${trayId} has exactly one "More" toggle`);
      const more = toggles[0];
      assert.strictEqual(more.tagName, "BUTTON", "the toggle is a real button (keyboard reachable)");
      assert.strictEqual(more.getAttribute("aria-expanded"), "false", "it starts collapsed");
      const containerId = more.getAttribute("aria-controls");
      assert.strictEqual(containerId, `${trayId}-advanced`, "it names the container it reveals");
      const container = document.getElementById(containerId);
      assert.ok(container, `aria-controls resolves to a real element: ${containerId}`);
      assert.strictEqual(container.parentElement, tray, "the container belongs to this tray");
    });
  });

  it("Phase 1: advanced rows live in the hidden container, primary rows do not", function () {
    Object.entries(PRIMARY_BY_TRAY).forEach(([trayId, labels]) => {
      const tray = document.getElementById(trayId);
      const container = document.getElementById(`${trayId}-advanced`);
      ADVANCED_LABELS.forEach((label) => {
        const inTray = Array.from(tray.querySelectorAll("button")).find((b) => labelOf(b) === label);
        if (!inTray) return; // this label belongs to the other tray
        assert.ok(
          container.contains(inTray),
          `"${label}" is an advanced row — it must sit inside ${container.id}`,
        );
      });
      labels.forEach((label) => {
        const btn = Array.from(tray.querySelectorAll("button")).find((b) => labelOf(b) === label);
        assert.ok(btn, `${trayId} still renders "${label}"`);
        assert.ok(
          !container.contains(btn),
          `"${label}" is a primary row — it must never be inside the advanced container`,
        );
      });
    });
  });

  it("Phase 1: clicking 'More' reveals and re-hides the advanced rows, and states it", function () {
    const tray = document.getElementById("be-ctl-tray-layout");
    const more = tray.querySelector(".be-ctl-tray-more");
    const container = document.getElementById("be-ctl-tray-layout-advanced");

    more.click();
    assert.ok(
      tray.classList.contains("be-ctl-advanced-visible"),
      "the tray gains the visible class the theme keys off",
    );
    assert.strictEqual(more.getAttribute("aria-expanded"), "true", "the state is announced");
    assert.ok(container.querySelectorAll("button").length > 0, "the container holds real rows");

    more.click();
    assert.ok(
      !tray.classList.contains("be-ctl-advanced-visible"),
      "a second click returns the tray to its resting state",
    );
    assert.strictEqual(more.getAttribute("aria-expanded"), "false", "and announces it");
    // Reachability, not removal: the rows are still in the document after the fold.
    assert.ok(
      container.querySelectorAll("button").length > 0,
      "collapsing hides rows; it does not delete them (AC-5's reachability clause)",
    );
  });

  it("Phase 1: the advanced container renders BELOW the primary rows it follows", function () {
    // Expanding "More" must not open a block ABOVE the primary controls. The container is created
    // early (the render pass has to find it), so this asserts the reordering that puts it last.
    Object.keys(PRIMARY_BY_TRAY).forEach((trayId) => {
      const tray = document.getElementById(trayId);
      const children = Array.from(tray.children);
      const container = document.getElementById(`${trayId}-advanced`);
      assert.strictEqual(
        children[children.length - 1],
        container,
        `${trayId}'s advanced container is the last child of the tray`,
      );
    });
  });

  it("Phase 2: every rendered group header has rows under it, in the same container", function () {
    // The defect this catches: a header appended to the tray while its rows went to the advanced
    // container — a label naming nothing until the user opens "More".
    Object.keys(PRIMARY_BY_TRAY).forEach((trayId) => {
      const tray = document.getElementById(trayId);
      const headers = Array.from(tray.querySelectorAll(".be-ctl-group-header"));
      assert.ok(headers.length > 0, `${trayId} renders group headers`);
      headers.forEach((header) => {
        const parent = header.parentElement;
        assert.strictEqual(
          parent === tray || parent.id === `${trayId}-advanced`,
          true,
          `${header.textContent} sits in the tray or its advanced container, not somewhere else`,
        );
        const siblings = Array.from(parent.children);
        const start = siblings.indexOf(header);
        const nextHeader = siblings.findIndex(
          (el, i) => i > start && el.classList.contains("be-ctl-group-header"),
        );
        const slice = siblings.slice(start + 1, nextHeader < 0 ? undefined : nextHeader);
        assert.ok(
          slice.some((el) => el.classList.contains("be-ctl-btn") || el.querySelector?.(".be-ctl-btn")),
          `group "${header.textContent}" is followed by at least one control`,
        );
      });
    });
  });

  it("Phase 2: grouping is VISUAL ONLY — it reorders nothing the tray already showed", function () {
    // The IPC order 1.16.0 measured is the tray's priority order and this track does not re-open
    // it. Groups were chosen so the rendered sequence matches the pre-grouping sequence exactly.
    const expected = {
      "be-ctl-tray-layout": [
        "Load",
        "Reset to Default",
        "Manage Clones",
        "Add Shape",
        "Manage Compact",
        "AI Arrange",
        "AI Settings",
      ],
      "be-ctl-tray-output": [
        "Print",
        "Print settings",
        "High Contrast",
        "Save to Browser",
        "Save to PC",
        "Undo",
        "Export Settings",
        "Import Settings",
        "Undo History",
        "Restore backup...",
      ],
    };
    Object.entries(expected).forEach(([trayId, labels]) => {
      const tray = document.getElementById(trayId);
      // Document order, across the tray AND its advanced container.
      const rendered = Array.from(tray.querySelectorAll("button.be-ctl-btn")).map(labelOf);
      assert.deepStrictEqual(
        rendered,
        labels,
        `${trayId} renders its controls in the priority order — grouping added headers, it did not reorder rows`,
      );
    });
  });

  it("Phase 2: group headers are namespaced and unfocusable — they are labels, not controls", function () {
    const headers = Array.from(document.querySelectorAll(".be-ctl-group-header"));
    assert.ok(headers.length >= 4, "both trays carry headers (found " + headers.length + ")");
    headers.forEach((header) => {
      assert.notStrictEqual(header.tagName, "BUTTON", "a group header is not a control");
      assert.strictEqual(
        header.hasAttribute("tabindex"),
        false,
        "a static label must not enter the tab order",
      );
      assert.ok(header.textContent.trim().length > 0, "every header carries visible text");
    });
  });

  it("both phases keep every disclosure control's accessible wiring intact", function () {
    // The panel's a11y contract: a disclosure is a button that states expanded/collapsed and names
    // what it controls. "More" is a disclosure too, so it owes the same pair as the tray heads.
    const disclosures = [
      ...Array.from(document.querySelectorAll(".be-ctl-tray-head")),
      ...Array.from(document.querySelectorAll(".be-ctl-tray-more")),
    ];
    assert.ok(disclosures.length >= 4, "the enumeration is non-vacuous");
    disclosures.forEach((btn) => {
      assert.strictEqual(btn.tagName, "BUTTON", `${btn.className} is a button`);
      assert.ok(
        btn.hasAttribute("aria-expanded"),
        `${btn.className} announces its state`,
      );
      assert.ok(btn.getAttribute("aria-controls"), `${btn.className} names the region it controls`);
      assert.ok(btn.getAttribute("aria-label"), `${btn.className} carries an explicit name`);
    });
  });
});
