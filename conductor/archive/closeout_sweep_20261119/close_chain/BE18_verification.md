# Verification — BEYOND-18: no extension-owned activation overlay

**Status:** VERIFIED. Written 2026-11-22 as the close-chain review artifact for tracker card
`BEYOND-18` (State: In Progress; the 2026-10-31 receipts show `closed:[]` — they were PLAN-mode dry
runs refused on an illegal edge, not channel failures, so no close ever landed).
**Implementation content:** `54cda05` (boot-owned overlay module, `js/activation_overlay.js`) —
landed on this branch by `d99d16e` ("Huge Revamp (#43)").
**Integration commit for this close:** `0bfb95805a1b2405644b8816b3ca27bf24cb1916` — "test(beyond18):
re-anchor the activation-overlay contract to the revamp's boot topology, and close fleet phase 5.4
with measured evidence".
**Tested tree:** `3a3f3fbb9945722aa325c215f754b332c3de8355` (`0bfb958^{tree}`).

## The one real defect found in this card's history, and the repair

`activation_overlay_contract` check 5 anchored on the literal `await Storage.init()` inside
`js/main.js`. Upstream's boot extraction (`14403c4`, pre-fleet) moved that statement into
`js/boot.js`, so the anchored assertion stopped describing the real topology — measured at
`d99d16e`: **5 passing / 1 FAILING** ("mount must precede Storage.init() — the overlay owns the
whole transition"), i.e. the test's anchor had rotted, not the product. `0bfb958` re-anchored it to
the real topology (mount < `Boot.boot` delegation in `main.js`; inside `boot.js`
`storage.init()` < `restoreLayout()` < `announce(restoreResult)` < `dismissActivationOverlay()`),
and the suite went **6/6 green**. That is why the integration commit, not the feature commit, is
the honest landing pair for this record: it is the commit where the contract actually passes.

## Runs performed for this artifact (all on the tested tree, detached worktree at `0bfb958`)

| Run | Command | Exit | Result |
|---|---|---|---|
| `be18-unit-activation-overlay-20261122` | `npx mocha test/unit/activation_overlay_contract.test.js --timeout 200000` | **0** | **6 passing** — the overlay module is in the production injection list; mounts at boot with the contract id + state; dismissible with an exported handle; styled by the extension's own theme vocabulary; **mount precedes the boot delegation and dismissal follows restore/announce in `boot.js`**; fail-open with no `document`/`head`. |
| `be18-e2e-overlay-repro-20261122` | `npx mocha test/browser_e2e/beyond18_activation_overlay_repro.spec.js --timeout 900000` | **0** | **1 passing, 2 pending** — passing: "the production script list carries the activation-overlay module" (the legacy arm's reproduction condition is now FALSE: the module is in the list). Pending **by design**: the two host arms need a real network boot, and they are `it.skip` in the spec — recorded here rather than counted as passes. |

Honesty note: the pending arms are NOT evidence. They are named so a reader can see the e2e's
coverage is 1-of-3 executed and that the executed one is the arm that answers the card's own
reproduction condition.

## Adjudication

**Accepted.** The card's subject — "enhanced UI appears abruptly, no extension-owned activation
overlay" — is measurably absent: the module exists, is injected in production, mounts before boot
work, and is dismissed after restore; the anchor that proves the ordering was repaired in the same
history and passes. Tracker transition: `In Progress → Done / Fixed`, citing this file.
