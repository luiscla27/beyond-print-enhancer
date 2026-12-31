# final report — BEYOND-13 / beyond13_ai_network_error (Manager M-13)

**Status: INTEGRATION_READY.** Two local commits on a detached HEAD in
`C:\luiscla27\projects\dndbeyond-printenhance-beyond13` (base `a47f87a` = `master_nov04`):

| Commit | Subject |
|---|---|
| `e9b5410` | `test(beyond13): prove the AI network retry path in a real browser, and fix the two relay defects it exposed` |
| `71402a6` | `docs(beyond13): record the manager trail — deliberation, builder units, budget/handoff tooling, verification` |

Nothing is pushed; no remote operation was attempted. `git status` shows only OTHER tracks' and the
Orchestrator's pre-existing modifications (`scripts/*`, `orchestrator_prompt.md`,
`msf_youtrack_issue.md`, the `manager_*.md` prompts) — untouched by this track.

## What the card asked for, and what was actually wrong

The card (`conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:40`) is one line:
*"BEYOND-13 [UX Gap] SC-J2 AI network error handling — retry inferred not tested"*. The product fix had
**already shipped in `ac3c72f`** (2026-10-26), so the deliverable was PROOF — and writing that proof
exposed two real defects the jsdom suite had been green over:

1. **A real 429 offered the user no Retry at all.** `js/ai_layout.js` returned `retryable: false` for
   `rate_limit`, while the consumer's own comment (`js/ai_arrange.js:1173`) calls `rate_limit` "exactly
   the case where a second dial can succeed … the rate window passed", and `showAiRefusal` renders its
   Retry only `if (retryable && onRetry)`. Measured RED-first in Chromium: **1 passing / 2 failing**
   (0 Retry controls on a real 429).
2. **`Retry-After` never survived the wire.** `readRetryAfter` scanned `Object.keys(headers)` while
   `js/background.js:565` passes a real `Headers` instance (entries in internal slots) — so the scan
   was empty for EVERY real response and the `Retry in <n>s` label was unreachable, while the jsdom
   test (plain object) stayed green. Measured RED-first (fix 1 applied only): **2 passing / 1 failing**
   (label was bare `Retry`). Both fixed; **3 passing / 0 failing** after.
   Two `B-AC-2 PIN` cases now pin both, naming the contradiction.

## The four B-ACs, measured

| B-AC | Proof | Count |
|---|---|---|
| B-AC-1 the failure reaches the user as a `network` refusal that changes nothing | `ai_network_retry.spec.js` + `byok_relay.spec.js` | refusal present; applies 0, saves 0, undo depth unchanged; relay 14 passing |
| B-AC-2 exactly one Retry, `Retry in <n>s` when a hint is supplied, none when it cannot help | `ai_network_retry_after.spec.js` (countdown / CONTROL / vacancy) | 3 passing — `Retry in 17s` with the header, bare `Retry` without it, 0 controls on 401 |
| B-AC-3 Retry re-dials the SAME instruction and stops | `ai_network_retry.spec.js` 4c/4d | byte-identical `messages`; dial count exactly 2 |
| B-AC-4 the retry path is tested at the product surface, and the test can fail | `ai_network_retry.spec.js` + two planted mutations | 4 passing; Plant A kills 4b+4c/4d, Plant B kills the vacancy guard; diff clean after revert |

Falsifiability was proven by mutation, not asserted: `showAiRefusal`'s
`if (retryable && onRetry)` was planted as `if (false && …)` (⇒ 4b and 4c/4d red) and as
`if (onRetry)` (⇒ the vacancy guard red); neither plant killed more than one other case, and the tree
was restored (`git diff` clean).

## Manager process ACs

All seven are green with command + exit + count recorded in `verification.md`; highlights:

- **AC-5 guard suite**: `npm run lint` exit 0 (37 checks, 0 violations); `npx mocha --recursive
  test/unit` **2233 passing / 29 failing** where the 29 are the pinned pre-existing baseline (the SAME
  29 names before and after this track landed — the count grew by exactly the 2 pins added); the four
  owning e2e specs run one-per-process: **4 + 3 + 14 + 7 passing**; the browser gate's collection
  comparison reproduced directly: **90/90 spec files, 460/460 tests, 0 missing / 0 unexpected / 0
  count mismatch**.
- **AC-4 budget + interrupt**: `tools/fleet_budget_probe.js` read both real Builder runs — B13-U1
  **163,852** used (peak prompt 152,332) and B13-U2 **122,832** — both YELLOW, both measured AFTER
  their final step, so neither needed interrupting. The interrupt path itself was proven for real by
  killing a live external session mid-run (its counter froze at 7 of 40 writes, `steps: 15`, no orphan
  process). Three handoffs were generated from the log + metrics artifacts, never from an interrupted
  agent's own summary: YELLOW (`handoff_B13-U1_*`), the resume dispatch (`handoff_B13-U2_*` — the
  B13-U2 build was dispatched *from* the handoff, so the resume path is exercised, not drafted), and
  RED-INTERRUPT (`handoff_interrupt_probe_*`, whose simulated RED reading is labelled simulated inside
  the file).

## Deviations and decisions taken without asking (recorded per instruction)

- **Two Builder units, not one per B-AC.** B-AC-1 and B-AC-3 were already covered by existing suites
  (`byok_relay.spec.js`, `jsdom` `ai_arrange.test.js`); spawning Builders to re-write covered claims
  would have been theatre. Builders were dispatched only for the two legs with a real gap (B-AC-4, then
  B-AC-2), and the covered legs are cited with their Manager-run counts instead.
- **`js/` was changed by a Builder, not by this Manager** — two minimal hunks in `js/ai_layout.js`,
  both RED-first. The alternative (`delete the countdown label as dead code`) was rejected because the
  consumer's contract and the card both want a retry-after affordance.
- **The full browser gate was NOT run** (90 spec files, hours, host-bound). Its collection phase was
  reproduced directly and PASSED; the run phase for the other 86 specs is unchanged by this track and
  is not claimed.
- **`spec_pending.json` was NOT regenerated** — it can only be read from a real whole-suite run; both
  new specs report 0 pending in a dry run.
- **29 pre-existing unit failures remain red** (absent `governance.yaml` / `modelstack.lock` /
  `vendor/hooks/pre-commit` / a visual-log fixture, plus jsdom style-tag assertions). Pinned as a
  baseline, deliberately not "fixed" here — they belong to other tracks.
- **The `fleet_progress.jsonl` file lives under `temp/`**, which `.gitignore:137` excludes, so the log
  is a runtime artifact and is NOT in either commit. Nine well-formed rows (validated: 9/9, 0
  malformed). The Manager records the Builders' rows because Builders are forbidden to run the repo's
  git/shell tooling.
- **`fleet_handoff.js` had a syntax bug** inherited from its first draft (`function git(*a)`); fixed to
  `Array.prototype.slice.call(arguments)` before any handoff was generated, and both tools now pass
  `node --check`.

## Open items for the Orchestrator

1. **`orchestrator_prompt.md` §2 lists M-13 twice** and `deliberation/index` says "BEYOND-28 folded into
   BEYOND-12", while the Manager brief and `tracks.md` say BEYOND-28 is folded into **BEYOND-13**'s
   Manager (M-13). Not resolvable from inside this track; flagged, not edited.
2. `conductor/tracks/beyond13_ai_network_error/metadata.json` previously pointed its `evidence.worktree`
   at `../dndbeyond-printenhance-13` (a worktree that no longer exists). Corrected to this worktree.
3. The orchestrator-owned modifications listed at the top of this report are still uncommitted in this
   worktree; they are not this track's to commit.
