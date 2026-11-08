# Candidate H — vehicle for the "retry inferred not tested" gap (B-AC-4)

## The decision

`runArrange`'s retry is proven today only in jsdom (`test/unit/ai_arrange.test.js:1495`), over a
hand-built sheet, and the relay's `network` class is proven in Chromium but in a spec that never
mounts the dialog (`byok_relay.spec.js:581` says so in its own comment). Somebody has to prove the
JOIN of the two. Which vehicle?

## Options considered

**H1 — Deepen the jsdom unit test.** Cheap (the case already exists), and wrong: jsdom has no
service worker, no MV3 messaging, no CSP-proxied `fetch`. The claim "the retry reaches the provider"
is a claim about the browser's transport. The card does not complain that the logic is unread; it
complains that the behaviour was never witnessed.

**H2 — Extend `byok_relay.spec.js` in place.** That spec is scoped to the worker's three refusals and
deliberately does not boot the arrange surface. Adding a product-flow case there makes one file own
two services, and its `before` hook seeds a credential for relay probes only. Cheaper than H3 by maybe
20 lines; costs the file's stated scope.

**H3 — New spec `test/browser_e2e/ai_network_retry.spec.js`, driving the PRODUCT path (ADOPTED).**
The route a user actually takes, not a shortcut around it:

1. seed a key through the product's own store seam (`AiSettings.setApiKey` + `saveSettings`, the same
   two calls the settings dialog makes),
2. patch the SERVICE WORKER's `self.fetch` to fail the first dial with `TypeError("Failed to fetch")`
   and then forward to the real one (the technique `byok_relay.spec.js:558` already uses, and the only
   place the relay's `fetch` exists),
3. press the real panel row `#be-btn-ai-arrange` (`aiArrangePanelClick` probe exists),
4. type into `#be-ai-instruction` and press the real `Ask` (`.be-ai-ask`),
5. assert the refusal dialog `.be-ai-refusal` carries a `.be-ai-refusal-retry`,
6. click `Retry`, and assert a SECOND `BYOK_CHAT` arrived at the worker **carrying the same
   instruction** (the seeding and the capture both hang off the same patched `fetch`, so "same ask"
   is asserted on the wire, not on a spy inside the page),
7. assert the number of dials: exactly 2 — a green count for "one retry happened", and a red count if
   the surface silently re-dialled in a loop.

A VACUITY GUARD is part of the vehicle, not a nicety: the same spec must include a NEGATIVE case where
the first dial fails with a NON-retryable class and NO Retry control appears. Without it, a spec whose
injection silently stopped working would still "pass" step 5 by matching a dialog from another cause.
`byok_relay.spec.js:581`'s own history (a title claiming "retry button appears" with no assertion
under it) is the precedent for how this rots.

## Rejected rivals + cost

- **H1**: cost = a green unit case standing in for a browser claim; the card's sentence survives the
  "fix" verbatim.
- **H2**: cost = a 700-line spec whose header would have to be rewritten to describe two services, and
  a `before` hook that seeds a key for cases that do not use it. The saving is ~20 lines.
- **H3's risk, accepted and mitigated**: a browser spec can pass for the wrong reason (boot tolerance,
  a stale modal). Mitigation is the negative case + the dial count + asserting the instruction text on
  the wire, not merely that "a retry happened".
