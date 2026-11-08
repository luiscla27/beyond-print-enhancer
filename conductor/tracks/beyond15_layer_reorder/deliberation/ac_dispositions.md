# OSD deliberation — per-AC dispositions (M-15 / BEYOND-15)

**Scope.** `evaluation_matrix.md` in this folder decides the *delivery shape* (three candidates, one
adopted: A verify-only certification, with C's JSONL + interrupter-authored-handoff contract retained).
This file is the second half the track contract asks for in `plan.md` §0.1: a per-AC deliberation over
the seven criteria this Manager is measured on. Each criterion is treated as a decision that forces a
choice, and each choice names the option NOT taken plus the falsifier that would flip it.

**Inherited frame (not re-litigated here).** Candidate A is adopted because B's central claim
("smoother") has no instrument in this repository and C's process shape replaces a measured count with
a subordinate's self-report. Every disposition below is written inside that frame; where an AC's
literal text collides with it, the collision is recorded instead of being smoothed away.

---

## AC-1 — track folder with `metadata.json`, `spec.md`, `plan.md`

- **Decision it forces:** does the Manager author a new track, or inherit the orchestrator's stub?
- **Options:** (a) inherit the three files as written at `4f42ce3` and verify their content against the
  brief; (b) rewrite them to a Manager-specific shape.
- **Chosen: (a) inherit + verify.** They already carry the parent link, the issue key, the AC set and
  the non-goals; a rewrite would be churn against a folder the Orchestrator's Phase-1 commit defined.
- **Not taken: (b)** — it buys no measurable property and would make the worktree's track folder
  diverge from its registry entry.
- **Vehicle:** `ls` / `git ls-files` count of the three files + a read of each against the brief's
  required sections. **Falsified if** any of the three is missing or contradicts the brief.

## AC-2 — registered in the worktree's `conductor/tracks.md`

- **Decision:** is registration satisfied by the pre-existing entry, or does it need re-stating?
- **Options:** (a) verify the existing `beyond15_layer_reorder` entry matches this folder; (b) add a
  second, Phase-2-specific entry.
- **Chosen: (a) verify, and AMEND the entry's status line to the measured Phase-2 truth.** The entry
  exists and already names the track folder; what is stale is its status ("Worktree ... removed
  (2026-11-07) ... Phases 2-6 pending") because this worktree exists and this Manager is executing.
  Amending status is a fact update, not a second entry.
- **Not taken: (b)** — two entries for one track is a registry defect (the registry's own archival rule
  assumes one entry per track).
- **Vehicle:** `grep -c "beyond15_layer_reorder" conductor/tracks.md` + the entry's status line read
  back after the edit. **Falsified if** the entry is absent or its status contradicts the measured
  Phase-2 state.

## AC-3 — Builders spawned per per-AC unit; `fleet_progress.jsonl` appended per completed unit

- **Decision:** the AC has two halves and they are NOT equally measurable. The JSONL half is a record
  with a falsifier (a missing line for a completed unit). The Builder half is a process shape whose
  only possible evidence is what the child process says about itself.
- **Options:** (a) spawn external `reasonix` Builders per AC and relay their counts; (b) execute each
  per-AC *unit* here, append one JSONL line per unit, and record the Builder half as a dispositioned
  deviation with its reason.
- **Chosen: (b), and the deviation is stated, not hidden.** Two independent reasons, both measured:
  1. **There is no authored product unit to delegate.** The adopted candidate is a certification pass:
     the mechanism (keyboard reorder + polish) is at HEAD, so a Builder's only output would be a
     restatement of counts run in this worktree — exactly the "relayed count" that `REQ-1` forbids.
  2. **Isolation.** `REQ-7` bars concurrent processes racing one worktree's dependency tree and git
     index. `vendor/lanes.yaml:75-90` declares the `fleet-manager` lane `calibrated: false`, so a
     YELLOW/RED decision would rest on a figure the interrupted party wrote about itself.
- **Retained from candidate C:** the *contract* — one JSONL line per completed per-AC unit at
  `temp/fleet/fleet_progress.jsonl`, with `commands[]` (cmd/exit/counts), `token_state` and `touched[]`
  — so the Orchestrator reads the same record a spawned fleet would have produced.
- **Vehicle:** `wc -l temp/fleet/fleet_progress.jsonl` compared with the number of ACs signed off, and
  a parse check that every line is valid JSON with the required keys. **Falsified if** a signed-off AC
  has no line, or a line lacks `commands`/`token_state`/`touched`.

## AC-4 — token budgets monitored; YELLOW/RED interrupt + handoff tested

- **Decision:** what does "tested" mean when there are no subordinate Builders to interrupt?
- **Options:** (a) assert the protocol in prose; (b) build the instrument that DERIVES the state from the
  log alone and run it against synthetic YELLOW and RED records, so the handoff is provably derivable
  without any agent's memory.
- **Chosen: (b).** The brief's own justification for the JSONL log is "nothing depends on the
  subordinate's memory"; an untested generator would leave that property unproven. The instrument is
  `conductor/tracks/beyond15_layer_reorder/tools/fleet_budget_handoff.js` — input: a JSONL path + agent
  id; output: the computed token state and, when YELLOW/RED, a handoff MD in the brief's exact five
  sections. It is placed in the track folder, not `scripts/`, because `scripts/check_scripts_hygiene.js`
  enforces a `TECH_DEBT_SCRIPTS.md` row for every tracked file under `scripts/` and a new row would
  perturb that guard's own census.
- **Not taken: (a)** — an unrun assertion is what `REQ-1` exists to forbid.
- **Vehicle:** three runs of the instrument against a fixture log — GREEN, YELLOW, RED — each printing
  its computed state; the YELLOW and RED runs must WRITE a handoff file whose sections are then counted.
  **Falsified if** a YELLOW record fails to emit a handoff, or RED is not distinguished from YELLOW.

## AC-5 — guard suite green in the worktree (`npm run lint` + unit + e2e)

- **Decision:** what counts as "the guard suite" for a certification whose subject is one feature?
- **Options:** (a) run only the owning spec (`layer_reorder_keyboard.spec.js`); (b) run the three
  `package.json` gates the AC names, and additionally the owning spec in isolation so a green full suite
  cannot hide a skipped case.
- **Chosen: (b).** The AC names the gates, so the gates are run; the owning spec is ALSO run alone
  because a full-suite pass with the subject spec silently pending would otherwise read as green.
- **Not taken: (a)** — it would answer a narrower question than the AC asks.
- **Known pre-existing debt, recorded not fixed:** the unit suite carries a pre-existing load refusal
  for a missing vendored guardian (`housekeeping_guard.test.js`) at the base commit; the measured
  before/after comparison, not a fix, is this track's obligation (`REQ-2`: no unmeasured product risk).
- **Vehicle:** three commands with exit codes and the mocha/playwright pass-fail-skip counts.
  **Falsified if** any gate exits non-zero, or a failure is attributable to this track's edits.

## AC-6 — all BEYOND ACs measured (command + count), worktree integration-ready

- **Decision:** which AC set is "the BEYOND ACs" — the Manager's seven, or the card's feature contract?
- **Options:** (a) the Manager's seven only; (b) both: the seven Manager criteria AND the card's seven
  behavioural cases as the owning spec names them (arrow-up / arrow-down / three-rapid-press focus
  retention / Home+End / locked-row no-op / boundary no-op / keyboard-vs-drag positional identity).
- **Chosen: (b).** The card is the reason the track exists; a Manager-only ledger would certify the
  paperwork and leave the feature unmeasured.
- **Integration-ready means:** zero product edits by this track (so the Phase-5 collision-ordered
  landing carries no diff from BEYOND-15 beyond its own track record), and a green guard suite.
- **Vehicle:** the owning spec's case titles + per-case pass counts, and the card's residual (SC-C3
  satisfaction re-score) stated with its missing instrument. **Falsified if** any card case fails or is
  absent from the spec, or if this track's diff contains a product file.

## AC-7 — local commits only; no pushes

- **Decision:** none — it is a prohibition, not a fork.
- **Chosen:** commit locally; never invoke `git push`, `--force`, or any remote-writing verb. Remotes are
  not even fetched from here (fetch is allowed by global policy but unnecessary for this work).
- **Vehicle:** `git log --oneline` showing the new local commit(s) and `git status` showing the branch
  ahead with no upstream push; `git remote -v` recorded for the report. **Falsified if** any push
  occurs — which this session performs no command capable of.

---

## Cross-AC interaction worth recording

AC-3 and AC-4 pull in opposite directions on purpose: AC-3 wants a record, AC-4 wants the record to be
*sufficient* (a handoff derivable from it alone). Satisfying AC-3 without AC-4 yields a log nobody can
act on; satisfying AC-4 without AC-3 yields a generator with no real input. The instrument in AC-4 is
therefore run against the REAL `fleet_progress.jsonl` at close-out as well as against the fixtures —
otherwise the fixtures would prove the generator and leave the log unread.

AC-5 and AC-6 interact in the same way: AC-5 says the suite is green, AC-6 says the *feature* is
measured. A green suite whose subject spec was skipped satisfies neither in substance, which is why the
owning spec is run in isolation even though the full gate already covers it.

## What this deliberation does NOT claim

It does not claim BEYOND-15 is closed on the card. The card's complaint is a 2.9 satisfaction score
("smoother wanted"); no instrument in this repository re-scores SC-C3, so the score movement is recorded
as an explicit residual in `verification.md`, with the reason it is residual. This file decides *how*
the seven criteria are evidenced; the counts themselves live in `verification.md`.
