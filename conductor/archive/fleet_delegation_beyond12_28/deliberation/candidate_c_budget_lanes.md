# Candidate C — Budget lanes: which lane config governs Orchestrator/Manager/Builder?

## Decision
Where do the soft/hard limits that drive YELLOW/RED come from?

## Options considered
1. **Fleet-specific lanes derived from the existing lanes.yaml values** (proposed): define `fleet-orchestrator`, `fleet-manager`, `fleet-builder` entries that reference the measured numbers in this repo's lane config rather than inventing new thresholds
2. Reuse existing MSF lanes unchanged (every agent gets the same lane as a normal single-agent track)
3. Ad-hoc per-agent numbers chosen by the Orchestrator at spawn time

## Arguments for option 1 (adopted)
- **Roles have different risk profiles.** The Orchestrator holds 11 subordinate lineages; a Manager holds 1 issue's lineage; a Builder holds one AC. A single shared lane either over-provisions Builders (they'd yellow long after their AC is done) or under-provisions the Orchestrator (which must survive every handoff).
- **The gate is already role-aware in this repo.** `scripts/input_budget_report.py` implements the five-term `fold_floor()` and the F7/F8 findings (unpriced-active-turn, ceiling-starved) that arose precisely from sizing a lane below its real floor. Fleet lanes must respect the same floor model — derived lanes do; invented ad-hoc numbers repeat the 2026-09-15 fatality.
- **Monitoring needs stable thresholds to be testable** (plan 3.6/3.7: simulated pressure test). Fixed derived lanes make the YELLOW/RED arithmetic reproducible; ad-hoc numbers make every fleet's gate different.

## Arguments against (recorded, not hidden)
- Three more lane entries add config surface that must be kept consistent with `vendor/lanes.yaml` drift.
- Deriving from existing values without measuring fleet-actual consumption risks a floor that is wrong in BOTH directions until the first measured turns land.

## Mitigations
- Lanes are declared in the Orchestrator prompt template with their source annotated (`derived from <lane> <value>`), so the next session can re-derive instead of trusting.
- First measured fleet run is the calibration: if a Manager yellows before its first Builder handoff, the lane is re-derived before the second fleet spawns (plan amendment records it).

## Rejection cost of the rivals
- Option 2 (unchanged lanes): every agent identical — simplest, but the Orchestrator's aggregate view is exactly the workload the 2026-09-15 budget incident showed kills turns. Rejected.
- Option 3 (ad-hoc): untestable and unreproducible; the plan's own verification rule ("every claim is a command + a count") cannot cite an ad-hoc number. Rejected.

## Verdict
**ADOPTED — option 1 (three fleet lanes derived from existing lanes.yaml, annotated, calibrated after the first measured run).**
