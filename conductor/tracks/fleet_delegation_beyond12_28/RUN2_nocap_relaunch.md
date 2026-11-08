# RUN 2 — the no-cap relaunch, and the two launcher defects it fixes

**Recorded:** 2026-11-08 · **Track:** `fleet_delegation_beyond12_28` (parent) · **Status:** RUN 2 live

This file exists because the fix itself lives in `temp/fleet/supervise_managers.py`, and `/temp/`
is gitignored (`.gitignore:137`). Without a tracked record, a change to that launcher would leave
no durable trace — the same reasoning the project already applies to `scripts/utility_telemetry.py`.

## What RUN 1 actually was

RUN 1 (2026-11-07, 12 Managers) ended with **all 12 processes exiting 1** and
`fleet_progress.jsonl` at **0 bytes in all 12 worktrees**. The supervisor's own log recorded it
as twelve failures:

```
{"ts": "2026-11-08T02:55:20", "alive": [], "exited": {"M-12": 1, ..., "M-27": 1},
 "progress_bytes": {all twelve: 0}}
```

Every one of the 12 `.err` files ended with the same line — which is the whole diagnosis:

```
error: paused after 40 tool-call rounds (--max-steps) — the work so far is saved;
send another message to continue, or set --max-steps higher or to 0 for no limit
```

So the exit code meant **paused**, not failed. The supervisor read a suspension as a death.

### What survived the cap (the reconnaissance, per Manager)

| Manager | Farthest state reached at 40 rounds |
|---|---|
| M-12 | brief + contract read; e2e baseline measured (6 passing); a defect candidate located; deliberation not started |
| M-13 | analysis complete; retry machinery found already shipped by an earlier commit; relay 502 recorded |
| M-14 | reconnaissance complete; contract reconciled; implementation not started |
| M-15 | recon complete; concluded BEYOND-15 is already AC-6 of `ux_quick_wins_20261025` and shipped at HEAD |
| M-20 | mid-investigation; environment mapped; no code written |
| M-21 | brief + contract read and reconciled; mid-execution, no files |
| M-22 | grounded; a measurement probe still running at the cap |
| M-23 | briefed, scoped, baseline measured; no product code |
| M-24 | baseline e2e measurement in flight; no product code, no artifacts, no commits |
| M-25 | groundwork measured, deliberation started |
| M-26 | environment repaired (empty `node_modules` symlinks → `npm install`), then capped |
| M-27 | **OSD deliberation DONE and written** — 9 premises P1–P9, 5 decision points, 5/5 ADOPTED — capped mid-edit |

M-14 and M-15 each landed a commit under RUN 2 before their RUN-1 work was superseded:
`e0e095c` (M-14 registry points at the live worktree + Phase 2 status) and `d90fb61`
(BEYOND-15 deliberation sealed + budget/handoff instrument).

## Defect A — the round ceiling was smaller than the brief

The brief handed to each Manager is a **six-step full-track Sprint**:

1. read the operating brief
2. read the track contract (`metadata.json`, `spec.md`, `plan.md`)
3. run the OSD deliberation and seal it under `deliberation/`
4. execute the work, local commits only
5. append one JSON line per completed unit to `fleet_progress.jsonl`
6. write `final_report.md` and commit it

Reading the brief and contract alone pushed sampling bodies past 300 KB. Step 3 — the sealed
deliberation — is itself a multi-file deliverable. A 40-round cap cannot reach step 5, which is
exactly what 0 bytes in twelve `fleet_progress.jsonl` files measures.

**Fix:** `max_steps` now defaults to `"0"` (the client's own no-limit value) instead of `"40"`,
with the measured reason written at the site. An explicit `--max-steps N` is still honoured for
short probe runs.

## Defect B — the launcher was not process-detached

The original spawn was a bare `Popen(...)`. Two whole waves were then truncated mid-HTTP-request
when the foreground wrapper that started the supervisor was killed:

```
10:44:27 INFO sampling request written ... body_bytes=293666 attempt=1
10:44:28 INFO sampling response headers ... status=200 ms_since_written=712
<EOF — no completion line, no error line>
```

That tail is indistinguishable from a crash to anyone reading the log later, and it destroyed a
293 KB sampling body's worth of work. **Fix:** every Manager is now spawned with
`creationflags=subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP`, so the fleet
outlives the shell that mentioned it.

## RUN 2 — measured launch state

Relaunched 2026-11-08 11:10 from `temp/fleet/supervise_managers.py` (no arguments, so the new
`0` default applies):

| Manager | PID | worktree | live `--max-steps` |
|---|---|---|---|
| M-12 | 17688 | beyond12 | 0 |
| M-13 | 16936 | beyond13 | 0 |
| M-14 | 15524 | beyond14 | 0 |
| M-15 | 12480 | beyond15 | 0 |
| M-20 | 5288 | beyond20 | 0 |
| M-21 | 18084 | beyond21 | 0 |
| M-22 | 11376 | beyond22 | 0 |
| M-23 | 2952 | beyond23 | 0 |
| M-24 | 16624 | beyond24 | 0 |
| M-25 | 17532 | beyond25 | 0 |
| M-26 | 17256 | beyond26 | 0 |
| M-27 | 13348 | beyond27 | 0 |

Verified from the **running processes' own command lines**
(`Get-CimInstance Win32_Process` filtered on `--dir`), not from the script text — all twelve read
`steps=0` and all twelve name their own worktree. That is the same "verify the running image, not
the file" rule this project already follows for the gateway.

**Managers are spawning Builders.** `builder_B13-U1` (pid 10980, `--max-steps 150`, worktree
`beyond13`) was observed as a child — the first machine-visible proof that the three-level
hierarchy is actually three levels, rather than twelve Managers doing product work themselves.

**All twelve are burning.** Sampling request bodies sampled at 11:11–11:12 range from 253,965 B
(M-27) to 460,150 B (M-20), and every worktree's `.err` mtime advanced between monitor ticks.

## Monitoring

`temp/fleet/monitor_fleet.py` polls every 30 s and writes two stores under `temp/fleet/`:

- `monitor_ticks.jsonl` — one JSON line per tick (per-manager commits / progress bytes / out / err
  sizes and mtimes, plus the supervisor's alive/exited sets)
- `monitor_report.txt` — the human digest, with deltas inlined (`err 27813->30183, err_active`)

It watches four signals because no single one is sufficient: **commits** prove work landed,
**`fleet_progress.jsonl`** is the contract's own progress log, **`.out`** holds a Manager's status
narrative, and **`.err` mtime** is the liveness proxy that distinguishes "deliberating" from
"wedged". An idle Manager's `.err` stops growing.

**Ambiguity to remember:** `fleet_progress.jsonl` at 0 bytes is *not* proof of a dead Manager. It
means "no unit finished", which is true both of a healthy deliberation phase and of a wedged fleet
— which is why the err-mtime liveness signal exists beside it.

## Filed upstream

The two defects are properties of the **contract the skill hands out**, not of this consumer's
tasks: the playbook says read-brief → read-contract → deliberate → work, and says nothing about the
round budget that shape needs or about detaching the members from the launcher's process group.
Every consumer following it literally reproduces both.

Filed as **`MSF-473`** — `MSF-FLEET-DELEGATION-STEP-CAP-AND-PROCESS-DETACH` on the MSF tracker
(kind `Defect`, state `Triage`, origin `dndbeyond-printenhance`), with three acceptance criteria
covering the round-ceiling floor, the resumable-vs-failed exit-code distinction, and the process
detachment requirement.
