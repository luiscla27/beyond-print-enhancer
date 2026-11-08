/**
 * Browser E2E — track `beyond13_ai_network_error` (BEYOND-13), unit B13-U1:
 * **B-AC-4's BROWSER PROOF** — the refusal dialog and its Retry, driven through the real panel.
 *
 * WHAT WAS ALREADY PROVEN, AND WHY IT IS NOT THIS
 * -----------------------------------------------
 * `ac3c72f` (ux_quick_wins_20261025 Phase 2 / AC-4) shipped the retry, and two suites cover parts
 * of it:
 *   * `test/unit/ai_arrange.test.js:1495` proves the dialog in JSDOM, calling
 *     `showAiArrangeSurface()` directly with a stubbed `chrome.runtime.sendMessage`;
 *   * `test/browser_e2e/byok_relay.spec.js:558` proves the relay's `network` class in Chromium but
 *     says so itself (line 581): it does NOT mount the refusal dialog.
 *
 * Neither can make THIS claim, and the gap is not cosmetic:
 *  1. **The route.** The user reaches the flow through `js/controls.js`'s AI Arrange ROW, which
 *     opens the prompt; the unit suite starts at `showAiArrangeSurface()`, one step past the row.
 *     A row that is left disabled, a prompt with no Ask control, a wiring change in `js/controls.js`
 *     — all of them leave the unit suite green and this dialog unreachable. Every case below
 *     presses the real row (`aiArrangePanelClick`), types into the dialog's own field, and presses
 *     the dialog's own Ask control.
 *  2. **The scope.** "A transport failure reaches the user as the dialog" is a claim about the
 *     WHOLE path: content world → `chrome.runtime.sendMessage` → MV3 worker → `fetch` →
 *     `parseResponse` → the page again. The unit suite stubs `sendMessage` at the boundary, so it
 *     cannot see whether the worker's `retryable` flag survives the message hop at all
 *     (`js/background.js:590-625` is the only place it can be dropped). Here the failure is
 *     injected in the WORKER's own `self.fetch` — `serviceWorker(ctx).evaluate(...)` is the only
 *     scope where that binding exists, and MV3's CSP forbids rebuilding the probe at call time —
 *     and the flag is observed where it is USED: `.be-ai-refusal-retry` in the page's DOM.
 *
 * THE FOUR CRITERIA, AND THE GUARD THAT MAKES THEM FALSIFIABLE
 * -----------------------------------------------------------
 *   * **B-AC-4a** — a transport failure reaches the user as `.be-ai-refusal`, and NOTHING changed:
 *     the flow's `applies`/`saves` counters are zero, no preview opened, no ghost survived, and
 *     the undo stack has no new entry (a refusal that quietly writes is the failure this asserts).
 *   * **B-AC-4b** — `.be-ai-refusal-retry` exists for the retryable `network` class, exactly ONE of
 *     them, labelled `Retry` (no `retryAfterSeconds` is on this class's wire, so a bare label is
 *     the correct rendering — a countdown would mean the hint leaked from another class).
 *   * **B-AC-4c** — pressing it produces a SECOND dial that reaches the provider carrying the SAME
 *     instruction. The assertion is on the REQUEST BODY the worker actually sent, captured in the
 *     patched worker `fetch` — not on a page-side spy, which would pass even if the retry dialled
 *     a differently-worded question.
 *   * **B-AC-4d** — the provider sees EXACTLY TWO dials: one failure, one retry. Three is a
 *     silent retry loop; one means the button did nothing.
 *   * **VACANCY GUARD (required, and the reason this file is not satisfiable by accident)** — a
 *     NON-retryable class (`auth`) must produce the refusal dialog with NO Retry control. Without
 *     this, an injection that silently stopped working would still hand cases 1-4 a dialog — from
 *     another cause entirely (`border_target_required` is one keystroke away: the prompt opens
 *     with Border design ON, and `js/ai_arrange.js:757` refuses before the network when no section
 *     is targeted). Every positive case additionally pins the DIALOG'S SENTENCE to the flow's own
 *     copy table for the class it injected, which is what ties the frame to the injection.
 *
 * ZERO REAL NETWORK. The stub lives in the worker's global scope (Playwright's `page.route` covers
 * page requests, not service-worker fetches), records every provider dial's URL and body, answers
 * from a per-dial PLAN, and hands anything that is not a provider dial to the REAL `fetch` — the
 * worker has a second call site (`FETCH_CHARACTER_DATA`, `js/background.js:297`) and counting that
 * as a dial would make the exactly-two claim depend on the host page's own traffic. It is restored
 * in `after()`, so a leaked stub cannot make a later spec in the same run a fiction.
 *
 * ONE SPEC FILE PER MOCHA PROCESS: batching two browser specs after `page.reload()` breaks in this
 * repo (measured twice), so this file is self-contained and is run by its own npm script.
 *
 * Run: npm run test:e2e:ainetwork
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
/** What the injected transport failure says. `parseResponse` types a TypeError as `network`. */
const NETWORK_MESSAGE = "Network error injected (B13-U1)";

describe("B-AC-4 — the refusal dialog and its Retry, in a real Chromium page (B13-U1)", function () {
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
   * Replace the worker's `fetch` with a stub driven by `plan`, one entry per PROVIDER dial
   * (`{error}` = a thrown TypeError, `{status, body}` = a Response). The last entry repeats, so a
   * plan of one step is "always this failure".
   *
   * The plan is read OFF the probe object at call time, never closed over: the arrange suite
   * measured what the closed-over version does (its first draft installed the stub once and every
   * later case re-ran against case 1's answer). `installed` is asserted by the caller — a stub that
   * silently never took would read as "the flow never dialled" while the real provider was reached.
   */
  async function installFetchStub(plan) {
    const out = await worker().evaluate(async ({ steps, origin }) => {
      if (!self.__b13Probe) {
        self.__b13Probe = { calls: [], passed: 0, real: self.fetch, stub: null, plan: null, origin: "" };
      }
      const P = self.__b13Probe;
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
          return Promise.resolve(
            new Response(step.body === undefined ? "" : String(step.body), {
              status: typeof step.status === "number" ? step.status : 200,
              headers: { "content-type": "application/json" },
            }),
          );
        };
        self.fetch = P.stub;
      }
      P.plan = steps;
      P.calls.length = 0;
      P.passed = 0;
      return { installed: self.fetch === P.stub && self.fetch !== P.real };
    }, { steps: plan, origin: PROVIDER_ORIGIN });
    assert.strictEqual(out.installed, true, "the worker's fetch was not replaced — the injection is a no-op");
    return out;
  }

  /** Every PROVIDER dial the stub saw, in order, with the body the worker assembled. */
  async function dials() {
    return worker().evaluate(() =>
      JSON.parse(
        JSON.stringify({
          calls: (self.__b13Probe || {}).calls || [],
          passed: (self.__b13Probe || {}).passed || 0,
        }),
      ),
    );
  }

  async function restoreFetch() {
    return worker().evaluate(() => {
      if (self.__b13Probe && self.__b13Probe.real) {
        self.fetch = self.__b13Probe.real;
        delete self.__b13Probe;
      }
      return { restored: !self.__b13Probe };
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
    const enabled = await pollUntil(async () => {
      const s = await contentCall(ctx, "aiArrangePanelRead", []);
      return s.rowExists && s.disabled === false ? s : null;
    }, { timeout: 20000 });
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
    assert.strictEqual(seeded.hasKey, true, "no key in the store — the row would stay disabled: " + JSON.stringify(seeded));

    await openPrompt();
    const asked = await contentCall(ctx, "aiArrangeProbe", [
      { action: "ask", instruction, border: false },
    ]);
    assert.strictEqual(asked.ok, true, "the prompt could not be answered: " + JSON.stringify(asked));
    assert.strictEqual(asked.instruction, instruction, "the field did not take the instruction: " + JSON.stringify(asked));

    const refusal = await contentCall(ctx, "aiArrangeProbe", [{ action: "refusal", timeoutMs: 60000 }]);
    const after = await contentCall(ctx, "undoRead", []);
    return { before, after, asked, refusal, seeded };
  }

  // -------------------------------------------------------------------------------------------
  // B-AC-4a — the transport failure reaches the user as the dialog, and changes nothing
  // -------------------------------------------------------------------------------------------

  it("B-AC-4a: a transport failure reaches the user as the refusal dialog, and changes nothing", async function () {
    const r = await driveToRefusal({ plan: [{ error: NETWORK_MESSAGE }] });
    const copy = r.refusal.errorCopy;
    assert.ok(copy && copy.network, "the flow's copy table is not on the page: " + JSON.stringify(r.refusal.errorCopy));

    // THE DIALOG, named by the class that was injected — not merely "an overlay appeared".
    assert.strictEqual(
      r.refusal.refusalCount,
      1,
      "no refusal dialog after a transport failure: " + JSON.stringify(r.refusal),
    );
    assert.strictEqual(
      r.refusal.refusalText,
      copy.network,
      "the dialog's sentence is not the NETWORK class's (so it came from another cause): " + r.refusal.refusalText,
    );
    assert.strictEqual(r.refusal.dialogs, 1, "the refusal is not the only dialog on screen: " + r.refusal.dialogs);

    // …and NOTHING CHANGED. The counters are the flow's own spies (`window.applyLayout` and
    // `window.handleSaveBrowser`, wrapped not replaced), so this is the product's behaviour.
    assert.strictEqual(r.refusal.applies, 0, "a refused request applied a layout: " + r.refusal.applies);
    assert.strictEqual(r.refusal.saves, 0, "a refused request saved: " + r.refusal.saves);
    assert.strictEqual(r.refusal.previewOpen, false, "a transport failure reached the preview");
    assert.strictEqual(r.refusal.ghosts, 0, "a transport failure left ghost nodes on the sheet");
    assert.strictEqual(r.after.depth, r.before.depth, "a refused request pushed an undo entry");
    assert.strictEqual(r.after.state, r.before.state, "a refused request changed the LIVE layout");

    // One ask, one dial: the failure is the transport's, and it never retried on its own.
    const seen = await dials();
    assert.strictEqual(seen.calls.length, 1, "one ask dialled " + seen.calls.length + " times");
    assert.ok(seen.calls[0].url.indexOf(PROVIDER_ORIGIN) === 0, "the dial went somewhere else: " + seen.calls[0].url);
    assert.ok(seen.calls[0].body.indexOf(INSTRUCTION) !== -1, "the dial did not carry the instruction: " + seen.calls[0].body.slice(0, 200));
  });

  // -------------------------------------------------------------------------------------------
  // B-AC-4b — exactly ONE Retry, for the retryable class
  // -------------------------------------------------------------------------------------------

  it("B-AC-4b: the retryable network refusal offers exactly ONE Retry control", async function () {
    const r = await driveToRefusal({ plan: [{ error: NETWORK_MESSAGE }] });
    assert.strictEqual(r.refusal.refusalCount, 1, "no refusal dialog to read: " + JSON.stringify(r.refusal));
    assert.strictEqual(
      r.refusal.retryCount,
      1,
      "a retryable network failure must offer EXACTLY one Retry control, got " +
        r.refusal.retryCount +
        " (a missing one means the worker's `retryable` flag did not survive the message hop; " +
        "more than one means the actions row was appended twice)",
    );
    assert.strictEqual(
      r.refusal.retryLabel,
      "Retry",
      "the `network` class carries no `retryAfterSeconds`, so the label must be bare: " +
        JSON.stringify(r.refusal.retryLabel),
    );
    assert.strictEqual(r.refusal.okCount, 1, "the refusal dialog must still offer its OK control: " + r.refusal.okCount);
    assert.strictEqual(r.refusal.applies, 0, "the refusal applied something before the Retry was even pressed");
  });

  // -------------------------------------------------------------------------------------------
  // B-AC-4c + B-AC-4d — the retry dials again, with the SAME instruction, and not a third time
  // -------------------------------------------------------------------------------------------

  it("B-AC-4c/4d: pressing Retry dials the provider a SECOND time with the same instruction, and the count stops at two", async function () {
    // Dial 1 fails at the transport; dial 2 answers 500, i.e. `provider_unavailable` — a RETRYABLE
    // class with a DIFFERENT sentence. That is deliberate: it makes the second dialog's copy prove
    // which dial is on screen, so "the retry's own outcome is what the surface reports" is measured
    // rather than assumed, and it leaves a Retry control on screen so the settle check below has a
    // loop-shaped thing that could misbehave and does not.
    const r = await driveToRefusal({
      plan: [
        { error: NETWORK_MESSAGE },
        { status: 500, body: JSON.stringify({ error: { message: "upstream unavailable" } }) },
      ],
    });
    const copy = r.refusal.errorCopy;
    assert.strictEqual(r.refusal.retryCount, 1, "no Retry control to press: " + JSON.stringify(r.refusal));

    const pressed = await contentCall(ctx, "aiArrangeProbe", [{ action: "retry" }]);
    assert.strictEqual(pressed.ok, true, "the Retry control could not be pressed: " + JSON.stringify(pressed));
    assert.strictEqual(pressed.label, "Retry", "the pressed control is not the Retry control: " + JSON.stringify(pressed.label));

    // THE SECOND DIAL, observed on the worker's own `fetch`.
    const second = await pollUntil(async () => {
      const d = await dials();
      return d.calls.length >= 2 ? d : null;
    }, { timeout: 30000 });
    assert.ok(second, "the Retry never dialled the provider — the button ran nothing");

    // The surface reports the RETRY's outcome: a second dialog, carrying the 500 class's sentence.
    const again = await contentCall(ctx, "aiArrangeProbe", [
      { action: "refusal", expect: copy.provider_unavailable, timeoutMs: 60000 },
    ]);
    assert.strictEqual(
      again.refusalCount,
      1,
      "the retry produced no second dialog: " + JSON.stringify(again),
    );
    assert.strictEqual(
      again.refusalText,
      copy.provider_unavailable,
      "the dialog after the retry is not the retry's own outcome: " + again.refusalText,
    );
    assert.strictEqual(again.applies, 0, "the retried request applied something despite failing");
    assert.strictEqual(again.saves, 0, "the retried request saved despite failing");

    // B-AC-4c: the SAME INSTRUCTION, asserted on the REQUEST BODY the worker sent. `messages` is
    // the whole question (system prompt + instruction + the section table the prompt was built
    // from), so comparing it rules out a retry that reached the provider with a re-worded request.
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
    assert.strictEqual(retryDial.method, firstDial.method, "the retry used a different method: " + retryDial.method);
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

    // B-AC-4d, second half: a green count for "one retry happened" must not also be a green count
    // for "it kept retrying". The dialog that is on screen OFFERS Retry, so a silent loop had
    // something to press — and after it settles there are still exactly two dials.
    assert.strictEqual(again.retryCount, 1, "the 500 class is retryable, so its dialog offers Retry too: " + again.retryCount);
    await page.waitForTimeout(3000);
    const settled = await dials();
    assert.strictEqual(
      settled.calls.length,
      2,
      "the dial count changed while the refusal sat on screen with a Retry available — that is a retry loop: " +
        settled.calls.length,
    );
  });

  // -------------------------------------------------------------------------------------------
  // VACANCY GUARD — no injection, no dialog from THIS cause; no retryable class, no Retry
  // -------------------------------------------------------------------------------------------

  it("vacancy guard: a NON-retryable class shows the refusal with NO Retry control", async function () {
    // A 401 from the provider is `auth` (`js/ai_layout.js:1249`), which `fail()` marks NOT
    // retryable — so this case exercises the other branch of the SAME dialog function, on the same
    // product route, and proves the Retry control is conditional rather than always rendered.
    const r = await driveToRefusal({
      plan: [{ status: 401, body: JSON.stringify({ error: { message: "Incorrect API key provided" } }) }],
    });
    const copy = r.refusal.errorCopy;

    assert.strictEqual(
      r.refusal.refusalCount,
      1,
      "the non-retryable failure did not reach the dialog either: " + JSON.stringify(r.refusal),
    );
    assert.strictEqual(
      r.refusal.refusalText,
      copy.auth,
      "the dialog is not the AUTH class's sentence — so this frame cannot vouch for the injection: " +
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
