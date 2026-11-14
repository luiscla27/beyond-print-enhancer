"""Phase 3 (Cluster C) runner — v2, WORKTREE-ROOTED.

WHY v2 (measured 2026-11-13, run 3): `spawn()` builds its brief from `project_root()`,
and it writes ABSOLUTE track/report/handoff paths into that brief. Launching from the
main checkout with `--dir <worktree>` therefore handed the child a set of write targets
OUTSIDE its own workspace: the session ran 181 s, made 140 tool calls, hit the loop
guard four times and ended `run_done ok:false` with ZERO files written.

v2 roots the orchestrator ITSELF in the worktree: cwd + sys.path + project_root() all
resolve to the worktree, whose config surface (reasonix.toml, .reasonix/skills,
prompts/, vendor/, temp/secrets.env, reasonix.exe) and track folder are materialized
beside it. The brief's absolute paths then land INSIDE the child's own checkout, and
no `--dir` is needed because the child's cwd already IS its project root.

Run 1/2's failure is also cured here: this process OUTLIVES the spawn (the instrument's
own docstring requirement) and monitors to run_done.
"""
from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

WT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None
if WT is None or not (WT / "vendor" / "tools" / "orchestrator" / "__init__.py").is_file():
    raise SystemExit("usage: phase3_runner_v2.py <worktree-root> (with vendor/tools materialized)")

sys.path.insert(0, str(WT / "vendor" / "tools"))
import os

os.chdir(WT)

from orchestrator import spawn, project_root                  # noqa: E402
from orchestrator import live_session_state                    # noqa: E402

TRACK = "accessibility_rescore_20261112"
PHASE = "3"

TASK_PATH = Path(r"C:\luiscla27\projects\dndbeyond-printenhance\temp\scratch"
                 r"\phase3_cluster_c_task.txt")
HANDOFF = WT / "conductor" / "tracks" / TRACK / "orchestrator" / "handoffs" / "phase2_handoff.json"
REPORT = WT / "conductor" / "tracks" / TRACK / "orchestrator" / "reports" / "3_report.md"


def main() -> int:
    print("[runner] project_root() =", project_root(), flush=True)
    assert Path(project_root()).resolve() == WT, "the brief would carry the wrong paths"

    task_text = TASK_PATH.read_text(encoding="utf-8")
    handoff_text = HANDOFF.read_text(encoding="utf-8") if HANDOFF.is_file() else None

    result = spawn(TRACK, PHASE, task_text, "dontAsk",
                   handoff_text=handoff_text, previous_report=None, worktree=None)
    events_path = Path(result["events_path"])
    pid = result["pid"]
    print("[runner] child pid=%s events=%s" % (pid, events_path), flush=True)

    deadline_s = 60 * 60
    started = time.time()
    while time.time() - started < deadline_s:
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
        st = live_session_state(TRACK) or {}
        print("[runner] t=%.0fs alive=%s events_bytes=%d state=%s report=%s"
              % (time.time() - started, alive, size, st.get("state"), REPORT.is_file()),
              flush=True)
        if not alive:
            body = events_path.read_text(encoding="utf-8", errors="replace") if size else ""
            ok = '"ok":true' in body or '"ok": true' in body
            print("[runner] child exited: run_done_ok=%s events_bytes=%d report=%s"
                  % (ok, len(body), REPORT.is_file()), flush=True)
            break
        time.sleep(20)

    body = events_path.read_text(encoding="utf-8", errors="replace") if events_path.is_file() else ""
    ok = ('"ok":true' in body) or ('"ok": true' in body)
    outcome = "completed" if (ok and REPORT.is_file()) else "red_kill"
    detail = ("runner-v2 (worktree-rooted): pid=%s run_done_ok=%s report=%s events_bytes=%d"
              % (pid, ok, REPORT.is_file(), len(body)))
    subprocess.run([sys.executable, str(WT / "vendor" / "tools" / "orchestrator" / "cli.py"),
                    "outcome", "--track", TRACK, "--outcome", outcome, "--detail", detail],
                   cwd=str(WT))
    print("[runner] outcome: %s (%s)" % (outcome, detail), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
