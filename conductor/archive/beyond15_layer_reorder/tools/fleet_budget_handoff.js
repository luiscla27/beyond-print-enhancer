#!/usr/bin/env node
/**
 * fleet_budget_handoff.js - M-15 (BEYOND-15) budget protocol instrument.
 *
 * WHY THIS EXISTS. The fleet brief's budget protocol (YELLOW at >= 80% of the lane's soft limit,
 * RED at >= 100% of the lane's hard limit) is only honest if the handoff it triggers can be derived
 * from the structured log ALONE - "the handoff MD is generated FROM this log, nothing depends on the
 * subordinate's memory". An untested generator would leave that property unproven, so this file is
 * the instrument AC-4 is measured with: it reads `temp/fleet/fleet_progress.jsonl`, computes the
 * agent's token state, and - when the state is YELLOW or RED - writes a handoff MD that carries the
 * five sections the brief names, with every "Work Completed" line taken from a logged command.
 *
 * INPUTS (all optional except --log):
 *   --log <path>        JSONL progress log           (default temp/fleet/fleet_progress.jsonl)
 *   --agent <id>        agent id to summarise        (default M-15)
 *   --lane <name>       lane name for the Environment section (default fleet-manager)
 *   --metadata <path>   track metadata.json holding the verbatim AC text
 *                       (default conductor/tracks/beyond15_layer_reorder/metadata.json)
 *   --out <dir>         where a handoff MD is written
 *                       (default conductor/tracks/beyond15_layer_reorder/prompts)
 *   --soft <n> --hard <n>  override the lane budget (else taken from the log's token_state)
 *   --no-write          compute + print only; never write a handoff file
 *
 * OUTPUT (stdout, one machine-readable block per run):
 *   state=<GREEN|YELLOW|RED> used=<n> soft=<n> hard=<n> pct_soft=<n> pct_hard=<n> entries=<n>
 *   acs_done=<n>/<expected> handoff=<path|none>
 *
 * EXIT CODES: 0 GREEN, 2 YELLOW, 3 RED, 1 the log could not be read/parsed (a measured blocker,
 * never a silent pass).
 *
 * WHAT IT DOES NOT DO: it does not judge whether a logged claim is true. It reports what the log
 * says and names what is missing; the counts themselves live in the track's verification.md.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

function arg(name, dflt) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return dflt;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}

function readJsonl(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() !== '');
  return lines.map((line, idx) => {
    try {
      return JSON.parse(line);
    } catch (err) {
      throw new Error(`line ${idx + 1} is not JSON: ${err.message}`);
    }
  });
}

function git(cmd) {
  try {
    return execSync(`git ${cmd}`, { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (err) {
    return `(git ${cmd} failed)`;
  }
}

function acText(metadataPath) {
  try {
    const meta = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    const criteria = (meta.acceptance_criteria && meta.acceptance_criteria.criteria) || {};
    return criteria;
  } catch (err) {
    return {};
  }
}

function main() {
  const logPath = path.resolve(REPO_ROOT, String(arg('log', 'temp/fleet/fleet_progress.jsonl')));
  const agent = String(arg('agent', 'M-15'));
  const lane = String(arg('lane', 'fleet-manager'));
  const metadataPath = path.resolve(
    REPO_ROOT,
    String(arg('metadata', 'conductor/tracks/beyond15_layer_reorder/metadata.json'))
  );
  const outDir = path.resolve(REPO_ROOT, String(arg('out', 'conductor/tracks/beyond15_layer_reorder/prompts')));
  const noWrite = arg('no-write', false) === true;

  let entries;
  try {
    entries = readJsonl(logPath);
  } catch (err) {
    console.log(`state=UNREADABLE reason="-log unreadable: ${err.message.replace(/"/g, "'")}" log=${logPath}`);
    process.exit(1);
  }

  const mine = entries.filter((e) => e && e.agent === agent);
  const last = mine.length ? mine[mine.length - 1] : null;
  const ts = (last && last.token_state) || {};
  const soft = Number(arg('soft', ts.soft || 150000));
  const hard = Number(arg('hard', ts.hard || 240000));
  const used = Number(ts.used || 0);
  const pctSoft = soft > 0 ? (used / soft) * 100 : 0;
  const pctHard = hard > 0 ? (used / hard) * 100 : 0;

  let state = 'GREEN';
  if (pctHard >= 100) state = 'RED';
  else if (pctSoft >= 80) state = 'YELLOW';

  const doneAc = [];
  const openAc = [];
  for (const e of mine) {
    const id = String(e.ac || '');
    if (!id) continue;
    if (String(e.status) === 'done') doneAc.push(id);
    else openAc.push(e);
  }
  const expected = acText(metadataPath);
  const expectedIds = Object.keys(expected).sort();
  const failing = expectedIds.filter((id) => !doneAc.includes(id));

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  let handoffPath = 'none';

  if (state !== 'GREEN' && !noWrite) {
    fs.mkdirSync(outDir, { recursive: true });
    const label = state === 'RED' ? 'RED-INTERRUPT' : 'YELLOW';
    handoffPath = path.join(outDir, `handoff_${agent}_${stamp}.md`);

    const completed = mine.length
      ? mine
          .map((e) => {
            const cmds = Array.isArray(e.commands) ? e.commands : [];
            const cmdLines = cmds.length
              ? cmds
                  .map((c) => `  - \`${c.cmd}\` -> exit ${c.exit}${c.counts ? `, counts ${c.counts}` : ''}`)
                  .join('\n')
              : '  - (no command recorded - NOT a measurement)';
            const touched = Array.isArray(e.touched) && e.touched.length ? e.touched.join(', ') : '(none)';
            return `- [${e.ac}] ${e.status}: ${touched}\n${cmdLines}`;
          })
          .join('\n')
      : '- (the log holds no entry for this agent - nothing was measured)';

    const failingLines = failing.length
      ? failing.map((id) => `- [${id}] ${expected[id]}`).join('\n')
      : '- (none - every criterion in the track metadata is recorded done in the log)';

    const nextLines = [];
    for (const e of openAc) {
      const cmds = Array.isArray(e.commands) ? e.commands : [];
      const red = cmds.filter((c) => Number(c.exit) !== 0);
      if (red.length) {
        nextLines.push(`1. Re-run the failing command(s) for ${e.ac}:`);
        for (const c of red) nextLines.push(`   - \`${c.cmd}\``);
      } else {
        nextLines.push(`1. Produce a measured unit for ${e.ac} (no failing command is recorded, so the unit never ran).`);
      }
    }
    for (const id of failing) {
      if (openAc.some((e) => e.ac === id)) continue;
      nextLines.push(
        `1. Append one JSONL line for ${id} to the log with its command, exit code and count, then re-run this instrument.`
      );
    }
    if (!nextLines.length) nextLines.push('1. Nothing outstanding in the log; re-run the guard suite before handing off.');

    const body = `# Handoff: manager ${agent} - ${stamp}

## Work Completed (measured)
${completed}

## Failing Acceptance Criteria
${failingLines}

## Next Steps (executable)
${nextLines.join('\n')}

## Token State
- used=${used} soft=${soft} hard=${hard} remaining=${Math.max(0, hard - used)}
- used/soft=${pctSoft.toFixed(1)}% used/hard=${pctHard.toFixed(1)}%
- status=${label} (${state === 'RED' ? 'immediate interrupt, no grace' : '>= 80% of soft: interrupt + handoff'})

## Environment
- worktree: ${REPO_ROOT}
- lane: ${lane}
- base commit: ${git('rev-parse --short HEAD')}
- branch: ${git('rev-parse --abbrev-ref HEAD') || '(detached)'}
- git status: ${git('status --porcelain').split(/\r?\n/).filter(Boolean).length} changed path(s)
- log: ${logPath} (${mine.length} entr${mine.length === 1 ? 'y' : 'ies'} for ${agent})
`;
    fs.writeFileSync(handoffPath, body, 'utf8');
    handoffPath = path.relative(REPO_ROOT, handoffPath).replace(/\\/g, '/');
  }

  console.log(
    `state=${state} used=${used} soft=${soft} hard=${hard} pct_soft=${pctSoft.toFixed(1)} pct_hard=${pctHard.toFixed(
      1
    )} entries=${mine.length} acs_done=${doneAc.length}/${expectedIds.length} handoff=${handoffPath}`
  );

  if (state === 'RED') process.exit(3);
  if (state === 'YELLOW') process.exit(2);
  process.exit(0);
}

main();
