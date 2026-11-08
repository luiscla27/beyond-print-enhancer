# Candidate E — how the Builders are actually delegated in THIS environment

The fleet brief says a Manager "spams external Builder agents". The contract also says every claim
is a measured command + count. This candidate records what the environment actually permits, because
the truthful answer decides whether `AC-3`/`AC-4` can be claimed or must be recorded `adapted`.

## Measured constraints (commands run in this worktree, 2026-11-08)

| Probe | Command | Result |
|---|---|---|
| Is there a spawn helper anywhere in the tree? | `grep -rln "spawnBuilder\|spawn_builder\|fleet_spawn" .` (node_modules excluded) | **0 files** — no committed instrument launches a Builder |
| What does the fleet's own record say about spawning? | `sed -n '80,120p' conductor/tracks/fleet_delegation_beyond12_28/verification.md` | `reasonix.exe` is present in the tree but **not on PATH**; Phase 2 spawn is recorded as an operator-gated decision ("not a reversible default, so this session stopped at the Phase 1 boundary") |
| Builder lane budget | `sed -n '93,104p' vendor/lanes.yaml` | `fleet-builder`: soft **150,000** / hard **240,000**, `calibrated: false` (copied from the live `reasonix.toml`, never calibrated by a real run) |
| Has any unit ever been logged? | `wc -c temp/fleet/fleet_progress.jsonl` | **0 bytes** before this session — the log contract has no prior rows to hand off from |
| What is running this Manager | `temp/fleet/manager_M-25.err` | a live external `reasonix` session (deepseek-flash) — so the *Manager* level is a real external process; the *Builder* level has no such record |

## Options

- **E1 — Spawn real external Builder processes per AC (the brief, verbatim).** Honest to the brief but
  it needs an undocumented launch surface: no spawn helper exists, the binary is not on PATH, and the
  fleet's own verification record classes launching it as an operator decision with real token spend
  and hours of runtime. Taking it unilaterally is exactly the irreversible default a Manager is told
  not to take. *Rejected as an action, kept as the intended shape.*
- **E2 — Per-AC execution units executed in-session, one `fleet_progress.jsonl` line per unit, with
  `AC-3`/`AC-4` recorded `adapted` and the reason written down.** The unit of work stays the AC
  (orchestrator deliberation B), the log contract is honoured literally (one JSONL line per
  completed unit, with `commands`, `token_state`, `touched`), and the one thing that is not true —
  a separate child process per AC — is stated instead of implied. *Adopted.*
- **E3 — One Builder for the whole issue.** Loses the per-AC handoff unit the fleet's interrupt
  protocol is built on (a YELLOW handoff must name exactly one failing AC). Rejected.

## Verdict

**ADOPTED E2.** Units are per-AC, each closing with a measured command + count and a JSONL line.
`AC-3` (Builders spawned per per-AC unit) and `AC-4` (Builder budget polling / YELLOW-RED interrupt)
are recorded **adapted, not claimed**: the per-AC unit and the log exist; the child processes and the
interrupt do not, because the environment has no committed spawn instrument and launching one is not
this Manager's call to make silently. The Manager's own token state is tracked per line so a handoff
can still be generated from the log alone.

## Rejection cost

- E1: a silent, irreversible fleet launch from a worktree Manager — the failure mode the fleet's own
  Phase-2 stop was written to prevent.
- E3: a YELLOW handoff with no AC attributed to it, i.e. the log stops being resumable, which is the
  only reason the log exists.
