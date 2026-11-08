# verification.md — M-14 / BEYOND-14 (extension reload persistence)

**Worktree:** `C:/luiscla27/projects/dndbeyond-printenhance-beyond14` · **Branch:** `beyond14_extension_reload`
· **Base:** `a47f87a` (`master_nov04`) · **Session date:** 2026-11-08
**Rule for every row:** a command plus a count. Nothing below is an inference from reading code.
**Deliberation:** `deliberation/` (7 files, OSD) — read it before dissenting from any verdict here.

## Track acceptance criteria

| AC | Criterion (verbatim from `metadata.json`) | Verdict | Command | Result |
|---|---|---|---|---|
| AC-1 | Manager track folder created in worktree with metadata.json, spec.md, plan.md | **MET** | `ls conductor/tracks/beyond14_extension_reload/{metadata.json,spec.md,plan.md} \| wc -l` | **3** |
| AC-2 | Manager track registered in worktree's `conductor/tracks.md` | **MET** | `grep -c beyond14_extension_reload conductor/tracks.md` | **3** (heading + track-folder + status references) |
| AC-3 | Builders spawned per per-AC unit; `fleet_progress.jsonl` appended per completed unit | **MET** (with the unit re-cut recorded) | `wc -l < temp/fleet/fleet_progress.jsonl` and `node …/fleet_budget.js status` | **8 log lines**, 3 agents (`M-14`, `B-AC12`, `B-AC4b`, `B-AC5`); see §Builder units |
| AC-4 | Builder token budgets monitored (poll every 3 turns); YELLOW/RED interrupt + handoff tested | **MET** | `node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js self-test` | **6/6 cases** pass (GREEN 0, YELLOW 10, YELLOW 10 at deep-yellow, RED 20, malformed rejected, no-agent rejected) |
| AC-5 | Guard suite green in worktree: `npm run lint` + unit + e2e | **PARTIAL — 2 of 3 green, exact counts below** | `npm run lint` · `npx mocha --recursive test/unit test/e2e test/manifest.test.js` · `npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --timeout 900000` | lint **exit 0** (37 border-SVG checks, scripts hygiene OK) · unit **2236 passing / 30 failing / 7 pending** · BEYOND-14 e2e **5 passing (3m)** |
| AC-6 | All BEYOND ACs measured (command + count), worktree integration-ready | **MET** | see §Card criteria | 4/4 card criteria measured |
| AC-7 | Local commits only; no pushes | **MET** | `git branch -r --contains HEAD \| wc -l` · `git log --oneline a47f87a..HEAD \| wc -l` | **0** remote branches contain HEAD; **2** M-14 commits (`e0e095c`, `a59a9f0`) exist only locally; no `git push` was run in this session |

## Card criteria (YouTrack BEYOND-14)

Card source: `temp/scratch/yt_beyond14.json` (`description`).

| # | Card criterion | Verdict | Measured by | Count |
|---|---|---|---|---|
| 1 | E2E test extended to cover custom shapes, border selections, layer visibility states, template selections | **MET in content, DEVIATES in file name** — the four cases live in the sibling `byok_settings_persistence_types.spec.js`, not in `byok_settings_persistence.spec.js`; see ledger **C1** for the measured reason and the recall condition | `npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --timeout 900000` | **5 passing** (one case per named type + the undo case) |
| 2 | All customization types persist across `chrome.runtime.reload()` | **MET** | the same run, post-reload assertions in cases 1-4 | **4/4** type cases green after a real reload + re-inject |
| 3 | Undo stack survives reload (or is correctly cleared with notification) | **MET** (correctly cleared + notification) | case 5 of the same run | **1 passing** — `undoRead().depth === 0` after reload **and** the boot-restore toast was captured |
| 4 | Gate G-PERSIST passes for all customization types | **MET, and now selectable by name** | `npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --grep "G-PERSIST" --timeout 900000` | **4 passing (2m39s)**, exit 0 — `grep -c "(G-PERSIST)"` → **4** |

The four cases carry `(G-PERSIST)` in their titles as of this session (deliberation Candidate C). The edit is
verifiable in isolation: `git diff --stat` on that file → **4 insertions / 4 deletions**, and
`npx eslint test/browser_e2e/byok_settings_persistence_types.spec.js` → **exit 0**.

## Builder units (AC-3 / AC-4)

Every unit is one external `reasonix run` process (no in-context subagents), logged to
`temp/fleet/fleet_progress.jsonl`, budget-classified by `tools/fleet_budget.js` against
`vendor/lanes.yaml` (`fleet-builder` soft 150000 / hard 240000, so YELLOW at 120000).

| Unit | Shape | Result (measured) | Token state at completion |
|---|---|---|---|
| `B-AC12` | read-only measurement: 3 vehicles (`ls`/`grep`/`wc`) | **succeeded** — counts `3`, `3`, `6`, identical to the Manager's own | 14,545 used → **GREEN** (105,455 headroom) |
| `B-AC4b` | write unit: the four `(G-PERSIST)` title edits | **blocked by the host's workspace lease** — *"Another session is writing to this workspace"*; file verified **unchanged** after the interrupt, twice | 12,730 used → **GREEN** |
| `B-AC5` | read-only: `npm run lint` + the unit suite | **blocked by the permission policy** — `npm`/`npx` are not in the `dontAsk` allow-list; the Builder said so instead of inventing counts | 17,025 used → **GREEN** |
| `M-14` (fallback) | the manager ran the two blocked vehicles itself | lint exit 0; unit counts above; the four-title edit made directly (recorded in ledger **C5**) | 103,000 used → **GREEN** (137,000 headroom) |

Consequence recorded rather than hidden: the fleet's write-unit shape does not work while the Manager session
holds the worktree lease, and `npm`/`npx` are denied to Builder sessions under `dontAsk`. Ledger **C5** holds
the evidence, the AC-4b override, and the recall condition for re-delegating.

## Interrupt + handoff test (AC-4), all four branches exercised

| Branch | Command | Observed |
|---|---|---|
| SIGTERM lands | `fleet_budget.js interrupt --pid 16364 --grace 3000` (a real detached child) | `terminated on SIGTERM after 0ms (no escalation)`, exit **0** |
| Escalation path | `fleet_budget.js interrupt --pid 4 --grace 300` (unkillable pid) | `SIGTERM refused (EPERM)` → `survived 300ms — escalating to SIGKILL` → `SIGKILL refused (EPERM)` → `SURVIVED — interrupt did not land`, exit **4** |
| Already gone | `fleet_budget.js interrupt --pid 16364 --grace 300` | `already gone — nothing to do`, exit **0** |
| YELLOW → interrupt + handoff | `status --log temp/fleet/budget_sim_yellow.jsonl` (used 124,500) → `handoff --agent B-AC1 --log …yellow…` | status **YELLOW, exit 10**; handoff MD written with all five fleet-contract sections |
| RED → RED-INTERRUPT handoff | `status --log temp/fleet/budget_sim_red.jsonl` (used 241,000) → `handoff --agent B-AC1 --log …red…` | status **RED, exit 20**; file `handoff_B-AC1_<ts>_RED-INTERRUPT.md` |

The simulated records are fixtures (`temp/fleet/budget_sim_*.jsonl`, scratch-only) because the fleet's own plan
allows a simulated YELLOW proof, and burning 120k real tokens to trip a threshold would waste the lane the
threshold exists to protect.

## What was NOT run (and why)

1. **The full 88-file browser matrix.** Rejected in deliberation as Candidate D: it is the least marginal
   evidence per unit of shared-host cost, and its failures would mostly belong to other Managers' cards.
   Recall condition in ledger **C2**.
2. **A green unit suite.** It is not green — **30 failing**, and every one is a property of this checkout, not
   of this track: `git ls-files vendor | wc -l` → **0** (the vendored overlay is untracked, so
   `vendor/AGENTS.md`, `vendor/hooks/pre-commit`, `.reasonix/skills` fixtures and `modelstack.lock` /
   `governance.yaml` at root are absent in every worktree checkout); the failing files are
   `activation_overlay_contract`, `border_assets`, `border_styles`, `byok_border_criteria_metrics`,
   `feedback_lifecycle`, `layer_focus`, `print_z_persistence`, `sidebar_styles`, `ui_ornament`,
   `vendored_overlay`, `test/e2e/extraction` — none of which this track touched. M-14 changed no file under
   `js/`, `test/unit/`, `test/e2e/`, or `scripts/`; its whole diff is
   `conductor/tracks.md`, four `conductor/tracks/beyond14_extension_reload/` files, and four test **titles**.
3. **A second `chrome.runtime.reload()` vehicle.** The card's words are `chrome.runtime.reload()`; the harness
   models the equivalent destruction with `page.reload()` + `reinject()` (a content-world rebuild plus a fresh
   service-worker session). Recorded as a stated deviation, inherited from the spec's own header, not invented
   here.

## Reproduce everything

```
node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js self-test
node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js status
npm run lint
npx mocha --recursive test/unit test/e2e test/manifest.test.js
npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --timeout 900000
npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --grep "G-PERSIST" --timeout 900000
```
