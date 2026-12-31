const fs = require("fs");
const p = "conductor/tracks/beyond12_settings_export/metadata.json";
const j = JSON.parse(fs.readFileSync(p, "utf8"));
console.log("OK metadata.json parses; keys:", Object.keys(j).join(","));
console.log("ac_status rows:", Object.keys(j.evidence.ac_status).length, "commits:", j.delivery.commits.length);
const lines = fs.readFileSync("temp/fleet/fleet_progress.jsonl", "utf8").trim().split(/\r?\n/);
let ok = 0;
for (const l of lines) { JSON.parse(l); ok += 1; }
console.log("fleet log: " + ok + "/" + lines.length + " lines parse");
