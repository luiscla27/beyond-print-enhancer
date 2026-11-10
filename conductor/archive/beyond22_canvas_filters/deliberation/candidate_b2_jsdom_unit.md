# candidate_b2 — jsdom unit assertions

**Mechanism:** extend `test/unit/encapsulation_debt/controls_panel.test.js` (which already boots the
panel in jsdom and already carries a "canvas filters band" section, including a Reset Filters case)
with the six affordances.

**What it is genuinely good at:** it is fast (milliseconds), it has no browser dependency, and it can
address the product's closures directly — a jsdom boot can stub `Storage.saveFilter` and observe the
exact call list, which is how the existing Reset Filters case proves the four writes happen.

**Why it is inadmissible as THE witness:**
1. The card's complaint is that the surface was never **shown**. jsdom has no layout engine: every
   rect is `0 × 0`, `getComputedStyle` returns the inline declarations only, and no screenshot exists.
   A jsdom case can say "the node exists and the handler ran"; it cannot say "a user can see it".
2. The measured defect is partly a *render* disagreement (`grayscale(100%)` on `documentElement`
   after a dismiss). jsdom would have to be told which styles to recompute; a stylesheet-less engine
   cannot falsify the claim.
3. `jsdom` boots do not run `chrome.storage`; the store half would be a stub asserting against a stub.

**Its role here:** kept, and used — a focused unit case is added for the falsy-zero rule because it
pins the *rule* (`0` is a value) cheaply and runs in every `npm test`, while the browser spec pins the
*witness*. Two instruments, two jobs.
