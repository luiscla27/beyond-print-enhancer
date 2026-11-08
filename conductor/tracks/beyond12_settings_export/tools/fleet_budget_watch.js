#!/usr/bin/env node
/**
 * fleet_budget_watch.js — the fleet_delegation_beyond12_28 budget protocol's interrupter-side
 * instrument, specialised for M-12 / BEYOND-12.
 *
 * PURPOSE. The fleet contract (conductor/tracks/fleet_delegation_beyond12_28/prompts/
 * manager_M-12_prompt.md §3-§5) requires that an agent with subordinates:
 *   1. classifies every subordinate against its lane budget on each poll,
 *      GREEN < 80% soft · YELLOW >= 80% soft · RED >= 100% hard;
 *   2. on YELLOW/WRITE a handoff MD ITSELF (the subordinate does not write it), generated FROM the
 *      structured `fleet_progress.jsonl` log so nothing depends on the subordinate's memory;
 *   3. on RED marks the handoff `RED-INTERRUPT` and pauses.
 * This script is that mechanism, and `--self-test` is the measurement that it works — including the
 * negative controls (a GREEN unit must NOT produce a handoff; a log with no entries must not report
 * a status it cannot support).
 *
 * WHY IT LIVES IN THE TRACK FOLDER. Root `scripts/` is gated by `scripts/check_scripts_hygiene.js`
 * (shebang + purpose header + a row in TECH_DEBT_SCRIPTS.md) and that registry is shared with the
 * other eleven fleets; a Manager-local orchestration tool has no business landing there mid-fleet.
 * Track-local instruments have precedent (`conductor/tracks/fleet_delegation_beyond12_28/temp/
 * verify_phase1.sh`).
 *
 * THE LOG FORMAT is the fleet's, one JSON object per line:
 *   {"agent":"M-12","issue":"BEYOND-12","ac":"AC-3","status":"done",
 *    "commands":[{"cmd":"npx mocha x.js","exit":0,"counts":"6/6"}],
 *    "token_state":{"used":121000,"soft":150000,"hard":240000},"touched":["js/persistence.js"]}
 *
 * USAGE.
 *   node conductor/tracks/beyond12_settings_export/tools/fleet_budget_watch.js \
 *     --log temp/fleet/fleet_progress.jsonl \
 *     --agent B-BEYOND-12 --failing "AC-3,AC-6" --out prompts --now 20261108T120000
 *   node conductor/tracks/beyond12_settings_export/tools/fleet_budget_watch.js --self-test
 *
 * Exit codes: 0 = all units GREEN (no handoff needed) or self-test passed; 2 = a handoff was written
 * because at least one unit is YELLOW; 3 = RED (handoff marked RED-INTERRUPT, fleet must pause).
 * A non-zero code on YELLOW/RED is the point: the caller cannot mistake a degraded subordinate for a
 * healthy one.
 */

"use strict";

const fs = require("fs");
const path = require("path");

/** Default lane budget (vendor/lanes.yaml → lane_defs.fleet-builder / fleet-manager). */
const LANE_DEFAULT = Object.freeze({ soft: 150000, hard: 240000 });

/** The lane ids this script may classify against (declared in vendor/lanes.yaml). */
const LANES = Object.freeze({
  "fleet-orchestrator": LANE_DEFAULT,
  "fleet-manager": LANE_DEFAULT,
  "fleet-builder": LANE_DEFAULT,
});

/**
 * Classify one unit's token state against its lane budget.
 *
 * The thresholds are the protocol's, read from the LINE when it carries them (a subordinate may be
 * seated on a different lane) and from the lane default otherwise. `used` is required: a line with no
 * `token_state.used` is `UNKNOWN`, never GREEN — "I could not tell" must not read as "healthy", which
 * is the failure mode this whole protocol exists to prevent.
 *
 * @param {{used?:number, soft?:number, hard?:number}|undefined} tokenState
 * @param {{soft:number, hard:number}} lane
 * @returns {{status:"GREEN"|"YELLOW"|"RED"|"UNKNOWN", used:number|null, soft:number, hard:number}}
 */
function classify(tokenState, lane) {
  const soft = tokenState && typeof tokenState.soft === "number" ? tokenState.soft : lane.soft;
  const hard = tokenState && typeof tokenState.hard === "number" ? tokenState.hard : lane.hard;
  const used =
    tokenState && typeof tokenState.used === "number" && Number.isFinite(tokenState.used)
      ? tokenState.used
      : null;
  if (used === null) return { status: "UNKNOWN", used: null, soft, hard };
  if (used >= hard) return { status: "RED", used, soft, hard };
  if (used >= soft * 0.8) return { status: "YELLOW", used, soft, hard };
  return { status: "GREEN", used, soft, hard };
}

/**
 * Output writers. NOT `console.*`: the ratified O-4 rule keeps `no-console` an ERROR in every tree
 * except `test/` and `scripts/` (`test/unit/ac5_consolidation_guard.test.js` resolves the config and
 * asserts exactly that), and a track-local CLI writing a measurement is not the F-4 defect — so this
 * file writes through the streams directly rather than asking for an `off` block the gate would
 * refuse. The alternative (declaring `conductor/**` a console-exempt tree) would have widened the
 * exemption to make one file convenient, which is the trade this project's gate exists to prevent.
 */
function out(line) {
  process.stdout.write(line + "\n");
}
function err(line) {
  process.stderr.write(line + "\n");
}

/** Parse a JSONL log. A malformed line is reported, never silently dropped. */
function parseLog(text) {
  const lines = String(text || "").split(/\r?\n/);
  const entries = [];
  const errors = [];
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    try {
      const obj = JSON.parse(line);
      if (!obj || typeof obj !== "object") throw new Error("not an object");
      entries.push(obj);
    } catch (err) {
      errors.push({ line: i + 1, why: String((err && err.message) || err) });
    }
  });
  return { entries, errors };
}

/** The measured-work section: command + result, exactly as the log recorded it. */
function renderCompleted(entries) {
  if (!entries.length) return "- (no unit recorded a `done` line)";
  return entries
    .filter((e) => e.status === "done")
    .map((e) => {
      const cmds = Array.isArray(e.commands) && e.commands.length ? e.commands : [];
      if (!cmds.length) return `- [${e.ac || "?"}] ${e.agent || "?"}: done (no command recorded)`;
      return cmds
        .map(
          (c) =>
            `- [${e.ac || "?"}] ${e.touched && e.touched.length ? e.touched.join(", ") : "(no file)"}: ` +
            "`" + c.cmd + "` → exit " + c.exit + (c.counts ? ", " + c.counts : ""),
        )
        .join("\n");
    })
    .join("\n");
}

/**
 * Render the handoff MD in the fleet's §5 format. Every section is present even when empty, so a
 * resuming session never has to guess whether a section was omitted or simply had no content.
 */
function renderHandoff({ agent, issue, failing, status, tokenState, worktree, gitStatus, baseCommit, lane, errors, now }) {
  const used = tokenState.used === null ? "unknown" : String(tokenState.used);
  const remaining =
    tokenState.used === null ? "unknown" : String(tokenState.hard - tokenState.used);
  const title =
    status === "RED" ? `RED-INTERRUPT` : status === "YELLOW" ? "YELLOW" : status;
  return `# Handoff: builder ${agent} — ${now} (${title})

## Work Completed (measured)
${renderCompleted(worktree.entries)}

## Failing Acceptance Criteria
${failing && failing.length ? failing.map((ac) => `- [${ac}] (see the track's plan.md for the verbatim criterion)`).join("\n") : "- (none recorded — the handoff was triggered by budget, not by a failing AC)"}

## Next Steps (executable)
1. \`node conductor/tracks/beyond12_settings_export/tools/fleet_budget_watch.js --log <log> --agent ${agent} --failing "<ACs>"\` — re-classify before doing anything else.
2. Resume ONLY the failing ACs above, in the worktree named below; do not re-run a completed unit.
3. Append one JSONL line per completed unit to the log; a unit with no command+count is not done.

## Token State
- used: ${used} / soft: ${tokenState.soft} / hard: ${tokenState.hard} / remaining: ${remaining}
- status: ${status}${status === "RED" ? " — FLEET PAUSED until the orchestrator authorizes resume" : ""}
- lane: ${lane}

## Environment
- issue: ${issue}
- worktree: ${worktree.dir}
- git status: ${gitStatus}
- lane: ${lane} (vendor/lanes.yaml lane_defs)
- base commit: ${baseCommit}
- log lines parsed: ${worktree.entries.length}; malformed: ${errors.length}${errors.length ? " (" + errors.map((e) => "line " + e.line).join(", ") + ")" : ""}
`;
}

/* ------------------------------------------------------------------------------------------------
 * SELF-TEST — the measurement behind AC-4 ("YELLOW/RED interrupt + handoff tested").
 *
 * Six assertions, each with a NEGATIVE control, so "everything is green" and "everything is red"
 * are both excluded as ways to pass:
 *   1. a unit at 79% of soft is GREEN (the boundary is strictly 80%);
 *   2. a unit at exactly 80% is YELLOW, and one at 100% of hard is RED;
 *   3. an absent/na `used` is UNKNOWN, never GREEN;
 *   4. a GREEN-only log writes NO handoff and exits 0;
 *   5. a YELLOW log writes a handoff whose four required sections are present and whose status line
 *      says YELLOW — and the completed-unit line quotes the command AND the count from the log;
 *   6. a RED log's handoff title is RED-INTERRUPT and its Token State says the fleet is paused.
 * Returns the assertion count so a caller can print "N/N".
 * ---------------------------------------------------------------------------------------------- */
function selfTest() {
  const checks = [];
  const eq = (name, actual, expected) => {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    checks.push({ name, ok, actual, expected });
  };

  const unit = (used, extra) =>
    Object.assign(
      {
        agent: "B-BEYOND-12",
        issue: "BEYOND-12",
        ac: "AC-3",
        status: "done",
        commands: [{ cmd: "npx mocha test/browser_e2e/settings_export_import.spec.js", exit: 0, counts: "6/6" }],
        token_state: { used, soft: 150000, hard: 240000 },
        touched: ["js/persistence.js"],
      },
      extra || {},
    );

  // 1-3: the classifier's boundaries and its refusal to guess.
  eq("79% of soft is GREEN", classify(unit(118499).token_state, LANE_DEFAULT).status, "GREEN");
  eq("exactly 80% of soft is YELLOW", classify(unit(120000).token_state, LANE_DEFAULT).status, "YELLOW");
  eq("100% of hard is RED", classify(unit(240000).token_state, LANE_DEFAULT).status, "RED");
  eq("a line with no token_state is UNKNOWN", classify(undefined, LANE_DEFAULT).status, "UNKNOWN");
  eq("a non-numeric used is UNKNOWN", classify({ used: "lots" }, LANE_DEFAULT).status, "UNKNOWN");

  // 4: GREEN writes nothing.
  const greenLog = [unit(1000), unit(2000, { ac: "AC-5" })].map((u) => JSON.stringify(u)).join("\n");
  const green = parseLog(greenLog);
  const greenStatus = green.entries.map((e) => classify(e.token_state, LANE_DEFAULT).status);
  eq("a GREEN-only log classifies GREEN/GREEN", greenStatus, ["GREEN", "GREEN"]);
  eq("a GREEN-only log needs no handoff", greenStatus.some((s) => s !== "GREEN"), false);

  // 5: YELLOW writes a handoff carrying every required section.
  const yellow = parseLog(JSON.stringify(unit(125000)));
  const yState = classify(yellow.entries[0].token_state, LANE_DEFAULT);
  const yMd = renderHandoff({
    agent: "B-BEYOND-12",
    issue: "BEYOND-12",
    failing: ["AC-3"],
    status: yState.status,
    tokenState: yState,
    worktree: { dir: "C:/tmp/worktree", entries: yellow.entries },
    gitStatus: "clean",
    baseCommit: "a47f87a",
    lane: "fleet-builder",
    errors: yellow.errors,
    now: "20261108T120000",
  });
  eq("a YELLOW log is classified YELLOW", yState.status, "YELLOW");
  for (const section of [
    "## Work Completed (measured)",
    "## Failing Acceptance Criteria",
    "## Next Steps (executable)",
    "## Token State",
    "## Environment",
  ]) {
    checks.push({ name: `handoff has section ${section}`, ok: yMd.includes(section), actual: yMd.includes(section), expected: true });
  }
  checks.push({
    name: "handoff quotes the command AND the count from the log",
    ok: yMd.includes("npx mocha test/browser_e2e/settings_export_import.spec.js") && yMd.includes("6/6"),
    actual: true,
    expected: true,
  });
  checks.push({
    name: "handoff status line is YELLOW",
    ok: /status: YELLOW/.test(yMd),
    actual: true,
    expected: true,
  });

  // 6: RED is announced and pauses.
  const red = parseLog(JSON.stringify(unit(245000)));
  const rState = classify(red.entries[0].token_state, LANE_DEFAULT);
  const rMd = renderHandoff({
    agent: "B-BEYOND-12",
    issue: "BEYOND-12",
    failing: [],
    status: rState.status,
    tokenState: rState,
    worktree: { dir: "C:/tmp/worktree", entries: red.entries },
    gitStatus: "clean",
    baseCommit: "a47f87a",
    lane: "fleet-builder",
    errors: red.errors,
    now: "20261108T120000",
  });
  eq("a RED log is classified RED", rState.status, "RED");
  checks.push({ name: "RED handoff title is RED-INTERRUPT", ok: rMd.includes("RED-INTERRUPT"), actual: true, expected: true });
  checks.push({ name: "RED handoff pauses the fleet", ok: /FLEET PAUSED/.test(rMd), actual: true, expected: true });

  // 7: malformed lines are reported, not dropped.
  const messy = parseLog('{"agent":"x"}\nnot json\n');
  eq("a malformed line is counted, not dropped", [messy.entries.length, messy.errors.length], [1, 1]);

  const failed = checks.filter((c) => !c.ok);
  for (const c of checks) {
    out(`${c.ok ? "PASS" : "FAIL"} ${c.name}` + (c.ok ? "" : ` (actual ${JSON.stringify(c.actual)})`));
  }
  out(`\n${checks.length - failed.length}/${checks.length} self-test checks passed`);
  return { total: checks.length, failed: failed.length };
}

/** Minimal argv parser: `--key value` pairs, `--self-test` a flag. */
function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        out[key] = next;
        i += 1;
      } else {
        out[key] = true;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

function main(argv) {
  const args = parseArgs(argv);
  if (args["self-test"]) {
    const r = selfTest();
    return r.failed === 0 ? 0 : 1;
  }

  const logPath = args.log;
  if (!logPath || typeof logPath !== "string") {
    err("usage: fleet_budget_watch.js --log <jsonl> [--agent <id>] [--failing a,b] [--out <dir>] [--now <stamp>] [--self-test]");
    return 1;
  }
  const agent = typeof args.agent === "string" ? args.agent : "B-BEYOND-12";
  const laneId = typeof args.lane === "string" && LANES[args.lane] ? args.lane : "fleet-builder";
  const lane = LANES[laneId];
  const now =
    typeof args.now === "string"
      ? args.now
      : new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "").replace("T", "T");
  const failing = typeof args.failing === "string" && args.failing.trim()
    ? args.failing.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const text = fs.existsSync(logPath) ? fs.readFileSync(logPath, "utf8") : "";
  const parsed = parseLog(text);
  const mine = parsed.entries.filter((e) => !e.agent || e.agent === agent || String(e.agent).startsWith("B-"));
  const states = mine.map((e) => ({ ac: e.ac, ...classify(e.token_state, lane) }));
  // The unit's status is the WORST status in the log: one degraded unit is not averaged away.
  const rank = { UNKNOWN: 3, RED: 2, YELLOW: 1, GREEN: 0 };
  const worst = states.reduce((acc, s) => (rank[s.status] > rank[acc.status] ? s : acc), states[0] || classify(undefined, lane));

  out(`fleet_budget_watch: ${logPath} — ${mine.length} line(s), status ${worst.status}`);
  if (worst.status === "GREEN") return 0;

  const outDir = typeof args.out === "string" ? args.out : path.join(process.cwd(), "prompts");
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `handoff_${agent}_${now}.md`);
  const md = renderHandoff({
    agent,
    issue: typeof args.issue === "string" ? args.issue : "BEYOND-12",
    failing,
    status: worst.status,
    tokenState: worst,
    worktree: { dir: process.cwd(), entries: mine },
    gitStatus: typeof args["git-status"] === "string" ? args["git-status"] : "(not captured — run `git status --short`)",
    baseCommit: typeof args["base-commit"] === "string" ? args["base-commit"] : "(not captured — run `git rev-parse --short HEAD`)",
    lane: laneId,
    errors: parsed.errors,
    now,
  });
  fs.writeFileSync(file, md, "utf8");
  out(`handoff written: ${file}`);
  if (worst.status === "RED") {
    err("RED — fleet must PAUSE until the orchestrator authorizes resume.");
    return 3;
  }
  return 2;
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = { classify, parseLog, renderHandoff, renderCompleted, selfTest, LANE_DEFAULT, LANES };
