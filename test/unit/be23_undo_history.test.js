/**
 * BEYOND-23 — undo stack DEPTH and HISTORY (track beyond23_undo_stack, plan step 2.1/2.2).
 *
 * The card's three defect classes are one information-design class, and this suite measures the
 * two halves of it that live in the panel:
 *
 *   1. "The undo stack is zero-deep after reload: NOT-VISIBLE — no undo depth or post-reload
 *      undo interaction is shown."   -> the Undo row carries a depth badge, and the Undo History
 *      row's surface states the depth AND the reload truth instead of rendering an empty box.
 *   2. "Some long undo labels are clipped, for example shape names ending in ellipses."
 *      -> the surface lists the UNCLAMPED label (the panel control's own copy is clamped to
 *      UNDO_LABEL_MAX by measurement, so the full name needs a second surface), and every row
 *      keeps its full text in `title` so a future CSS change cannot lose it again.
 *
 * The third class (stacked undo/redo toasts) is asserted separately, in
 * `test/unit/be23_toast_coalesce.test.js`, because it is a different module's rule.
 *
 * Deliberation verdicts measured here: B (the surface), A-as-folded-into-B (the badge),
 * E (full-name tooltips). C (persisting the stack) was REJECTED — so the depth at a fresh boot
 * is 0 and the surface is required to SAY why, which is what case 4 asserts.
 */
"use strict";

const assert = require("assert");
const { boot } = require("./encapsulation_debt/debt_harness.js");

/** A bare wrapped sheet: enough for createControls() and the modal primitive. */
function bootPanel() {
  const ctx = boot('<!DOCTYPE html><html><body><div id="print-layout-wrapper"></div></body></html>');
  ctx.window.createControls();
  return ctx;
}

/** Push a record whose `before` is a minimal layout (the stack only needs it to be truthy). */
function push(win, label, index) {
  return win.pushUndo({ sections: {}, marker: index }, label, "drag");
}

const LONG_LABEL = 'Move shape "Thornvine Accept Verdict Tile" to layer "Ornaments"';

describe("BEYOND-23 — undo depth is visible in the panel (defect 1)", function () {
  let ctx;
  beforeEach(function () { ctx = bootPanel(); });
  afterEach(function () { ctx.cleanup(); });

  it("a fresh panel shows NO badge and a 'nothing to undo' tooltip (byte-identical to before)", function () {
    const btn = ctx.document.getElementById("be-btn-undo");
    assert.strictEqual(btn.disabled, true);
    assert.strictEqual(btn.querySelector(".be-ctl-count"), null, "no badge at depth 0");
    assert.match(btn.title, /Nothing to undo/);
  });

  it("every push raises a visible depth badge that the label span does NOT absorb", function () {
    const btn = ctx.document.getElementById("be-btn-undo");
    push(ctx.window, "Move Main", 1);
    push(ctx.window, "Resize Actions", 2);
    push(ctx.window, "Toggle compact mode", 3);
    assert.strictEqual(ctx.window.undoDepth(), 3);
    const badge = btn.querySelector(".be-ctl-count");
    assert.ok(badge, "the Undo row carries a .be-ctl-count badge");
    assert.strictEqual(badge.textContent, "3");
    // The badge is a SIBLING of the label span: the label's own truncation budget
    // (UNDO_LABEL_MAX, measured at 205px) must not shrink because a count appeared.
    assert.notStrictEqual(badge.parentElement, btn.querySelector(".be-ctl-label"));
    assert.strictEqual(badge.getAttribute("aria-hidden"), "true");
    // ...and the count is in the accessible NAME, where a screen reader will say it.
    assert.match(btn.getAttribute("aria-label"), /3 steps available/);
    assert.match(btn.title, /3 steps available/);
    // The history row names the same depth and the NEXT label, from the same projection.
    const hist = ctx.document.getElementById("be-btn-undo-history");
    assert.ok(hist, "the panel exposes an Undo History row");
    assert.match(hist.title, /3 undoable steps/);
    assert.match(hist.title, /next: Toggle compact mode/);
  });

  it("a POP drops the badge in step (a stale count is worse than none)", async function () {
    const btn = ctx.document.getElementById("be-btn-undo");
    push(ctx.window, "Move Main", 1);
    push(ctx.window, "Resize Actions", 2);
    assert.strictEqual(btn.querySelector(".be-ctl-count").textContent, "2");
    // The harness has no real layout applicator; the pop-and-notify contract is what is
    // under test here, not the restore itself.
    ctx.window.applyLayout = async () => {};
    const res = await ctx.window.applyUndo();
    assert.strictEqual(res.ok, true);
    assert.strictEqual(ctx.window.undoDepth(), 1);
    assert.strictEqual(btn.querySelector(".be-ctl-count").textContent, "1");
    const hist = ctx.document.getElementById("be-btn-undo-history");
    assert.match(hist.title, /1 undoable step from this session/);
  });

  it("draining the stack removes the badge entirely (no '0' left behind)", function () {
    const btn = ctx.document.getElementById("be-btn-undo");
    push(ctx.window, "Move Main", 1);
    assert.ok(btn.querySelector(".be-ctl-count"));
    ctx.window.clearUndoStack();
    assert.strictEqual(btn.querySelector(".be-ctl-count"), null, "the badge is removed, not zeroed");
    assert.strictEqual(btn.disabled, true);
    assert.match(ctx.document.getElementById("be-btn-undo-history").title, /starts fresh each reload/);
  });
});

describe("BEYOND-23 — undoHistory() is a projection, not the records (design, not decoration)", function () {
  let ctx;
  beforeEach(function () { ctx = bootPanel(); });
  afterEach(function () { ctx.cleanup(); });

  it("returns newest-first, and carries NO layout payload", function () {
    push(ctx.window, "first", 1);
    push(ctx.window, "second", 2);
    const rows = ctx.window.undoHistory();
    assert.strictEqual(rows.length, 2);
    // `Array.from`: the projection is created inside the jsdom realm, so a cross-realm
    // deepStrictEqual compares different Array prototypes. The ORDER is what matters.
    assert.strictEqual(Array.from(rows, (r) => r.label).join(" > "), "second > first");
    for (const row of rows) {
      assert.ok(!("before" in row), "the projection must not hand out a live layout");
      assert.strictEqual(typeof row.at, "number");
      assert.strictEqual(row.class, "drag");
    }
  });

  it("is a COPY: a caller cannot reorder or drain the stack through it", function () {
    push(ctx.window, "only", 1);
    const rows = ctx.window.undoHistory();
    rows.length = 0;
    assert.strictEqual(ctx.window.undoDepth(), 1, "the stack is untouched by a caller mutating the projection");
  });
});

describe("BEYOND-23 — the history surface lists FULL labels and states the reload truth (defects 1 + 2)", function () {
  let ctx;
  beforeEach(function () { ctx = bootPanel(); });
  afterEach(function () { ctx.cleanup(); });

  it("renders one row per entry, newest first, with the UNCLAMPED label", function () {
    push(ctx.window, "Move Main", 1);
    push(ctx.window, LONG_LABEL, 2);
    const handle = ctx.window.showUndoHistory();
    assert.ok(handle, "the surface opened");
    const modal = ctx.document.querySelector(".be-modal");
    assert.ok(modal, "the shared modal shell is used (not a hand-rolled popover)");
    assert.match(modal.querySelector("h3").textContent, /Undo history/);
    const rows = Array.from(modal.querySelectorAll(".be-restore-row"));
    assert.strictEqual(rows.length, 2, "one row per undoable step");
    const first = rows[0].querySelector(".be-restore-what");
    assert.strictEqual(first.textContent, "Undo: " + LONG_LABEL);
    // THE POINT: the panel control's copy of this label is clamped at 24 chars, so the full
    // string must exist here. Assert it is genuinely longer than the clamp.
    assert.ok(first.textContent.length > 24, "the label is not clamped on this surface");
    // ...and it survives a future stylesheet clipping the row: full text in the tooltip.
    assert.strictEqual(first.title, "Undo: " + LONG_LABEL);
    assert.strictEqual(rows[1].querySelector(".be-restore-what").textContent, "Undo: Move Main");
    assert.strictEqual(rows[0].querySelector(".be-restore-when").textContent, "next");
    // The header states the depth, so the count is readable in the surface too.
    const status = modal.querySelector(".be-restore-status");
    assert.match(status.textContent, /2 steps available/);
    assert.match(status.textContent, /newest first/);
  });

  it("at depth 0 it says WHY the history is empty and where the older states live", function () {
    ctx.window.clearUndoStack();
    ctx.window.showUndoHistory();
    const modal = ctx.document.querySelector(".be-modal");
    const status = modal.querySelector(".be-restore-status");
    // The judge's finding was that a zero-deep stack was simply not visible. An honest
    // sentence — not an empty list — is what closes it.
    assert.match(status.textContent, /starts fresh each time the page loads/i);
    assert.match(status.textContent, /Restore backup/i);
    assert.strictEqual(modal.querySelectorAll(".be-restore-row").length, 0, "no fabricated rows");
  });

  it("degrades to one feedback sentence when the modal primitive is absent", function () {
    push(ctx.window, "Move Main", 1);
    const seen = [];
    ctx.window.showFeedback = (msg, type) => seen.push([msg, type]);
    const realModals = ctx.window.Modals;
    ctx.window.Modals = undefined;
    try {
      const handle = ctx.window.showUndoHistory();
      assert.strictEqual(handle, null);
    } finally {
      ctx.window.Modals = realModals;
    }
    assert.strictEqual(seen.length, 1, "the depth is still reported");
    assert.match(seen[0][0], /1 step available/);
    assert.strictEqual(seen[0][1], "info");
  });
});
