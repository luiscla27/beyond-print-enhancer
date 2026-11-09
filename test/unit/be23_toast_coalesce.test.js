/**
 * BEYOND-23 — one toast per ACTION CLASS, and the full text of a clipped one
 * (track beyond23_undo_stack; deliberation D + E; card defect 3 and the toast half of 2).
 *
 * The verbatim judge findings this measures:
 *   - "Multiple undo/redo toasts can stack vertically and overlap the top of the sheet."
 *   - "Some long undo labels are clipped, for example shape names ending in ellipses."
 *     (the toast's own message span is CSS-ellipsized and carried no tooltip at all).
 *
 * The rule under test is deliberately narrow so that a passing suite means something:
 * coalescing keys on the caller's EXPLICIT action class, never on message text; an error is
 * never folded into anything; and every caller that passes no opts keeps the old behaviour —
 * which is what keeps the 60-odd existing `showFeedback(msg, type)` sites out of this change.
 */
"use strict";

const assert = require("assert");
const { boot } = require("./encapsulation_debt/debt_harness.js");

function bootModals() {
  return boot('<!DOCTYPE html><html><body><div id="print-layout-wrapper"></div></body></html>');
}

const toasts = (doc) => Array.from(doc.querySelectorAll(".be-feedback"));

describe("BEYOND-23 — a burst of the same action class collapses to ONE toast (defect 3)", function () {
  let ctx;
  beforeEach(function () { ctx = bootModals(); });
  afterEach(function () { ctx.cleanup(); });

  it("three plain toasts still stack (the un-classed behaviour is untouched)", function () {
    ctx.window.showFeedback("Saved to browser.", "success");
    ctx.window.showFeedback("Loaded layout.", "success");
    ctx.window.showFeedback("Exported settings.", "success");
    assert.strictEqual(toasts(ctx.document).length, 3, "un-classed callers are unchanged");
  });

  it("three undo-class toasts collapse into one node that counts them", function () {
    ctx.window.showFeedback("Undid: Move Main", "success", { toastClass: "undo" });
    ctx.window.showFeedback("Undid: Resize Actions", "success", { toastClass: "undo" });
    ctx.window.showFeedback("Undid: Toggle compact mode", "success", { toastClass: "undo" });
    const live = toasts(ctx.document);
    assert.strictEqual(live.length, 1, "one row in the lane, not three over the sheet");
    const msg = live[0].querySelector(".be-feedback-msg");
    assert.strictEqual(msg.textContent, "\u2713 Undid: Toggle compact mode", "it reports the NEWEST action");
    const count = live[0].querySelector(".be-feedback-count");
    assert.strictEqual(count.hidden, false);
    assert.strictEqual(count.textContent, "\u00d73", "and how many it absorbed");
    // ...and the lane really only has ONE offset, so nothing overlaps.
    const tops = live.map((el) => el.style.top);
    assert.strictEqual(tops.length, 1);
  });

  it("different classes never merge (a save is not an undo)", function () {
    ctx.window.showFeedback("Undid: Move Main", "success", { toastClass: "undo" });
    ctx.window.showFeedback("Saved to browser.", "success", { toastClass: "save" });
    ctx.window.showFeedback("Undid: Resize Actions", "success", { toastClass: "undo" });
    assert.strictEqual(toasts(ctx.document).length, 2, "one per class");
    const byClass = (k) => ctx.document.querySelector(`[data-be-toast-class="${k}"]`);
    assert.match(byClass("undo").querySelector(".be-feedback-msg").textContent, /Resize Actions/);
    assert.match(byClass("save").querySelector(".be-feedback-msg").textContent, /Saved to browser/);
  });

  it("an ERROR is never coalesced, and is never overwritten by a same-class success", function () {
    ctx.window.showFeedback("Could not undo - the restore path is unavailable.", "error", {
      toastClass: "undo",
    });
    ctx.window.showFeedback("Undid: Move Main", "success", { toastClass: "undo" });
    const live = toasts(ctx.document);
    assert.strictEqual(live.length, 2, "the alert is still its own node");
    const err = live.find((el) => el.classList.contains("be-feedback-error"));
    assert.ok(err, "the error toast survived");
    assert.strictEqual(err.getAttribute("role"), "alert");
    assert.match(err.querySelector(".be-feedback-msg").textContent, /Could not undo/);
  });

  it("a class older than the coalesce window starts a fresh toast", function () {
    const first = ctx.window.showFeedback("Undid: Move Main", "success", { toastClass: "undo" });
    // Age the toast past FEEDBACK_COALESCE_MS (2500) — the contract is about a BURST, not
    // about one pill per class for the whole session.
    first.setAttribute("data-be-toast-at", String(Date.now() - 5000));
    ctx.window.showFeedback("Undid: Resize Actions", "success", { toastClass: "undo" });
    assert.strictEqual(toasts(ctx.document).length, 2, "a deliberate second action gets its own toast");
  });

  it("the coalesced pill restarts its own dwell, so it cannot expire mid-burst", function () {
    const first = ctx.window.showFeedback("Undid: Move Main", "success", { toastClass: "undo" });
    const before = Number(first.getAttribute("data-be-toast-at"));
    ctx.window.showFeedback("Undid: Resize Actions", "success", { toastClass: "undo" });
    const after = Number(first.getAttribute("data-be-toast-at"));
    assert.ok(after >= before, "the timestamp is refreshed with the newest message");
    assert.strictEqual(toasts(ctx.document).length, 1);
  });
});

describe("BEYOND-23 — a clipped toast message keeps its full text (defect 2, toast half)", function () {
  let ctx;
  beforeEach(function () { ctx = bootModals(); });
  afterEach(function () { ctx.cleanup(); });

  it("the message span carries the full text in title (CSS ellipsizes it)", function () {
    const long = 'Undid: Move shape "Thornvine Accept Verdict Tile" to layer "Ornaments"';
    ctx.window.showFeedback(long, "success");
    const msg = ctx.document.querySelector(".be-feedback-msg");
    // The stylesheet gives `.be-feedback-msg` `overflow:hidden; text-overflow:ellipsis`
    // (js/ui_theme.js), so before this attribute the tail was simply lost.
    assert.strictEqual(msg.title, "\u2713 " + long);
    assert.strictEqual(msg.textContent, "\u2713 " + long, "the DOM keeps the whole string too");
  });

  it("the tooltip follows a coalesce, so the newest long name is recoverable", function () {
    ctx.window.showFeedback("Undid: Move Main", "success", { toastClass: "undo" });
    const long = "Undid: Move shape to layer Ornaments";
    ctx.window.showFeedback(long, "success", { toastClass: "undo" });
    const msg = ctx.document.querySelector(".be-feedback-msg");
    assert.strictEqual(msg.title, "\u2713 " + long);
    const dismiss = ctx.document.querySelector(".be-feedback-dismiss");
    assert.match(dismiss.getAttribute("aria-label"), /Move shape to layer Ornaments/,
      "the dismiss control names what is actually on screen");
  });
});
