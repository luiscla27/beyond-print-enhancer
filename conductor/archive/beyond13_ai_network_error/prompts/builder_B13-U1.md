# Builder brief — B13-U1 (BEYOND-13 / B-AC-4 BROWSER PROOF)

You are **Builder B13-U1**, an external Reasonix process spawned by Manager M-13. You implement ONE
per-AC unit. You write files. You do **NOT** run `git commit`, `git add`, `git push`, or any command
that changes git state — the Manager commits (track rule AC-7: local commits only, no pushes).

## Worktree

`C:\luiscla27\projects\dndbeyond-printenhance-beyond13` (detached HEAD at `a47f87a`, off `master_nov04`).
It is granted to you as an extra writable directory. `node_modules` is installed; chromium 1243 is
present, so browser e2e runs work here (measured by the Manager: `byok_relay.spec.js --grep "network
failure"` → 3 passing, 36 s).

## What is already shipped (do not re-implement, do not "improve")

`ac3c72f` (2026-10-26, `ux_quick_wins_20261025` Phase 2 / AC-4) shipped the retry:

- `js/ai_arrange.js:1179 runArrange` — wraps the flow; on a refusal it opens `showAiRefusal` and, when
  the user clicks Retry, re-runs `runArrange` with the SAME `instruction`, `capabilities` and
  `selectedSectionId`, then reports the RETRY's own outcome (`{retried:true, outcome}`).
- `js/ai_arrange.js:1215 showAiRefusal` — builds the dialog: `.be-ai-refusal` (the copy),
  `.be-ai-refusal-retry` (the Retry control, label `Retry` or `Retry in <n>s` when
  `retryAfterSeconds` is supplied) and `.be-ai-refusal-ok` (OK). The Retry control exists ONLY when
  `retryable === true`.
- `js/background.js` passes the worker's `retryable` / `retryAfterSeconds` through to the page.

Existing coverage (do not duplicate it): `test/unit/ai_arrange.test.js:1495` proves the dialog in
jsdom; `test/browser_e2e/byok_relay.spec.js` proves the relay's `network` class in Chromium but its own
comment (line 581) records that it does NOT mount the refusal dialog.

## Your unit — B-AC-4 BROWSER PROOF

**Deliverable 1 — `test/browser_e2e/ai_network_retry.spec.js`** (new file), proving in a real Chromium
page against the real extension that:

1. **B-AC-4a** a transport failure reaches the user as the refusal dialog: `.be-ai-refusal` is present
   after the ask fails, and no preview was applied (assert the flow's `applies`/`saves` counters, or
   the equivalent product seams, are ZERO — a refusal must change nothing).
2. **B-AC-4b** `.be-ai-refusal-retry` is present for the retryable `network` class, exactly ONE of them.
3. **B-AC-4c** pressing it produces a SECOND dial that reaches the provider **carrying the same
   instruction** — assert on the REQUEST BODY the worker actually sent (capture it in the patched
   worker `fetch`), not on a page-side spy.
4. **B-AC-4d** the total dial count is exactly 2 (one failure + one retry) — a green count for "one
   retry happened", a red count for a silent retry loop.
5. **Vacancy guard (required):** a NEGATIVE case where the first dial fails with a NON-retryable class
   and NO `.be-ai-refusal-retry` appears. Without this, a spec whose injection silently stopped
   working would still pass items 1–4 against a dialog from another cause.

**Deliverable 2 — `package.json`**: one script `"test:e2e:ainetwork"` =
`mocha test/browser_e2e/ai_network_retry.spec.js --timeout 900000`, next to the other `test:e2e:*`
entries. One line, no reordering of unrelated keys.

**Deliverable 3 — `conductor/tracks/beyond13_ai_network_error/builder_reports/B13-U1.md`**: your report —
the commands you ran, their exit codes and their exact counts, the selectors you used, anything you
found that the brief got wrong, and anything you deliberately did NOT assert (with the reason).

## How to drive it (measured techniques already in the repo — reuse, do not reinvent)

- Harness: `const { launchExtensionContext, bootPage, serviceWorker } = require("./_helpers.js");`
  and `const { contentCall } = require("./_helpers/inject.js");` — copy the setup block from
  `test/browser_e2e/byok_arrange_roundtrip.spec.js` (it seeds a key through `AiSettings` and drives the
  arrange surface) and the worker-fetch injection from `test/browser_e2e/byok_relay.spec.js:558`
  (`serviceWorker(ctx).evaluate(...)` is the ONLY place the relay's `fetch` exists; MV3 CSP forbids
  rebuilding a probe from source at call time).
- Product path (the point of the unit — a shortcut around it voids the proof): press the real panel row
  via the existing probe `contentCall(ctx, "aiArrangePanelClick", [])` → type into `#be-ai-instruction`
  → click `.be-ai-ask` → wait for `.be-ai-refusal` → click `.be-ai-refusal-retry`.
- Existing probes you may extend (`test/browser_e2e/_helpers/inject.js`): `aiArrangeProbe`
  (`actions: start/async_start/answer/await/clear/seed/unseed/settings`, and its `count()` already
  reports `refusalText`, `dialogs`, `applies`, `saves`), `aiArrangePanelRead`, `aiArrangePanelClick`,
  `byokRelayProbe`. Adding a probe (e.g. one that types the instruction and presses Ask, and/or reads
  whether `.be-ai-refusal-retry` exists and how many) is expected and in scope; keep the changed
  export list consistent with the file's own conventions.
- **ONE spec file per mocha process.** Batching two browser specs in one process breaks after
  `page.reload()` (measured twice in this repo). Do not add a second spec file.
- The page is a LIVE `dndbeyond.com` character sheet: boot tolerance exists, but a `READY_SELECTOR`
  timeout under CPU contention is a HOST failure, not a product failure — say so in your report rather
  than weakening an assertion to make it pass.

## Product code: only if a REAL defect blocks the proof

If — and only if — the product path cannot produce the behaviour because of a genuine defect (e.g. the
Retry control never renders, or the retry dials a DIFFERENT instruction), fix it minimally in
`js/ai_arrange.js` (or wherever the defect is) and state in `B13-U1.md`: the file:line, the failing
observation that justified the change, and the before/after behaviour. Do NOT refactor, do NOT change
copy, do NOT add a production message type for test convenience.

## Required self-verification (paste exact commands + counts into your report)

```
npx eslint test/browser_e2e/ai_network_retry.spec.js
npx mocha test/browser_e2e/ai_network_retry.spec.js --timeout 900000 --reporter spec
```

Both must be green. If a case is flaky, fix the case (a poll/`waitFor`), never the assertion.

## Done means

Spec green from a cold start (delete nothing; just re-run it), the npm script present, the report
written, and NO git commands run. Your final answer to the Manager must state: the exact commands, the
passing/failing counts, and whether you touched `js/`.
