import shutil
import subprocess
import sys
import os

binary = shutil.which("reasonix") or "reasonix"
argv = [binary, "run", "--events-jsonl", "--permission-mode", "dontAsk",
        "-p", "Reply with exactly ORPHAN_SURVIVAL_TEST and stop."]
ev_path = "temp/scratch/orphan_survival.jsonl"
with open(ev_path, "wb") as ev:
    kw = {}
    if sys.platform == "win32":
        kw["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP | subprocess.DETACHED_PROCESS
    p = subprocess.Popen(argv, cwd=os.getcwd(), stdout=ev, stderr=subprocess.STDOUT, **kw)
    print("spawned pid", p.pid, "-> exiting parent immediately")
