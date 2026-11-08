#!/usr/bin/env node
/**
 * append_progress.js - M-15 (BEYOND-15) fleet_progress.jsonl appender.
 *
 * WHY THIS EXISTS. The fleet's structured log contract (brief §4) is only worth reading if every
 * line has the same keys, so this appender VALIDATES a record before it lands: it parses the JSON,
 * requires the six contract keys, rejects a `commands[]` entry that carries no exit code (a claim
 * without an exit code is not a measurement), and appends exactly one line. It exists because the
 * host blocks inline-interpreter shell idioms, and because hand-appending a JSON line is exactly the
 * kind of unreviewed edit the contract is meant to prevent.
 *
 * USAGE: node conductor/tracks/beyond15_layer_reorder/tools/append_progress.js \
 *          --line-file temp/scratch/line_AC1.json [--log temp/fleet/fleet_progress.jsonl]
 *
 * EXIT: 0 appended, 1 rejected (schema violation, printed with the offending field).
 * It NEVER rewrites existing lines: append-only, so the log stays a chronological record.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const REQUIRED = ['agent', 'issue', 'ac', 'status', 'commands', 'token_state', 'touched'];

function arg(name, dflt) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return dflt;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}

function fail(msg) {
  console.log(`REJECTED: ${msg}`);
  process.exit(1);
}

const lineFile = arg('line-file', null);
if (!lineFile || lineFile === true) fail('--line-file <path> is required');
const logPath = path.resolve(REPO_ROOT, String(arg('log', 'temp/fleet/fleet_progress.jsonl')));

let record;
try {
  record = JSON.parse(fs.readFileSync(path.resolve(REPO_ROOT, String(lineFile)), 'utf8').trim());
} catch (err) {
  fail(`the line file is not JSON: ${err.message}`);
}

for (const key of REQUIRED) {
  if (!(key in record)) fail(`missing required key "${key}"`);
}
if (!Array.isArray(record.commands)) fail('commands must be an array');
for (const c of record.commands) {
  if (!c || typeof c.cmd !== 'string' || !c.cmd) fail('every commands[] entry needs a non-empty cmd');
  if (!('exit' in c)) fail(`commands[] entry "${c.cmd}" has no exit code - not a measurement`);
}
const ts = record.token_state;
if (!ts || typeof ts !== 'object' || !('used' in ts) || !('soft' in ts) || !('hard' in ts)) {
  fail('token_state must carry used/soft/hard');
}
if (!Array.isArray(record.touched)) fail('touched must be an array');

fs.mkdirSync(path.dirname(logPath), { recursive: true });
const line = JSON.stringify(record);
// Refuse to append a byte-identical line for the same (agent, ac): the log is a set of units, not a
// journal of re-runs, so a duplicate unit hides a missing one.
if (fs.existsSync(logPath)) {
  const seen = fs
    .readFileSync(logPath, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch (err) {
        return null;
      }
    })
    .filter(Boolean)
    .some((e) => e.agent === record.agent && e.ac === record.ac);
  if (seen) fail(`a unit for ${record.ac} is already logged for ${record.agent} (append-only, one unit per AC)`);
}

fs.appendFileSync(logPath, line + '\n', 'utf8');
console.log(`APPENDED ${record.ac} status=${record.status} commands=${record.commands.length} log=${path.relative(REPO_ROOT, logPath).replace(/\\/g, '/')}`);
