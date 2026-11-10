# Builder brief — B13-U2 (BEYOND-13 / B-AC-2 countdown leg)

You are **Builder B13-U2**, an external Reasonix process spawned by Manager M-13 by way of the handoff at
`conductor/tracks/beyond13_ai_network_error/prompts/handoff_B13-U2_20261108T174641Z.md` (read it first).
You implement ONE per-AC unit. You write files. You do **NOT** run any `git` command — the Manager
commits (track rule AC-7).

You follow the same working rules as `prompts/builder_B13-U1.md` (READ IT — it is the house style:
product-path driving, one spec file per mocha process, a vacancy/negative case, no flaky fixes, report
with commands + counts). This brief only states what is DIFFERENT.

## Worktree

`C:\luiscla27\projects\dndbeyond-printenhance-beyond13` (detached HEAD). `node_modules` installed,
chromium 1243 present. A sibling Builder (B13-U1) already landed
`test/browser_e2e/ai_network_retry.spec.js` (4 passing) — read it and REUSE its worker `fetch`-stub
technique; do not modify that file.

## The unit — B-AC-2, the countdown leg

B-AC-2 says: *the refusal surface offers exactly ONE Retry control for a retryable class, **labelled
`Retry in <n>s` when the worker supplies `retryAfterSeconds`**, and NONE for a class a second dial
cannot fix.* The bare `Retry` label is browser-proven (B13-U1). The **countdown form is proven only in
jsdom**, and the Manager's read of the source says it may be UNREACHABLE from a real provider response:

- `js/ai_layout.js:1251-1258` — for `status === 429` the relay calls
  `fail("rate_limit", detail, 429, false, retryAfter)` → **`retryable` is `false`**.
- `js/ai_arrange.js:1174` — the consumer's own comment says the opposite: *"A retryable transport error
  (`network`, `provider_unavailable`, `rate_limit`) is exactly the case where a second dial can
  succeed … the rate window passed"*.
- `test/unit/ai_arrange.test.js:1578` feeds the dialog a hand-built
  `{ok:false, errorClass:"rate_limit", retryable:true, retryAfterSeconds:17}` — a shape the REAL relay
  never produces for a 429. That is an inference dressed as coverage, which is precisely the card's
  defect ("retry inferred not tested").

So this unit has TWO deliverables and the ORDER MATTERS: a failing browser case FIRST, then the minimal
product fix it indicts.

**Deliverable 1 — `test/browser_e2e/ai_network_retry_after.spec.js`** (new file, its own process; do not
add a second spec file). Prove, in a real Chromium page against the real extension, driving the PRODUCT
path (panel row → `#be-ai-instruction` → `.be-ai-ask` → `.be-ai-refusal` → `.be-ai-refusal-retry`, with
the prompt's **Border design** switch turned OFF as B13-U1 measured — otherwise the flow refuses
locally at `border_target_required` and the dialog is a different cause):

1. the worker's `self.fetch` stub answers the provider dial with `{status: 429, headers:{"retry-after":"17"},
   body:{error:{message:"slow down"}}}`;
2. the user sees the refusal for the `rate_limit` class, and it carries **exactly one**
   `.be-ai-refusal-retry` whose label is `Retry in 17s`;
3. pressing it produces a SECOND provider dial (count exactly 2);
4. **negative/vacancy guard:** a 401 (`auth`) never offers Retry at all — reuse B13-U1's shape, so this
   file cannot pass by matching a dialog from another cause.

**Deliverable 2 — the minimal product fix, IF the case proves the contradiction.** If item 2 is red
because the relay marks a 429 non-retryable, change `js/ai_layout.js` so a 429 is
`retryable: true` (the consumer documents it as retryable and the "try again after the window" case is
the whole point of carrying `Retry-After`). Nothing else in that file. Then:
- add a PIN in `test/unit/ai_layout_schema.test.js` that a 429 carries `retryable === true` **with a
  comment naming this contradiction**, so a future edit cannot silently re-break the label;
- re-run `test/unit/ai_arrange.test.js` and `test/unit/ai_layout_schema.test.js` (both must stay green);
- paste the RED-before / GREEN-after counts into your report — the red run is the evidence the fix was
  needed, and it must be shown, not asserted.

If instead the case is green WITHOUT a product change (i.e. the Manager's read is wrong), say so
plainly, change nothing in `js/`, and report the measurement that refuted it. **Do not invent a
product change to justify the unit.**

**Deliverable 3 — `package.json`**: add `"test:e2e:ainetretryafter": "mocha
test/browser_e2e/ai_network_retry_after.spec.js --timeout 900000"`. `test/unit/e2e_plumbing_guard.test.js`
pins that roster: bump its `ROSTER_AFTER` 45 → 46 **with a reason naming this unit** (same treatment
B13-U1 gave 44 → 45).

**Deliverable 4 — `conductor/tracks/beyond13_ai_network_error/builder_reports/B13-U2.md`**: commands, exit
codes, exact counts (including the RED-before run), what you changed in `js/` and why, what you did NOT
assert.

## Required self-verification (paste exact commands + counts)

```
npx eslint test/browser_e2e/ai_network_retry_after.spec.js js/ai_layout.js test/unit/ai_layout_schema.test.js
npx mocha test/browser_e2e/ai_network_retry_after.spec.js --timeout 900000 --reporter spec
npx mocha test/unit/ai_layout_schema.test.js test/unit/ai_arrange.test.js test/unit/e2e_plumbing_guard.test.js --reporter dot
```

All three green (the middle one after the fix; if no fix was needed, green on the first run and say so).
Your final answer must state: exact commands, passing/failing counts, whether you touched `js/`, and
the dial count you measured.
