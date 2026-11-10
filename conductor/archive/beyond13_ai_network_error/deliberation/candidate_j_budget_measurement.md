# Candidate J — Builder budget measurement, and what YELLOW/RED actually do

## The decision

AC-4 of this track says the budgets are *monitored* and that "YELLOW/RED interrupt + handoff" is
*tested*. Both halves need an instrument. `vendor/lanes.yaml` gives the thresholds; what it does not
give is a reading.

## Lane values (source of record, not invented here)

`vendor/lanes.yaml` → `lane_defs.fleet-builder` and `lane_defs.fleet-manager`:
`soft_tokens: 150000`, `hard_tokens: 240000`, both `calibrated: false`, both copied from
`reasonix.toml`'s `[agent] context_budget_*` pair per the operator's 2026-11-07 instruction.

- YELLOW = **≥ 80 % of soft = 120,000 tokens**
- RED = **≥ 100 % of hard = 240,000 tokens**

## Options considered

**J1 — Estimate from log bytes / wall clock.** Available with zero setup and unfalsifiable: bytes per
token varies by tool output. A lane that is always "probably fine" is not monitored.

**J2 — `reasonix session show <id> --json` polled every 3 turns (the brief's own instrument).** Correct
shape, but it needs the session id, and it reads the *live* session's context — the numbers move under
the poller, so a run that finished between polls reports nothing about its peak. (This is exactly why
`fleet-monitor.ps1` exists: the poll is the fleet's, not the Manager's.)

**J3 — `--metrics <path>` per Builder run, read at every poll (ADOPTED).** `reasonix run` accepts
`--metrics <path>` and writes a JSON token/cache/cost summary of the run to that path. Each Builder
gets its own session dir outside the repo (candidate I), so:

- the metrics file is the Builder's own number, not the Manager's guess;
- it can be read with a read-only tool while the Builder is still live, so the poll does not claim the
  workspace-write lease (the contention rule in `orchestrator_backlog_sweep_20261101`);
- at exit it is the final word, and it is what the handoff MD quotes.

Interrupt procedure, fixed here so it cannot be improvised later:

1. YELLOW (≥120,000): `kill_shell` the Builder job (SIGTERM-equivalent); if the process survives one
   poll, kill the process group.
2. The **Manager** writes `prompts/handoff_B13-U<n>_<UTCstamp>.md` from `fleet_progress.jsonl` +
   the metrics file — never the Builder, whose context is the thing being cut.
3. A fresh Builder session resumes from that file.
4. RED (≥240,000): same, immediately, no grace; the handoff is marked `RED-INTERRUPT` and the
   Manager stops spawning new units until the Orchestrator authorizes resume.

## How "tested" is satisfied without burning 240k tokens on purpose

`plan.md` 2.4 and the fleet Phase 3 both require the path to be *exercised*, and the fleet's own
precedent is a **simulated** YELLOW (`plan.md` Phase 3: "YELLOW tested on one fleet (simulated)").
So: one simulated Builder run at a deliberately small `--max-steps`, whose metrics file is fed to the
same threshold function, and the interrupt + handoff produced by the same commands a real YELLOW would
use. The exercise is scripted (`scripts/fleet_budget_probe.js` — Manager tooling, not product code),
so re-running it is a command + count, not a memory.

A REAL YELLOW is not manufactured on purpose. Cost of that choice is stated in the ledger: an
unexercised real interrupt is the residual risk, mitigated by the simulated run using the identical
threshold arithmetic and the identical kill path.

## Rejected rivals + cost

- **J1**: cost = the monitoring claim becomes prose.
- **J2 alone**: cost = a poll that can miss the peak and reports on a session that may already be gone;
  kept as a secondary reading, not the instrument.
- **J3's risk, accepted**: `--metrics` is reasonix's flag, not this repo's, so its schema could change.
  Mitigation: the probe reads two keys defensively and records the raw file alongside the verdict.
