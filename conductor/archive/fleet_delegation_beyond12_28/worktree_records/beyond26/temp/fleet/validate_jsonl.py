import json
import sys

path = "temp/fleet/fleet_progress.jsonl"
lines = [ln for ln in open(path, encoding="utf-8").read().splitlines() if ln.strip()]
bad = 0
for i, ln in enumerate(lines, 1):
    try:
        rec = json.loads(ln)
        assert rec["agent"] == "M-26", rec.get("agent")
        assert rec["issue"] == "BEYOND-26"
        assert rec["status"] == "done"
        assert set(["used", "soft", "hard"]).issubset(rec["token_state"])
        print("OK  line %d  ac=%s commands=%d touched=%d" % (i, rec["ac"], len(rec["commands"]), len(rec["touched"])))
    except Exception as exc:  # noqa: BLE001 - diagnostic script
        bad += 1
        print("BAD line %d: %s" % (i, exc))

meta = json.load(open("conductor/tracks/beyond26_spells_ui/metadata.json", encoding="utf-8"))
print("metadata.json OK: status=%s completed=%s card_acs=%d evidence_keys=%d"
      % (meta["status"], meta["completed"], len(meta["card_acs"]), len(meta["evidence"])))
sys.exit(1 if bad else 0)
