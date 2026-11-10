# Candidate D — Interrupt mechanism: how does a supervisor stop a yellow subordinate?

## Decision
What is the concrete mechanism by which an agent with subordinates interrupts an external subordinate when the subordinate crosses YELLOW (or RED)?

## Options considered
1. **Stop-the-process + handoff MD written by the INTERRUPTER** (proposed): the supervisor kills/terminates the subordinate's external process, then generates the handoff MD itself from the subordinate's structured log
2. Polling + cooperative handoff: supervisor sends a "please wrap up" message and waits for the subordinate to write its own handoff
3. Token-callback hook: the reasonix binary exposes a budget callback the subordinate handles in-process

## Arguments for option 1 (adopted)
- **The user's brief is explicit about who acts**: "you (or the manager — any agent with subordinates) will interrupt the external subordinate agent work. It [the interrupter] will generate a handoff Md file to give to a fresh session". The interrupter writes the handoff; the subordinate does not get a vote after YELLOW.
- **Deterministic.** A cooperative subordinate that is already thrashing (the usual reason it went yellow) is the least reliable writer of its own handoff. The supervisor has the structured log and is below its own budget by construction.
- **RED has no grace by definition.** Option 2 cannot implement RED at all — waiting for cooperation contradicts "immediate interrupt". One mechanism must serve both thresholds; option 1 does.

## Arguments against (recorded, not hidden)
- The plan (3.5) sketched `SIGUSR1` + agent-side handler; terminating the process outright is blunter and loses any in-flight state the agent held only in memory.
- Killing the process means the last turns of the subordinate's transcript may be lost — the handoff must be reconstructed from the structured log, so the log must be complete enough.

## Mitigations
- **Structured log contract**: every subordinate appends a JSONL progress line per completed unit (`{agent, issue, ac, status, commands:[{cmd,exit,counts}], token_state}`) to its worktree's `fleet_progress.jsonl` — the handoff is generated FROM that log, so nothing depends on the subordinate's memory.
- `SIGTERM` before kill: the supervisor first attempts a graceful terminate (which the reasonix binary turns into a normal turn-end flush) and escalates to kill if the flush does not land within a short window. This keeps the plan's signal idea as the gentle half of option 1 rather than a separate mechanism.

## Rejection cost of the rivals
- Option 2 (cooperative): fails exactly when it is needed most (the subordinate is already degraded) and cannot express RED. Rejected.
- Option 3 (callback hook): requires a reasonix binary change — out of this repo's control and, per the 2026-09-15 delivery incident, binary changes are operator-led with real latency. The MSF YouTrack issue (plan Phase 6) REQUESTS this as future infrastructure; it is not a precondition for this fleet. Rejected for now, carried into the YouTrack template as a proposal.

## Verdict
**ADOPTED — option 1 (interrupter terminates + writes the handoff from the structured log; SIGTERM-then-kill as the gentle half; callback hook deferred to the MSF issue).**
