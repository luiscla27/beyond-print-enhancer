"""Attempt 6 — Cluster C phase session (the cured launch).

Root causes measured 2026-11-13 (phase3_escalation_unattended_run_20261113.md +
phase3_launch/permission_mode_probe.md + temp/scratch/diag_perm_modes.py):
  * dontAsk DENIES write_file ("blocked: denied by permission policy — deny list").
    auto / acceptEdits / bypassPermissions all WROTE. bash works under acceptEdits
    AND auto (diag_bash_perm.py: node --version returned).
  * The instrument's own rules block (vendor/prompts/iterations/rules.json,
    orchestrator.spawn) sets framework_default_permission_mode = "acceptEdits" and
    names the non-writing-mode class a DECLARED DEFECT. Attempts 4/5 overrode the
    default to dontAsk — the defect class, measured.
  * The brief never carried the host's delivery-first gate precondition
    (todo_write with acceptance criteria BEFORE any state-changing call).
    v3's task text makes that the FIRST ACT instruction.

v3 keeps the two cured launch properties (outliving caller; orchestrator rooted in
the worktree so build_brief's project_root() paths land inside the child's own
checkout) and composes the instrument's OWN state machine (state.acquire ->
append_ledger -> record_terminal) instead of bypassing it. spawn() is not called
only because it does not expose --trajectory; the argv below is byte-for-byte
spawn()'s argv plus --trajectory (the unredacted channel measured in
temp/scratch/diag_toolcall.py: tool name + args + tool_result output survive).

Usage: python phase3_runner_v3.py <worktree-root>
"""
from __future__ import annotations

import subprocess
import sys
import time
from pathlib import Path

WT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None
if WT is None or not (WT / "vendor" / "tools" / "orchestrator" / "__init__.py").is_file():
    raise SystemExit("usage: phase3_runner_v3.py <worktree-root> (orchestrator materialized)")

TRACK = "accessibility_rescore_20261112"
PHASE = "3"
HERE = Path(__file__).resolve().parent

sys.path.insert(0, str(WT / "vendor" / "tools"))
import os  # noqa: E402

os.chdir(WT)

from orchestrator import (build_brief, resolve_permission_mode, rules_read,  # noqa: E402
                          orchestrator_tree, append_ledger, record_terminal)
from orchestrator import state  # noqa: E402

TASK_PATH = HERE / "cluster_c_task_v3.txt"
HANDOFF = WT / "conductor" / "tracks" / TRACK / "orchestrator" / "handoffs" / "phase2_handoff.json"
REPORT = WT / "conductor" / "tracks" / TRACK / "orchestrator" / "reports" / "3_report.md"
TRAJ = WT / "conductor" / "tracks" / TRACK / "orchestrator" / "events" / "3_trajectory.jsonl"


def main() -> int:
    assert Path(__import__("orchestrator").project_root()).resolve() == WT, \
        "the brief would carry the wrong paths"

    task_text = TASK_PATH.read_text(encoding="utf-8")
    handoff_text = HANDOFF.read_text(encoding="utf-8") if HANDOFF.is_file() else None

    brief = build_brief(TRACK, PHASE, task_text, handoff_text, None)
    mode = resolve_permission_mode(None)  # no override -> framework default acceptEdits
    events_path = orchestrator_tree(TRACK) / "events" / ("%s_%s_events.jsonl" % (
        PHASE, time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())))
    events_path.parent.mkdir(parents=True, exist_ok=True)

    # sequentiality: compare-and-set acquire BEFORE the launch (spawn()'s own order)
    record = {
        "session_id": None,
        "phase": PHASE,
        "track": TRACK,
        "pid": None,
        "permission_mode": mode,
        "events_path": str(events_path),
        "spawn_argv": None,
        "budget_envelope": rules_read.budget_values(),
        "status": "acquired",
        "launcher": "phase3_runner_v3 (trajectory channel)",
    }
    acquired = state.acquire(TRACK, record)

    argv = [str(WT / "reasonix.exe"), "run", "--events-jsonl",
            "--permission-mode", mode,
            "--trajectory", str(TRAJ),
            "-p", brief]
    acquired["spawn_argv"] = argv
    state._write_atomic(state.state_path(TRACK), acquired)

    kw = {}
    if sys.platform == "win32":
        kw["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP | subprocess.DETACHED_PROCESS
    proc = subprocess.Popen(argv, cwd=str(WT),
                            stdout=open(events_path, "wb"), stderr=subprocess.STDOUT,
                            **kw)
    acquired["pid"] = proc.pid
    state._write_atomic(state.state_path(TRACK), acquired)
    append_ledger(TRACK, {"event": "session_spawn", "phase": PHASE, "pid": proc.pid,
                          "permission_mode": mode, "events_path": str(events_path),
                          "brief_chars": len(brief), "trajectory": str(TRAJ)})
    print("[runner v3] mode=%s pid=%s events=%s traj=%s brief_chars=%d"
          % (mode, proc.pid, events_path, TRAJ, len(brief)), flush=True)

    # monitor to child exit (the outliving-caller property)
    deadline_s = 90 * 60
    started = time.time()
    last_size = -1
    while time.time() - started < deadline_s:
        if proc.poll() is not None:
            break
        size = events_path.stat().st_size if events_path.is_file() else 0
        if size != last_size:
            print("[runner v3] t=%.0fs events_bytes=%d report=%s traj_bytes=%d"
                  % (time.time() - started, size, REPORT.is_file(),
                     TRAJ.stat().st_size if TRAJ.is_file() else 0), flush=True)
            last_size = size
        time.sleep(20)
    if proc.poll() is None:
        # deadline reached with the child still alive: kill it (the red boundary's
        # hard-stop property) rather than orphan it past the envelope
        proc.kill()
        proc.wait()
        print("[runner v3] DEADLINE reached — child killed", flush=True)

    body = events_path.read_text(encoding="utf-8", errors="replace") if events_path.is_file() else ""
    ok = ('"ok":true' in body) or ('"ok": true' in body)
    outcome = "completed" if (ok and REPORT.is_file()) else "red_kill"
    detail = ("runner-v3 (worktree-rooted, framework mode=%s, trajectory channel): pid=%s "
              "run_done_ok=%s report=%s events_bytes=%d traj_bytes=%d"
              % (mode, proc.pid, ok, REPORT.is_file(), len(body),
                 TRAJ.stat().st_size if TRAJ.is_file() else 0))
    record_terminal(TRACK, "unknown", outcome, detail)
    print("[runner v3] outcome: %s (%s)" % (outcome, detail), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
