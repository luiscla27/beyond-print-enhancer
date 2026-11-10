# Counterfactual ledger — fleet_delegation_beyond12_28

Standalone extraction of the ledger summarized in `candidates.md` (plan 0.4 names this file). The cost each adopted verdict avoids if it had been rejected instead.

| Verdict | If rejected, the fleet loses... |
|---|---|
| A: one Manager per BEYOND | integration correctness — one yellow stall cascades to 2+ issues; worktree commits interleave; per-issue revert granularity gone |
| B: per-AC Builder units | verification integrity — Managers can report "all Builders returned" with zero ACs met; progress unauditable |
| C: derived fleet lanes | budget safety — untestable thresholds; repeats the 2026-09-15 soft-point-below-fold-floor fatality class |
| D: interrupter-side handoff | the protocol's core guarantee — RED unimplementable; degraded subordinates write degraded handoffs |
| E: sequential collision-ordered integration | integration time and attribution — one failed guard run indicts 11 diffs; bisect cost exceeds savings |
| F: three-command msf ask | the user's explicit deliverable — no default lands in msf; the pattern rots per consumer like the stale vendored budget prose did |

Cross-candidate interaction worth recording: B and D jointly define the handoff unit — because the Builder unit IS an AC slice, a handoff carries exactly one verbatim failing criterion (D's "Failing Acceptance Criteria" section) rather than a bare half-touched file. Rejecting either one alone breaks the other's guarantee.
