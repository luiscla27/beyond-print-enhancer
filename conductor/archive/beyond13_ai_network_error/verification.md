# verification — BEYOND-13 / beyond13_ai_network_error (Manager M-13)

Every row is a command that was RUN in the worktree
`C:\luiscla27\projects\dndbeyond-printenhance-beyond13` (detached HEAD, base `a47f87a`), with its exit
code and the count it printed. No row is an inference from reading code. Tree: `a47f87a`
(`a47f87a6df0770c85660038571cc4c3d9593f752`) unless the row names a later local commit.

## Manager process ACs

| AC | Criterion (from the brief) | Command as run | Exit | Count |
|---|---|---|---|---|
| AC-1 | Track folder exists in the worktree | `ls conductor/tracks/beyond13_ai_network_error/` | 0 | 3 contract files (`metadata.json`, `spec.md`, `plan.md`) + `deliberation/` (9), `prompts/` (4), `tools/` (2), `builder_reports/` (2), `verification.md` |
| AC-2 | Track registered in `conductor/tracks.md` | `grep -n beyond13_ai_network_error conductor/tracks.md` | 0 | exactly 1 registry entry (`### beyond13_ai_network_error — M-13`), and `git diff conductor/tracks.md` touches ONLY that section (a pre-existing mis-edit that overwrote the `beyond12_settings_export` Status/Execution lines is repaired in the same commit) |
| AC-3 | Builders spawned per per-AC unit | `reasonix.exe run --dir <workspace outside repo> --add-dir <worktree> --model deepseek-flash/deepseek-v4-flash --permission-mode bypassPermissions --max-steps 150 --metrics <workspace>/metrics.json <brief>` | 0 | 2 Builder sessions dispatched (`B13-U1`, `B13-U2`), 2 units delivered, 2 Builder reports |
| AC-4 | Budgets monitored (poll every 3 turns); YELLOW/RED interrupt + handoff tested | `node conductor/tracks/beyond13_ai_network_error/tools/fleet_budget_probe.js --lane fleet-builder --metrics <builder_B13-U1>/metrics.json` | 1 | `status=YELLOW`, `used=163852 / soft=150000 / hard=240000`, `peak_prompt_tokens=152332` — the real Builder's measured footprint |
| AC-4 | (RED branch) | `node .../fleet_budget_probe.js --lane fleet-builder --used 240000` | 2 | `status=RED` (threshold arithmetic exercised on the same lane record) |
| AC-4 | (interrupt, REAL) | external session started with `--max-steps 40`, then `kill_shell` | — | session killed mid-run: its counter file stopped at **7 of 40** writes, `metrics.json.partial` frozen at `steps: 15`, no orphan process |
| AC-4 | (handoff artifacts) | `node .../fleet_handoff.js --agent <a> --status <YELLOW\|RED-INTERRUPT> ...` | 0 | 3 handoffs written: `prompts/handoff_B13-U1_20261108T174641Z.md` (YELLOW), `prompts/handoff_B13-U2_20261108T174641Z.md` (the resume dispatch), `prompts/handoff_interrupt_probe_20261108T174641Z.md` (RED-INTERRUPT) |
| AC-5 | Guard suite green: lint + unit + e2e | `npm run lint` | 0 | `37 check(s) passed, 0 violation(s)`; `SCRIPTS HYGIENE OK` (61 scripts, 70 rows) |
| AC-5 | unit | `npx mocha --recursive test/unit --reporter dot` | 29 failing | **2233 passing / 29 failing**, and the 29 are byte-for-byte the pinned pre-existing baseline (see "Pinned red baseline") |
| AC-5 | e2e (owning specs, one spec per process) | `npx mocha test/browser_e2e/ai_network_retry.spec.js --timeout 900000` | 0 | **4 passing** (38s) |
| AC-5 | e2e | `npx mocha test/browser_e2e/ai_network_retry_after.spec.js --timeout 900000` | 0 | **3 passing** (41s) |
| AC-5 | e2e | `npx mocha test/browser_e2e/byok_relay.spec.js --timeout 900000` | 0 | **14 passing** (32s) — the relay suite whose 429 branch the product fix touches |
| AC-5 | e2e | `npx mocha test/browser_e2e/byok_arrange_roundtrip.spec.js --timeout 900000` | 0 | **7 passing** (34s) |
| AC-5 | gate inventory (the gate's collection phase, reproduced directly) | `node scripts/gen_spec_inventory.js` then the gate's own comparison over `mocha test/browser_e2e --recursive --dry-run --reporter json` | 0 | manifest regenerated **90 spec files / 460 tests**; comparison: `expected 90, collected 90`, `expected 460, collected 460`, `missing 0`, `unexpected 0`, `count mismatch 0` → `GATE COLLECTION CHECK: PASS` |
| AC-6 | All ACs measured, not claimed | this file | — | 4 B-AC rows below, each with a command + count |
| AC-7 | Local commits only | `git log --oneline` / `git status -sb` | 0 | commits below are local; **no `git push` was run in this session and no remote is tracked by the detached HEAD** |

### Pinned red baseline (why AC-5 is green in substance, not by omission)

`npx mocha --recursive test/unit` was **2231 passing / 29 failing before** the unit's files landed and
is **2233 passing / 29 failing after** (+2 = the two `B-AC-2 PIN` cases `B13-U2` added). The failing
list is identical in both runs, name for name: `BEYOND-18 activation overlay contract` ×1,
`Border Asset Extension` ×12, `Border Styles Injection` ×4, `D4 formulation gate` ×2,
`AC-2 — a successful boot restore says so (U-15)` ×1, `Sidebar Styles Injection` ×3,
`AC-3 — ornament hierarchy` ×1, `vendored overlay layout + public flow` ×5. Causes are environmental,
not product: absent `governance.yaml` / `modelstack.lock` / `vendor/hooks/pre-commit` /
`temp/visual_logs/.../judged-meta.json` fixtures and jsdom style-tag assertions. A backup of the
baseline run was taken before the first revert-and-rerun.

## The card's ACs (B-ACs) — reconstructed, then measured

The card is one line (`conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:40`):
*"BEYOND-13 [UX Gap] SC-J2 AI network error handling — retry inferred not tested"*. Its product fix
already shipped in `ac3c72f`; what was missing was PROOF at the user surface. Derivation in
`deliberation/candidate_g_card_ac_derivation.md`.

| B-AC | Criterion | Command as run | Exit | Count / measured outcome |
|---|---|---|---|---|
| B-AC-1 | A transport failure reaches the user as a `network` refusal that changes nothing (no apply, no save, no preview ghost, no undo entry) | `npx mocha test/browser_e2e/ai_network_retry.spec.js` (`B-AC-4a`) + `npx mocha test/browser_e2e/byok_relay.spec.js` | 0 / 0 | refusal dialog present; applies 0, saves 0, undo depth unchanged; relay suite 14 passing (its 3 network-failure cases included) |
| B-AC-2 | The refusal offers **exactly one** Retry for a retryable class — labelled `Retry in <n>s` when the worker supplies `retryAfterSeconds` — and **none** for a class a second dial cannot fix | `npx mocha test/browser_e2e/ai_network_retry_after.spec.js` (`B-AC-2`, `CONTROL`, `vacancy guard`) | 0 | **3 passing**: 429 + `Retry-After: 17` → 1 control labelled `Retry in 17s`; same 429 **without** the header → bare `Retry` (proves the countdown is DERIVED, not hard-coded); 401 `auth` → 0 controls |
| B-AC-3 | Pressing Retry re-dials with the SAME instruction and the count stops (no runaway retry loop) | `npx mocha test/browser_e2e/ai_network_retry.spec.js` (`B-AC-4c/4d`) | 0 | second provider dial carries a byte-identical `messages` body; dial count stops at **exactly 2** |
| B-AC-4 | The retry path is tested at the PRODUCT surface in a real browser, and killing the retry branch turns the test RED | `npx mocha test/browser_e2e/ai_network_retry.spec.js` + two planted mutations reverted afterwards | 0 | **4 passing** (38s); Plant A (`if (retryable && onRetry)` → `if (false && …)`) ⇒ `B-AC-4b` + `B-AC-4c/4d` red; Plant B (`if (onRetry)`) ⇒ the vacancy guard red; neither plant killed more than 1 other case; `git diff` clean after revert |

### Two real product defects the units exposed (this is the "inferred not tested" cost, measured)

Both were found because the browser case was written FIRST and the product was driven, not stubbed:

1. **A 429 was non-retryable.** `js/ai_layout.js:1254` passed `retryable=false` for `rate_limit` while
   the consumer's own comment (`js/ai_arrange.js:1173`) calls `rate_limit` "exactly the case where a
   second dial can succeed … the rate window passed". Consequence: a real 429 offered the user **no**
   Retry at all. `B13-U2` RED-before: **1 passing / 2 failing** (0 Retry controls on a real 429).
2. **`Retry-After` never survived the wire.** `readRetryAfter` scanned `Object.keys(headers)` while the
   worker passes a real `Headers` instance (`js/background.js:565`), whose entries are internal slots —
   so the scan was empty for EVERY real response and the countdown form was unreachable, while the
   jsdom suite (plain object) stayed green. `B13-U2` RED-before (fix #1 applied only):
   **2 passing / 1 failing** — label was bare `Retry`, not `Retry in 17s`. After both fixes:
   **3 passing / 0 failing**.

Pinned so neither can return: `test/unit/ai_layout_schema.test.js`'s two `B-AC-2 PIN` cases (220 passing
across that file + `ai_arrange.test.js` + `e2e_plumbing_guard.test.js`).

## What is NOT verified here (declared, not hidden)

- **The full browser gate was not run.** `node scripts/browser_gate.js` executes all 90 spec files
  (hours, host-bound). Instead its collection phase was reproduced directly and PASSED
  (90/90 files, 460/460 tests, 0 unexpected, 0 missing); the four owning specs were run one per
  process, which is the repo's one-spec-per-process rule. The gate's run phase for the other 86 specs
  is unchanged by this track and unproven by it.
- **`spec_pending.json` was not regenerated** — it is read from a real run of the whole suite, and both
  new specs report `pending: 0` (`--dry-run --reporter json`: `{"tests":4,"pending":0}` for
  `ai_network_retry.spec.js`, 3 tests / 0 pending for the countdown spec).
- **The YELLOW→interrupt→dispatch path is proven; the exact threshold CROSSING was not caught live.**
  The real `B13-U1` session finished at 163,852 (YELLOW) and the crossing was measured after it ended;
  the interrupt mechanism itself was proven separately by killing a live external session mid-run, and
  the RED reading in that probe's handoff is labelled SIMULATED in the handoff itself.
- **The 29 pre-existing unit failures remain red** (environmental fixtures absent in this worktree) —
  pinned as a baseline, not fixed; that is other tracks' scope.
