#!/usr/bin/env node
/**
 * lane_gate.js — the Manager's budget instrument (track beyond26_spells_ui, plan 2.3/2.4, AC-4).
 *
 * WHY: the fleet protocol (vendor/lanes.yaml `fleet-manager.notes`, and
 * conductor/tracks/fleet_delegation_beyond12_28/prompts/orchestrator_prompt.md §3) says a Manager
 * watches its Builders' token budgets and, at YELLOW (>= 80% of the lane's soft limit) interrupts
 * and generates the handoff MD from the structured log, and at RED (>= 100% of the hard limit)
 * interrupts immediately and marks the handoff RED-INTERRUPT. Without one small instrument that
 * maps a measured token count to an action, "monitored" is a claim, not a mechanism — and a
 * threshold that is only asserted in prose cannot be tested.
 *
 * The lane budgets are READ FROM `vendor/lanes.yaml` (never retyped here), so a lane that is
 * re-calibrated moves this gate with it.
 *
 * USAGE
 *   node conductor/tracks/beyond26_spells_ui/temp/lane_gate.js --selftest
 *       Runs the boundary cases (119999 / 120000 / 239999 / 240000 for the measured lane) and exits
 *       non-zero if any verdict is wrong. This is AC-4's "YELLOW/RED interrupt tested" evidence.
 *
 *   node conductor/tracks/beyond26_spells_ui/temp/lane_gate.js --lane fleet-builder --used 111478
 *       Verdict + the action the Manager must take for a measured Builder token count.
 *
 *   node conductor/tracks/beyond26_spells_ui/temp/lane_gate.js --lane fleet-builder --used 125000 \
 *        --handoff-out conductor/tracks/beyond26_spells_ui/prompts/handoff_TEST.md --agent B-999
 *       Also writes the interrupter-side handoff stub from the verdict (the file the protocol says
 *       the INTERRUPTER writes, never the degraded subordinate).
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const LANES = path.join(ROOT, "vendor", "lanes.yaml");

/** Read `lane_defs.<lane>.budget.{soft_tokens,hard_tokens}` out of vendor/lanes.yaml. */
function laneBudget(lane) {
  const text = fs.readFileSync(LANES, "utf8");
  const blockStart = text.indexOf("\n  " + lane + ":");
  if (blockStart === -1) throw new Error(`lane_defs.${lane} not found in vendor/lanes.yaml`);
  // The lane block ends at the next two-space key, or at EOF.
  const rest = text.slice(blockStart + 1);
  const nextKey = rest.slice(1).search(/\n {2}[a-zA-Z0-9_-]+:/);
  const block = nextKey === -1 ? rest : rest.slice(0, nextKey + 1);
  const soft = /soft_tokens:\s*(\d+)/.exec(block);
  const hard = /hard_tokens:\s*(\d+)/.exec(block);
  if (!soft || !hard) throw new Error(`no soft/hard tokens in lane block ${lane}`);
  return { soft: Number(soft[1]), hard: Number(hard[1]) };
}

/**
 * The verdict, as a PURE function so the boundaries are testable without a filesystem.
 * YELLOW fires at >= 80% of soft; RED at >= 100% of hard (the protocol's own wording).
 */
function verdict(used, soft, hard) {
  const yellowAt = Math.ceil(soft * 0.8);
  let status = "GREEN";
  if (used >= hard) status = "RED";
  else if (used >= yellowAt) status = "YELLOW";
  const action =
    status === "GREEN"
      ? "continue; poll again next turn"
      : status === "YELLOW"
        ? "INTERRUPT (SIGTERM, escalate to kill) + write handoff MD from the JSONL log"
        : "IMMEDIATE INTERRUPT (no grace) + handoff MD marked RED-INTERRUPT; fleet paused";
  return {
    used,
    soft,
    hard,
    yellowAt,
    pctSoft: Number(((used / soft) * 100).toFixed(1)),
    pctHard: Number(((used / hard) * 100).toFixed(1)),
    status,
    action,
  };
}

function handoffStub(agent, issue, v, now) {
  return `# Handoff: ${agent} — ${now}

> Written by the INTERRUPTER (lane_gate.js), never by the degraded subordinate.

## Interrupt kind

- verdict: **${v.status}** — used ${v.used} tokens (${v.pctSoft}% of soft ${v.soft}, ${v.pctHard}% of hard ${v.hard}); YELLOW fires at ${v.yellowAt}
- action taken: ${v.action}

## Failing acceptance criteria

- [${issue}] see the track's plan.md — the unit did not complete before the budget boundary.

## Next steps

1. Re-dispatch a fresh Builder session with the same brief in
   \`conductor/tracks/beyond26_spells_ui/prompts/\`.
2. Resume from the last \`status:"done"\` line for this unit in \`temp/fleet/fleet_progress.jsonl\`.

## Token state

- used/soft/hard = ${v.used} / ${v.soft} / ${v.hard} — **${v.status}**
`;
}

function selftest() {
  const { soft, hard } = laneBudget("fleet-builder");
  const yellowAt = Math.ceil(soft * 0.8);
  const cases = [
    { used: 0, want: "GREEN" },
    { used: yellowAt - 1, want: "GREEN" },
    { used: yellowAt, want: "YELLOW" },
    { used: hard - 1, want: "YELLOW" },
    { used: hard, want: "RED" },
    { used: hard + 1000, want: "RED" },
  ];
  let failures = 0;
  for (const c of cases) {
    const got = verdict(c.used, soft, hard);
    const ok = got.status === c.want;
    if (!ok) failures++;
    console.log(
      `${ok ? "PASS" : "FAIL"} used=${c.used} -> ${got.status} (want ${c.want}) action="${got.action}"`,
    );
  }
  console.log(
    `\nfleet-builder lane: soft=${soft} hard=${hard} yellowAt=${yellowAt} — ${cases.length - failures}/${cases.length} boundary cases correct`,
  );
  return failures === 0 ? 0 : 1;
}

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
}

function main() {
  if (process.argv.includes("--selftest")) return selftest();

  const lane = arg("--lane", "fleet-builder");
  const usedRaw = arg("--used");
  if (usedRaw === null) {
    console.error("usage: lane_gate.js --selftest | --lane <lane> --used <tokens> [--handoff-out P] [--agent ID] [--issue ID]");
    return 2;
  }
  const used = Number(usedRaw);
  if (!Number.isFinite(used) || used < 0) {
    console.error(`--used must be a non-negative integer, got ${JSON.stringify(usedRaw)}`);
    return 2;
  }
  const { soft, hard } = laneBudget(lane);
  const v = verdict(used, soft, hard);
  const out = { lane, ...v };
  const handoffOut = arg("--handoff-out");
  if (handoffOut && v.status !== "GREEN") {
    const agent = arg("--agent", "B-???");
    const issue = arg("--issue", "BEYOND-26");
    const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    fs.writeFileSync(handoffOut, handoffStub(agent, issue, v, now), "utf8");
    out.handoffWritten = handoffOut;
  }
  console.log(JSON.stringify(out, null, 2));
  return 0;
}

if (require.main === module) process.exit(main());

module.exports = { verdict, laneBudget };
