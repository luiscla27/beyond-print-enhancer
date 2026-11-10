# Deliberation index — fleet_delegation_beyond12_28

Deliberation: **required** (declared in metadata.json — the fleet architecture has six genuinely contested decision points, not a single-answer nomination).

## Candidates

| Candidate | Decision point | File | Verdict |
|-----------|----------------|------|---------|
| A | Manager clustering | `candidate_a_manager_clustering.md` | ADOPTED: one Manager per BEYOND issue (11 Managers, BEYOND-28 folded into BEYOND-12) |
| B | Builder granularity | `candidate_b_builder_granularity.md` | ADOPTED: per-AC units, Manager-authorized splits for oversized ACs |
| C | Budget lanes | `candidate_c_budget_lanes.md` | ADOPTED: three fleet lanes (orchestrator/manager/builder) derived from existing lanes.yaml, annotated sources, calibrated after first measured run |
| D | Interrupt mechanism | `candidate_d_interrupt_mechanism.md` | ADOPTED: interrupter terminates subordinate + writes handoff from structured JSONL log; SIGTERM-then-kill; callback hook deferred to MSF issue |
| E | Merge strategy | `candidate_e_merge_strategy.md` | ADOPTED: sequential collision-ordered integration, guard suite re-run per landing, per-issue local commit ranges, no pushes |
| F | MSF YouTrack ask | `candidate_f_youtrack_template.md` | ADOPTED: three-command surface (`spawn-fleet`/`fleet-monitor`/`fleet-integrate`) + standardized handoff contract, filed as proposal |

## Evaluation matrix

| Dimension \ Candidate | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Matches user brief verbatim | yes (managers steer builders) | yes (spam builders) | yes (budget watching) | yes (interrupt + handoff) | implied by worktrees | explicit in brief |
| Fails safely on YELLOW | per-issue domain | smallest resume unit | measured floors | interrupter-side handoff | n/a | contract is testable |
| Parallelism preserved | 11 concurrent | per-AC concurrency | n/a | n/a | reduced at Phase 5 only | n/a |
| Reuses repo precedent | BEYOND-11 track shape | BEYOND-11 verification shape | input_budget_report floors | fleet_progress JSONL (new but minimal) | per-phase guard convention | YouTrack issue format |
| Integration risk | per-worktree isolation | file serialization within worktree | n/a | log completeness | collision-ordered | n/a |

## Counterfactual ledger (cost of rejecting each adopted verdict)

- **Without A (clusters instead)**: one yellow stall cascades to 2+ issues; worktree commits interleave; per-issue revert granularity lost. Cost: integration correctness.
- **Without B (per-file instead)**: Managers can report "all Builders returned" with zero ACs met; progress becomes unauditable. Cost: verification integrity.
- **Without C (ad-hoc budgets)**: untestable thresholds; repeats the 2026-09-15 soft-point-below-floor fatality class. Cost: budget safety.
- **Without D (cooperative interrupts)**: RED is unimplementable; degraded subordinates write degraded handoffs. Cost: the protocol's core guarantee.
- **Without E (batched merge)**: one failed guard run indicts 11 diffs; bisect cost exceeds per-landing runs saved. Cost: integration time and attribution.
- **Without F (docs-only ask)**: no default behavior lands in msf; pattern rots per consumer like the vendored budget prose did. Cost: the user's explicit deliverable.

## Seal

All six candidates deliberated with rivals recorded and rejection costs stated. Verdicts: 6/6 ADOPTED. Sealed into metadata.json (this directory is the record; metadata.json carries the summary).
