# D6 — how the Manager discharges its OWN delivery criteria (AC-1..AC-7)

Added by the Manager session on 2026-11-08 as the closing decision point: D1–D5 deliberate the
**product** criteria (BEYOND-27/AC-1..AC-4) and the Builder split, but `metadata.json` also carries
seven **delivery** criteria for this track (AC-1..AC-7: track folder, registry, Builder spawns +
progress log, budget monitoring with a tested YELLOW/RED path, guard suite green, all BEYOND ACs
measured, local commits only). Nothing had decided *what settles each of those*, which is exactly
how a delivery criterion turns into a claim.

## Candidates

| # | Candidate | Cost |
|---|-----------|------|
| A | Every delivery criterion names ONE command and records its count in `verification.md`; `temp/fleet/fleet_progress.jsonl` is the ledger (one line per completed unit, `touched` + `commands`); plan boxes flip **only** on a run. | one command per criterion, written down before it is run |
| B | A narrative `final_report.md` states each criterion was met | cheap to write, indistinguishable from an inference — the failure this track exists to avoid |
| C | The e2e spec is the single gate for all seven | the spec cannot see the registry, the progress log, the budget poll, or whether a push happened; it would "pass" five criteria it never touched |

## Scoring against the same axes as D1–D5

| Dimension \ Candidate | A command+count ledger | B narrative | C single spec |
|---|---|---|---|
| Can fail (is a gate) | yes | **no** | partly (2 of 7) |
| Distinguishable from an inference | yes | **no** | no |
| Resumable by a fresh session from disk alone | yes (`fleet_progress.jsonl` + `verification.md`) | no | partly |
| Survives a Builder being interrupted mid-unit | yes (per-unit ledger lines) | no | no |
| Cost | one command per criterion | ~zero | would need six new instruments |
| Verdict | **ADOPTED** | rejected | rejected |

## Consequences adopted with A

1. Each of the seven delivery criteria gets its own row in `verification.md`:
   `AC-n | command | count/exit | where the artifact lives`.
2. The budget criterion (AC-4) is settled against **real run files**: every Builder run writes
   `temp/fleet/builder_runs/<unit>_metrics.json`, and the YELLOW/RED path is exercised by the
   documented interrupt rehearsal recorded in `verification.md` — a rehearsal, not a claim that a
   Builder happened to cross a threshold.
3. AC-7 ("no pushes") is settled from `git reflog`/`git status -sb` output showing no upstream and
   no remote-tracking movement, not from memory.
4. Plan boxes in `plan.md` flip in the same session, and only for rows whose command ran.

## Seal

D6 adopted (A). Recorded in `candidates.md` §1/§3 and `evaluation_matrix.md` §D6.
