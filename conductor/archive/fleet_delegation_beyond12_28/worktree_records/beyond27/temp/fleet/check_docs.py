import io
import json
import sys

p = "conductor/tracks/beyond27_panel_real_estate/metadata.json"
data = json.load(io.open(p, encoding="utf-8"))
print("METADATA JSON OK")
print("keys:", sorted(data.keys()))
print("delivery.commits:", len(data["delivery"]["commits"]))
print("pushed:", data["delivery"]["pushed"])

lines = io.open("temp/fleet/fleet_progress.jsonl", encoding="utf-8").read().strip().splitlines()
print("progress lines:", len(lines))
for line in lines:
    row = json.loads(line)
    print(" ", row["ac"], row["status"], len(row["commands"]), "commands,", len(row["touched"]), "files")
sys.exit(0)
