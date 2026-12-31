/**
 * Item 16 (track product_consult_agy_20261130): the FETCH_CHARACTER_DATA gate.
 *
 * WHY THIS SUITE EXISTS
 * ---------------------
 * `js/background.js` used to pass `request.url` straight into `fetch()` from the
 * privileged MV3 worker — no sender check, no origin check. That is an open,
 * authenticated proxy: anything able to reach the listener could make the
 * extension fetch an arbitrary URL with its cookies and CORS position.
 *
 * The gate is three independent questions (identity, tab origin, target host) and
 * every one of them must be answered. This suite lifts the shipped declarations
 * out of the real worker file and drives them directly — no re-implementation.
 *
 * FALSIFIABILITY: each case names the ONE condition it removes, so deleting any
 * single check turns exactly the cases for it red instead of leaving the suite
 * green behind a blanket refusal.
 */

"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SOURCE = fs.readFileSync(
  path.join(__dirname, "..", "..", "js", "background.js"),
  "utf8",
);

const EXTENSION_ID = "test-extension-id";
const PAGE_SENDER = {
  id: EXTENSION_ID,
  tab: { url: "https://www.dndbeyond.com/characters/12345" },
};

/** Return the source text from `startMarker` up to and including the first `endMarker`. */
function sliceFrom(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notStrictEqual(start, -1, "missing declaration: " + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notStrictEqual(end, -1, "unterminated declaration: " + startMarker);
  return source.slice(start, end + endMarker.length);
}

/**
 * Lift `characterDataRefusal` and the two constants it reads out of the real worker
 * file. The whole worker cannot be evaluated in a unit sandbox (it registers a
 * dozen MV3 listeners at top level), but the slice is the shipped bytes — a renamed
 * function or a deleted check changes the slice and fails here.
 */
function loadGate() {
  const originPrefix = sliceFrom(
    SOURCE,
    'const BYOK_PAGE_ORIGIN_PREFIX = "',
    '";',
  );
  const hosts = sliceFrom(
    SOURCE,
    "const CHARACTER_DATA_ALLOWED_HOSTS = Object.freeze([",
    "]);",
  );
  const fn = sliceFrom(
    SOURCE,
    "function characterDataRefusal(sender, rawUrl) {",
    "\n}",
  );

  const slice = [originPrefix, hosts, fn, ";globalThis.__gate = characterDataRefusal;"].join("\n");
  const sandbox = { URL, chrome: { runtime: { id: EXTENSION_ID } } };
  vm.createContext(sandbox);
  vm.runInContext(slice, sandbox, { filename: "js/background.js[gate-slice]" });
  assert.strictEqual(typeof sandbox.__gate, "function");
  return sandbox.__gate;
}

describe("FETCH_CHARACTER_DATA gate (item 16, product_consult_agy_20261130)", function () {
  let gate;
  before(function () {
    gate = loadGate();
  });

  it("ALLOWS an allowlisted D&D Beyond URL from this extension's own tab", function () {
    for (const url of [
      "https://character-service.dndbeyond.com/character/v5/character/12345",
      "https://www.dndbeyond.com/characters/12345",
      "https://dndbeyond.com/characters/1",
    ]) {
      assert.strictEqual(gate(PAGE_SENDER, url), "", "must allow " + url);
    }
  });

  it("REFUSES a foreign sender", function () {
    const foreign = {
      id: "some-other-extension",
      tab: { url: "https://www.dndbeyond.com/characters/1" },
    };
    assert.strictEqual(
      gate(foreign, "https://character-service.dndbeyond.com/x"),
      "sender_identity",
    );
    assert.strictEqual(
      gate(undefined, "https://character-service.dndbeyond.com/x"),
      "sender_identity",
    );
  });

  it("REFUSES a sender tab that is not a D&D Beyond page", function () {
    const offPage = { id: EXTENSION_ID, tab: { url: "https://evil.example/" } };
    assert.strictEqual(
      gate(offPage, "https://character-service.dndbeyond.com/x"),
      "sender_origin",
    );
    assert.strictEqual(
      gate({ id: EXTENSION_ID }, "https://character-service.dndbeyond.com/x"),
      "sender_origin",
    );
  });

  it("REFUSES non-HTTPS schemes (file://, http://, javascript:, data:)", function () {
    assert.strictEqual(gate(PAGE_SENDER, "file:///C:/Windows/win.ini"), "disallowed_origin");
    assert.strictEqual(gate(PAGE_SENDER, "http://localhost:8080/x"), "disallowed_origin");
    assert.strictEqual(gate(PAGE_SENDER, "javascript:alert(1)"), "disallowed_origin");
    assert.strictEqual(gate(PAGE_SENDER, "data:text/html,<h1>x"), "disallowed_origin");
  });

  it("REFUSES a host that is not on the D&D Beyond allowlist", function () {
    assert.strictEqual(gate(PAGE_SENDER, "https://evil.example/steal"), "disallowed_origin");
    // The check is on `hostname`, so a look-alike suffix is a different host.
    assert.strictEqual(
      gate(PAGE_SENDER, "https://character-service.dndbeyond.com.evil.example/x"),
      "disallowed_origin",
    );
    assert.strictEqual(gate(PAGE_SENDER, "https://notdndbeyond.com/x"), "disallowed_origin");
  });

  it("REFUSES credentials smuggled in the URL", function () {
    assert.strictEqual(
      gate(PAGE_SENDER, "https://user:pw@character-service.dndbeyond.com/x"),
      "disallowed_origin",
    );
  });

  it("REFUSES an unparseable URL rather than passing it through", function () {
    assert.strictEqual(gate(PAGE_SENDER, ""), "disallowed_origin");
    assert.strictEqual(gate(PAGE_SENDER, undefined), "disallowed_origin");
  });

  it("is the gate the real listener calls (not a parallel implementation)", function () {
    // Reading the source is the only way to prove the listener and the tested
    // function are the same object; a fork would be two copies of a security rule.
    assert.ok(
      SOURCE.indexOf("const refusal = characterDataRefusal(sender, request.url);") !== -1,
      "the listener must route through characterDataRefusal",
    );
    assert.ok(
      !/if \(request\.type === 'FETCH_CHARACTER_DATA'\) \{\s*\n\s*fetch\(request\.url\)/.test(SOURCE),
      "the ungated fetch must be gone",
    );
  });
});
