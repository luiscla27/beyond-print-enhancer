#!/usr/bin/env node
/**
 * fleet_budget_probe — the fleet's lane-threshold arithmetic, as a command.
 *
 * WHY THIS IS A SCRIPT AND NOT A PARAGRAPH. Track `beyond13_ai_network_error`'s AC-4 requires that
 * Builder token budgets are MONITORED and that the YELLOW/RED interrupt path is TESTED. Both claims
 * are only falsifiable if the threshold arithmetic is reproducible by a command, so the verdict is
 * computed here, from the lane table, and printed with every input it used. A Manager that "felt
 * fine about the budget" cannot quote this file's output.
 *
 * SOURCE OF THE NUMBERS (never re-typed from memory): `vendor/lanes.yaml` ->
 * `lane_defs.<lane>.budget.soft_tokens` / `.hard_tokens`. Those values were themselves copied from
 * `reasonix.toml`'s `[agent] context_budget_soft_tokens = 150000` / `context_budget_hard_tokens =
 * 240000` by operator instruction (2026-11-07), and both lanes ship `calibrated: false` — the probe
 * repeats that flag in its verdict so a reader knows the thresholds are seeded, not measured.
 *
 * THE PROTOCOL IT IMPLEMENTS (fleet_delegation_beyond12_28 prompt §3):
 *   YELLOW = used >= 80% of soft  -> interrupt, Manager writes the handoff, fresh session resumes
 *   RED    = used >= 100% of hard -> interrupt immediately (no grace), handoff marked RED-INTERRUPT
 *
 * WHAT "used" MEANS HERE, and why the reading is an argument rather than something the probe invents.
 * A lane budget is a CONTEXT budget. `reasonix run` offers two artifacts and neither is the context
 * size directly:
 *   - `--metrics <path>`: `prompt_tokens` is CUMULATIVE over the run (cache hits included), so it can
 *     read 2.4M for a run whose context never exceeded 152k — using it would report RED on every
 *     healthy long Builder. The probe instead derives a LOWER BOUND (`cache_miss_tokens +
 *     completion_tokens` = the fresh-token footprint) and prints the cumulative number beside it,
 *     labelled, so the bound is never mistaken for the reading.
 *   - the run's own per-turn readout (text output, `--trajectory`): `· <total> tok · in <in>
 *     (<cached> cached / <new> new) · out <out>` — this IS the context reading, per turn.
 *   - `reasonix session show <id> --json`: the live session's context figure.
 * So the Manager passes the reading it actually took with `--used`, and the probe refuses to guess.
 *
 * USAGE
 *   node conductor/tracks/beyond13_ai_network_error/tools/fleet_budget_probe.js --lane fleet-builder --used 152332
 *   node .../fleet_budget_probe.js --lane fleet-builder --metrics <sessiondir>/metrics.json
 *
 * EXIT CODES: 0 GREEN, 1 YELLOW, 2 RED, 3 usage/parse error (so a CI row cannot read a typo as GREEN).
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const LANES = path.join(ROOT, "vendor", "lanes.yaml");

/** Read one lane's budget out of the YAML by indentation, without a YAML dependency. */
function laneBudget(lane) {
  const text = fs.readFileSync(LANES, "utf8");
  const lines = text.split(/\r?\n/);
  const defsAt = lines.findIndex((l) => /^lane_defs:\s*$/.test(l));
  if (defsAt < 0) throw new Error("vendor/lanes.yaml has no top-level `lane_defs:` block");
  const start = lines.findIndex((l, i) => i > defsAt && new RegExp(`^  ${lane}:\\s*$`).test(l));
  if (start < 0) throw new Error(`vendor/lanes.yaml declares no lane named '${lane}'`);
  let soft = null;
  let hard = null;
  let calibrated = null;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^  \S/.test(line)) break; // next lane
    const m = (k) => new RegExp(`^\\s+${k}:\\s*(\\S+)`).exec(line);
    const s = m("soft_tokens");
    const h = m("hard_tokens");
    const c = m("calibrated");
    if (s) soft = Number(s[1]);
    if (h) hard = Number(h[1]);
    if (c) calibrated = c[1] === "true";
  }
  if (!Number.isFinite(soft) || !Number.isFinite(hard)) {
    throw new Error(`lane '${lane}' carries no soft_tokens/hard_tokens pair in vendor/lanes.yaml`);
  }
  return { lane, soft, hard, calibrated };
}

/** The fresh-token footprint of a `--metrics` run: a LOWER BOUND on context pressure, labelled. */
function fromMetrics(file) {
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const miss = Number(raw.cache_miss_tokens);
  const out = Number(raw.completion_tokens);
  if (!Number.isFinite(miss) || !Number.isFinite(out)) {
    throw new Error(
      "--metrics file has no cache_miss_tokens/completion_tokens pair (schema drift?) — " +
        "pass --used with the reading you took instead of letting the probe invent one",
    );
  }
  return {
    used: miss + out,
    basis: "lower-bound: cache_miss_tokens + completion_tokens from the run's --metrics artifact",
    metrics: {
      cumulative_prompt_tokens: Number(raw.prompt_tokens),
      cache_hit_tokens: Number(raw.cache_hit_tokens),
      cache_miss_tokens: miss,
      completion_tokens: out,
      steps: Number(raw.steps),
    },
  };
}

function main(argv) {
  const arg = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 && i + 1 < argv.length ? argv[i + 1] : null;
  };
  const lane = arg("--lane") || "fleet-builder";
  let used = null;
  let basis = null;
  let metrics = null;
  try {
    const usedArg = arg("--used");
    const metricsArg = arg("--metrics");
    if (metricsArg) {
      const m = fromMetrics(metricsArg);
      used = m.used;
      basis = m.basis;
      metrics = m.metrics;
    }
    if (usedArg !== null) {
      if (!/^\d+$/.test(usedArg)) throw new Error(`--used must be a non-negative integer, got '${usedArg}'`);
      used = Number(usedArg);
      basis = basis ? `${basis} (--used overrides it)` : "explicit reading passed with --used";
    }
    if (used === null) {
      throw new Error("no reading: pass --used <tokens> (or --metrics <path> for a labelled lower bound)");
    }
    const budget = laneBudget(lane);
    const yellowAt = Math.ceil(budget.soft * 0.8);
    const redAt = budget.hard;
    const status = used >= redAt ? "RED" : used >= yellowAt ? "YELLOW" : "GREEN";
    const out = {
      lane: budget.lane,
      used,
      basis,
      soft: budget.soft,
      hard: budget.hard,
      yellow_at: yellowAt,
      red_at: redAt,
      thresholds_calibrated: budget.calibrated,
      status,
      action:
        status === "RED"
          ? "interrupt immediately (no grace); handoff marked RED-INTERRUPT; pause the fleet until authorized"
          : status === "YELLOW"
            ? "interrupt; Manager writes the handoff; dispatch a fresh session from it"
            : "continue; poll again in 3 turns",
    };
    if (metrics) out.metrics = metrics;
    console.log(JSON.stringify(out, null, 2));
    process.exit(status === "RED" ? 2 : status === "YELLOW" ? 1 : 0);
  } catch (err) {
    console.error(`fleet_budget_probe: ${err && err.message ? err.message : err}`);
    process.exit(3);
  }
}

main(process.argv.slice(2));
