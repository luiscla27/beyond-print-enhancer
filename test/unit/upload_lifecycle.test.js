/**
 * BEYOND-25 — "upload lifecycle states not demonstrated (file-selection,
 * placed, cancel-after-upload)" (track `beyond25_upload_lifecycle`).
 *
 * The card's finding was about EXHIBITION, not behaviour: a shape could be
 * uploaded and cancelled, but nothing in the UI ever said which of the three
 * states the flow was in. So every case here asserts a STATE, not a side effect
 * — `data-upload-state` on the announced status region while the modal is open,
 * and `window.ShapePicker.uploadLifecycle()` for `placed`, which happens in the
 * same click that removes the overlay (deliberation F1).
 *
 * The machine's transition TABLE is asserted as data first (deliberation A2),
 * then every edge is driven through the product's own handlers, and the refusal
 * cases go through `uploadLifecycle.transition` — the machine's own function,
 * not a copy of it — so "a shape is placed only from `uploaded`" is a measured
 * claim rather than a reading of the table.
 */
const assert = require("assert");
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");

const read = (f) => fs.readFileSync(path.resolve(__dirname, "../../js", f), "utf8");

/** tiny 1x1 transparent PNG base64 */
const TINY_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Poll until `predicate()` is true (jsdom microtask/IO settling). */
async function waitFor(predicate, what, ms = 1500) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (predicate()) return;
    await sleep(10);
  }
  assert.fail("timed out waiting for " + what);
}

describe("BEYOND-25 upload lifecycle states (file-selection / placed / cancel-after-upload)", function () {
  let window, document;
  let library, mirror, refreshCount, createdShapes;

  beforeEach(function () {
    library = []; // the custom_shapes store
    mirror = []; // layout.customShapes (the second record uploadFromFile writes)
    refreshCount = 0;
    createdShapes = [];
    const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
      url: "http://localhost",
      runScripts: "dangerously",
    });
    window = dom.window;
    document = window.document;
    global.window = window;
    global.document = document;
    global.HTMLElement = window.HTMLElement;
    window.chrome = { runtime: { getURL: (p) => `chrome-extension://mock/${p}` } };
    window.__DDB_TEST_MODE__ = true;
    window.PeDom = () => ({
      getLayerManager: () => ({
        activeLayerId: "shapes-default",
        refreshUI: () => {
          refreshCount++;
        },
        getActiveLayerContainer: () => ({ element: document.body }),
      }),
    });
    window.showFeedback = (msg, type) => {
      window.__lastToast = { msg, type };
    };
    window.createShape = (assetPath) => {
      createdShapes.push(assetPath);
      const w = document.createElement("div");
      w.className = "be-shape-wrapper";
      return w;
    };
    const order = [
      "dom/element_wrapper.js",
      "dom/dom_manager.js",
      "context_menu.js",
      "asset_catalog.js",
      "print_styles.js",
      "section_utils.js",
      "modals.js",
      "shape_picker.js",
    ];
    order.forEach((f) => window.eval(read(f)));
    // Stubs re-asserted AFTER module eval (shape_picker resolves them lazily).
    window.__DDBStorage = {
      getCustomShapes: async () => library.slice(),
      saveCustomShape: async (s) => {
        library.push(s);
      },
      // The seam this change adds — the discard path's library half.
      deleteCustomShape: async (id) => {
        const before = library.length;
        library = library.filter((s) => s.id !== id);
        return library.length !== before;
      },
      loadLayout: async () => ({ version: "1.5.0", customShapes: mirror.slice() }),
      saveLayout: async (_id, l) => {
        mirror = (l.customShapes || []).slice();
      },
    };
    window.ImageProcessor = {
      processImage: async (f) => `data:image/png;base64,${TINY_B64}:${f.name}`,
    };
  });

  const machine = () => window.ShapePicker.uploadLifecycle();
  const statusNode = () =>
    document.querySelector(".be-modal-overlay .be-upload-status");
  const uploadBtn = () =>
    Array.from(document.querySelectorAll(".be-modal-overlay button")).find(
      (x) => x.textContent.trim() === "Upload from disk",
    );
  const cancelUploadBtn = () =>
    document.querySelector('.be-modal-overlay [data-upload-action="cancel-upload"]');

  function makeFile(name) {
    return new window.File([new Uint8Array([1, 2, 3])], name, { type: "image/png" });
  }

  /**
   * Open the picker on the Custom tab. Returns `{ promise }` — the modal's own
   * promise, which settles only when the picker CLOSES. Returning it directly
   * from this async helper would await the close (and hang), so it is handed
   * back wrapped.
   */
  async function openCustomTab() {
    const promise = window.ShapePicker.showShapePickerModal(); // add mode
    const overlay = document.querySelector(".be-modal-overlay");
    const custom = Array.from(overlay.querySelectorAll(".be-modal-tab")).find(
      (t) => t.textContent === "Custom",
    );
    custom.click();
    await sleep(60);
    return { promise };
  }

  /** Click Upload from disk; resolves once the test-hook input exists. */
  async function startUpload() {
    uploadBtn().click();
    await waitFor(() => window.__lastUploadInput, "the test-hook file input");
    return window.__lastUploadInput;
  }

  function chooseFile(input, name) {
    Object.defineProperty(input, "files", {
      value: [makeFile(name)],
      configurable: true,
    });
    input.dispatchEvent(new window.Event("change", { bubbles: true }));
  }

  it("the card's three states are named 1:1 in the shipped transition table, with no dangling edge", function () {
    const STATES = window.ShapePicker.uploadLifecycle.STATES;
    const EDGES = window.ShapePicker.uploadLifecycle.EDGES;
    // file-selection, placed, cancel-after-upload — the card's own words.
    ["selecting", "placed", "cancelled"].forEach((s) =>
      assert.ok(STATES.includes(s), `${s} is a state: ${STATES}`),
    );
    assert.strictEqual(STATES.length, 7, "seven states: " + STATES.join(","));
    assert.deepStrictEqual(
      // Array.from: the machine lives in the jsdom realm, so its own Array
      // prototype is not assert's (a realm-crossing artifact, not a value
      // difference).
      Array.from(Object.keys(EDGES)).sort(),
      Array.from(STATES).sort(),
      "every state declares its edges",
    );
    for (const [from, targets] of Object.entries(EDGES)) {
      for (const to of targets) {
        assert.ok(STATES.includes(to), `${from} → ${to} targets a real state`);
        assert.notStrictEqual(from, to, `${from} declares no self-edge`);
      }
    }
    // The two refusals the card cares about, stated as data.
    assert.ok(!EDGES.placed.includes("processing"), "placed is terminal for one upload");
    assert.ok(!EDGES.cancelled.includes("placed"), "a discarded upload cannot be placed");
    assert.ok(!EDGES.idle.includes("placed"), "nothing is placed from idle");
  });

  it("exhibits idle → selecting → processing → uploaded in the announced status region", async function () {
    const { promise } = await openCustomTab();
    // 1. idle is VISIBLE at open: an announced status node, not a dead button.
    const node = statusNode();
    assert.ok(node, "an upload status region exists in the Custom upload panel");
    assert.strictEqual(node.getAttribute("role"), "status");
    assert.strictEqual(node.getAttribute("aria-live"), "polite");
    assert.strictEqual(node.getAttribute("data-upload-state"), "idle");
    assert.ok(node.textContent.trim().length > 0, "idle carries user-facing copy");

    // 2. the click that opens the file dialog is the `selecting` state — the
    //    state the card names that had NO representation before this change.
    const input = await startUpload();
    assert.strictEqual(statusNode().getAttribute("data-upload-state"), "selecting");
    assert.strictEqual(machine().state, "selecting");
    assert.match(statusNode().textContent, /Choosing a file/);

    // 3. hold the pipeline open so `processing` is observable, not just crossed.
    let release;
    window.ImageProcessor.processImage = () =>
      new Promise((res) => {
        release = res;
      });
    chooseFile(input, "lifecycle-stages.png");
    await waitFor(
      () => machine().state === "processing",
      "the processing state while the pipeline is pending",
    );
    assert.strictEqual(statusNode().getAttribute("data-upload-state"), "processing");
    assert.match(statusNode().textContent, /Uploading/);

    release(`data:image/png;base64,${TINY_B64}`);
    await waitFor(() => machine().state === "uploaded", "the uploaded state");
    const uploaded = statusNode();
    assert.strictEqual(uploaded.getAttribute("data-upload-state"), "uploaded");
    assert.match(uploaded.textContent, /Uploaded .*lifecycle-stages/);
    // the affordance for the third state is armed only here
    assert.notStrictEqual(cancelUploadBtn().style.display, "none");
    assert.strictEqual(cancelUploadBtn().disabled, false);
    // and the three states are on the record, in order
    assert.deepStrictEqual(
      Array.from(machine().history, (h) => h.state),
      ["selecting", "processing", "uploaded"],
    );
    delete window.__lastToast;
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    assert.strictEqual(await promise, null);
  });

  it("exhibits `placed` AFTER the modal is gone (the snapshot getter is the vehicle)", async function () {
    const { promise } = await openCustomTab();
    const input = await startUpload();
    chooseFile(input, "placed-shape.png");
    await waitFor(() => machine().state === "uploaded", "the uploaded state");

    const ok = document.querySelector(".be-modal-overlay .be-modal-ok");
    assert.strictEqual(ok.disabled, false, "OK is armed by the upload preselect");
    ok.click();
    const resolved = await promise;

    // The overlay left the DOM in the same click — this is why the DOM alone
    // cannot witness `placed` (deliberation F1/F2).
    assert.strictEqual(document.querySelector(".be-modal-overlay"), null);
    const snap = machine();
    assert.strictEqual(snap.state, "placed");
    assert.strictEqual(snap.reason, "ok-placed");
    assert.strictEqual(snap.staged, null, "the staged shape was consumed");
    assert.strictEqual(snap.lastUpload.name, "placed-shape");
    assert.ok(resolved.assetPath.includes(TINY_B64), "OK resolved the uploaded data");
    assert.deepStrictEqual(
      Array.from(snap.history, (h) => h.state),
      ["selecting", "processing", "uploaded", "placed"],
      "the whole lifecycle is on the record",
    );
  });

  it("cancel-after-upload discards the staged shape from the library AND the layout mirror", async function () {
    const { promise } = await openCustomTab();
    const input = await startUpload();
    chooseFile(input, "cancel-me.png");
    await waitFor(() => machine().state === "uploaded", "the uploaded state");

    // Measured BEFORE the discard: both records the upload wrote.
    const libraryBefore = library.length;
    const mirrorBefore = mirror.length;
    const refreshBefore = refreshCount;
    assert.strictEqual(libraryBefore, 1, "library holds the upload");
    assert.strictEqual(mirrorBefore, 1, "layout mirror holds the upload");

    cancelUploadBtn().click();
    await waitFor(() => machine().state === "cancelled", "the cancelled state");

    // Measured AFTER — the claim is the difference, not an assertion of intent.
    assert.strictEqual(library.length, libraryBefore - 1, "library row removed");
    assert.strictEqual(mirror.length, mirrorBefore - 1, "layout mirror row removed");
    assert.strictEqual(refreshCount, refreshBefore + 1, "layer panel refreshed once");
    const snap = machine();
    assert.strictEqual(snap.state, "cancelled");
    assert.strictEqual(snap.reason, "discard");
    assert.strictEqual(snap.staged, null);
    assert.match(statusNode().textContent, /removed from your custom shapes/);
    // the selection reverted to the pre-upload anchor: nothing is selected, OK
    // is disabled again, and NO shape reached the sheet
    assert.strictEqual(
      document.querySelector(".be-modal-overlay .be-border-option.selected"),
      null,
      "selection reverted to the anchor",
    );
    assert.strictEqual(
      document.querySelector(".be-modal-overlay .be-modal-ok").disabled,
      true,
      "OK disabled again — a discarded upload cannot be placed",
    );
    assert.strictEqual(createdShapes.length, 0, "nothing placed on the sheet");
    // the affordance disarms itself in the cancelled state
    assert.strictEqual(cancelUploadBtn().style.display, "none");
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    await promise;
  });

  it("the picker's own Cancel stays library-only (cancel is not destructive)", async function () {
    const { promise } = await openCustomTab();
    const input = await startUpload();
    chooseFile(input, "library-only.png");
    await waitFor(() => machine().state === "uploaded", "the uploaded state");
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    assert.strictEqual(await promise, null);
    assert.strictEqual(library.length, 1, "modal Cancel keeps the library row");
    assert.strictEqual(mirror.length, 1, "modal Cancel keeps the layout mirror");
    assert.strictEqual(createdShapes.length, 0, "nothing placed on the sheet");
    // The staged state survives the close; the NEXT session resets it.
    assert.strictEqual(machine().state, "uploaded");
    await openCustomTab();
    assert.strictEqual(machine().state, "idle", "a new picker session starts idle");
    assert.strictEqual(machine().reason, "modal-open");
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    await sleep(20);
  });

  it("refuses the illegal edges through the shipped transition function", async function () {
    await openCustomTab();
    const seam = window.ShapePicker.uploadLifecycle;
    // idle → placed: nothing is staged, so a placement is not representable.
    assert.strictEqual(seam.transition("placed", "probe"), "idle");
    let snap = machine();
    assert.strictEqual(snap.state, "idle", "state unchanged by a refused edge");
    assert.strictEqual(snap.rejected, 1, "the refusal is counted");
    assert.strictEqual(snap.lastRejected.from, "idle");
    assert.strictEqual(snap.lastRejected.to, "placed");
    assert.strictEqual(snap.lastRejected.why, "illegal-edge");
    // unknown states are refused too, and do not poison the machine.
    assert.strictEqual(seam.transition("teleported", "probe"), "idle");
    assert.strictEqual(machine().rejected, 2);
    assert.strictEqual(machine().lastRejected.why, "unknown-state");
    // cancelled → placed: place-after-discard is the edge the card forbids.
    assert.strictEqual(seam.transition("selecting", "probe"), "selecting");
    assert.strictEqual(seam.transition("processing", "probe"), "processing");
    assert.strictEqual(seam.transition("uploaded", "probe"), "uploaded");
    assert.strictEqual(seam.transition("cancelled", "probe"), "cancelled");
    const seqAtCancel = machine().sequence;
    assert.strictEqual(seam.transition("placed", "probe"), "cancelled");
    assert.strictEqual(machine().sequence, seqAtCancel, "no transition was recorded");
    // re-entering the CURRENT state is a no-op, never a history row.
    seam.transition("cancelled", "again");
    assert.strictEqual(machine().sequence, seqAtCancel);
    const frozen = machine();
    assert.ok(Object.isFrozen(frozen), "the snapshot is immutable");
    // Assigning to a frozen property is a silent no-op in sloppy mode, so the
    // claim is the VALUE, not the exception.
    frozen.state = "placed";
    frozen.history.length = 0;
    assert.strictEqual(frozen.state, "cancelled", "a caller cannot write through the snapshot");
    assert.strictEqual(machine().state, "cancelled", "the machine itself is unchanged");
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
  });

  it("exhibits `error` when the pipeline fails, and never reaches `uploaded`", async function () {
    const { promise } = await openCustomTab();
    window.ImageProcessor.processImage = async () => {
      throw new Error("decode failed");
    };
    const input = await startUpload();
    chooseFile(input, "broken.png");
    const b = Array.from(document.querySelectorAll(".be-modal-overlay button")).find(
      (x) => x.textContent.trim() === "Upload from disk",
    );
    assert.ok(b);
    await waitFor(() => machine().state === "error", "the error state");
    const snap = machine();
    assert.strictEqual(snap.state, "error");
    assert.strictEqual(snap.reason, "pipeline-failed");
    assert.strictEqual(snap.error, "decode failed");
    assert.ok(
      snap.history.every((h) => h.state !== "uploaded"),
      "a failed pipeline never reports uploaded",
    );
    assert.strictEqual(statusNode().getAttribute("data-upload-state"), "error");
    assert.strictEqual(library.length, 0, "nothing persisted");
    assert.strictEqual(createdShapes.length, 0, "nothing placed");
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    await promise;
  });

  it("exhibits a dismissed file dialog as idle and a declined compression as cancelled", async function () {
    // (a) dismissed dialog: the pipeline never starts, so the machine returns to
    //     idle rather than inventing a cancel of something that never existed.
    let { promise } = await openCustomTab();
    await startUpload();
    assert.strictEqual(machine().state, "selecting");
    window.dispatchEvent(new window.Event("focus")); // returning from the dialog
    await waitFor(() => machine().state === "idle", "idle after a dismissed dialog");
    assert.strictEqual(machine().reason, "dialog-dismissed");
    assert.strictEqual(library.length, 0, "nothing persisted by a dismissal");
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    await promise;

    // (b) declined compression: a real cancel, recorded with its own reason so
    //     the cancel-after-upload count stays meaningful.
    promise = (await openCustomTab()).promise;
    window.ImageProcessor.processImage = async () => {
      throw new Error("User cancelled compression");
    };
    const input = await startUpload();
    chooseFile(input, "declined.png");
    await waitFor(() => machine().state === "cancelled", "cancelled after a decline");
    assert.strictEqual(machine().reason, "compression-cancelled");
    assert.strictEqual(library.length, 0, "nothing persisted by a decline");
    assert.strictEqual(mirror.length, 0);
    document.querySelector(".be-modal-overlay .be-modal-cancel").click();
    await promise;
  });
});
