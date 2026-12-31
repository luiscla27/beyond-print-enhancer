/**
 * Browser E2E — track `beyond13_ai_network_error` (BEYOND-13), unit B13-U2:
 * **B-AC-2's COUNTDOWN leg** — `Retry in <n>s`, for the class that is the ONLY one carrying
 * the hint, driven through the real panel in a real Chromium page.
 *
 * WHAT THIS FILE EXISTS TO FALSIFY
 * --------------------------------
 * The bare `Retry` label is browser-proven by `test/browser_e2e/ai_network_retry.spec.js`
 * (B13-U1) on the `network` class — which carries no `Retry-After`, so it can never say
 * `Retry in <n>s`. The countdown form was covered ONLY by `test/unit/ai_arrange.test.js:1578`,
 * which hands the dialog a hand-built
 * `{ok:false, errorClass:"rate_limit", retryable:true, retryAfterSeconds:17}`. The REAL relay
 * did not produce that shape (measured 2026-11-08, this unit):
 *
 *   1. `js/ai_layout.js`'s `parseResponse` passed `retryable: false` for a 429 — so
 *      `js/ai_arrange.js:1230`'s `if (retryable && onRetry)` never rendered a Retry control at
 *      all for the one class whose whole point is "come back when the window opens", while the
 *      consumer's own comment (`js/ai_arrange.js:1173`) calls `rate_limit` a class "where a
 *      second dial can succeed".
 *   2. Even with the flag fixed, the hint was dropped one step earlier: the worker hands
 *      `parseResponse` a REAL `Response.headers` — a `Headers` instance, whose entries live on
 *      the prototype, so `readRetryAfter`'s `Object.keys(headers)` scan was EMPTY and
 *      `retryAfterSeconds` came back `undefined`. The label could only ever be the bare `Retry`
 *      even though the provider said `Retry-After: 17`.
 *
 * Both are assertions about the WIRE, so neither can be settled in jsdom: this file injects a
 * `429` carrying a real `retry-after: 17` header into the worker's own `self.fetch`,
 * `serviceWorker.evaluate` being the only scope where that binding exists (MV3's CSP forbids
 * rebuilding the probe from source), and reads the label off the LIVE dialog.
 *
 * THE CASES
 * ---------
 *   * **B-AC-2 (countdown)** — a 429 + `retry-after: 17` reaches the user as the refusal for the
 *     `rate_limit` class, and says it with EXACTLY ONE `.be-ai-refusal-retry`, labelled
 *     `Retry in 17s`. Pressing it produces a SECOND provider dial (count exactly 2), carrying the
 *     SAME instruction — asserted on the REQUEST BODY the worker assembled, not a page spy.
 *   * **CONTROL (no hint, same class)** — the SAME 429 without the header must say the bare
 *     `Retry`. Without this, "Retry in 17s" would also pass on a product that hard-coded the
 *     countdown, i.e. the label would not be proven to be DERIVED from the wire.
 *   * **VACANCY GUARD (required)** — a 401 (`auth`) never offers Retry at all. Without it, an
 *     injection that silently stopped working could hand the cases above a dialog from another
 *     cause (`border_target_required` is one keystroke away — see the note on the Border design
 *     switch below), and the file would still be green.
 *
 * WHY THE BORDER SWITCH IS TURNED OFF: the prompt opens with Border design ON, and with no
 * targeted section the flow refuses LOCALLY (`js/ai_arrange.js:757`, `border_target_required`)
 * before it ever dials — a dialog from a different cause. Every case below clears that switch
 * through the dialog's OWN control (`#be-ai-cap-border`), exactly as the unit suite does, and
 * additionally pins the dialog's SENTENCE to the flow's own copy table for the class its injection
 * produced (`AI_ARRANGE_ERROR_COPY[class]` — the dialog shows the CLASS's sentence, not the
 * provider's text; measured here), so a frame can never be attributed to the wrong cause.
 *
 * ZERO REAL NETWORK: the stub lives in the worker's global scope, records every provider dial's
 * URL/body/headers and answers from a per-dial PLAN; anything that is not a provider dial is
 * handed to the REAL `fetch` (the worker has a second call site, `FETCH_CHARACTER_DATA`,
 * `js/background.js:297`) and counted separately. It is restored in `after()`.
 *
 * ONE SPEC FILE PER MOCHA PROCESS: batching two browser specs after `page.reload()` breaks in this
 * repo (measured twice), so this file is self-contained and ran by its own npm script.
 *
 * Run: npm run test:e2e:ainetretryafter
 */

"use strict";

const assert = require("assert");
const { launchExtensionContext, bootPage } = require("./_helpers.js");
const { contentCall } = require("./_helpers/inject.js");

/** A key with a recognisable shape, so a leak anywhere in a captured body would be findable. */
const KEY = "sk-probe-material-0123456789abcdef";
/** The origin the seeded config makes the worker dial (`js/ai_layout.js`'s OpenAI adapter). */
const PROVIDER_ORIGIN = "https://api.openai.com";
/** The instruction every case asks for. Short, and distinctive enough to grep out of a body. */
const INSTRUCTION = "stack the combat sections in one column";
/** The hint the provider sends on a 429 — `readRetryAfter` turns it into the countdown's `n`. */
const RETRY_AFTER = 17;
/**
 * The 429's own message, in the provider's body. NOTE (measured, B13-U2): the dialog does NOT show
 * this sentence — `runArrange` opens the refusal with `AI_ARRANGE_ERROR_COPY[outcome.code]`, and
 * `arrangeWithAi`'s transport outcome carries the CLASS, not the provider's text
 * (`js/ai_arrange.js:813`). So the assertions compare the rendered sentence against the flow's own
 * copy table (`copy.rate_limit` / `copy.auth`), never against this string; it stays here because it
 * is what a real provider sends and a capture of the body makes the injection legible.
 */
const RATE_MESSAGE = "slow down";
/** The second dial's answer (a 500, i.e. `provider_unavailable`): a DIFFERENT class, which is what
 *  lets a case prove which dial is on screen after the Retry. */
const SECOND_MESSAGE = "upstream unavailable";

describe("B-AC-2 — the `Retry in <n>s` countdown, in a real Chromium page (B13-U2)", function () {
  this.timeout(900000);

  let ctx;
  let page;

  function worker() {
    const w =
      ctx.serviceWorkers().find((x) => x.url().includes("background.js")) || ctx.serviceWorkers()[0];
    assert.ok(w, "the extension has no service worker to stub");
    return w;
  }

  before(async function () {
    ctx = await launchExtensionContext();
    page = await bootPage(ctx);
  });

  after(async function () {
    await restoreFetch().catch(() => {});
    await contentCall(ctx, "aiArrangeProbe", [{ action: "clear" }]).catch(() => {});
    await contentCall(ctx, "aiArrangeProbe", [{ action: "unseed" }]).catch(() => {});
    if (ctx) await ctx.close().catch(() => {});
  });

  afterEach(async function () {
    // A failed case must not hand the next one a half-open dialog: `clear` closes through the
    // shell's own ✕ and then removes what is left, the same order the arrange suite uses.
    await contentCall(ctx, "aiArrangeProbe", [{ action: "clear" }]).catch(() => {});
    await contentCall(ctx, "aiArrangeProbe", [{ action: "unseed" }]).catch(() => {});
  });

  // -------------------------------------------------------------------------------------------
  // The worker-side injection — the ONLY place `fetch` exists for the relay.
  // -------------------------------------------------------------------------------------------

  /**
   * Replace the worker's `fetch` with a stub driven by `plan`, one entry per PROVIDER dial:
   * `{error}` = a thrown TypeError, `{status, body, headers}` = a real `Response`. `headers` is a
   * plain map the stub puts on the `Response` — which is the WHOLE POINT of this unit: the
   * product reads `Retry-After` off a real `Headers` instance, so a stub that fabricated a plain
   * object would test a shape the worker never sees (the defect the jsdom suite carried).
   *
   * The plan is read OFF the probe object at call time, never closed over (the arrange suite
   * measured what the closed-over version does: every later case re-ran against case 1's answer).
   * `installed` is asserted by the caller — a stub that silently never took would read as "the
   * flow never dialled" while the real provider was reached.
   */
  async function installFetchStub(plan) {
    const out = await worker().evaluate(
      async ({ steps, origin }) => {
        if (!self.__b13u2Probe) {
          self.__b13u2Probe = { calls: [], passed: 0, real: self.fetch, stub: null, plan: null, origin: "" };
        }
        const P = self.__b13u2Probe;
        P.origin = String(origin);
        if (self.fetch !== P.stub) {
          P.stub = function stubbedFetch(url, init) {
            const href = String(url);
            if (href.indexOf(P.origin) !== 0) {
              // Not a provider dial: hand it to the REAL binding untouched (see the header note
              // about `FETCH_CHARACTER_DATA`). Counted so a report can say so.
              P.passed += 1;
              return P.real.call(self, url, init);
            }
            const i = P.calls.length;
            P.calls.push({
              url: href,
              method: (init && init.method) || "",
              body: typeof (init && init.body) === "string" ? init.body : "",
            });
            const step = P.plan[Math.min(i, P.plan.length - 1)] || {};
            if (step.error) return Promise.reject(new TypeError(String(step.error)));
            const headers = Object.assign(
              { "content-type": "application/json" },
              step.headers || {},
            );
            return Promise.resolve(
              new Response(step.body === undefined ? "" : String(step.body), {
                status: typeof step.status === "number" ? step.status : 200,
                headers,
              }),
            );
          };
          self.fetch = P.stub;
        }
        P.plan = steps;
        P.calls.length = 0;
        P.passed = 0;
        return { installed: self.fetch === P.stub && self.fetch !== P.real };
      },
      { steps: plan, origin: PROVIDER_ORIGIN },
    );
    assert.strictEqual(
      out.installed,
      true,
      "the worker's fetch was not replaced — the injection is a no-op",
    );
    return out;
  }

  /** Every PROVIDER dial the stub saw, in order, with the body the worker assembled. */
  async function dials() {
    return worker().evaluate(() =>
      JSON.parse(
        JSON.stringify({
          calls: (self.__b13u2Probe || {}).calls || [],
          passed: (self.__b13u2Probe || {}).passed || 0,
        }),
      ),
    );
  }

  async function restoreFetch() {
    return worker().evaluate(() => {
      if (self.__b13u2Probe && self.__b13u2Probe.real) {
        self.fetch = self.__b13u2Probe.real;
        delete self.__b13u2Probe;
      }
      return { restored: !self.__b13u2Probe };
    });
  }

  // -------------------------------------------------------------------------------------------
  // The product path — the panel row, its prompt, and the dialog that follows.
  // -------------------------------------------------------------------------------------------

  /** Poll an async predicate. Never a fixed sleep — a dialog is an event, not a duration. */
  async function pollUntil(predicate, { timeout = 20000, interval = 150 } = {}) {
    const t0 = Date.now();
    let last = null;
    do {
      last = await predicate();
      if (last) return last;
      await page.waitForTimeout(interval);
    } while (Date.now() - t0 < timeout);
    return null;
  }

  /**
   * Press the REAL panel row and wait for the prompt it opens.
   *
   * The row is disabled until a key exists (O-2), and the enable happens on an event
   * (`be-ai-key-changed`) whose listener re-reads the store asynchronously — so a case that clicks
   * immediately after seeding is racing the product's own refresh, and a real browser does not fire
   * a click on a disabled button. Hence the poll, not a sleep.
   */
  async function openPrompt() {
    const enabled = await pollUntil(
      async () => {
        const s = await contentCall(ctx, "aiArrangePanelRead", []);
        return s.rowExists && s.disabled === false ? s : null;
      },
      { timeout: 20000 },
    );
    assert.ok(
      enabled,
      "the AI Arrange row never became enabled after a key was stored — the event does not reach the panel: " +
        JSON.stringify(await contentCall(ctx, "aiArrangePanelRead", [])),
    );
    const clicked = await contentCall(ctx, "aiArrangePanelClick", []);
    assert.strictEqual(clicked.ok, true, "the panel row could not be pressed: " + JSON.stringify(clicked));
    assert.strictEqual(
      clicked.promptOpen,
      true,
      "pressing the row opened no #be-ai-instruction prompt: " + JSON.stringify(clicked),
    );
    return clicked;
  }

  /**
   * Drive the product route to a refusal: clean slate → worker stub → a key through the module's
   * own writer → the panel row → the dialog's field and Ask control → the refusal dialog.
   *
   * `undoRead` is taken BEFORE the ask so "a refusal changed nothing" is a comparison against the
   * live record, not a fresh read of a sheet that was never touched.
   */
  async function driveToRefusal({ plan, instruction = INSTRUCTION }) {
    await contentCall(ctx, "aiArrangeProbe", [{ action: "clear" }]);
    await contentCall(ctx, "undoClear", []);
    const before = await contentCall(ctx, "undoRead", []);
    assert.ok(before.state, "the live layout must be readable: " + JSON.stringify(before));

    await installFetchStub(plan);
    // Through `setApiKey`/`saveSettings`, never a hand-built store record: the row's enabled state
    // and the flow's own second gate both read the credential store.
    const seeded = await contentCall(ctx, "aiArrangeProbe", [{ action: "seed", key: KEY }]);
    assert.strictEqual(
      seeded.hasKey,
      true,
      "no key in the store — the row would stay disabled: " + JSON.stringify(seeded),
    );

    await openPrompt();
    const asked = await contentCall(ctx, "aiArrangeProbe", [
      { action: "ask", instruction, border: false },
    ]);
    assert.strictEqual(asked.ok, true, "the prompt could not be answered: " + JSON.stringify(asked));
    assert.strictEqual(
      asked.instruction,
      instruction,
      "the field did not take the instruction: " + JSON.stringify(asked),
    );
    assert.strictEqual(
      asked.border,
      false,
      "the Border design switch was not cleared, so the flow may refuse locally instead of dialling",
    );

    const refusal = await contentCall(ctx, "aiArrangeProbe", [{ action: "refusal", timeoutMs: 60000 }]);
    const after = await contentCall(ctx, "undoRead", []);
    return { before, after, asked, refusal, seeded };
  }

  /** The whole 429 wire shape a provider sends when it wants the client to wait. */
  const rateLimited = (headers) => ({
    status: 429,
    headers,
    body: JSON.stringify({ error: { message: RATE_MESSAGE } }),
  });

  // -------------------------------------------------------------------------------------------
  // B-AC-2 — the countdown label, from the wire, in the browser
  // -------------------------------------------------------------------------------------------

  it("B-AC-2: a 429 carrying `Retry-After: 17` offers exactly ONE Retry, labelled `Retry in 17s`, and pressing it dials again", async function () {
    const r = await driveToRefusal({
      plan: [
        rateLimited({ "retry-after": String(RETRY_AFTER) }),
        { status: 500, body: JSON.stringify({ error: { message: SECOND_MESSAGE } }) },
      ],
    });
    const copy = r.refusal.errorCopy;
    assert.ok(copy && copy.rate_limit, "the flow's copy table is not on the page: " + JSON.stringify(r.refusal.errorCopy));

    // THE DIALOG, named by the class the injection produced: the rendered sentence must be the
    // flow's own copy for `rate_limit`, so this frame cannot be a dialog from another cause — a
    // local `border_target_required` refusal says something else entirely.
    assert.strictEqual(
      r.refusal.refusalCount,
      1,
      "no refusal dialog after a 429: " + JSON.stringify(r.refusal),
    );
    assert.strictEqual(
      r.refusal.refusalText,
      copy.rate_limit,
      "the dialog's sentence is not the RATE_LIMIT class's (so it came from another cause): " +
        r.refusal.refusalText,
    );

    // B-AC-2, first half: EXACTLY ONE Retry control. Zero is the defect this unit was dispatched
    // for (the relay marked a 429 non-retryable); more than one means the actions row was appended
    // twice, which no count of "a retry button exists" would catch.
    assert.strictEqual(
      r.refusal.retryCount,
      1,
      "a rate-limited refusal must offer EXACTLY one Retry control, got " +
        r.refusal.retryCount +
        " (zero means the worker's `retryable` flag never arrived for a 429)",
    );
    // B-AC-2, second half: the LABEL is the countdown, and its `n` is the header the provider sent.
    assert.strictEqual(
      r.refusal.retryLabel,
      `Retry in ${RETRY_AFTER}s`,
      "the retry-after hint did not reach the label (a bare `Retry` means the hint was dropped on " +
        "the way in — a real `Response.headers` is a `Headers` instance, not a plain object): " +
        JSON.stringify(r.refusal.retryLabel),
    );
    assert.strictEqual(r.refusal.okCount, 1, "the refusal dialog must still offer its OK control: " + r.refusal.okCount);
    assert.strictEqual(r.refusal.applies, 0, "the refusal applied something before the Retry was even pressed");
    assert.strictEqual(r.refusal.saves, 0, "the refusal saved something before the Retry was even pressed");
    assert.strictEqual(r.after.depth, r.before.depth, "a refused request pushed an undo entry");

    // The first dial really was the injected 429 (one dial, one failure — the transport's).
    const first = await dials();
    assert.strictEqual(first.calls.length, 1, "one ask dialled " + first.calls.length + " times");
    assert.ok(
      first.calls[0].url.indexOf(PROVIDER_ORIGIN) === 0,
      "the dial went somewhere else: " + first.calls[0].url,
    );

    // …and the countdown's control WORKS: pressing it produces the second dial.
    const pressed = await contentCall(ctx, "aiArrangeProbe", [{ action: "retry" }]);
    assert.strictEqual(pressed.ok, true, "the Retry control could not be pressed: " + JSON.stringify(pressed));
    assert.strictEqual(
      pressed.label,
      `Retry in ${RETRY_AFTER}s`,
      "the pressed control is not the countdown control: " + JSON.stringify(pressed.label),
    );

    const second = await pollUntil(
      async () => {
        const d = await dials();
        return d.calls.length >= 2 ? d : null;
      },
      { timeout: 30000 },
    );
    assert.ok(second, "the Retry never dialled the provider — the button ran nothing");

    // The surface reports the RETRY's own outcome: the SECOND dial's class (`provider_unavailable`,
    // a different sentence from the 429's), which is what proves the frame belongs to the retry.
    const again = await contentCall(ctx, "aiArrangeProbe", [
      { action: "refusal", expect: copy.provider_unavailable, timeoutMs: 60000 },
    ]);
    assert.strictEqual(again.refusalCount, 1, "the retry produced no second dialog: " + JSON.stringify(again));
    assert.strictEqual(
      again.refusalText,
      copy.provider_unavailable,
      "the dialog after the retry is not the retry's own outcome: " + again.refusalText,
    );

    // The retry asked the SAME question — asserted on the BODY the worker assembled.
    const seen = await dials();
    assert.strictEqual(
      seen.calls.length,
      2,
      "expected exactly two provider dials (one failure + one retry), got " +
        seen.calls.length +
        ": " +
        JSON.stringify(seen.calls.map((c) => c.url)),
    );
    const [firstDial, retryDial] = seen.calls;
    assert.strictEqual(retryDial.url, firstDial.url, "the retry dialled a different endpoint: " + retryDial.url);
    const firstBody = JSON.parse(firstDial.body);
    const retryBody = JSON.parse(retryDial.body);
    const userTurns = (body) => body.messages.filter((m) => m && m.role === "user").map((m) => m.content);
    assert.deepStrictEqual(
      userTurns(retryBody),
      [INSTRUCTION],
      "the retry's body does not carry the same instruction: " + JSON.stringify(userTurns(retryBody)),
    );
    assert.deepStrictEqual(
      retryBody.messages,
      firstBody.messages,
      "the retry asked a DIFFERENT question from the first dial (the messages differ)",
    );
  });

  // -------------------------------------------------------------------------------------------
  // CONTROL — the countdown is DERIVED from the header, not hard-coded
  // -------------------------------------------------------------------------------------------

  it("CONTROL: the SAME 429 WITHOUT a `Retry-After` header offers a bare `Retry`", async function () {
    // Without this case, a product that always rendered `Retry in 17s` would satisfy the criterion
    // above, and "labelled `Retry in <n>s` when the worker supplies `retryAfterSeconds`" would not
    // be measured at all. Same class, same route, one header missing.
    const r = await driveToRefusal({
      plan: [
        { status: 429, body: JSON.stringify({ error: { message: RATE_MESSAGE } }) },
        { status: 500, body: JSON.stringify({ error: { message: SECOND_MESSAGE } }) },
      ],
    });

    const copy = r.refusal.errorCopy;
    assert.ok(copy && copy.rate_limit, "the flow's copy table is not on the page: " + JSON.stringify(r.refusal.errorCopy));
    assert.strictEqual(
      r.refusal.refusalText,
      copy.rate_limit,
      "the control's dialog is not the RATE_LIMIT class's (so the frame is from another cause): " +
        r.refusal.refusalText,
    );
    assert.strictEqual(
      r.refusal.retryCount,
      1,
      "a 429 with no hint must still offer ONE Retry (it is retryable; only the label differs): " +
        r.refusal.retryCount,
    );
    assert.strictEqual(
      r.refusal.retryLabel,
      "Retry",
      "no `Retry-After` was sent, so the label must be bare — a countdown here means the label is " +
        "not derived from the wire: " +
        JSON.stringify(r.refusal.retryLabel),
    );
    const seen = await dials();
    assert.strictEqual(seen.calls.length, 1, "the control case dialled " + seen.calls.length + " times");
  });

  // -------------------------------------------------------------------------------------------
  // VACANCY GUARD — a class a second dial cannot fix offers no Retry at all
  // -------------------------------------------------------------------------------------------

  it("vacancy guard: a NON-retryable class (401 `auth`) shows the refusal with NO Retry control", async function () {
    // A 401 from the provider is `auth` (`js/ai_layout.js`'s `parseResponse`), which `fail()` marks
    // NOT retryable — so this case exercises the OTHER branch of the same dialog function, on the
    // same product route, and proves the Retry control is conditional rather than always rendered
    // (a 429-only suite cannot tell "conditional" from "always").
    const r = await driveToRefusal({
      plan: [{ status: 401, body: JSON.stringify({ error: { message: "Incorrect API key provided" } }) }],
    });
    const copy = r.refusal.errorCopy;

    assert.ok(copy && copy.auth, "the flow's copy table is not on the page: " + JSON.stringify(r.refusal.errorCopy));
    assert.strictEqual(
      r.refusal.refusalCount,
      1,
      "the non-retryable failure did not reach the dialog either: " + JSON.stringify(r.refusal),
    );
    assert.strictEqual(
      r.refusal.refusalText,
      copy.auth,
      "the dialog is not the AUTH class's sentence — so this frame cannot vouch for the " +
        "injection: " +
        r.refusal.refusalText,
    );
    assert.strictEqual(
      r.refusal.retryCount,
      0,
      "a NON-retryable refusal offered Retry — a button that cannot help is worse than none: " +
        r.refusal.retryLabel,
    );
    assert.strictEqual(r.refusal.okCount, 1, "the refusal dialog must still offer its OK control: " + r.refusal.okCount);
    const seen = await dials();
    assert.strictEqual(seen.calls.length, 1, "the negative case dialled " + seen.calls.length + " times");
  });
});
