# Counterfactual ledger — beyond15_layer_reorder (M-15 / BEYOND-15)

Standalone extraction of the ledger implied by `evaluation_matrix.md`: what each adopted verdict
loses if it were rejected instead, and what the rejection would cost in this worktree. Plan 0.1 names
this record for a Manager that nominates more than one cluster; here the clusters are the three
candidates in this folder, so the ledger is written per verdict.

| Verdict | If rejected, this delivery loses... | Measured anchor for the cost |
|---|---|---|
| **A: verify-only certification** (ADOPTED) | Every count in the delivery — the alternative is an authored claim with no instrument, i.e. exactly the "relayed count" REQ-1 forbids. Also loses REQ-2's zero-product-risk property for a tree that must land in the Phase-5 collision-ordered queue. | `test/browser_e2e/layer_reorder_keyboard.spec.js` (7 cases) exists at HEAD; `js/dom/layer_manager.js:823` binds the row `keydown`; `js/ui_theme.js:1076-1091` carries the 140ms polish. Nothing needs authoring for the mechanism to be present. |
| **B: authored polish** (NOT ADMITTED) | Nothing measurable. Rejecting B costs the *satisfaction* reading of "smoother" — but B cannot answer it either: the score-re-measure instrument does not exist in this repo, so B's "smoother" claim rests on the new code's own assertion. | `rebuildPanel` re-creates the row nodes (`js/dom/layer_manager.js:325-332`), so a FLIP's "before" rect belongs to a detached node — B's central mechanism is falsified by the code it would land in. |
| **C: external Builders per AC** (NOT SELECTED — its contract is retained) | Process fidelity to the fleet brief's literal shape ("spawn external Builders"). Retained instead: C's *contract* — one JSONL line per completed per-AC unit, and a handoff MD derived from that log alone — because the contract, not the process tree, is what the Orchestrator reads. | `vendor/lanes.yaml:75-90` declares `fleet-manager` `calibrated: false` and names `temp/fleet/fleet_progress.jsonl` as the telemetry floor. With no per-subordinate telemetry surface, a spawned Builder's usage is a self-report; the interrupt decision would rest on a figure the interrupted party wrote about itself. |

## Cross-candidate interaction worth recording

A and C are not rivals: A supplies the substance (counts run in this worktree) and C supplies the
record shape (per-unit JSONL + interrupter-authored handoff). Rejecting either one alone breaks the
delivery differently — without A the log records assertions instead of counts; without C the log has
no per-unit granularity and a YELLOW handoff would have nothing to be derived from.

B is the only candidate that touches product code, and it is the only one whose central claim has no
falsifier in this repo. That asymmetry — not a preference — is why the delivery is a certification.

## What this ledger does NOT claim

It does not claim the card's 2.9 satisfaction score moves. Passing this certification means the
mechanism is present, driven through its real event path, and green; the score re-measure is recorded
as a residual in `verification.md` with the missing instrument named. A green suite that silently
converted that residual into a pass would be the failure mode candidate A itself names.
