# Verification — BEYOND-30: AI border refinement progress marker

**Status:** VERIFIED. Written 2026-11-22 as the close-chain review artifact for tracker card
`BEYOND-30` (`ISSUE_ai_progress_20261112`). Every number below is a run performed for this file.

**Card:** `BEYOND-30` — "ISSUE_ai_progress_20261112" (triage card, class (b) needs-product-work).
**Implementation commit:** `c6a8c3372026c02e90fc57d93cce6c469f189fee` — "fix(beyond30): AI border
refinement marker observable + cancelable; ai_arrange F2/F3 council delegation recorded
(20261121)".
**Tested tree:** `eb649930288b86ca1421eaa629a4b451ed168bf7` (`c6a8c33^{tree}`) — the runs below
executed in a detached worktree AT `c6a8c33`, so the tested tree is the implementation tree and
not today's HEAD (AT-26).

## The card's close condition, verbatim

> `js/border_refine.js` raises a `window.showProgress(...)` marker when a refinement run starts.

Measured in the tree at the implementation commit: `js/border_refine.js:186` —
`const marker = typeof window.showProgress === "function" ? window.showProgress("Refining border…") : null;`
The card's clause is met LITERALLY. But the 2026-11-19 phase-5 card's first implementation raised
and cleared the marker SYNCHRONOUSLY, which is a zero-frame DOM lifetime no polling probe can
sample; the implementation commit replaces it with a **run-owned, async, cancelable** marker and
carries tests that can tell the difference. Both facts are recorded here rather than only the
literal clause, because a marker that exists for zero frames satisfies the sentence and not the
intent.

## Runs performed for this artifact (all on the tested tree)

| Run | Command | Exit | Result |
|---|---|---|---|
| `be30-unit-refine-loop-20261122` | `npx mocha test/unit/border_refine_loop.test.js --timeout 300000` | **0** | **19 passing** — includes `clears the progress marker on the error path (BEYOND-30)`: one marker raised and its node detached after the refusal. |
| `be30-e2e-state-feedback-20261122` | `npx mocha test/browser_e2e/state_feedback_ai_borders.spec.js --timeout 900000` | **0** | **5 passing** in real Chromium — the four BEYOND-30 cases plus the pre-existing case: (C3) marker present-then-absent on a real click; (C2) close-mid-flight `tally {"raised":1,"removed":1,"live":0}` — no ghost marker and **no write** (`borderAdjust: null`); re-entrancy `tally {"raised":2,"removed":2,"live":0}` — two overlapping regenerations leave nothing behind; refusal teardown `tally {"raised":1,"removed":1,"live":0}` with `reason: "not_adjustable"` and `changed: false`. |

Presence is measured by a poll and **disposal by a MutationObserver tally**, which is the
anti-ghost direction a presence check cannot see: a stranded node passes a poll.

## What the card's own premise got wrong (recorded, per the drain's honesty rule)

The card asks for a marker only. The measured reality is that the first attempt's marker was
**not observable** to any sampler (synchronous raise/clear), had **no representation for cancel**,
and the fill-only-border refusal path was **unreachable by the surface itself** because AC-1
disables its controls there. Closing on the literal clause alone would have closed a card whose
subject defect was still present in the measurable form.

## Adjudication

**Accepted.** The close condition is met literally AND in the form the defect actually takes; the
marker is observable, cancelable, run-owned and torn down on every exit path including refusal,
proved by both a unit contract and real-browser tallies. Tracker transition: `Open → In Progress →
Done / Fixed`, citing this file.
