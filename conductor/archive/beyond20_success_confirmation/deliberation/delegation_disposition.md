# delegation_disposition.md — Builder-per-AC granularity (M-20)

The Manager track inherits the orchestrator's per-AC Builder verdict (deliberation B,
`conductor/tracks/fleet_delegation_beyond12_28/deliberation/candidate_b_builder_granularity.md`). This
file records how M-20 applied it: the unit split, the spawn mechanism, and the MEASURED probe that
decided whether external Builders were actually usable in this host.

## 1. Unit split (per AC, Manager-authorized)

| unit | Builder | AC | files it may touch |
|---|---|---|---|
| U1 | B-20-A | AC-1, AC-2, AC-3, AC-4 (one unit — they are one code path: the save handler + its theme rules; splitting them would have three Builders editing one function) | `js/ai_settings.js`, `js/ui_theme.js`, `test/unit/byok_ai_settings.test.js` |
| U2 | B-20-B | AC-5 (the download save's artifact-naming) | `js/persistence.js`, `test/unit/persistence.test.js` |
| U3 | M-20 (Manager, no product code) | AC-6, AC-7 | `verification.md`, `plan.md`, `conductor/tracks.md`, `temp/fleet/fleet_progress.jsonl`, `final_report.md` |

The two Builder units are disjoint by file, which is what makes them safe to run in the same worktree:
`js/ai_settings.js` + `js/ui_theme.js` (U1) vs `js/persistence.js` (U2). Neither unit commits —
integration-ready commits are the Manager's, so no two Builders ever race the index.

## 2. Spawn mechanism — and the probe that decided it

External Builder sessions are `reasonix run` child processes in this worktree (the same mechanism the
project's idle gate uses for its own builder children, `reasonix.toml` → `[idle_gate] builder_*`).

Two routes exist. The **relay** route (`[[providers]] px-dndb-flash` → `http://127.0.0.1:38116`) was
probed FIRST and is **DOWN in this host** — measured 2026-11-08:

```
$ curl -s -m 3 -o /dev/null -w "relay:%{http_code}\n" http://127.0.0.1:38116/v1/models
relay:000            # curl exit 28 (operation timed out)
```

The **direct** route was then probed with a one-step no-op run, and it works:

```
$ ./reasonix.exe run -p --dir . --permission-mode dontAsk --max-steps 1 "Reply with exactly PROBE-OK"
2026/11/08 11:09:18 INFO sampling request written provider=deepseek-flash dest=api.deepseek.com body_bytes=28368 attempt=1
2026/11/08 11:09:19 INFO sampling response headers provider=deepseek-flash dest=api.deepseek.com attempt=1 status=200 ms_since_written=561
PROBE-OK
```

**Disposition:** Builders are spawned as external `reasonix run` processes on the direct
`deepseek-flash` route, with `--metrics <path>` so each unit's token state lands in
`temp/fleet/` and can be copied into `temp/fleet/fleet_progress.jsonl` (the log contract's
`token_state` field). If a Builder dies or exhausts its step bound, the Manager generates the handoff
MD from the progress log — never from memory — per the Orchestrator prompt §5.

## 3. Budget protocol applied

- Lane: `fleet-builder` for B-20-A / B-20-B, `fleet-manager` for M-20 (`vendor/lanes.yaml`).
- Poll cadence: every 3 turns (Manager → Builder). Poll = read the child's metrics file + `git status`
  in the worktree; a child past 80 % of its lane soft limit is SIGTERM'd and handed off (YELLOW), past
  100 % of hard is killed immediately (RED, handoff marked `RED-INTERRUPT`).
- Every completed unit appends exactly one line to `temp/fleet/fleet_progress.jsonl`.
