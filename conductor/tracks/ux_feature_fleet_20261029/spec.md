# Spec — `ux_feature_fleet_20261029` (fleet DECK, not a work track)

This folder is a dispatch deck dated 2026-10-29: `units.json` is the unit roster (18 units,
`feature_01_ai_arrange` … `feature_18_*`), `FINAL_CHECKPOINT.md` is a checkpoint file, and
`fleet/` holds the per-unit working records. There is no `plan.md`, no `metadata.json` phases and
no AC seal — so there are no boxes to tick.

Registered properly 2026-11-19 by `closeout_sweep_20261119` Phase 1: the registry row was a
literal `### ux_feature_fleet_20261029 — ...` placeholder with no status, no owner and no closing
condition (debt index: `unregistered, no unticked box … (no closing condition)`, 20 days). This
file exists for the same reason as its sibling deck's: an undeclared deck is permanent
UNDECLARED debt, and the fix is to declare what would end it — not to invent a completion.

## Acceptance Criteria

None. A fleet deck's success criterion is its roster's terminal state, which `units.json` and
`FINAL_CHECKPOINT.md` already record; restating it as an AC set here would create a second,
weaker copy of a fact those two files own.

## Carried

- owner: operator (fleet decks are operator-spawned; units were dispatched as external sessions); closes on: every unit in `units.json` carries a terminal disposition AND `FINAL_CHECKPOINT.md` records the fleet's close, OR the deck is retired with a dated entry naming what was dropped — receipt is `units.json` with zero non-terminal units plus the checkpoint/retirement entry.
