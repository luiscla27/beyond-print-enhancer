/**
 * interrupt_fixture.js — M-14 ACL-4 protocol test fixture (scratch, temp/ only).
 *
 * Spawns a detached, long-lived child and publishes its pid so the Manager can interrupt it with
 * `tools/fleet_budget.js interrupt --pid N`. The child is a plain Node process holding a timer open;
 * it has no business logic and writes nothing. `node interrupt_fixture.js` → prints the pid.
 */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const pidFile = path.join(__dirname, "fixture.pid");
const child = spawn(process.execPath, [path.join(__dirname, "idle_child.js")], {
  detached: true,
  stdio: "ignore",
});
child.unref();
fs.writeFileSync(pidFile, String(child.pid));
process.stdout.write("spawned " + child.pid + " (pid file: " + pidFile + ")\n");
