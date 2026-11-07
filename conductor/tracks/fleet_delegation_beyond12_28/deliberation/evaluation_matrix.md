# Evaluation matrix — fleet_delegation_beyond12_28

Standalone extraction of the matrix summarized in `candidates.md` (plan 0.3 names this file).

| Dimension \ Candidate | A (clustering) | B (granularity) | C (budget lanes) | D (interrupt) | E (merge) | F (YouTrack ask) |
|---|---|---|---|---|---|---|
| Matches user brief verbatim | yes (managers steer builders) | yes (spam builders) | yes (budget watching) | yes (interrupt + handoff) | implied by worktrees | explicit in brief |
| Fails safely on YELLOW | per-issue failure domain | smallest resume unit | measured floors | interrupter-side handoff | n/a | contract is testable |
| Parallelism preserved | 11 concurrent Managers | per-AC concurrency inside each fleet | n/a | n/a | reduced at Phase 5 only | n/a |
| Reuses repo precedent | BEYOND-11 track shape | BEYOND-11 verification shape (command+count per AC) | input_budget_report five-term floor | fleet_progress.jsonl (new but minimal) | per-phase guard convention | YouTrack issue format |
| Integration risk | per-worktree isolation | file serialization within worktree | n/a | log completeness | collision-ordered queue | n/a |

## Per-candidate options and verdicts

| Candidate | Adopted | Rivals rejected (cost) |
|---|---|---|
| A | 11 Managers, one per BEYOND (28 folded) | clusters (coupled failure domains), super-clusters (monolith) |
| B | per-AC Builder units + authorized splits | per-file (unauditable progress), per-layer (serialized stages) |
| C | three fleet lanes derived from lanes.yaml, annotated, calibrated | unchanged lanes (orchestrator under-provisioned), ad-hoc (untestable) |
| D | interrupter terminates + writes handoff from JSONL log; SIGTERM-then-kill | cooperative (fails when needed, no RED), callback hook (binary dependency) |
| E | sequential collision-ordered, guard per landing, local commits only | batched (whodunit failures), single squash (destroys identity) |
| F | three-command msf surface + handoff contract, filed as proposal | config-only (no executor), docs-only (no default) |

Verdicts: 6/6 ADOPTED.
