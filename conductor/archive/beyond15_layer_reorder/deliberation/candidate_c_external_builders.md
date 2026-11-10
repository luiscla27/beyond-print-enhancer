# Candidate C — DELEGATE: spawn external `reasonix` Builders per AC and steer them (the brief's literal shape)

*(Drafted in isolation, before reading candidates A and B.)*

**Mechanism:** follow the fleet brief literally — this Manager never runs a gate itself. It spawns one
external `reasonix` Builder process per acceptance criterion out of `reasonix.exe` in the worktree,
gives each a per-AC unit, polls their token budgets every 3 turns, and appends their reported results
to `temp/fleet/fleet_progress.jsonl`. On YELLOW it terminates the Builder and writes a handoff MD from
the log; on RED it interrupts immediately and marks the handoff `RED-INTERRUPT`.

**Decision-bearing difference:** the unit of delivery is a *supervised subprocess with its own budget*,
not a command run in this session — the Manager's own context is spent on steering, so an AC set this
size can proceed past one session's window.

**Critical assumption:** a spawned Builder's token consumption is OBSERVABLE to the Manager. The
budget protocol's whole point is that YELLOW/RED are triggered by a measurement; if the subordinate's
usage only arrives as a self-reported number in its own JSONL line, then every interrupt decision rests
on a figure the subordinate wrote about itself.

**Fastest falsifier:** the lane telemetry surface — `vendor/lanes.yaml` declares
`calibrated: false` and names `temp/fleet/fleet_progress.jsonl` plus
`python scripts/input_budget_report.py --check` as the instruments that would make a lane measured.
Running that pair and finding no per-subordinate rows falsifies "the budget can be watched"; the only
remaining source would be the child's self-report.

**Primary failure mode:** the Manager becomes a dispatcher that cannot verify its own subordinates —
every AC count in the JSONL becomes an assertion relayed from a process whose output the Manager did
not run, which is exactly the "command + count" contract inverted. Second failure mode: N nested
`reasonix` processes in one worktree race on the same `node_modules` and the same git index.

**Requirements covered:** REQ-5 in its strong reading (per-unit budget state and a handoff generated
from the log rather than from memory), and process fidelity to the fleet delegation architecture.

**Requirements NOT covered:** REQ-1 (the counts would be relayed, not run here), REQ-7 (nested
processes write the shared dependency tree and the git index), and REQ-2 (an unsupervised Builder is
the one actor that could land an unmeasured product edit).
