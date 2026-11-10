# Candidate A — Measure-only close-out (ADOPTED baseline)

## What it is

This Manager spends its budget on **measurement and accountability**, not on re-implementing a card
whose product code is already on the base commit:

- One Builder unit per acceptance criterion. The unit's deliverable is *a command plus a count* — the
  e2e case set that proves the criterion, or the registry/plan artefact that records it.
- No production code is written by this Manager; the one code-shaped unit (Candidate C) is a Builder's
  and touches nothing but four case titles.
- Every verdict lands in `verification.md` as `command → count`, and each completed unit appends one
  JSONL line to `temp/fleet/fleet_progress.jsonl` so the Orchestrator's handoff generator never needs
  this session's memory.

## Why it wins

- **The card's substance is already delivered and independently cited.** `conductor/archive/beyond09_layer_three_state/verification.md:27`
  names `npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --timeout 900000` as the
  BEYOND-14 regression vehicle at **5 passing / 0 failing**. Re-writing the assertions would be work
  with no criterion attached to it.
- **AC-1..AC-7 are process criteria, and every one of them is discharged by a command.** Registry
  (`grep -c`), progress log (`wc -l`), budget monitor (its own test run), guard suite (three commands),
  local-only commits (`git log`). Measurement *is* the deliverable of this track.
- **Cheapest failure modes.** Nothing here can regress the product, and nothing here can collide with
  the eleven sibling worktrees: the Manager writes only inside its own track folder, its own
  `fleet_progress.jsonl`, and (through one Builder) four test titles in BEYOND-14's own spec.

## Recorded weaknesses (not hidden)

- **AC-1's literal wording is not satisfied.** The card says `byok_settings_persistence.spec.js` was
  to be extended; the coverage lives in the sibling `byok_settings_persistence_types.spec.js`. The
  sibling file's own header records that design decision and the audit that accepted it, and Candidate
  B is the literal-fidelity repair — rejected here on measured grounds, with a recall condition
  (ledger C1) rather than a silent "close enough".
- **A measure-only pass can mask a flaky vehicle.** Mitigation: the adopted evidence re-runs the cases
  in the same session and reports per-case pass counts, and the gate selection (Candidate C) is run a
  second time by name so a whole-file pass cannot hide a case that only passes in file order.

## Verdict

**ADOPTED** — as the baseline for AC-3..AC-7, with Candidate C as its single bounded companion.
