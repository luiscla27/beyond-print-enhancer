/**
 * Focus Management Regression Tests — Cluster B (Focus Management)
 *
 * Part of track: accessibility_rescore_20261112 — Phase 2 (Cluster B)
 * Decision: d-accessibility_rescore-phase2-cluster-b
 */

"use strict";

const assert = require("assert");
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");

const FOCUS_MANAGEMENT_PATH = path.resolve(__dirname, "../../../js/focus_management.js");
const FOCUS_MANAGEMENT_JS = fs.readFileSync(FOCUS_MANAGEMENT_PATH, "utf8");

/** Boot a fresh jsdom window with focus_management.js eval'd. */
function bootFocusManagement(html = "<!DOCTYPE html><html><body></body></html>") {
  const dom = new JSDOM(html, {
    url: "http://localhost",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const window = dom.window;
  const document = window.document;

  global.window = window;
  global.document = document;
  global.HTMLElement = window.HTMLElement;
  global.Element = window.Element;

  window.eval(FOCUS_MANAGEMENT_JS);

  function cleanup() {
    delete global.window;
    delete global.document;
    delete global.HTMLElement;
    delete global.Element;
  }

  return { window, document, cleanup };
}

describe("Focus Management (Cluster B) — regression tests", function () {
  this.timeout(10000);

  describe("focusableWithin", function () {
    it("returns empty array for null/undefined root", function () {
      const { window } = bootFocusManagement();
      try {
        const resultNull = window.focusManagement.focusableWithin(null);
        const resultUndef = window.focusManagement.focusableWithin(undefined);
        assert.strictEqual(Array.isArray(resultNull), true);
        assert.strictEqual(resultNull.length, 0);
        assert.strictEqual(Array.isArray(resultUndef), true);
        assert.strictEqual(resultUndef.length, 0);
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("returns focusable elements in DOM order", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container">
            <button id="btn1">First</button>
            <a href="#" id="link1">Link</a>
            <input id="input1" />
            <button id="btn2">Second</button>
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = window.focusManagement.focusableWithin(container);
        assert.strictEqual(items.length, 4);
        assert.strictEqual(items[0].id, "btn1");
        assert.strictEqual(items[1].id, "link1");
        assert.strictEqual(items[2].id, "input1");
        assert.strictEqual(items[3].id, "btn2");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("excludes disabled elements", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container">
            <button id="enabled">Enabled</button>
            <button id="disabled" disabled>Disabled</button>
            <input id="input-enabled" />
            <input id="input-disabled" disabled />
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = window.focusManagement.focusableWithin(container);
        assert.strictEqual(items.length, 2);
        assert.strictEqual(items[0].id, "enabled");
        assert.strictEqual(items[1].id, "input-enabled");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("includes elements with tabindex >= 0", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container">
            <div id="no-tabindex">No tabindex</div>
            <div id="tabindex-0" tabindex="0">Tabindex 0</div>
            <div id="tabindex-1" tabindex="1">Tabindex 1</div>
            <div id="tabindex-neg" tabindex="-1">Tabindex -1</div>
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = window.focusManagement.focusableWithin(container);
        assert.strictEqual(items.length, 2);
        assert.strictEqual(items[0].id, "tabindex-0");
        assert.strictEqual(items[1].id, "tabindex-1");
      } finally {
        window.focusManagement = undefined;
      }
    });
  });

  describe("trapFocus", function () {
    it("traps Tab within the element (forward)", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="trap">
            <button id="first">First</button>
            <button id="middle">Middle</button>
            <button id="last">Last</button>
          </div>
          <button id="outside">Outside</button>
        </body></html>
      `);
      try {
        const trap = document.getElementById("trap");
        const handle = window.focusManagement.trapFocus({ trapElement: trap });

        // Focus first item
        trap.querySelector("#first").focus();
        assert.strictEqual(document.activeElement.id, "first");

        // Simulate Tab key
        const tabEvent = new window.KeyboardEvent("keydown", { key: "Tab", shiftKey: false, bubbles: true });
        document.dispatchEvent(tabEvent);

        assert.strictEqual(document.activeElement.id, "middle");

        // Tab again
        document.dispatchEvent(tabEvent);
        assert.strictEqual(document.activeElement.id, "last");

        // Tab again — should wrap to first
        document.dispatchEvent(tabEvent);
        assert.strictEqual(document.activeElement.id, "first");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("traps Shift+Tab within the element (backward)", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="trap">
            <button id="first">First</button>
            <button id="middle">Middle</button>
            <button id="last">Last</button>
          </div>
        </body></html>
      `);
      try {
        const trap = document.getElementById("trap");
        const handle = window.focusManagement.trapFocus({ trapElement: trap });

        // Focus last item
        trap.querySelector("#last").focus();
        assert.strictEqual(document.activeElement.id, "last");

        // Simulate Shift+Tab
        const shiftTabEvent = new window.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true });
        document.dispatchEvent(shiftTabEvent);

        assert.strictEqual(document.activeElement.id, "middle");

        // Shift+Tab again
        document.dispatchEvent(shiftTabEvent);
        assert.strictEqual(document.activeElement.id, "first");

        // Shift+Tab again — should wrap to last
        document.dispatchEvent(shiftTabEvent);
        assert.strictEqual(document.activeElement.id, "last");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("calls onEscape when Escape is pressed", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="trap">
            <button id="btn">Button</button>
          </div>
        </body></html>
      `);
      try {
        const trap = document.getElementById("trap");
        let escapeCalled = false;
        const handle = window.focusManagement.trapFocus({
          trapElement: trap,
          onEscape: () => { escapeCalled = true; }
        });

        const escapeEvent = new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true });
        document.dispatchEvent(escapeEvent);

        assert.strictEqual(escapeCalled, true);
        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("pulls focus back if it escapes the trap", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="trap">
            <button id="first">First</button>
            <button id="last">Last</button>
          </div>
          <button id="outside">Outside</button>
        </body></html>
      `);
      try {
        const trap = document.getElementById("trap");
        const handle = window.focusManagement.trapFocus({ trapElement: trap });

        // Focus outside element
        document.getElementById("outside").focus();
        assert.strictEqual(document.activeElement.id, "outside");

        // Simulate Tab — should pull back into trap
        const tabEvent = new window.KeyboardEvent("keydown", { key: "Tab", shiftKey: false, bubbles: true });
        document.dispatchEvent(tabEvent);

        // Focus should be on first or last focusable in trap
        assert.ok(["first", "last"].includes(document.activeElement.id));

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("sets initial focus to first focusable element (not close button)", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="trap">
            <button class="be-modal-close">Close</button>
            <button id="first-content">First Content</button>
            <button id="second-content">Second Content</button>
          </div>
        </body></html>
      `);
      try {
        const trap = document.getElementById("trap");
        const handle = window.focusManagement.trapFocus({ trapElement: trap });

        // Should focus first content button, not close button
        assert.strictEqual(document.activeElement.id, "first-content");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("respects initialFocus option", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="trap">
            <button id="first">First</button>
            <button id="second">Second</button>
            <button id="third">Third</button>
          </div>
        </body></html>
      `);
      try {
        const trap = document.getElementById("trap");
        const initialFocus = document.getElementById("third");
        const handle = window.focusManagement.trapFocus({ trapElement: trap, initialFocus });

        assert.strictEqual(document.activeElement.id, "third");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });
  });

  describe("restoreFocus", function () {
    it("restores focus to the captured invoker", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="trigger">Trigger</button>
          <button id="other">Other</button>
        </body></html>
      `);
      try {
        const trigger = document.getElementById("trigger");
        trigger.focus();
        assert.strictEqual(document.activeElement.id, "trigger");

        const invoker = window.focusManagement.captureInvoker();
        assert.strictEqual(invoker.id, "trigger");

        // Focus something else
        document.getElementById("other").focus();
        assert.strictEqual(document.activeElement.id, "other");

        // Restore
        window.focusManagement.restoreFocus(invoker);
        assert.strictEqual(document.activeElement.id, "trigger");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("falls back to document.body if invoker is detached", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="trigger">Trigger</button>
        </body></html>
      `);
      try {
        const trigger = document.getElementById("trigger");
        trigger.focus();

        const invoker = window.focusManagement.captureInvoker();
        trigger.remove(); // Detach

        window.focusManagement.restoreFocus(invoker);
        // Should fall back to body
        assert.strictEqual(document.activeElement, document.body);
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("falls back to document.body if invoker is null", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body></body></html>
      `);
      try {
        window.focusManagement.restoreFocus(null);
        assert.strictEqual(document.activeElement, document.body);
      } finally {
        window.focusManagement = undefined;
      }
    });
  });

  describe("captureInvoker", function () {
    it("returns the focused element (not body)", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="btn">Button</button>
        </body></html>
      `);
      try {
        document.getElementById("btn").focus();
        const invoker = window.focusManagement.captureInvoker();
        assert.strictEqual(invoker.id, "btn");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("returns null if body is focused", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body></body></html>
      `);
      try {
        document.body.focus();
        const invoker = window.focusManagement.captureInvoker();
        assert.strictEqual(invoker, null);
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("returns null if nothing is focused", function () {
      const { window } = bootFocusManagement(`
        <!DOCTYPE html><html><body></body></html>
      `);
      try {
        const invoker = window.focusManagement.captureInvoker();
        assert.strictEqual(invoker, null);
      } finally {
        window.focusManagement = undefined;
      }
    });
  });

  describe("setVisibleOutline / clearVisibleOutline", function () {
    it("applies focus ring CSS custom properties", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="btn">Button</button>
        </body></html>
      `);
      try {
        const btn = document.getElementById("btn");
        window.focusManagement.setVisibleOutline(btn);

        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-color"), "var(--be-focus-ring, #E9D6A4)");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-width"), "2px");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-offset"), "2px");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-style"), "solid");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("applies custom options", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="btn">Button</button>
        </body></html>
      `);
      try {
        const btn = document.getElementById("btn");
        window.focusManagement.setVisibleOutline(btn, {
          outlineColor: "red",
          outlineWidth: "3px",
          outlineOffset: "4px",
          outlineStyle: "dashed"
        });

        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-color"), "red");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-width"), "3px");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-offset"), "4px");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-style"), "dashed");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("adds tabindex to non-focusable elements", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="div">Div</div>
        </body></html>
      `);
      try {
        const div = document.getElementById("div");
        assert.strictEqual(div.hasAttribute("tabindex"), false);

        window.focusManagement.setVisibleOutline(div);
        assert.strictEqual(div.getAttribute("tabindex"), "0");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("does not add tabindex to already focusable elements", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="btn">Button</button>
          <a href="#" id="link">Link</a>
          <input id="input" />
        </body></html>
      `);
      try {
        const btn = document.getElementById("btn");
        const link = document.getElementById("link");
        const input = document.getElementById("input");

        window.focusManagement.setVisibleOutline(btn);
        window.focusManagement.setVisibleOutline(link);
        window.focusManagement.setVisibleOutline(input);

        assert.strictEqual(btn.hasAttribute("tabindex"), false);
        assert.strictEqual(link.hasAttribute("tabindex"), false);
        assert.strictEqual(input.hasAttribute("tabindex"), false);
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("clears applied styles", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <button id="btn">Button</button>
        </body></html>
      `);
      try {
        const btn = document.getElementById("btn");
        window.focusManagement.setVisibleOutline(btn);
        window.focusManagement.clearVisibleOutline(btn);

        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-color"), "");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-width"), "");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-offset"), "");
        assert.strictEqual(btn.style.getPropertyValue("--be-focus-ring-style"), "");
      } finally {
        window.focusManagement = undefined;
      }
    });
  });

  describe("announceFocus", function () {
    it("creates a live region and announces message", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body></body></html>
      `);
      try {
        window.focusManagement.announceFocus("Focus moved to dialog");
        const liveRegion = document.getElementById("be-focus-announcer");

        assert.ok(liveRegion);
        assert.strictEqual(liveRegion.getAttribute("role"), "status");
        assert.strictEqual(liveRegion.getAttribute("aria-live"), "polite");
        assert.strictEqual(liveRegion.getAttribute("aria-atomic"), "true");
        assert.strictEqual(liveRegion.textContent, "Focus moved to dialog");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("reuses existing live region", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body></body></html>
      `);
      try {
        window.focusManagement.announceFocus("First");
        window.focusManagement.announceFocus("Second");

        const liveRegion = document.getElementById("be-focus-announcer");
        assert.strictEqual(document.querySelectorAll("#be-focus-announcer").length, 1);
        assert.strictEqual(liveRegion.textContent, "Second");
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("supports assertive politeness", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body></body></html>
      `);
      try {
        window.focusManagement.announceFocus("Urgent", "assertive");
        const liveRegion = document.getElementById("be-focus-announcer");
        assert.strictEqual(liveRegion.getAttribute("aria-live"), "assertive");
      } finally {
        window.focusManagement = undefined;
      }
    });
  });

  describe("manageActiveDescendant", function () {
    it("manages aria-activedescendant for arrow key navigation", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container" role="listbox">
            <div id="item1" role="option">Item 1</div>
            <div id="item2" role="option">Item 2</div>
            <div id="item3" role="option">Item 3</div>
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = [document.getElementById("item1"), document.getElementById("item2"), document.getElementById("item3")];

        const handle = window.focusManagement.manageActiveDescendant({ container, items, initialIndex: 0 });

        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item1");

        // ArrowDown
        const downEvent = new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true });
        container.dispatchEvent(downEvent);
        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item2");

        // ArrowDown again
        container.dispatchEvent(downEvent);
        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item3");

        // ArrowDown wraps
        container.dispatchEvent(downEvent);
        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item1");

        // ArrowUp
        const upEvent = new window.KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true });
        container.dispatchEvent(upEvent);
        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item3");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("calls onSelect on Enter/Space", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container" role="listbox">
            <div id="item1" role="option">Item 1</div>
            <div id="item2" role="option">Item 2</div>
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = [document.getElementById("item1"), document.getElementById("item2")];
        let selectedIndex = -1;
        let selectedItem = null;

        const handle = window.focusManagement.manageActiveDescendant({
          container,
          items,
          initialIndex: 0,
          onSelect: (item, index) => { selectedItem = item; selectedIndex = index; }
        });

        const enterEvent = new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true });
        container.dispatchEvent(enterEvent);

        assert.strictEqual(selectedIndex, 0);
        assert.strictEqual(selectedItem.id, "item1");

        // Move to second and select
        const downEvent = new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true });
        container.dispatchEvent(downEvent);

        const spaceEvent = new window.KeyboardEvent("keydown", { key: " ", bubbles: true });
        container.dispatchEvent(spaceEvent);

        assert.strictEqual(selectedIndex, 1);
        assert.strictEqual(selectedItem.id, "item2");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("supports Home/End keys", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container" role="listbox">
            <div id="item1" role="option">Item 1</div>
            <div id="item2" role="option">Item 2</div>
            <div id="item3" role="option">Item 3</div>
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = [document.getElementById("item1"), document.getElementById("item2"), document.getElementById("item3")];

        const handle = window.focusManagement.manageActiveDescendant({ container, items, initialIndex: 1 });

        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item2");

        const endEvent = new window.KeyboardEvent("keydown", { key: "End", bubbles: true });
        container.dispatchEvent(endEvent);
        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item3");

        const homeEvent = new window.KeyboardEvent("keydown", { key: "Home", bubbles: true });
        container.dispatchEvent(homeEvent);
        assert.strictEqual(container.getAttribute("aria-activedescendant"), "item1");

        handle.release();
      } finally {
        window.focusManagement = undefined;
      }
    });

    it("cleans up on release", function () {
      const { window, document } = bootFocusManagement(`
        <!DOCTYPE html><html><body>
          <div id="container" role="listbox">
            <div id="item1" role="option">Item 1</div>
          </div>
        </body></html>
      `);
      try {
        const container = document.getElementById("container");
        const items = [document.getElementById("item1")];

        const handle = window.focusManagement.manageActiveDescendant({ container, items });
        assert.strictEqual(container.hasAttribute("aria-activedescendant"), true);

        handle.release();
        assert.strictEqual(container.hasAttribute("aria-activedescendant"), false);
      } finally {
        window.focusManagement = undefined;
      }
    });
  });
});