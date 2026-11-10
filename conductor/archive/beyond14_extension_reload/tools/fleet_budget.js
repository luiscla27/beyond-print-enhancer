#!/usr/bin/env node
/**
 * fleet_budget.js — M-14's budget-protocol instrument (track `beyond14_extension_reload`, spec §4).
 *
 * WHY THIS EXISTS
 * ---------------
 * The fleet contract makes the Manager responsible for watching its subordinates' token budgets:
 *
 *   YELLOW = subordinate at >= 80% of its lane SOFT limit -> interrupt, and the INSPECTOR (this
 *            Manager, never the subordinate) generates the handoff MD from `fleet_progress.jsonl`;
 *   RED    = >= 100% of its lane HARD limit -> interrupt immediately, handoff marked RED-INTERRUPT.
 *
 * Both thresholds are lane values, not opinions: `vendor/lanes.yaml` declares `fleet-manager` and
 * `fleet-builder` at soft_tokens 150000 / hard_tokens 240000 (source: reasonix.toml [agent]
 * context_budget_soft_tokens / _hard_tokens). So YELLOW fires at 120000 used.
 *
 * The handoff is generated FROM THE LOG, deliberately — nothing in it may depend on the
 * subordinate's memory (fleet contract §4), which is also why the interrupt side writes it.
 *
 * USAGE
 *   node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js status  [--log P] [--json]
 *   node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js handoff --agent M-14
 *                                                 [--log P] [--out DIR] [--reason TXT]
 *   node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js interrupt --pid N
 *                                                 [--grace MS] [--agent ID]
 *   node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js self-test
 *
 * EXIT CODES (so a polling loop can branch without parsing text)
 *   0  every agent GREEN          10 at least one YELLOW        20 at least one RED
 *   2  usage / malformed log      3 self-test failed            4 interrupt did not land
 *
 * `interrupt` is the other half of YELLOW/RED: fleet contract §3 says SIGTERM the subordinate,
 * escalate to kill if the flush does not land. It polls liveness for `--grace` ms after SIGTERM and
 * escalates to SIGKILL only if the process is still there. It refuses to fire without a pid, and it
 * reports which path it took so the handoff can say so instead of implying it.
 *
 * A SIMULATED record is how the protocol is proven without burning a real lane:
 * `status --log temp/fleet/budget_sim_yellow.jsonl` prints YELLOW and exits 10.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const TRACK = path.join(ROOT, "conductor", "tracks", "beyond14_extension_reload");
const DEFAULT_LOG = path.join(ROOT, "temp", "fleet", "fleet_progress.jsonl");
const DEFAULT_OUT = path.join(ROOT, "temp", "fleet", "prompts");
const METADATA = path.join(TRACK, "metadata.json");

/** Yellow is a FRACTION of soft, red a fraction of hard — the fleet contract's two thresholds. */
const YELLOW_AT = 0.8;
const RED_AT = 1.0;

/** A bad log is a hard error, never a silent GREEN — the log is the handoff's only source. */
class LogError extends Error {}

function usage(msg) {
  if (msg) process.stderr.write("fleet_budget: " + msg + "\n");
  process.stderr.write(
    "usage: fleet_budget.js status [--log P] [--json]\n" +
      "       fleet_budget.js handoff --agent ID [--log P] [--out DIR] [--reason TXT]\n" +
      "       fleet_budget.js self-test\n",
  );
  throw new LogError(msg || "usage");
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") out.json = true;
    else if (a === "--log") out.log = argv[++i];
    else if (a === "--out") out.out = argv[++i];
    else if (a === "--agent") out.agent = argv[++i];
    else if (a === "--reason") out.reason = argv[++i];
    else if (a === "--pid") out.pid = Number(argv[++i]);
    else if (a === "--grace") out.grace = Number(argv[++i]);
    else if (a.startsWith("--")) usage("unknown flag " + a);
    else out._.push(a);
  }
  return out;
}

/** Read the JSONL log. A malformed line is a hard error: the log is the handoff's only source. */
function readLog(logPath) {
  if (!fs.existsSync(logPath)) return [];
  const text = fs.readFileSync(logPath, "utf8");
  const lines = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch (err) {
      usage("malformed JSONL at " + logPath + ":" + (i + 1) + " — " + err.message);
    }
    if (!rec.agent) usage("log record " + (i + 1) + " has no `agent` field");
    lines.push(rec);
  });
  return lines;
}

function laneOf(rec) {
  const t = rec.token_state || {};
  const soft = Number(t.soft) || 150000;
  const hard = Number(t.hard) || 240000;
  return { soft, hard, used: Number(t.used) || 0 };
}

/** GREEN | YELLOW | RED for one record. Precedence: RED wins over YELLOW. */
function stateOf(rec) {
  const { soft, hard, used } = laneOf(rec);
  if (used >= hard * RED_AT) return "RED";
  if (used >= soft * YELLOW_AT) return "YELLOW";
  return "GREEN";
}

/** Per-agent rollup: the LAST line for an agent is its current token state (the log is append-only). */
function rollup(records) {
  const byAgent = new Map();
  for (const rec of records) {
    const cur = byAgent.get(rec.agent) || {
      agent: rec.agent,
      issue: rec.issue,
      units: 0,
      done: 0,
      failing: [],
      last: null,
      touched: new Set(),
      commands: [],
    };
    cur.units += 1;
    if (rec.status === "done") cur.done += 1;
    else if (rec.ac) cur.failing.push(rec.ac);
    cur.last = rec;
    (rec.touched || []).forEach((p) => cur.touched.add(p));
    (rec.commands || []).forEach((c) => cur.commands.push(c));
    if (rec.issue) cur.issue = rec.issue;
    byAgent.set(rec.agent, cur);
  }
  return Array.from(byAgent.values()).map((a) => {
    const lane = laneOf(a.last);
    const state = stateOf(a.last);
    return {
      agent: a.agent,
      issue: a.issue,
      units: a.units,
      done: a.done,
      failing: a.failing,
      used: lane.used,
      soft: lane.soft,
      hard: lane.hard,
      remaining: lane.hard - lane.used,
      yellowAt: Math.ceil(lane.soft * YELLOW_AT),
      state,
      touched: Array.from(a.touched).sort(),
      commands: a.commands,
    };
  });
}

function worstState(agents) {
  if (agents.some((a) => a.state === "RED")) return "RED";
  if (agents.some((a) => a.state === "YELLOW")) return "YELLOW";
  return "GREEN";
}

function exitFor(state) {
  return state === "RED" ? 20 : state === "YELLOW" ? 10 : 0;
}

function printStatus(agents, state, asJson) {
  if (asJson) {
    process.stdout.write(JSON.stringify({ state, agents }, null, 2) + "\n");
    return;
  }
  if (!agents.length) {
    process.stdout.write("fleet_budget: log has no records yet — state GREEN (nothing to watch)\n");
    return;
  }
  const rows = agents.map((a) => [
    a.agent,
    a.issue || "-",
    a.done + "/" + a.units,
    String(a.used),
    a.yellowAt + " / " + a.hard,
    String(a.remaining),
    a.state,
  ]);
  const head = ["AGENT", "ISSUE", "UNITS", "USED", "YELLOW/HARD", "REMAINING", "STATE"];
  const W = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  const fmt = (r) => r.map((c, i) => c.padEnd(W[i])).join("  ").trimEnd();
  process.stdout.write(fmt(head) + "\n" + fmt(W.map((w) => "-".repeat(w))) + "\n");
  rows.forEach((r) => process.stdout.write(fmt(r) + "\n"));
  process.stdout.write("\nworst state: " + state + "\n");
}

function sh(cmd, args, cwd) {
  try {
    return execFileSync(cmd, args, { cwd, encoding: "utf8" }).trim();
  } catch (err) {
    return "(unavailable: " + (err && err.message ? err.message.split("\n")[0] : "error") + ")";
  }
}

/** The handoff MD — fleet contract §5's five sections, every one filled from measured sources. */
function buildHandoff(agent, records, reason) {
  const states = rollup(records);
  const mine = states.find((s) => s.agent === agent);
  const meta = JSON.parse(fs.readFileSync(METADATA, "utf8"));
  const criteria = (meta.acceptance_criteria && meta.acceptance_criteria.criteria) || {};
  const vehicles = (meta.evidence && meta.evidence.vehicles) || {};
  const log = records.filter((r) => r.agent === agent);
  const completed = log.filter((r) => r.status === "done").map((r) => r.ac);
  const failing = Object.keys(criteria).filter((id) => !completed.includes(id));

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const status = mine ? mine.state : "GREEN";
  const tag = status === "RED" ? " — RED-INTERRUPT" : "";
  const lines = [];
  lines.push("# Handoff: manager " + agent + " — " + ts + tag);
  lines.push("");
  lines.push(
    "> Generated by the INSPECTING side (Manager M-14's `tools/fleet_budget.js`), from the structured",
    "> log at `temp/fleet/fleet_progress.jsonl` only. Nothing here depends on the interrupted",
    "> subordinate's memory — fleet contract §4.",
    "",
  );
  if (reason) {
    lines.push("**Interrupt reason:** " + reason, "");
  }
  lines.push("## Work Completed (measured)");
  if (!log.length) lines.push("- (no units recorded yet)");
  for (const r of log) {
    const cmds = (r.commands || [])
      .map((c) => "`" + c.cmd + "` → exit " + c.exit + (c.counts ? ", " + c.counts : ""))
      .join("; ");
    lines.push("- [" + r.ac + "] " + (r.status || "?") + (cmds ? ": " + cmds : "") + (r.touched && r.touched.length ? " — touched " + r.touched.join(", ") : ""));
  }
  lines.push("", "## Failing Acceptance Criteria");
  if (!failing.length) lines.push("- none — every criterion has a `done` unit in the log");
  for (const id of failing) lines.push("- [" + id + "] " + criteria[id]);
  lines.push("", "## Next Steps (executable)");
  if (!failing.length) {
    lines.push("1. `node conductor/tracks/beyond14_extension_reload/tools/fleet_budget.js status` — confirm GREEN.");
  } else {
    failing.forEach((id, i) => {
      const v = vehicles[id];
      lines.push(i + 1 + ". [" + id + "] " + (v ? "`" + v + "`" : "dispatch a Builder unit for this criterion"));
    });
    lines.push(
      failing.length + 1 + ". Append one JSONL line per completed unit to `temp/fleet/fleet_progress.jsonl`, then re-run `fleet_budget.js status`.",
    );
  }
  lines.push("", "## Token State");
  if (mine) {
    lines.push(
      "- used " + mine.used + " / soft " + mine.soft + " / hard " + mine.hard + " → remaining " + mine.remaining,
      "- YELLOW at " + mine.yellowAt + " (80% of soft), RED at " + mine.hard + " (100% of hard)",
      "- status **" + status + "**" + (status === "RED" ? " (RED-INTERRUPT: interrupt immediately, no grace)" : ""),
    );
  } else {
    lines.push("- no log record for " + agent + " — treat as GREEN with a full lane (used 0 / soft 150000 / hard 240000)");
  }
  lines.push("", "## Environment");
  lines.push(
    "- worktree: `" + ROOT + "`",
    "- branch: `" + sh("git", ["rev-parse", "--abbrev-ref", "HEAD"], ROOT) + "` at `" + sh("git", ["rev-parse", "--short", "HEAD"], ROOT) + "`",
    "- lane: " + (agent.startsWith("M-") ? "fleet-manager" : "fleet-builder") + " (vendor/lanes.yaml)",
    "- git status: `" + (sh("git", ["status", "--porcelain"], ROOT).split(/\r?\n/).filter(Boolean).length) + "` changed path(s)",
    "",
  );
  return { text: lines.join("\n"), status, ts };
}

/** Is the pid still there? `signal 0` is the portable liveness probe. */
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    // EPERM means "it exists but is not ours to signal", which is still alive.
    return err && err.code === "EPERM";
  }
}

/**
 * SIGTERM, wait out the grace, escalate to SIGKILL only if the flush did not land.
 * Prints the path it took; a handoff records that line verbatim rather than implying an interrupt.
 */
function interrupt(pid, graceMs) {
  if (!Number.isInteger(pid) || pid <= 0) usage("interrupt needs a positive --pid");
  const grace = Number.isFinite(graceMs) && graceMs > 0 ? graceMs : 3000;
  if (!alive(pid)) {
    process.stdout.write("interrupt: pid " + pid + " is already gone — nothing to do\n");
    return 0;
  }
  try {
    process.kill(pid, "SIGTERM");
  } catch (err) {
    process.stdout.write("interrupt: SIGTERM refused for pid " + pid + " (" + err.code + ")\n");
  }
  const deadline = Date.now() + grace;
  while (Date.now() < deadline) {
    if (!alive(pid)) {
      process.stdout.write("interrupt: pid " + pid + " terminated on SIGTERM after " + (grace - (deadline - Date.now())) + "ms (no escalation)\n");
      return 0;
    }
    // Bounded synchronous sleep: this is a supervisor tool, so it must not depend on anything the
    // subordinate's event loop is still able to schedule.
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
  }
  process.stdout.write("interrupt: pid " + pid + " survived " + grace + "ms — escalating to SIGKILL\n");
  try {
    process.kill(pid, "SIGKILL");
  } catch (err) {
    process.stdout.write("interrupt: SIGKILL refused for pid " + pid + " (" + err.code + ")\n");
  }
  const gone = !alive(pid);
  process.stdout.write(
    "interrupt: " + (gone ? "pid " + pid + " is gone after SIGKILL" : "pid " + pid + " SURVIVED — interrupt did not land") + "\n",
  );
  return gone ? 0 : 4;
}

function selfTest() {
  const tmp = fs.mkdtempSync(path.join(ROOT, "temp", "fleet_budget_selftest-"));
  const cases = [
    ["green", 40000, "GREEN", 0],
    ["just-yellow", 120000, "YELLOW", 10],
    ["deep-yellow", 200000, "YELLOW", 10],
    ["just-red", 240000, "RED", 20],
  ];
  let ok = 0;
  try {
    for (const [name, used, want, wantExit] of cases) {
      const p = path.join(tmp, name + ".jsonl");
      fs.writeFileSync(
        p,
        JSON.stringify({
          agent: "B-selftest",
          issue: "BEYOND-14",
          ac: "AC-9",
          status: "done",
          commands: [],
          token_state: { used, soft: 150000, hard: 240000 },
          touched: [],
        }) + "\n",
      );
      const agents = rollup(readLog(p));
      const got = worstState(agents);
      const gotExit = exitFor(got);
      const pass = got === want && gotExit === wantExit;
      process.stdout.write(
        (pass ? "PASS" : "FAIL") + " " + name + ": used " + used + " → " + got + " (exit " + gotExit + ", want " + want + "/" + wantExit + ")\n",
      );
      if (pass) ok += 1;
    }
    // Malformed input must be an error, never a silent GREEN.
    const bad = path.join(tmp, "bad.jsonl");
    fs.writeFileSync(bad, "{not json}\n");
    let rejected = false;
    try {
      readLog(bad);
    } catch (err) {
      rejected = err instanceof LogError && /malformed JSONL/.test(err.message);
    }
    process.stdout.write((rejected ? "PASS" : "FAIL") + " malformed record is rejected (LogError)\n");
    if (rejected) ok += 1;
    // …and a record with no agent is rejected too.
    const noAgent = path.join(tmp, "noagent.jsonl");
    fs.writeFileSync(noAgent, JSON.stringify({ ac: "AC-1", status: "done" }) + "\n");
    let rejected2 = false;
    try {
      readLog(noAgent);
    } catch (err) {
      rejected2 = err instanceof LogError && /no `agent` field/.test(err.message);
    }
    process.stdout.write((rejected2 ? "PASS" : "FAIL") + " record without `agent` is rejected\n");
    if (rejected2) ok += 1;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const total = cases.length + 2;
  process.stdout.write("\n" + ok + "/" + total + " self-test cases passed\n");
  process.exit(ok === total ? 0 : 3);
}

function main() {
  const cmd = process.argv[2];
  const args = parseArgs(process.argv.slice(3));
  const logPath = args.log ? path.resolve(args.log) : DEFAULT_LOG;

  if (cmd === "self-test") return selfTest();
  if (cmd === "status") {
    const agents = rollup(readLog(logPath));
    const state = worstState(agents);
    printStatus(agents, state, !!args.json);
    process.exit(exitFor(state));
  }
  if (cmd === "handoff") {
    if (!args.agent) usage("handoff needs --agent");
    const records = readLog(logPath);
    const { text, status, ts } = buildHandoff(args.agent, records, args.reason);
    const outDir = args.out ? path.resolve(args.out) : DEFAULT_OUT;
    fs.mkdirSync(outDir, { recursive: true });
    const file = path.join(outDir, "handoff_" + args.agent + "_" + ts + (status === "RED" ? "_RED-INTERRUPT" : "") + ".md");
    fs.writeFileSync(file, text);
    process.stdout.write(file + "\n");
    process.exit(exitFor(status));
  }
  if (cmd === "interrupt") {
    process.exit(interrupt(args.pid, args.grace));
  }
  usage(cmd ? "unknown command " + cmd : "no command");
}

try {
  main();
} catch (err) {
  if (err instanceof LogError) process.exit(2);
  throw err;
}
