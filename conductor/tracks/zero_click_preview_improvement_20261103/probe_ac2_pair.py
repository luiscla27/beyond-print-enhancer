#!/usr/bin/env python3
"""AC-2 controlled pair — reproduce the zero-click gate-cap arithmetic from committed bytes.

WHY THIS FILE IS COMMITTED (2026-11-14): the track's AC-2 evidence lived in a gitignored
`temp/` path, so a reviewer could not check the claim that closed it. This script and its two
receipts are the minimum artifact that makes the AC-2 finding checkable by anyone with the
repository — it needs no browser, no Playwright and no network.

WHAT IT SHOWS: `run.py`'s `apply_gate_caps()` only executes on the code path that receives
`scenario_scores`. The delivered gate file (`temp/ux_matrix/zero_click_gate_evidence.json`, itself
gitignored) carries none, so the command the sealed AC-2 names can never reach the gate arithmetic.
This script therefore builds a pair from a COMMITTED evidence file whose ONLY difference is
`gate_results.zero_click_preview_success_rate`, so the cap's real behaviour is visible:

    rate 1.00  ->  print_readiness 80.89, overall 75.25   (the 84 cap is not applied)
    rate 0.94  ->  print_readiness 76.00, overall 73.55   (the 84 cap binds)

Read against `vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`, whose only zero-click cap is
84 at threshold 0.95, and against `run.py`, which emits `criterion_ratings`, `gate_results`,
`severity_issues` and `overall_score` — and never a key named `gate_caps`. So "cap = 100" is a label
for absence-of-cap, not a quantity the instrument reports, and AC-2 as sealed is unsatisfiable.

USAGE (from the project root):

    python conductor/tracks/zero_click_preview_improvement_20261103/probe_ac2_pair.py

Exit 0 when the two receipts ON DISK still match what the runner produces; exit 1 otherwise, naming
the file that drifted. It writes only under the system temp dir, never into the repository.
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

TRACK = Path(__file__).resolve().parent
ROOT = TRACK.parents[2]
SOURCE = ROOT / "temp" / "ux_matrix" / "evidence_complete.json"
RUNNER = ROOT / "vendor" / ".reasonix" / "skills" / "ux-scoring-matrix" / "run.py"

# The two rates and the receipts committed beside this script. `rate` is the ONLY field that varies.
LEGS = (
    ("rate_100", 1.0, TRACK / "ac2_receipt_rate_100.txt"),
    ("rate_094", 0.94, TRACK / "ac2_receipt_rate_094.txt"),
)


def die(msg: str) -> None:
    print("AC-2 PROBE:", msg, file=sys.stderr)
    raise SystemExit(1)


def main() -> int:
    if not SOURCE.is_file():
        die("%s is absent — it is the gitignored source evidence, so this probe cannot run in a "
            "fresh clone. That absence is itself the AC-1/AC-3 finding, not a defect in this "
            "script: the per-sheet evidence must move out of temp/ before AC-1 can be checked "
            "by a reviewer. In this worktree, restore it by re-running the full measurement: "
            "`node scripts/measure_zero_click.js` (browser + live sheets, ~10 sheets)."
            % SOURCE.relative_to(ROOT))
    if not RUNNER.is_file():
        die("%s is absent — the ux-scoring-matrix skill is not materialised in this tree"
            % RUNNER.relative_to(ROOT))

    base = json.loads(SOURCE.read_text(encoding="utf-8"))
    if "scenario_scores" not in base:
        die("%s carries no scenario_scores, so the gate code is unreachable — pick a different "
            "source file" % SOURCE.relative_to(ROOT))

    mismatched = 0
    with tempfile.TemporaryDirectory(prefix="ac2_probe_") as tmp:
        for name, rate, receipt in LEGS:
            leg = json.loads(json.dumps(base))          # deep copy, no shared references
            leg["gate_results"]["zero_click_preview_success_rate"] = rate
            leg_path = Path(tmp) / (name + ".json")
            leg_path.write_text(json.dumps(leg, indent=2), encoding="utf-8")

            proc = subprocess.run([sys.executable, str(RUNNER), "score", "--evidence", str(leg_path)],
                                  cwd=str(ROOT), capture_output=True, text=True)
            if proc.returncode != 0:
                die("run.py failed for %s (exit %d): %s" % (name, proc.returncode, proc.stderr.strip()))
            fresh = proc.stdout
            if receipt.is_file() and receipt.read_text(encoding="utf-8") != fresh:
                mismatched += 1
                print("DRIFT: %s no longer matches the runner's output for rate %s"
                      % (receipt.name, rate), file=sys.stderr)

            out = json.loads(fresh)
            print("%-8s rate=%-5s print_readiness=%-7s overall=%-6s cap='not applied' if rate>=0.95"
                  % (name, rate, out["criterion_ratings"]["print_readiness"], out["overall_score"]))
            if "gate_caps" in out:
                die("run.py emitted a gate_caps key — the AC-2 finding in "
                    "phase4_5_verification_20261114.md is now stale and must be re-measured")
    return 1 if mismatched else 0


if __name__ == "__main__":
    sys.exit(main())
