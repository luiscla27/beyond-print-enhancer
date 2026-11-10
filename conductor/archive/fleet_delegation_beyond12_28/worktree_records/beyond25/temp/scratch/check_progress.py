"""Scratch one-off: validate every line of temp/fleet/fleet_progress.jsonl parses."""
import io
import json

path = "temp/fleet/fleet_progress.jsonl"
need = ("agent", "issue", "ac", "status", "commands", "token_state", "touched")
bad = 0
with io.open(path, encoding="utf-8") as fh:
    for i, line in enumerate(fh, 1):
        line = line.strip()
        if not line:
            continue
        try:
            row = json.loads(line)
        except Exception as err:  # noqa: BLE001
            print("line", i, "PARSE FAIL", err)
            bad += 1
            continue
        missing = [k for k in need if k not in row]
        if missing:
            print("line", i, "MISSING", missing)
            bad += 1
print("lines ok" if not bad else "lines bad: %d" % bad)
