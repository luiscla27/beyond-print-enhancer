"""Phase 3 (Cluster C) runner — the orchestrator mandate's spawn + monitor loop.

WHY THIS EXISTS (measured 2026-11-13): the CLI's `spawn` verb launches the child
DETACHED (CREATE_NEW_PROCESS_GROUP | DETACHED_PROCESS) and RETURNS — the instrument's
own docstring says "the caller must still OUTLIVE the spawn (an orchestrator turn that
monitors, not a fire-and-forget bash call)". Every prior Phase-3 spawn from a transient
bash call produced a 0-byte events file and a dead PID (the host kills the detached
orphan when the launching process exits). This runner IS the outliving caller: it
spawns through the instrument's own spawn() (so state.json, the ledger and the events
JSONL are recorded identically), then stays alive tailing the events file until the
child's run_done (or a budget stop), and records the terminal outcome.

The child runs --dir ITS OWN worktree (probe P8's lease-wedge cure) with the project's
config surface materialized in it (reasonix.toml, .reasonix/skills, prompts/, vendor/,
temp/secrets.env, reasonix.exe) so it resolves the project relay — the ceo-mission
skill's BOOT relay rule.
"""
from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent.parent  # repo root (temp/scratch/<file>)
sys.path.insert(0, str(HERE / "vendor" / "tools"))

from orchestrator import spawn, live_session_state  # noqa: E402
from orchestrator import state as orch_state           # noqa: E402
from orchestrator import monitor as mon                # noqa: E402

TRACK = "accessibility_rescore_20261112"
PHASE = "3"

TASK_PATH = HERE / "temp" / "scratch" / "phase3_cluster_c_task.txt"
WORKTREE = HERE / "temp" / "idlegate" / "worktrees" / "20261113-phase3-clusterC-wt"
HANDOFF = (HERE / "conductor" / "tracks" / TRACK / "orchestrator" /
           "handoffs" / "phase2_handoff.json")


def main() -> int:
    task_text = TASK_PATH.read_text(encoding="utf-8")
    handoff_text = HANDOFF.read_text(encoding="utf-8") if HANDOFF.is_file() else None

    print("[runner] spawning phase session via orchestrator.spawn() ...", flush=True)
    result = spawn(
        TRACK, PHASE, task_text,
        "dontAsk",
        max_steps=None,
        handoff_text=handoff_text,
        previous_report=None,
        worktree=str(WORKTREE),
    )
    print("[runner] spawn result:", json.dumps(result, indent=1, sort_keys=True), flush=True)

    events_path = Path(result["events_path"])
    pid = result["pid"]
    print("[runner] child pid=%s events=%s — monitoring (parent stays alive)"
          % (pid, events_path), flush=True)

    # MONITOR: tail the events JSONL until run_done / death. The CLI's monitor
    # verb waits on the state machine; here we watch the events file AND the
    # process, because the child's run_done fills session_id.
    deadline_s = 60 * 60  # one hour hard ceiling for this phase session
    started = time.time()
    saw_run_done = False
    while time.time() - started < deadline_s:
        # process alive?
        alive = False
        try:
            proc = subprocess.run(
                ["powershell.exe", "-NoProfile", "-Command",
                 "Get-Process -Id %d -ErrorAction SilentlyContinue | "
                 "Select-Object -ExpandProperty Id" % pid],
                capture_output=True, text=True, timeout=30)
            alive = str(pid) in (proc.stdout or "")
        except Exception:
            alive = False
        size = events_path.stat().st_size if events_path.is_file() else 0
        state = live_session_state(TRACK) or {}
        print("[runner] t=%.0fs pid_alive=%s events_bytes=%d state=%s"
              % (time.time() - started, alive, size, state.get("state")), flush=True)
        if size:
            tail = events_path.read_bytes()[-400:].decode("utf-8", "replace")
            if "run_done" in tail:
                saw_run_done = True
                print("[runner] run_done observed in events tail", flush=True)
        # completion: the child exited (run_done in its events = a clean end)
        report = (HERE / "conductor" / "tracks" / TRACK / "orchestrator" /
                  "reports" / "3_report.md")
        if report.is_file() and saw_run_done:
            print("[runner] phase report present + run_done — phase session completed",
                  flush=True)
            break
        if not alive:
            # the child has exited; read the whole events file for run_done
            body = (events_path.read_bytes().decode("utf-8", "replace")
                    if events_path.is_file() else "")
            saw_run_done = "run_done" in body
            print("[runner] child exited: run_done=%s events_bytes=%d"
                  % (saw_run_done, len(body)), flush=True)
            break
        time.sleep(20)

    # record the terminal outcome through the instrument (releases the lock)
    outcome = "completed" if saw_run_done else "red_kill"
    detail = ("runner: child pid=%s run_done=%s events_bytes=%d"
              % (pid, saw_run_done,
                 events_path.stat().st_size if events_path.is_file() else 0))
    subprocess.run([sys.executable, str(HERE / "vendor" / "tools" / "orchestrator" / "cli.py"),
                    "outcome", "--track", TRACK, "--outcome", outcome, "--detail", detail],
                   cwd=str(HERE))
    print("[runner] outcome recorded: %s (%s)" % (outcome, detail), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
