# Backlog-drain disposition record — 2026-12-27

**Mission:** `skill/backlog-drain` (as `skill/ceo-mission`), `dndbeyond-printenhance`.
**Item set (fixed at partition time):** 71 units — 65 open BEYOND tracker issues + the 6 registry rows
in `conductor/tracks.md` § Active. Manifest: `temp/backlog_drain_20261227/manifest.json`.
**Tracker receipt at partition:** `python vendor/youtrack/reader.py read` → revision `2e6a9d2543b5`, 101 issues,
**65 open** (identical to the manifest set, re-verified 2026-12-27).

## The 19 terminal acts the audit returned

| item | verdict | disposition | evidence record |
|---|---|---|---|
| BEYOND-54 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | (tracker row) |
| BEYOND-55 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | (tracker row) |
| BEYOND-56 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-56.md` |
| BEYOND-60 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-60.md` |
| BEYOND-67 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | (tracker row) |
| BEYOND-78 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-78.md` |
| BEYOND-1 | STALE_PREMISE | **DISCARD** | `docs/records/backlog-drain-20261227/evidence/BEYOND-1.md` |
| BEYOND-16 | STALE_PREMISE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-16.md` |
| BEYOND-17 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-17.md` |
| BEYOND-2 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-2.md` |
| BEYOND-3 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-3.md` |
| BEYOND-37 | SUPERSEDED_BY_CODE | **DISCARD** | `docs/records/backlog-drain-20261227/evidence/BEYOND-37.md` |
| BEYOND-4 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-4.md` |
| BEYOND-45 | STALE_PREMISE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-45.md` |
| BEYOND-6 | STALE_PREMISE | **DISCARD** | `docs/records/backlog-drain-20261227/evidence/BEYOND-6.md` |
| BEYOND-7 | STALE_PREMISE | **DISCARD** | `docs/records/backlog-drain-20261227/evidence/BEYOND-7.md` |
| BEYOND-8 | SUPERSEDED_BY_CODE | **CLOSE_AS_DONE** | `docs/records/backlog-drain-20261227/evidence/BEYOND-8.md` |
| orchestrator_backlog_sweep_20261101 | SUPERSEDED_BY_CODE | **ARCHIVE** | `docs/records/backlog-drain-20261227/evidence/orchestrator_backlog_sweep_20261101.md` |
| ux_feature_fleet_20261029 | SUPERSEDED_BY_CODE | **ARCHIVE** | `docs/records/backlog-drain-20261227/evidence/ux_feature_fleet_20261029.md` |

## The 52 KEEP_LIVE units

BEYOND-100, BEYOND-101, BEYOND-52, BEYOND-53, BEYOND-57, BEYOND-58, BEYOND-59, BEYOND-61, BEYOND-62, BEYOND-63, BEYOND-64, BEYOND-65, BEYOND-66, BEYOND-68, BEYOND-69, BEYOND-70, BEYOND-71, BEYOND-72, BEYOND-73, BEYOND-74, BEYOND-75, BEYOND-76, BEYOND-77, BEYOND-79, BEYOND-80, BEYOND-81, BEYOND-82, BEYOND-83, BEYOND-84, BEYOND-85, BEYOND-86, BEYOND-87, BEYOND-88, BEYOND-89, BEYOND-90, BEYOND-91, BEYOND-92, BEYOND-93, BEYOND-94, BEYOND-95, BEYOND-96, BEYOND-97, BEYOND-98, BEYOND-99, BEYOND-33, BEYOND-46, BEYOND-5, BEYOND-51, ai_arrange_improvement_20261103, ai_arrange_repair_20261121, direct_manipulation_improvement_20261103, product_consult_agy_20261130

## Provenance note (why the evidence records are tracked files)

This project is PUBLIC: `vendor/`, `modelstack.lock` and `reasonix.toml` are gitignored by the operator's
2026-09-14 decision, so a citation that points INTO the overlay has no reachable commit SHA. Each
`evidence/<item>.md` file pins the cited artifacts by sha256 and names the vendored-unit revision at the
moment of measurement, so the citation is a committed object AND the artifacts are verifiable against any
`modelstack sync` of the pin.

## Append-only

This record is amended by dated additions, never rewritten. Later corrections appear as new sections.


## Amendment 2026-12-27T20:3xZ — the acts above, as EXECUTED

This record is the audit's disposition table. What the drain actually did (full account:
`docs/records/backlog-drain-20261227/DRAIN_RECORD_20261227.md`):

- **13 tracker closes, all read back `State=Closed`** — BEYOND-56 / -60 / -78 as `Superseded`; BEYOND-1,
  -2, -3, -4, -6, -7, -8, -17, -37, -45 as `No Action`. The six `CLOSE_AS_DONE` rows for
  BEYOND-2/-3/-4/-8/-17/-45 and the `DISCARD` row for BEYOND-1 execute as `No Action`, because the
  policy's `Superseded` citation is "the key of the issue that replaced this one" and no issue
  replaced them — the code landed, the premise failed.
- **BEYOND-16 does NOT close** — `KEEP_LIVE`, named blocker (byte-drift half unmeasurable here).
- **BEYOND-54 / -55 / -67 do NOT close** — `KEEP_LIVE`: their supersession was measured against the
  UNCOMMITTED working tree, and the council ruled a verdict false of the committed tree is not a close.
- **2 registry archives** — `orchestrator_backlog_sweep_20261101`, `ux_feature_fleet_20261029`: ARCHIVED
  in place in `conductor/tracks.md` (commit `c112bbe2`), folders kept at `conductor/tracks/` because a
  move breaks 126 measured references.
- **2 MSF filings** — MSF-528, MSF-529 (filings under `temp/backlog_drain_20261227/filings/`, receipts
  `temp/issue_filings/MSF-528.json` / `MSF-529.json`).
- **56 KEEP_LIVE** unchanged from the list above, plus BEYOND-16 / -54 / -55 / -67 (moved out of the
  terminal set by the above), minus the 13 closed.
- Tracker receipt after: revision `607bea15b4db`, 101 issues, **52 unresolved / 49 resolved**
  (was 65 / 36). `python vendor/housekeeping_guard.py check` → `HOUSEKEEPING GUARD OK`, exit 0.
