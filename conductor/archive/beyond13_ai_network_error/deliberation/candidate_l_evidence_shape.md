# Candidate L — evidence shape for AC-6 ("all BEYOND ACs measured")

## The decision

AC-6 says every BEYOND AC is *measured* (command + count) and the worktree is integration-ready. The
backlog sweep's manifest rule adds a constraint this Manager inherits: a run is tied to the **tree** it
ran on, and the tree that gets cited must be the one that carries the implementation — a docs commit
later has a different tree oid and cannot certify a run.

## Options considered

**L1 — Narrative verification ("reviewed the code, the retry exists").** Forbidden by the track's own
plan header: *"Every claim in `verification.md` is a command + a count, never an inference from reading
code."*

**L2 — Commands recorded without the tree.** Measurable but not attributable: two commits later the row
still says "3 passing" about a tree nobody can reconstruct, so the claim can silently decay into a
different code state.

**L3 — Row-per-AC table: command, exit code, count, and the tree oid the command ran on (ADOPTED).**

Shape of every row in `verification.md`:

```
| AC | command | exit | count | tree |
```

with the tree taken from `git rev-parse HEAD^{tree}` at the moment of the run, and the implementation
commit named in the metadata `delivery.commits` list. Where a criterion is proven by a subset of cases,
the `--grep` string is written into the command column verbatim, so the count can be reproduced
without the Manager's help.

Two supporting rules:

1. **A count without an exit code is not a row.** A mocha run can print "3 passing, 1 failing" and exit
   1; the exit column is what stops that from being quoted as green.
2. **The plan checkboxes flip only where a row exists** (plan.md's own rule). Phase 0/1 items whose
   proof is a file's existence cite the file path as the count ("1 file, 5 sections").

## Rejected rivals + cost

- **L1**: cost = every later reader re-derives the truth from a paragraph; the card's defect class
  returns.
- **L2**: cost = evidence that outlives its tree; the fleet's Phase 5 integration would land a diff
  whose certificate describes different bytes.
