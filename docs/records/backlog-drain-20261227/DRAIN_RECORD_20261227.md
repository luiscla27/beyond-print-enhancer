# Backlog-drain close-out record — 2026-12-27

**Mission:** `skill/backlog-drain` run as `skill/ceo-mission`, project `dndbeyond-printenhance`.
**Scope (declared once, at partition time):** 71 units — the 65 open BEYOND tracker issues + the 6 rows
under `conductor/tracks.md` § Active. Manifest: `temp/backlog_drain_20261227/manifest.json`.
**Gate:** the operator delegated every otherwise operator-locked disposition to the council
(verbatim in `temp/backlog_drain_20261227/operator_delegation.md`: *"Override that, instead delegate
the decisions AND work to the council"*). The council's round-5 verdict
(`temp/backlog_drain_20261227/council_proposal_v4.md`, three seats plus a breaker, transcript in
`temp/council/backlog-drain-20261227/`) was executed with no second human pause.

**Result: 15 terminal acts · 2 cross-project filings · 56 KEEP_LIVE · 0 UNDECIDED.**

## 1. Tracker closes executed (13)

All thirteen ran through the OWNER's close rung (`python vendor/youtrack/close.py apply … --to Closed`),
which calls the broker's own `evidence.edge_refusal` + `evidence.completion_refusal`; each was read
back by `transition_issue` inside the same mutation and again from a fresh tracker read.

| issue | from | to | resolution | tracker revision | receipt |
|---|---|---|---|---|---|
| BEYOND-56 | Open | Closed | Superseded | 4 | `temp/youtrack-close/20261227T203652Z.json` |
| BEYOND-60 | Open | Closed | Superseded | 4 | `temp/youtrack-close/20261227T203711Z.json` |
| BEYOND-78 | Open | Closed | Superseded | 4 | `temp/youtrack-close/20261227T203712Z.json` |
| BEYOND-1 | Open | Closed | No Action | 3 | `temp/youtrack-close/20261227T203728Z.json` |
| BEYOND-2 | Open | Closed | No Action | 3 | `temp/youtrack-close/20261227T203750Z.json` |
| BEYOND-3 | Open | Closed | No Action | 3 | `temp/youtrack-close/20261227T203751Z.json` |
| BEYOND-4 | Open | Closed | No Action | 3 | `temp/youtrack-close/20261227T203752Z.json` |
| BEYOND-6 | Open | Closed | No Action | 3 | `temp/youtrack-close/20261227T203807Z.json` |
| BEYOND-7 | Open | Closed | No Action | 4 | `temp/youtrack-close/20261227T203808Z.json` |
| BEYOND-8 | Open | Closed | No Action | 4 | `temp/youtrack-close/20261227T203809Z.json` |
| BEYOND-17 | In Progress | Closed | No Action | 5 | `temp/youtrack-close/20261227T203823Z.json` |
| BEYOND-37 | Open | Closed | No Action | 3 | `temp/youtrack-close/20261227T203825Z.json` |
| BEYOND-45 | Open | Closed | No Action | 4 | `temp/youtrack-close/20261227T203826Z.json` |

**Read-back, from a fresh read (revision `607bea15b4db`, 101 issues):**
13/13 read `State=Closed` with the asked-for `Resolution` (3/3 `Superseded`, 10/10 `No Action`);
`unresolved` 65 → 52, `resolved` 36 → 49. Nothing was refused or skipped by any guard.

## 2. Registry acts (2) — and the one measured deviation from the plan

`orchestrator_backlog_sweep_20261101` and `ux_feature_fleet_20261029` moved out of § Active into
§ Archived in `conductor/tracks.md` with a dated `ARCHIVED 2026-12-27` marker row (commit
`c112bbe2`), and their four sibling live tracks gained a `**Registration**:` line so a registry
reader sees IN FLIGHT rather than `unregistered`.

**Deviation, measured rather than asserted:** the council's plan named `git mv` into
`conductor/archive/`. Re-measured on the real tree before the act: 124 archived records cite these
two decks — **202 citation lines, 47 of them deliberation records the housekeeping guard judges** —
plus 2 live external spec citers (`ai_arrange_improvement_20261103`,
`direct_manipulation_improvement_20261103`). A `git mv` would have broken **126 references**, so the
folders stay at `conductor/tracks/` under a documented reference-home exception and the registry row
carries the archive act. This is the second drain in a row to hit the same wall
(`conductor/tracks.md` rows for both decks already carried a "reference-home exception, measured"
note; the earlier note's own counts — 154 citations / 80 records / 44 deliberation — were stale and are
now superseded by the numbers above).

## 3. Cross-project filings (2) — filed, not written into the owner's tree

Both went through the delivered instrument (`python vendor/tools/file_issue/cli.py <spec> --apply`,
PLAN validated first), which refuses a duplicate against the owner's own unresolved set and reads the
created issue back:

- **MSF-528** — `COUNCIL-CONSULTANT-SEAT-MODEL-ID-404`: `council.loop`'s framework-default consultant
  seat names `muse-spark-1.3-contributor@muse`, which `api.meta.ai/v1` answers **404 model_not_found**
  for; the id it serves (`muse-spark-1.3`) has no catalog row, so even `--seat` cannot reach it. This
  mission ran its whole council on `muse-spark-1.2@muse` — one minor behind — as the only legal
  workaround. Receipt: `temp/issue_filings/MSF-528.json`.
- **MSF-529** — `OVERLAY-EVIDENCE-NO-TRACKED-PROVENANCE-ANCHOR`: a PUBLIC consumer cannot
  commit-anchor a citation into its own overlay (`vendor/`, `modelstack.lock`, `reasonix.toml` are
  gitignored **and** refused by the stamped pre-commit's ARM A), and the framework stamps catalog /
  policy revisions on telemetry rows but **no body digest**, so the running body cannot be named from
  tracked evidence. Receipt: `temp/issue_filings/MSF-529.json`.

Read back from a fresh MSF read (revision `b335b57dddc8`, 288 issues): both exist in state `Triage`.

## 4. The 56 KEEP_LIVE units

The 44 still-open NEON cards; **BEYOND-5, BEYOND-16, BEYOND-33, BEYOND-46, BEYOND-51, BEYOND-54,
BEYOND-55, BEYOND-67**; and the 4 live tracks `ai_arrange_improvement_20261103`,
`ai_arrange_repair_20261121`, `direct_manipulation_improvement_20261103`,
`product_consult_agy_20261130`.

Two of those carries are decisions worth naming, because both were proposed for a close and then
withdrawn on a measurement:

- **BEYOND-54 / BEYOND-55 / BEYOND-67** were audited `SUPERSEDED_BY_CODE` on evidence that lives in
  the **UNCOMMITTED** working tree (the `js/*`, `test/unit/*`, `assets/templates/*` edits left by three
  phase sessions killed at the RED budget boundary). The council's T1 ruling: a verdict true of the
  tree as it stands and FALSE of the tree as committed is not a close. Set `KEEP_LIVE`; they close
  when those edits land in a commit.
- **BEYOND-16** stays KEEP_LIVE with a named blocker: two of its three acceptance halves are measured
  (import OK 524 symbols; the serving listener PID 11380 started 2026-12-12 10:30:08, after the
  re-stamps; its rows carry `catalog_revision 2026-12-07.1`, the revision this project's
  `relay.model_catalog.load()` reports), but the **byte-drift** half has no instrument in this tree:
  no body-digest stamp, and `GET /health` answers `relay: no upstream for path /health`. A card whose
  AC names a measurement nobody can take is not closed — that is now MSF-529's second criterion.

## 5. Why six `CLOSE_AS_DONE` closes were executed as `No Action`

The audit returned `CLOSE_AS_DONE` for BEYOND-2/-3/-4/-8/-17/-45 citing the superseding *code*, and the
policy's `Superseded` evidence line wants "the key of the issue that replaced this one". No issue
replaced them: the code landed and the premise was measured false. `No Action` is the resolution whose
own evidence line is "the reason block citing the failed invariant", which is what
`docs/records/backlog-drain-20261227/evidence/<ID>.md` actually contains. The council's round-5 consultant seat
refused `Superseded` for exactly the seven overlay-only targets (this six plus BEYOND-1), so the
executed resolution matches the council's own term rather than the audit's first pass.
`docs/records/backlog-drain-20261227/EVIDENCE_INDEX.md` and `DISPOSITION_RECORD.md` carry the dated amendment.

## 6. Acceptance, measured before and after

| check | before | after |
|---|---|---|
| `python vendor/housekeeping_guard.py check` | `HOUSEKEEPING GUARD OK` (exit 0) | `HOUSEKEEPING GUARD OK` (exit 0) |
| `python vendor/youtrack/reader.py read --root .` | revision `2e6a9d2543b5`, 101 issues, 65 unresolved | revision `607bea15b4db`, 101 issues, **52 unresolved** |
| each of the 13 closes | `close.py plan` → `N issue(s) eligible` | `close.py apply` → `CLOSED … (revision N)`, receipt written |
| both filings | PLAN exit 0, nothing written | `CREATED AND READ BACK: MSF-528 / MSF-529` |
| `git show --stat c112bbe2` | — | `CHANGELOG.md` + `conductor/tracks.md`, 58 insertions / 16 deletions |

`git status --porcelain` after the run shows **no edit this drain did not make**: the pre-existing dirty
product tree (`js/*`, `test/unit/*`, `assets/templates/*`, 2 untracked test files) is the agy-track
baseline it already was, and it is named as such in §4.

## 7. What this drain did NOT do

- No product code was written, no released record was deleted, no file in another project's tree was
  touched, no commit bypassed the project's pre-commit.
- No issue was closed `Fixed`/`Done`: those resolutions need a VERIFIED evidence record from the
  verifier role, and an administrative sweep may not manufacture one.
- The 44 NEON cards were not worked — `KEEP_LIVE` is a carry, not a verdict of health.
- `temp/backlog_drain_20261227/` (briefs, council rounds, audit batches, probe scripts) is scratch under
  a gitignored path; the durable record is this file plus `docs/records/backlog-drain-20261227/{evidence/,
  DISPOSITION_RECORD.md,EVIDENCE_INDEX.md,OPERATOR_DELEGATION.md}` at `fe0ab89f`.

**Recorded:** 2026-12-27 by the backlog-drain mission. Append-only: later corrections are dated
additions, never rewrites.
