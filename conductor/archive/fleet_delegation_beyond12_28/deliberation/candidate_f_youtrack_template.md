# Candidate F — MSF YouTrack ask: what exactly do we request from MSF?

## Decision
What does the filed MSF YouTrack issue request as the DEFAULT behavior for msf vendor consumers?

## Options considered
1. **Command surface: `msf spawn-fleet` / `msf fleet-monitor` / `msf fleet-integrate`** plus a standardized handoff format (proposed)
2. Config-only: extend `lanes.yaml`/`pipeline.yaml` schema so a consumer declares fleet lanes, but no new commands (the consumer's agent does the spawning)
3. Documentation-only: publish the fleet pattern as a guide, no product change

## Arguments for option 1 (adopted)
- **The user's ask is a behavior default, not a pattern write-up**: "File an msf youtrack issue for this to be the default behavior of msf vendor consumers". A default that lives only in docs is exactly what the vendored-AGENTS staleness precedent shows decays.
- **The three commands map 1:1 to the three responsibilities this track discovered are mandatory**: spawn+isolate (worktrees, prompts), monitor+interrupt (YELLOW/RED, handoff), integrate (collision-ordered landing + guard suite). Each is mechanical enough to own in the framework rather than re-implemented per consumer.
- **Precedent exists in the framework's direction of travel**: the input-budget tooling already moved from consumer-script (`scripts/input_budget_report.py` here) toward framework-owned sizing rules (the MSF template/bot fragments carry the five-term rule). Fleet orchestration is the same class of cross-consumer concern.

## Arguments against (recorded, not hidden)
- Largest implementation ask of the three options; MSF must accept scope (spawn/monitor/integrate involve process management, not just file templates).
- `msf fleet-monitor` implies a daemon-ish poller, which sits awkwardly with msf's current one-shot CLI shape.

## Mitigations
- The issue is written as a proposal with acceptance criteria and explicitly marked "resolution owned by MSF team" (metadata non-goals), so the ask is reviewable rather than presumptuous.
- The monitor can start as a one-shot `--check` mode returning a status JSON (GREEN/YELLOW/RED + per-agent token state) that consumer agents loop over — daemonization is an MSF-side implementation detail, not required by the contract.

## Rejection cost of the rivals
- Option 2 (config-only): keeps msf CLI unchanged but pushes all process management back to every consumer — the exact duplication this issue exists to remove; a config schema without an executor is half a default. Rejected.
- Option 3 (docs-only): no default at all; the pattern rots per consumer exactly like the stale vendored budget prose did. Rejected.

## Verdict
**ADOPTED — option 1 (three-command surface + standardized handoff MD contract, filed as a proposal with acceptance criteria; resolution owned by MSF).**
