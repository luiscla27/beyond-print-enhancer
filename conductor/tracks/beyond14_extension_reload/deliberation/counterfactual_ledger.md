# counterfactual_ledger.md — beyond14_extension_reload

Every rejection in this track, the measured reason, and the condition that would flip it. The candidates
themselves are in `candidate_*.md`; the scoring that produced the ranking is in `evaluation_matrix.md`.
The Orchestrator reads this file to know what this Manager *deliberately did not do*.

## C1 — Candidate B: literal AC-1 merge (REJECTED)

**Rejected because:** the credential spec is a shared-page, ordered, stateful suite
(`test/browser_e2e/byok_settings_persistence.spec.js:41-49`) while the four type cases are page-per-case
(`test/browser_e2e/byok_settings_persistence_types.spec.js:76-315`); merging re-creates the stale-toast
race that file already measured and fixed on 2026-10-26 (`…types.spec.js:262-289`), and it buys no
measurable coverage delta (both files ride the same recursive glob and boot the same worktree extension).

**Recall condition — adopt the merge only if ALL hold:**
1. a phase reviewer states, as an acceptance verdict, that card AC-1 is unmet *because the file name is
   not the one the card names* (i.e. intent-level satisfaction is explicitly refused); **and**
2. the merge target is restructured so the four cases keep their own page lifecycle (e.g. the merged file
   is split into two `describe`s with their own `before`/`after`, or the credential suite is converted to
   page-per-case); **and**
3. the merged file's run shows 11 passing / 0 failing including the toast case, and
   `spec_inventory.json` is regenerated (count 6 → 11).

As of 2026-11-08: condition 1 has not been stated by any reviewer; the coverage is met and cited by the
archived BEYOND-09 verification as the BEYOND-14 regression vehicle.

## C2 — Candidate D: full 88-spec matrix (REJECTED)

**Rejected because:** it is the least marginal evidence per unit of shared-host cost — 88 live-Chromium
files against the same demo document the other eleven Managers are using, whose failures would mostly
belong to other cards. `verification.md` records the full matrix as **not run**, with this reason, rather
than implying it was.

**Recall condition — run it only if ANY holds:**
1. the Orchestrator's Phase-5 integration gate demands a full-matrix pass from this worktree, not just a
   targeted AC run; **or**
2. a BEYOND-14 criterion fails in a way the targeted run cannot localise (i.e. the failure is suspected to
   be an interaction with another subsystem), and a broader net is the only way to see it.

## C3 — Candidate A's "measure-only" read of AC-4 (SUPERSEDED IN PART by Candidate C)

**What was rejected:** discharging card AC-4 ("Gate G-PERSIST passes for all customization types") purely
by citing "this file passes". The gate would then have no name, so the criterion would be true only for a
reader who reads titles.

**Superseded because:** Candidate C's title rename makes the gate mechanically selectable, which is what
the word "gate" in the criterion means everywhere else in this repo
(`test/browser_e2e/layer_print_visibility.spec.js:335`, `:695`;
`test/browser_e2e/settings_export_import.spec.js:463`).

**Recall condition — revert to file-level citation only if:** the rename cannot be verified by a green
`--grep "G-PERSIST"` run selecting exactly 4 cases (in which case the marker is a lie and must come back
out).

## C4 — Builder units as measurement units, not implementation units (ACCEPTED, with the fleet's objection recorded)

The fleet brief says Builders *implement*, and this Manager dispatched Builder units whose deliverable is
*a measurement* (run this file, report the count). That inverts the usual shape. It is accepted here
because BEYOND-14's implementation already exists on the base commit, and because the fleet's own hard rule
is "every claim in verification is a command + a count, never an inference" — a measured unit with an
external Builder is still a unit with an accountable owner and a JSONL line.

**Recall condition — if a later reviewer requires implementation-shaped Builder units regardless:** re-cut
the units at the phase-5 boundary (e.g. give the same Builder the failing case to fix, not just to run),
and record the re-cut in `plan.md`.

## C5 — Builder units re-cut from "write" to "measure" by a MEASURED host constraint (ACCEPTED, environment-forced)

**What was tried first.** Unit `AC-4b` was dispatched as a write unit — an external `reasonix run`
Builder whose whole task was a bounded four-title edit in
`test/browser_e2e/byok_settings_persistence_types.spec.js` (max-steps 8, preset light,
`--permission-mode acceptEdits`).

**What happened (measured, twice).** The Builder booted, spent 12,730 tokens, read the file (7,619 tok
prompt, then 12,730), issued the `edit_file` call — and the host refused it:
*"Another session is writing to this workspace; this session will continue automatically when it is
safe."* The worktree is under a **workspace lease** held by this Manager's own session, so an external
Builder cannot write to the same worktree while the Manager is alive. First attempt was killed at the
2-minute foreground limit with the file **unchanged** (`git status --porcelain test/browser_e2e/` → empty);
second attempt reproduced the refusal and was killed by the Manager. No partial edit landed either time.

**The re-cut.** Builder units became **read-only measurement units** — the Builder runs the vehicle and
reports the count, which is exactly what Candidate A's baseline wants anyway. Measured both ways:
`B-AC12` (three `ls`/`grep`/`wc` vehicles) **succeeded** — 14,545 tok, GREEN, counts `3 / 3 / 6` matching
the Manager's own. `B-AC5` (the guard suite) was **refused differently**: `npm`/`npx` are not in the
`reasonix run --permission-mode dontAsk` allow-list, so the Builder could not execute the verifier and
said so instead of fabricating a count (17,025 tok, GREEN). The Manager therefore runs the guard suite
itself and cites its own command output.

**The AC-4b edit.** Blocked from delegation by the lease, so the Manager made the four-title edit directly
— a recorded, bounded override of the "Managers never implement product code" non-goal: it is four test
title strings, no assertion, and it is verified (`grep -c "(G-PERSIST)"` → 4; `git diff --stat` → 4
insertions / 4 deletions; whole-file e2e 5 passing).

**Recall condition — re-delegate the write units only if:** a future run gives Builders their own worktree
(checkout) or starts the Manager with the lease released, **and** the guard-suite verifier binaries
(`npm`, `npx`) are in the Builder's permission allow-list. Neither holds in this session.

