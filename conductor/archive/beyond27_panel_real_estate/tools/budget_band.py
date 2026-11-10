#!/usr/bin/env python
"""Budget-band classifier for the BEYOND Manager/Builer protocol (track beyond27_panel_real_estate).

WHY THIS EXISTS. The track's budget protocol (`spec.md` §4) is only a protocol if the band is
computed from a measurement rather than eyeballed. Every external Builder run writes its own
`--metrics` JSON, so the band is a pure function of that file plus the lane's soft/hard limits
(`vendor/lanes.yaml`: fleet-builder soft 150000 / hard 240000, `calibrated: false`).

Usage:

    python conductor/tracks/beyond27_panel_real_estate/tools/budget_band.py <metrics.json> [--soft N] [--hard N]

Prints one line per metrics file:  <path> used=<n> soft=<n> hard=<n> band=<GREEN|YELLOW|RED> pct=<f>

`--soft` / `--hard` exist so the YELLOW and RED branches can be REHEARSED on real metrics from a
run that never crossed a threshold — a rehearsal that is labelled as one, instead of an invented
"the Builder went yellow" claim.

Exit code: 0 for GREEN, 3 for YELLOW, 4 for RED (so a caller can branch on it), 2 on bad input.
"""

import argparse
import json
import os
import sys

DEFAULT_SOFT = 150000
DEFAULT_HARD = 240000


def used_tokens(metrics):
    """The token total a run actually consumed. Both halves count: the protocol is about the
    context a run holds, and a completion is what makes the next prompt wider."""
    prompt = int(metrics.get("prompt_tokens") or 0)
    completion = int(metrics.get("completion_tokens") or 0)
    return prompt + completion


def band_for(used, soft, hard):
    if used >= hard:
        return "RED", 4
    if used >= int(soft * 0.8):
        return "YELLOW", 3
    return "GREEN", 0


def classify(path, soft=DEFAULT_SOFT, hard=DEFAULT_HARD):
    with open(path, "r", encoding="utf-8") as fh:
        metrics = json.load(fh)
    used = used_tokens(metrics)
    band, code = band_for(used, soft, hard)
    pct = (100.0 * used / soft) if soft else 0.0
    return {
        "path": path,
        "used": used,
        "soft": soft,
        "hard": hard,
        "band": band,
        "pct_of_soft": round(pct, 1),
        "steps": metrics.get("steps"),
        "code": code,
    }


def main(argv):
    parser = argparse.ArgumentParser(description="Classify a reasonix --metrics file into GREEN/YELLOW/RED")
    parser.add_argument("metrics", nargs="+", help="one or more --metrics JSON files")
    parser.add_argument("--soft", type=int, default=DEFAULT_SOFT)
    parser.add_argument("--hard", type=int, default=DEFAULT_HARD)
    args = parser.parse_args(argv)

    worst = 0
    for path in args.metrics:
        if not os.path.exists(path):
            print("MISSING %s — no measurement, no band" % path)
            return 2
        try:
            row = classify(path, args.soft, args.hard)
        except (ValueError, OSError) as err:
            print("UNREADABLE %s (%s)" % (path, err))
            return 2
        print(
            "%s used=%d soft=%d hard=%d band=%s pct_of_soft=%s steps=%s"
            % (
                row["path"],
                row["used"],
                row["soft"],
                row["hard"],
                row["band"],
                row["pct_of_soft"],
                row["steps"],
            )
        )
        worst = max(worst, row["code"])
    return worst


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
