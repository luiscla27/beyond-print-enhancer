"""Scratch one-off: assert the track's metadata.json still parses and carries the required keys."""
import io
import json

path = "conductor/tracks/beyond25_upload_lifecycle/metadata.json"
data = json.load(io.open(path, encoding="utf-8"))
required = ["name", "id", "msf_key", "parent", "status", "goal", "acceptance_criteria", "evidence", "delivery"]
missing = [k for k in required if k not in data]
print("keys:", len(data), "missing:", missing)
print("status:", data["status"], "completed:", data["completed"])
print("ACs:", len(data["acceptance_criteria"]["criteria"]))
