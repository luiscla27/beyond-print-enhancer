# Candidate B — Builder granularity: what is one Builder work unit?

## Decision
When a Manager "spams Builders", what is the unit of work each Builder receives?

## Options considered
1. **Per-AC**: one Builder per acceptance criterion of the issue's plan (proposed)
2. Per-file: one Builder per product file it may touch (e.g. "the `js/controls.js` Builder")
3. Per-layer: one Builder per artifact layer — implementation / tests / gate / docs

## Arguments for option 1 (adopted)
- **ACs are the only currency the Orchestrator can verify.** Phase 5's integration gate is "all 11 BEYOND acceptance criteria met (measured, not claimed)" (plan 5.4). If a Builder's unit IS an AC, the Manager's progress log is directly auditable: AC done = Builder returned with a measured command + count.
- **BEYOND-11 precedent.** Its plan items map to ACs and its verification.md cites command+count per AC. Builders inheriting that shape makes handoff MDs uniform.
- **Handoff friendliness.** A yellow-interrupted Builder hands off exactly one AC with its failing criterion verbatim — the smallest honest resume unit. A per-file Builder hands off half-touched files with no criterion attached.

## Arguments against (recorded, not hidden)
- **ACs are not equal-sized.** In BEYOND-11, AC-2 (41-pair contrast) dwarfed AC-1 (one tray row). A per-AC Builder on a big AC may itself go yellow and need a nested handoff.
- **Cross-AC files.** Several ACs typically touch the same file (`js/controls.js` again); per-AC Builders serialize on it inside one worktree (they run in the same worktree as siblings), so Managers must sequence Builders that write the same file — concurrency is per-AC, not per-keystroke.

## Mitigations
- Big-AC splitting: the Manager MAY split one AC into sequential Builders (AC-2a probes, AC-2b implement, AC-2c gate) — the unit stays "a measured slice of one AC", never a bare file.
- File serialization: the Manager assigns file-exclusive write windows; Builders that only READ (tests, gates) may run concurrently with the writer.

## Rejection cost of the rivals
- Option 2 (per-file): maximizes parallelism on paper but decouples work from acceptance — a Manager can have every "file Builder" return and still have zero ACs met. Rejected.
- Option 3 (per-layer): clean for review (impl-then-test-then-gate pipelines) but serializes each issue into 4 sequential stages, killing the parallelism the fleet exists for, and leaves "docs Builder" writing prose about code that may change under it. Rejected.

## Verdict
**ADOPTED — option 1 (per-AC, with Manager-authorized splits for oversized ACs).**
