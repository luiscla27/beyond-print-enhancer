# Phase 3 (Cluster C) — unattended-run escalation, 2026-11-13

**Status: BLOCKED — the phase session cannot be run unattended with today's tooling.**
No Cluster C product work was delivered. This record states exactly what was tried, what each
attempt measured, and what the next session (or the operator) must change.

---

## What was asked

Run conductor Phase 3 (Cluster C — residual names/states: icon-only button labels, live regions,
`aria-expanded`/`aria-controls`) as a conductor phase session via `skill/orchestrator` /
`skill/right-track2`, per this track's `plan.md` and `orchestrator/reports/phase3_brief.md`.

## Cumulative attempts (the fleet's cumulative-approach rule — every attempt, measured)

| # | Launch | Result | Measured evidence |
|---|---|---|---|
| 1 | `cli.py spawn --phase 3` from a transient bash tool call | child died before writing | PID 16216 gone; events `3_20261113T180620Z_events.jsonl` **0 bytes**; `state.session_id` never filled |
| 2 | same, immediately re-issued | identical failure | PID 5220 gone; events `3_20261113T181544Z_events.jsonl` **0 bytes** |
| 3 | `spawn --permission-mode dontAsk` (probe brief) | identical failure | PID 11396 gone; events `3_20261113T200845Z_events.jsonl` **0 bytes** |
| 4 | `phase3_runner.py` — an outliving caller (v1): `spawn()` from the MAIN checkout with `--dir <worktree>` | child RAN 181 s, then `run_done ok:false`, **zero files written** | `3_20261113T202435Z_events.jsonl`: 4,060 lines, 140 tool dispatches, 4 `loop_guard` notices, `run_done` `{"ok":false,"num_turns":0,"input_tokens":2190316}`; worktree `git status` showed no product change |
| 5 | `phase3_runner_v2.py` — worktree-ROOTED (cwd + `sys.path` + `project_root()` all inside the worktree, no `--dir`), outliving caller | child RAN 294 s, then `run_done ok:false`, **zero files written** | `3_20261113T203050Z_events.jsonl`: 360,557 bytes, 160 tool dispatches, 2 `loop_guard` notices, `run_done` `{"ok":false,"num_turns":0,"input_tokens":4106475}` |

`REPEATED_FAILURE` applies: same executable + same arguments failing a SECOND time gets no third
attempt. Attempts 4 and 5 are the same class (outliving caller, worktree-rooted), so the loop stops
here rather than burning a sixth session's budget.

## Root cause, split into what is MEASURED and what is INFERRED

### Measured (reproducible here)

1. **The launcher must outlive the spawn — attempt 3 vs attempts 1-2.** The instrument's own
   docstring (`vendor/tools/orchestrator/__init__.py:328-333`) says "the caller must still OUTLIVE
   the spawn (an orchestrator turn that monitors, not a fire-and-forget bash call)". Reproduced
   directly: `CREATE_NEW_PROCESS_GROUP | DETACHED_PROCESS` with the parent exiting immediately
   produced a **0-byte** events file; the same launch with the parent sleeping 90 s wrote 2,537 bytes
   ending in `run_done`. **Cured** by `phase3_launch/phase3_runner_v1.py` (the runner, kept out of `temp/` so the record outlives the scratch).
2. **`--dir` does not re-root the brief — attempt 4.** `spawn()` composes the brief from
   `project_root()`, not from `--dir`, so attempt 4 handed the child absolute write targets OUTSIDE
   its own checkout (track folder, report path, handoff path all in the main checkout). **Cured** by
   attempt 5, which roots the orchestrator itself in the worktree.
3. **Both argv forms work.** the launcher-lifetime probe (`phase3_launch/probe_launcher_lifetime.py`): bare `reasonix` and the absolute `reasonix.exe`
   both complete with `run_done ok:true` when the parent survives. argv selection is NOT the cause.
4. **The child's events are REDACTED** — `tool_name` is emitted as `tool_name_1..7`, no text/content
   payloads, `run_done.num_turns:0`. So the child's own reasoning and tool arguments cannot be read
   from the events stream; only counts and the error flags survive.

### Inferred (named as such, not asserted as measured)

The child loops on a **host gate that refuses state-changing work until a plan with acceptance
criteria exists** — `delivery-first mode requires acceptance criteria before state-changing work.
Call todo_write with a concrete, verifiable task list, then retry this tool call`. This session hit
that exact block twice on its own `bash` calls (the tool result is verbatim in this conversation),
and the child's profile is `delivery`/`balanced` with the same host defaults. That is consistent with
every measurement above: a phase brief that says "commit your work as a checkpoint" but never tells
the child to declare a plan first will retry the same refused write until the loop guard stops it,
then end `ok:false` having written nothing. **This is the shape of the defect filed as MSF-482**: an
unattended chain has no operator turn to clear a gate that demands one.

The bullet that would make this guess a measurement next time: run the phase session with
`--output-format stream-json` (or tail the session transcript) instead of only `--events-jsonl`, so
the refusal text is readable.

## What the next session should do (do NOT repeat attempts 1-5)

1. **Make the phase brief carry the gate's precondition.** The brief must instruct the child to open
   its task list with acceptance criteria as its FIRST act, before any write. This is a one-paragraph
   change to `vendor/tools/orchestrator/`'s brief template (`build_brief`) or to the mission's own
   dispatch text — and it is consumer-side, so it does not wait on MSF.
2. **Keep the two cured launch properties** — root the orchestrator in the child's worktree
   (`phase3_launch/phase3_runner_v2.py` is the working shape) and keep the caller alive to `run_done`.
3. **Read the child's refusal next time** via a transcript/stream-json channel; the redacted events
   stream cannot answer "why did it retry".

## Where the deliverables stand
- Cluster C (this phase): **NOT delivered** — no product files touched, no guard run changed, no
  criterion movement. The measured accessibility criterion stays at **77.0** (Cluster B).
- The MSF filing this phase was blocked by: **MSF-482**, filed and read back (see
  `docs/governance/MSF-482_ceo_mission_unattended_filing_20261113.md`).
- The track stays OPEN with its documented residual: A+B+C's optimistic ceiling is 88.67 < 90, so a
  severity-load cure (or a matrix re-baseline) is still required alongside Cluster C to reach AC-1.

## Durable copies of the launch instruments and probes

The probes were scratch artifacts while they were being iterated; the two that carry a finding are
kept beside this record so the measurements remain re-runnable after `temp/` is swept:

- `phase3_launch/probe_launcher_lifetime.py` — the launcher-lifetime probe (parent exits immediately
  = 0-byte events; parent outlives = `run_done ok:true`).
- `phase3_runner_v1.py` — attempt 4's runner (outliving caller, main checkout + `--dir` worktree).
- `phase3_runner_v2.py` — attempt 5's runner (orchestrator rooted in the child's worktree, no
  `--dir`). **This is the shape to reuse.**
- `cluster_c_task.txt` — the Phase 3 task text handed to the child.
