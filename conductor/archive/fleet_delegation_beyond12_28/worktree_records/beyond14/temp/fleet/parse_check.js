#!/usr/bin/env node
// scratch: parse-check the track metadata + the fleet JSONL log (read-only)
"use strict";
const fs = require("fs");
const meta = JSON.parse(fs.readFileSync("conductor/tracks/beyond14_extension_reload/metadata.json", "utf8"));
const lines = fs.readFileSync("temp/fleet/fleet_progress.jsonl", "utf8").split("\n").filter(Boolean);
let bad = 0;
for (const [i, l] of lines.entries()) {
  try { JSON.parse(l); } catch (e) { bad++; console.log("line", i + 1, "MALFORMED", e.message); }
}
console.log("metadata.json parses; status =", meta.status, "| delivery.commits =", meta.delivery.commits.length);
console.log("fleet_progress.jsonl lines =", lines.length, "| malformed =", bad);
process.exit(bad === 0 ? 0 : 1);
