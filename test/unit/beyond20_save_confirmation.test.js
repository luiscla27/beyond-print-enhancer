/**
 * BEYOND-20 — the settings Save must CONFIRM, with state (P-AC-1..P-AC-4).
 *
 * The sealed class (conductor/archive/e2e_goalgrounded_recert_20261101/execution/
 * minimax_control/feature_07_persistence.json, v3 CONTROL, video 1): "No visible success
 * feedback follows a Save action in the settings dialog."
 *
 * THE FAILURE THESE CASES EXIST TO PREVENT is not "no message". The pre-fix dialog DID
 * write correct words into a live region — and the finding still stood, because that node
 * is styled `.be-modal-hint be-ai-status`, i.e. typographically identical to the dialog's
 * static promises. Every case below therefore asserts the STATE (attribute + class + role
 * + aria-live) and the OUTCOME copy, never merely "some text appeared": a mutation back to
 * the bare `status.textContent = "Saved."` write turns all of them red.
 *
 * The admissibility tests are sealed in
 * conductor/tracks/beyond20_success_confirmation/deliberation/evaluation_matrix.md
 * (T1 STATE / T2 OUTCOME / T3 NO STALE STATE / T4 DURABILITY), declared before the code.
 */

"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");
const KEY = "sk-real-looking-material-0123456789abcdef";

/** Boot a jsdom window with the REAL modal shell + the dialog module (no stubs of them). */
function bootUnit({ seedKey = false, seedSettings = false } = {}) {
  const dom = new JSDOM(
    '<!DOCTYPE html><html><body><div id="app"></div></body></html>',
    { url: "https://www.dndbeyond.com/characters/1", runScripts: "dangerously", pretendToBeVisual: true },
  );
  const window = dom.window;
  const document = window.document;
  global.window = window;
  global.document = document;
  global.HTMLElement = window.HTMLElement;
  global.Element = window.Element;
  window.HTMLElement.prototype.scrollIntoView = function () {};

  const local = {};
  if (seedKey) local["be.ai.key"] = KEY;
  if (seedSettings) {
    local["be.ai"] = { provider: "anthropic", model: "claude-3-5-haiku-latest", baseUrl: "", keyPresent: seedKey };
  }
  const store = {
    get: (key) => {
      if (typeof key === "string") return Promise.resolve({ [key]: local[key] });
      return Promise.resolve(Object.assign({}, local));
    },
    set: (obj) => {
      for (const [k, v] of Object.entries(obj)) {
        if (v === undefined) delete local[k];
        else local[k] = JSON.parse(JSON.stringify(v));
      }
      return Promise.resolve();
    },
    remove: (key) => {
      delete local[key];
      return Promise.resolve();
    },
  };
  window.chrome = {
    runtime: { id: "test-extension-id", getURL: (p) => String(p) },
    storage: { local: store },
  };
  window.eval(fs.readFileSync(path.join(ROOT, "js", "modals.js"), "utf8"));
  window.eval(fs.readFileSync(path.join(ROOT, "js", "ai_settings.js"), "utf8"));

  const handle = window.AiSettings.showAiSettingsModal({});
  assert.ok(handle, "the shared modal shell is available, so the dialog opens");
  document.body.appendChild(handle.overlay);
  return { window, document, local, handle, store };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Fill the form and press Save, the way a user does. */
async function saveThrough(ctx, { provider = "openai", model = "gpt-4o-mini", key = "" } = {}) {
  const select = ctx.handle.modal.querySelector(".be-ai-provider");
  select.value = provider;
  select.dispatchEvent(new ctx.window.Event("change"));
  ctx.handle.modal.querySelector(".be-ai-model").value = model;
  if (key) ctx.handle.modal.querySelector(".be-ai-key").value = key;
  ctx.handle.modal.querySelector(".be-ai-save").click();
  await settle();
  await settle();
}

const statusOf = (ctx) => ctx.handle.modal.querySelector(".be-ai-status");

const cleanup = () => {
  delete global.window;
  delete global.document;
  delete global.HTMLElement;
  delete global.Element;
};

describe("BEYOND-20 P-AC-1 — the save confirmation carries success STATE, not just words", function () {
  afterEach(cleanup);

  it("a successful Save stamps data-be-save-state=success + the success class and announces politely", async function () {
    const ctx = bootUnit();
    await settle();
    await saveThrough(ctx, { key: KEY });

    const status = statusOf(ctx);
    assert.strictEqual(
      status.dataset.beSaveState,
      "success",
      "the confirmation carries machine-readable success state: " + JSON.stringify(status.outerHTML),
    );
    assert.ok(
      status.classList.contains("be-ai-status-success"),
      "and the class the theme rule targets: " + status.className,
    );
    assert.strictEqual(status.getAttribute("role"), "status", "a success is a status");
    assert.strictEqual(status.getAttribute("aria-live"), "polite", "…announced politely");
    assert.ok(
      !status.classList.contains("be-ai-status-error"),
      "the two states are mutually exclusive",
    );
  });

  it("the theme carries the success rule with weight and an hc-mode twin (no raw styling in the dialog)", function () {
    const css = fs.readFileSync(path.join(ROOT, "js", "ui_theme.js"), "utf8");
    // NOTE: the rule bodies interpolate `${TOKENS.x}`, so a `[^}]*` body match stops at the
    // first interpolation brace — a bounded `[\s\S]` window is what actually reads the rule.
    assert.match(
      css,
      /\.be-ai-status-success\s*\{[\s\S]{0,220}?font-weight:\s*600/,
      "the success rule sets weight",
    );
    assert.match(
      css,
      /\.be-ai-status-success\s*\{[\s\S]{0,220}?border-left:\s*3px solid/,
      "…and the mirror of the error bar, so the state is visible and not only announced",
    );
    assert.match(
      css,
      /body\.hc-mode \.be-ai-status-success\s*\{[\s\S]{0,160}?--be-hc-gold/,
      "high contrast is a second reading of the same role family, so the success ink owes an HC twin",
    );
    assert.match(css, /body\.hc-mode \.be-ai-status-error/, "…and so does the error ink");
  });
});

describe("BEYOND-20 P-AC-2 — the confirmation NAMES the outcome", function () {
  afterEach(cleanup);

  it("with a key: provider, model, and where the key went", async function () {
    const ctx = bootUnit();
    await settle();
    await saveThrough(ctx, { provider: "openai", model: "gpt-4o-mini", key: KEY });
    const text = statusOf(ctx).textContent;
    assert.match(text, /openai/, "the provider that was saved is named: " + text);
    assert.match(text, /gpt-4o-mini/, "…and the model");
    assert.match(text, /key stored in this browser only/i, "…and where the key went");
  });

  it("without a key: it says so instead of implying one was stored", async function () {
    const ctx = bootUnit();
    await settle();
    await saveThrough(ctx, { provider: "anthropic", model: "claude-3-5-haiku-latest" });
    const text = statusOf(ctx).textContent;
    assert.match(text, /anthropic/, "provider named: " + text);
    assert.match(text, /claude-3-5-haiku-latest/, "model named");
    assert.match(text, /no key stored/i, "and no key is not the same message as a stored key");
    assert.doesNotMatch(text, /key stored in this browser only/i, "the two copies never blend");
  });
});

describe("BEYOND-20 P-AC-3 — a failed Save never reads as success", function () {
  afterEach(cleanup);

  it("a rejected key write flips the confirmation to error + alert and drops the success copy", async function () {
    const ctx = bootUnit();
    await settle();
    await saveThrough(ctx, { key: KEY });
    assert.strictEqual(statusOf(ctx).dataset.beSaveState, "success", "precondition: it saved first");

    // Now make the store refuse, and save again.
    ctx.store.set = () => Promise.reject(new Error("quota"));
    await saveThrough(ctx, { provider: "anthropic", model: "claude-3-5-haiku-latest", key: KEY });

    const status = statusOf(ctx);
    assert.strictEqual(status.dataset.beSaveState, "error", "the state is error: " + status.outerHTML);
    assert.ok(status.classList.contains("be-ai-status-error"), status.className);
    assert.ok(!status.classList.contains("be-ai-status-success"), "the success class is gone");
    assert.strictEqual(status.getAttribute("role"), "alert", "a failure interrupts");
    assert.strictEqual(status.getAttribute("aria-live"), "assertive", "…assertively");
    assert.doesNotMatch(
      status.textContent,
      /Saved/,
      "no stale success copy survives the failure: " + status.textContent,
    );
    assert.match(
      ctx.handle.modal.querySelector(".be-modal-message").textContent,
      /cannot write|storage/i,
      "and the shell's error line still owns the detailed reason",
    );
  });

  it("a rejected settings write flips it the same way", async function () {
    const ctx = bootUnit();
    await settle();
    const realSet = ctx.store.set;
    ctx.store.set = (obj) =>
      Object.prototype.hasOwnProperty.call(obj, "be.ai")
        ? Promise.reject(new Error("quota"))
        : realSet(obj);
    await saveThrough(ctx, { key: KEY, model: "gpt-4o-mini" });

    const status = statusOf(ctx);
    assert.strictEqual(status.dataset.beSaveState, "error", status.outerHTML);
    assert.strictEqual(status.getAttribute("role"), "alert");
    assert.doesNotMatch(status.textContent, /Saved/);
  });
});

describe("BEYOND-20 P-AC-4 — the confirmation is durable", function () {
  afterEach(cleanup);

  it("survives the handler's own post-save re-render, and a fresh dialog opens idle", async function () {
    const ctx = bootUnit();
    await settle();
    assert.strictEqual(
      statusOf(ctx).dataset.beSaveState,
      "idle",
      "a fresh open has no confirmation to show",
    );

    await saveThrough(ctx, { key: KEY });
    // The handler's own `loadSettings().then(render)` lands here. Two extra turns prove the
    // state is not merely the last write of the same microtask batch.
    await settle();
    await settle();
    await settle();

    const status = statusOf(ctx);
    assert.strictEqual(
      status.dataset.beSaveState,
      "success",
      "the confirmation is still standing after the re-render: " + status.outerHTML,
    );
    assert.match(status.textContent, /openai/, "…and still says what was saved");

    cleanup();
    const fresh = bootUnit();
    await settle();
    assert.strictEqual(
      statusOf(fresh).dataset.beSaveState,
      "idle",
      "a later dialog does not inherit a previous dialog's confirmation",
    );
  });

  it("Remove key clears a standing success (no stale confirmation above a removed key)", async function () {
    const ctx = bootUnit();
    await settle();
    await saveThrough(ctx, { key: KEY });
    assert.strictEqual(statusOf(ctx).dataset.beSaveState, "success", "precondition");

    ctx.handle.modal.querySelector(".be-ai-remove-key").click();
    await settle();
    await settle();
    await settle();

    const status = statusOf(ctx);
    assert.strictEqual(
      status.dataset.beSaveState,
      "idle",
      "removing the key is not a save, so it must not keep a Saved line: " + status.outerHTML,
    );
    assert.match(status.textContent, /key removed/i, "it keeps its own neutral copy");
  });
});
