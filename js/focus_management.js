/**
 * Focus Management Module — Cluster B (Focus Management)
 *
 * Extracted from js/modals.js and new utilities for keyboard operability.
 * Loaded by js/background.js BEFORE callers; mirrored in debt_harness.js.
 * Call-time seam resolution (fail-open): callers use `window.focusManagement || {}`.
 *
 * Part of track: accessibility_rescore_20261112 — Phase 2 (Cluster B)
 * Decision: d-accessibility_rescore-phase2-cluster-b
 */

"use strict";

/**
 * Returns the CSS selector for focusable elements.
 * Defined as a function to avoid top-level lexical collision with js/modals.js
 * (both injected into the same global scope).
 */
function getFocusableSelector() {
  return [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
}

/**
 * Get all focusable descendants of a root element, in DOM order.
 * @param {Element} root
 * @returns {Element[]}
 */
function focusableWithin(root) {
  if (!root) return [];
  return Array.from(root.querySelectorAll(getFocusableSelector()));
}

/**
 * Trap focus within a modal/dialog element.
 * - Tab cycles forward within the trap
 * - Shift+Tab cycles backward within the trap
 * - Escape key closes the trap (calls onEscape callback)
 * - Focus escaping the trap is pulled back to boundary
 *
 * @param {object} opts
 * @param {Element} opts.trapElement - The element to trap focus within (e.g., modal)
 * @param {function} [opts.onEscape] - Called when Escape is pressed; should close the dialog
 * @param {Element} [opts.initialFocus] - Element to focus initially (default: first focusable not matching excludeSelector)
 * @param {string} [opts.excludeSelector] - Selector for elements to skip when choosing the default initial focus (default: ".be-modal-close")
 * @returns {object} handle { release: function } — call release() to remove listeners
 */
function trapFocus(opts) {
  const { trapElement, onEscape, initialFocus, excludeSelector } = opts || {};
  if (!trapElement) {
    return { release: () => {} };
  }

  let settled = false;
  let onKeyDown = null;

  function handleKeyDown(e) {
    if (settled) return;

    if (e.key === "Escape") {
      e.stopPropagation();
      if (onEscape) onEscape();
      return;
    }

    if (e.key !== "Tab") return;

    const items = focusableWithin(trapElement);
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (!trapElement.contains(active)) {
      // Focus escaped (or never entered): pull it back to the boundary
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }

    // Find current index in focusable items
    const currentIndex = items.indexOf(active);
    if (currentIndex === -1) {
      // Active element is in trap but not focusable (shouldn't happen, but guard)
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }

    if (e.shiftKey) {
      // Shift+Tab: move backward
      e.preventDefault();
      const prevIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
      items[prevIndex].focus();
    } else {
      // Tab: move forward
      e.preventDefault();
      const nextIndex = currentIndex === items.length - 1 ? 0 : currentIndex + 1;
      items[nextIndex].focus();
    }
  }

  document.addEventListener("keydown", onKeyDown = handleKeyDown, true);

  // Set initial focus. The caller may pass `initialFocus` directly (preferred) or
  // `excludeSelector` to name the elements to skip (default: `.be-modal-close`, the
  // close X — a form dialog should land in its field, not on its dismissal).
  const items = focusableWithin(trapElement);
  const target =
    initialFocus ||
    (excludeSelector
      ? items.find((el) => !el.matches || !el.matches(excludeSelector))
      : items.find((el) => !el.matches || !el.matches(".be-modal-close"))) ||
    items[0];
  if (target && typeof target.focus === "function") {
    target.focus();
  }

  return {
    release() {
      if (settled) return;
      settled = true;
      if (onKeyDown) {
        document.removeEventListener("keydown", onKeyDown, true);
        onKeyDown = null;
      }
    }
  };
}

/**
 * Restore focus to a previously captured element (the invoker).
 * Falls back to document.body if invoker is detached or unavailable.
 *
 * @param {Element|null} invoker - The element to restore focus to (captured before dialog opened)
 */
function restoreFocus(invoker) {
  if (invoker && invoker.isConnected && typeof invoker.focus === "function") {
    invoker.focus();
    return;
  }
  if (document.body && typeof document.body.focus === "function") {
    document.body.focus();
  }
}

/**
 * Capture the current invoker (the element that had focus before a dialog opened).
 * Returns null if focus is on body or nothing focusable.
 *
 * @returns {Element|null}
 */
function captureInvoker() {
  const active = document.activeElement;
  if (active && active !== document.body) {
    return active;
  }
  return null;
}

/**
 * Apply visible focus outline styles to an element.
 * Uses CSS custom properties from the theme for consistency.
 *
 * @param {Element} element
 * @param {object} [options]
 * @param {string} [options.outlineColor] - Default: var(--be-focus-ring, var(--btn-color))
 * @param {string} [options.outlineWidth] - Default: 2px
 * @param {string} [options.outlineOffset] - Default: 2px
 * @param {string} [options.outlineStyle] - Default: solid
 */
function setVisibleOutline(element, options = {}) {
  if (!element || !element.style) return;

  const {
    outlineColor = "var(--be-focus-ring, #E9D6A4)",
    outlineWidth = "2px",
    outlineOffset = "2px",
    outlineStyle = "solid"
  } = options;

  // Applied as inline CSS custom properties. `setProperty`'s priority argument
  // ("important") is INTENTIONAL here: the theme's own `:focus-visible` rules carry
  // `!important` too (js/ui_theme.js global chrome focus ring), and a plain inline
  // value would lose to them. This only ever runs on elements the product explicitly
  // asked to highlight, so the override is scoped to that request.
  element.style.setProperty("--be-focus-ring-color", outlineColor, "important");
  element.style.setProperty("--be-focus-ring-width", outlineWidth, "important");
  element.style.setProperty("--be-focus-ring-offset", outlineOffset, "important");
  element.style.setProperty("--be-focus-ring-style", outlineStyle, "important");

  // Ensure the element is focusable
  if (!element.hasAttribute("tabindex") && element.tagName !== "BUTTON" && element.tagName !== "A" && element.tagName !== "INPUT") {
    element.setAttribute("tabindex", "0");
  }
}

/**
 * Remove visible focus outline styles applied by setVisibleOutline.
 * @param {Element} element
 */
function clearVisibleOutline(element) {
  if (!element || !element.style) return;
  element.style.removeProperty("--be-focus-ring-color");
  element.style.removeProperty("--be-focus-ring-width");
  element.style.removeProperty("--be-focus-ring-offset");
  element.style.removeProperty("--be-focus-ring-style");
}

/**
 * Announce a focus change for screen readers via a live region.
 * Creates/updates a polite live region with the announcement text.
 *
 * @param {string} message - Text to announce
 * @param {string} [politeness="polite"] - "polite" or "assertive"
 */
function announceFocus(message, politeness = "polite") {
  let liveRegion = document.getElementById("be-focus-announcer");
  if (!liveRegion) {
    liveRegion = document.createElement("div");
    liveRegion.id = "be-focus-announcer";
    liveRegion.setAttribute("role", "status");
    liveRegion.setAttribute("aria-live", politeness);
    liveRegion.setAttribute("aria-atomic", "true");
    // Visually hidden but accessible
    liveRegion.style.position = "absolute";
    liveRegion.style.left = "-9999px";
    liveRegion.style.width = "1px";
    liveRegion.style.height = "1px";
    liveRegion.style.overflow = "hidden";
    document.body.appendChild(liveRegion);
  }
  liveRegion.setAttribute("aria-live", politeness);
  liveRegion.textContent = message;
}

/**
 * Make a composite widget keyboard operable with aria-activedescendant.
 * Call on the container element; children must have unique IDs.
 *
 * @param {object} opts
 * @param {Element} opts.container - The container element (role="listbox", "menu", etc.)
 * @param {Element[]} opts.items - Focusable child elements
 * @param {number} opts.initialIndex - Starting index (default 0)
 * @param {function} [opts.onSelect] - Called when Enter/Space activates an item
 * @returns {object} handle { setIndex, getIndex, release }
 */
function manageActiveDescendant(opts) {
  const { container, items, initialIndex = 0, onSelect } = opts || {};
  if (!container || !items?.length) {
    return { setIndex: () => {}, getIndex: () => -1, release: () => {} };
  }

  let currentIndex = Math.max(0, Math.min(initialIndex, items.length - 1));
  let onKeyDown = null;

  function updateActiveDescendant() {
    const activeItem = items[currentIndex];
    if (activeItem) {
      container.setAttribute("aria-activedescendant", activeItem.id || `be-ad-${currentIndex}`);
      if (!activeItem.id) activeItem.id = `be-ad-${currentIndex}`;
    } else {
      container.removeAttribute("aria-activedescendant");
    }
  }

  function handleKeyDown(e) {
    let changed = false;

    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
        e.preventDefault();
        currentIndex = (currentIndex + 1) % items.length;
        changed = true;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        e.preventDefault();
        currentIndex = (currentIndex - 1 + items.length) % items.length;
        changed = true;
        break;
      case "Home":
        e.preventDefault();
        currentIndex = 0;
        changed = true;
        break;
      case "End":
        e.preventDefault();
        currentIndex = items.length - 1;
        changed = true;
        break;
      case "Enter":
      case " ":
        if (onSelect) {
          e.preventDefault();
          onSelect(items[currentIndex], currentIndex);
        }
        break;
    }

    if (changed) {
      updateActiveDescendant();
      items[currentIndex]?.focus();
    }
  }

  container.addEventListener("keydown", onKeyDown = handleKeyDown);
  updateActiveDescendant();

  return {
    setIndex(index) {
      currentIndex = Math.max(0, Math.min(index, items.length - 1));
      updateActiveDescendant();
    },
    getIndex() { return currentIndex; },
    release() {
      if (onKeyDown) {
        container.removeEventListener("keydown", onKeyDown);
        onKeyDown = null;
      }
      container.removeAttribute("aria-activedescendant");
    }
  };
}

// Export for module systems (tests)
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    focusableWithin,
    trapFocus,
    restoreFocus,
    captureInvoker,
    setVisibleOutline,
    clearVisibleOutline,
    announceFocus,
    manageActiveDescendant,
    getFocusableSelector
  };
}

// Publish to window for content-script injection (fail-open pattern)
if (typeof window !== "undefined") {
  window.focusManagement = {
    focusableWithin,
    trapFocus,
    restoreFocus,
    captureInvoker,
    setVisibleOutline,
    clearVisibleOutline,
    announceFocus,
    manageActiveDescendant
  };
}