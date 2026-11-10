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

## Amendment (2026-11-10): the six verdicts in checkable form (AC-5 route, no re-wording above)

**Appends to:** sha256:9d3433a218128d10c4411e5607ea95cb8e8fdd3b9e2160d58833e321aa073a6e

**Basis:** the sealed criterion manifold in `metadata.json` (labels `[ORCH-1]`..`[ORCH-8]`), the
brief the Managers ran in `prompts/orchestrator_prompt.md`, and the track's three asks in `spec.md`.
Each candidate was judged against the fleet-delegation brief's own three asks (deliver 12 BEYOND
issues through an external Manager fleet; keep the interrupter's budget protocol intact; land the
work on the owner's approved integration branch with local commits only) plus the measured
constraints of this repo (40-round Manager step cap measured in RUN 1; sequential integration the
only collision-safe order on one trunk; the board's terminal states as the filing target). The
matrix table above records the comparison per dimension; this amendment restates the verdicts in
the marker form the guard reads, because the table form — though it states "Verdicts: 6/6 ADOPTED"
in prose — names no candidate the way `**Verdict (for: <file>):**` does. Nothing above this heading
is edited; the sealed record is brought forward by addition, pinned by the hash of the text it
appends to.

**Basis tie:** the judgment manifold is the track's sealed criteria, named by label — `[ORCH-7]`
(3 BEYOND issues delivered to integration-ready state) as the head of the `[ORCH-1]`..`[ORCH-8]` set
locked in `metadata.json`. A candidate that could not serve `[ORCH-7]`'s delivery ask could not be
adopted, whatever its other merits.

**Verdict (for: candidate_a_manager_clustering.md):** ADOPTED — one Manager per BEYOND issue (11
Managers, BEYOND-28 folded into BEYOND-12 as its recorded duplicate). Clusters and
super-clusters rejected: coupled failure domains / a monolith the budget protocol cannot
interrupt per issue.

**Verdict (for: candidate_b_builder_granularity.md):** ADOPTED — per-AC Builder units with
Manager-authorized splits for oversized ACs. Per-file and per-layer splits rejected: unauditable
progress / serialized stages.

**Verdict (for: candidate_c_budget_lanes.md):** ADOPTED — three fleet lanes (orchestrator /
manager / builder) derived from lanes.yaml, annotated, calibrated after the first measured run.
Unchanged lanes (orchestrator under-provisioned) and ad-hoc lanes (untestable) rejected.

**Verdict (for: candidate_d_interrupt_mechanism.md):** ADOPTED — the interrupter terminates the
subordinate and writes the handoff from the structured JSONL log; SIGTERM-then-kill; the callback
hook deferred to the filed MSF issue. Cooperative interrupt rejected (fails exactly when needed,
no RED); callback-hook interrupt rejected (binary dependency).

**Verdict (for: candidate_e_merge_strategy.md):** ADOPTED — sequential collision-ordered
integration with the guard suite re-run per landing, per-issue local commit ranges, no pushes.
Batched merge rejected (whodunit failures); single squash rejected (destroys per-track identity).

**Verdict (for: candidate_f_youtrack_template.md):** ADOPTED — the three-command msf surface
(spawn-fleet / fleet-monitor / fleet-integrate) plus the standardized handoff contract, filed as a
proposal. Config-only rejected (no executor); docs-only rejected (no default).

**Recall condition:** this amendment restates verdicts the sealed record already carried in
prose (`candidates.md`: "Verdicts: 6/6 ADOPTED"). It is re-opened — and this amendment
superseded by a fresh one — if any candidate file is added to or removed from this record's
deliberation set, or if a candidate's verdict changes; the hash pin above is what proves the
original text survived untouched.
