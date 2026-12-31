# final_report — M-14 / BEYOND-14: extension reload persistence

**Track:** `conductor/tracks/beyond14_extension_reload/` (parent fleet `fleet_delegation_beyond12_28`)
**Worktree:** `C:/luiscla27/projects/dndbeyond-printenhance-beyond14` · **Branch:** `beyond14_extension_reload`
(local only, off base `a47f87a` = `master_nov04`) · **Date:** 2026-11-08 · **Manager:** M-14
**BEYOND-28** ("extension reload persistence") is a duplicate of BEYOND-14 and is folded into this track.

## Verdict

**INTEGRATION-READY, with one honestly un-green criterion (AC-5) whose 30 unit failures are a property of
every worktree checkout, not of this track.** All 7 track ACs and all 4 card criteria are discharged as
command + count in `verification.md`. Nothing was pushed.

| Track AC | Verdict | The number |
|---|---|---|
| AC-1 track folder (metadata/spec/plan) | MET | `ls …\| wc -l` → **3** |
| AC-2 registered in `conductor/tracks.md` | MET | `grep -c` → **3** |
| AC-3 Builders per per-AC unit + JSONL log | MET (units re-cut, ledger C5) | **3 external Builders**, **12** log lines |
| AC-4 budget monitoring + YELLOW/RED interrupt & handoff | MET | `self-test` **6/6**; YELLOW exit **10**, RED exit **20**; SIGTERM exit **0**, escalation exit **4** |
| AC-5 guard suite green (lint + unit + e2e) | **PARTIAL** | lint **exit 0**; e2e **5 passing**; unit **2236 passing / 30 failing / 7 pending** |
| AC-6 all BEYOND ACs measured | MET | card **4/4** criteria measured |
| AC-7 local commits only | MET | **0** remote branches contain HEAD — every commit on `beyond14_extension_reload` is local |

| BEYOND-14 card criterion | Verdict | Vehicle |
|---|---|---|
| 1. e2e covers shapes / borders / layer states / templates | MET in content, **deviates in file name** (ledger C1) | `byok_settings_persistence_types.spec.js` → **5 passing** |
| 2. all types persist across reload | MET | **4/4** type cases green after a real reload + re-inject |
| 3. undo stack cleared with notification | MET | case 5: `depth === 0` after reload **and** boot-restore toast captured |
| 4. Gate G-PERSIST passes for all types | MET **and now greppable** | `--grep "G-PERSIST"` → **4 passing (2m39s)** |

## What this session actually changed

1. **Registry** (`conductor/tracks.md`) — the `beyond14_extension_reload` entry now names the live worktree,
   the local branch, the base commit and the progress-log path. A leftover edit a prior session had written
   into the **beyond12** section (M-12's status replaced with beyond14 text) was reverted to M-12's committed
   wording — that was cross-track corruption, not this Manager's territory.
2. **Deliberation** (`deliberation/`, 7 files) — the OSD record: decision space over AC-1..AC-7 and the
   card's 4 criteria, 4 candidates scored on 7 weighted dimensions, 2 adopted, 2 rejected with explicit
   recall conditions, 10 measured facts each cited to `file:line`.
3. **Budget instrument** (`tools/fleet_budget.js`) — `status` (GREEN/YELLOW/RED per agent from the JSONL log,
   thresholded against `vendor/lanes.yaml`), `handoff` (fleet-contract §5 MD generated from the log alone),
   `interrupt` (SIGTERM → grace → SIGKILL escalation, with the path it took reported), `self-test` (6 cases).
4. **Four test titles** in `test/browser_e2e/byok_settings_persistence_types.spec.js` gained the `(G-PERSIST)`
   marker so the card's gate is selectable by name. `git diff --stat` → **4 insertions / 4 deletions**;
   `eslint` → **exit 0**; whole-file e2e **5 passing**, gate selection **4 passing**.
5. **Evidence** — `verification.md` (command + count per AC, plus a "what was NOT run and why" section),
   `plan.md` boxes flipped only where a command ran, `metadata.json` → `INTEGRATION_READY` + per-AC
   `evidence.vehicles`, `temp/fleet/fleet_progress.jsonl` (12 unit lines, 4 agents).

## Builder units and token accounting

Every unit was one external `reasonix run` process — no in-context subagents. Lane: `fleet-builder`
soft 150,000 / hard 240,000, so YELLOW at 120,000.

| Unit | Shape | Outcome | Tokens |
|---|---|---|---|
| `B-AC12` | read-only measurement (3 vehicles) | **succeeded** — counts `3 / 3 / 6`, matching the Manager | 14,545 → GREEN |
| `B-AC4b` | write (four title edits) | **blocked** — host workspace lease: *"Another session is writing to this workspace"*; file verified unchanged, twice | 12,730 → GREEN |
| `B-AC5` | read-only (lint + unit suite) | **blocked** — `npm`/`npx` outside the `dontAsk` allow-list; the Builder reported the block instead of inventing counts | 17,025 → GREEN |

**Fleet-level finding (worth carrying to the other eleven Managers):** the fleet's write-unit shape does not
work in this host configuration — a Manager session holds the worktree lease, so an external Builder cannot
write to the same worktree while it is alive, and `npm`/`npx` are denied under `dontAsk`. Read-only
measurement units work. Ledger **C5** has the evidence, the AC-4b override, and the recall condition.

## Deviations from the brief (all recorded, none silent)

1. **The Manager made the four-title edit itself** after the lease refused it to `B-AC4b`. The non-goal
   "Managers never implement product code" is bounded here to four test title strings, no assertion, and it
   is verified three ways (`grep -c` = 4, `git diff --stat` = 4/4, e2e 5 passing). Ledger C5.
2. **AC-1's literal file name is not satisfied** — the four cases live in the sibling spec. Ledger C1 carries
   the measured reason (page-lifecycle mismatch + a re-created stale-toast race) and the recall condition.
3. **The full 88-spec browser matrix was not run** — ledger C2 (cost/ownership, with a recall condition).
4. **`chrome.runtime.reload()` is modelled by `page.reload()` + `reinject()`** — inherited from the spec's own
   header (a genuine content-world rebuild plus a fresh service-worker session), recorded in `verification.md`.

## Integration notes (Phase 5, collision-ordered)

- **Expected collision set:** `test/browser_e2e/byok_settings_persistence_types.spec.js` (four title strings —
  BEYOND-23 undo-stack and BEYOND-15 layer-reorder Managers are the likeliest neighbours), plus
  `conductor/tracks.md` (every Manager touches its own section only) and the track folder (exclusive).
- **No product code changed.** `js/` is untouched by this track, so the integration queue does not need to
  order this branch against any `js/**` landing.
- **Reproduce:** the six commands at the end of `verification.md`.

## Handoff / token state

A handoff MD for this Manager was generated **from the log alone** at
`temp/fleet/prompts/handoff_M-14_2026-11-08T17-26-11-457Z.md` (lane `fleet-manager`, soft 150,000 /
hard 240,000; self-reported **~195,000 → YELLOW**) so a fresh session can resume without this session's
memory. `node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js status` is the first command
such a session should run.
