# Drain evidence index — backlog-drain 2026-12-27

One tracked evidence record per terminal act. Each pins its cited artifacts by sha256 and the vendored-unit revision, because the overlay is gitignored by design in this PUBLIC project.

| item | disposition | tracker resolution | evidence record |
|---|---|---|---|
| BEYOND-2 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-2.md` |
| BEYOND-3 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-3.md` |
| BEYOND-4 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-4.md` |
| BEYOND-8 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-8.md` |
| BEYOND-16 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-16.md` |
| BEYOND-17 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-17.md` |
| BEYOND-45 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-45.md` |
| BEYOND-56 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-56.md` |
| BEYOND-60 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-60.md` |
| BEYOND-78 | CLOSE_AS_DONE | Superseded | `docs/records/backlog-drain-20261227/evidence/BEYOND-78.md` |
| BEYOND-1 | DISCARD | No Action | `docs/records/backlog-drain-20261227/evidence/BEYOND-1.md` |
| BEYOND-6 | DISCARD | No Action | `docs/records/backlog-drain-20261227/evidence/BEYOND-6.md` |
| BEYOND-7 | DISCARD | No Action | `docs/records/backlog-drain-20261227/evidence/BEYOND-7.md` |
| BEYOND-37 | DISCARD | No Action | `docs/records/backlog-drain-20261227/evidence/BEYOND-37.md` |
| orchestrator_backlog_sweep_20261101 | ARCHIVE | - | `docs/records/backlog-drain-20261227/evidence/orchestrator_backlog_sweep_20261101.md` |
| ux_feature_fleet_20261029 | ARCHIVE | - | `docs/records/backlog-drain-20261227/evidence/ux_feature_fleet_20261029.md` |

## Amendment 2026-12-27 (post-council, executed) — the table above is the pre-council audit pass

The rows above are the audit's return. What was EXECUTED differs in three places, and this table is
not rewritten (a filed record is amended, never edited):

- **BEYOND-2, -3, -4, -8, -17, -45** — `CLOSE_AS_DONE` → executed as tracker `Closed` / **`No Action`**,
  not `Superseded`. Policy's `Superseded` evidence line is "the key of the issue that replaced this
  one"; no issue replaced these — the code landed and the premise is measured false — so the
  resolution whose evidence line is "the reason block citing the failed invariant" is the honest one,
  and each close cites its `evidence/<ID>.md` reason block.
- **BEYOND-1** — `DISCARD` → executed as `Closed` / **`No Action`** (same reason; `No Action` is the
  resolution the policy names for a reason block).
- **BEYOND-16** — `CLOSE_AS_DONE` → **KEEP_LIVE, no close**. Its AC's byte-drift half has no instrument
  in this tree (no body-digest stamp; `GET /health` → `relay: no upstream for path /health`).
  Filed on the owner's tracker as MSF-529.

Executed in full at `docs/records/backlog-drain-20261227/DRAIN_RECORD_20261227.md` (13 closes, read back
13/13 `State=Closed` with the asked-for resolution; tracker unresolved 65 → 52).
