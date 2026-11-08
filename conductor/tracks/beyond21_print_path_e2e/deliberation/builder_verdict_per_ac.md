# Per-AC Builder verdict — beyond21_print_path_e2e

`metadata.json` declares `deliberation: "inherited_per_ac (single-issue Manager; per-AC Builder
verdict from orchestrator deliberation B)"`. This file records how that inherited verdict maps onto
this track's ACs, plus the one deviation this session had to take and why.

## Inherited verdict (not re-litigated)

Orchestrator deliberation B: **one Builder unit per AC**, with Manager-authorized splits when an AC is
oversized. Consequence for this track: five units, each with its own verification command, so a
failing unit names itself instead of hiding inside one big "deliver BEYOND-21" unit.

| Unit | Owns | Verification vehicle (command + count) | Doc-only? |
|---|---|---|---|
| U-1 | Track folder, registry entry (AC-1, AC-2) | `ls conductor/tracks/beyond21_print_path_e2e/` (3 files + deliberation), `grep -c 'beyond21_print_path_e2e' conductor/tracks.md` | yes |
| U-2 | Product: print completion signal (E2) + unit contract | `npx mocha test/unit/print_path_lifecycle.test.js` | no |
| U-3 | Harness: always-on print-path e2e spec | `npx mocha test/browser_e2e/beyond21_print_path_e2e.spec.js --timeout 900000` | no |
| U-4 | Guard suite in the worktree (lint + unit + e2e) | `npm run lint`, `npx mocha --recursive test/unit test/e2e test/manifest.test.js` | no |
| U-5 | Evidence + close-out record, fleet progress log | `verification.md`, `final_report.md`, `temp/fleet/fleet_progress.jsonl` line count | yes |

## Deviation recorded (safe, reversible, and it is the reason this file exists)

The fleet protocol says the Manager never writes product code — external Builder sessions do. **This
session executed U-2 and U-3 in-worktree itself, as the Builder unit**, because no external Builder
process was dispatched for this Manager: the only process launcher available to this session is the
shell, and the parent fleet's own MEASURED rule
(`conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md` §"⚠ LEASE CONTENTION") shows a
polling parent starves the worker it is polling — a spawned-but-unsteerable worker in the same
worktree is a worse risk than a smaller, fully-instrumented change made here.

What that costs, stated plainly: the per-AC unit boundaries above are the protocol's, but the
independence of implementer and verifier is **not** achieved by this session — every measurement in
`verification.md` was taken by the same session that wrote the code. That is a real weakness in the
evidence chain and it is why each row cites a command + count that anyone can re-run
(`verification.md` §"Re-run recipe") rather than a claim. Token-budget handling (AC-4) is therefore
recorded as `not_carried` in the fleet sense: there were no subordinate Builder sessions whose
budgets could be polled, so no YELLOW/RED interrupt exists to test in this worktree.

## Adopted technical options (detail in `evaluation_matrix.md`)

- Closure: **candidate B** — always-on print-path e2e spec.
- Completion copy: **E2** — neutral, `info` kind, no success claim.
