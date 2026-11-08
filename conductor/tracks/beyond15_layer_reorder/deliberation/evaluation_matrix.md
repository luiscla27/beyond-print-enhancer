# Evaluation matrix — beyond15_layer_reorder (M-15 / BEYOND-15)

**Basis:** the seven requirements below, read off this Manager's own contract —
`conductor/tracks/beyond15_layer_reorder/spec.md` §6 and its AC list in `metadata.json` — and the
card the track exists for: BEYOND-15 / SC-C3 "layer reorder drag-and-drop fair (2.9), smoother
wanted", whose shipped mechanism lives in `js/dom/layer_manager.js` and `js/ui_theme.js` and whose
measurement vehicle is `test/browser_e2e/layer_reorder_keyboard.spec.js`. Budget observability is
judged against `vendor/lanes.yaml` (fleet-manager lane, soft 150000 / hard 240000,
`calibrated: false`) and the per-unit log `temp/fleet/fleet_progress.jsonl`. Gate commands are the
`package.json` scripts `lint` / `test` / `test:e2e`.

## R1 — The requirements, written before any candidate is scored

| Id | Requirement | Hard? |
|---|---|---|
| REQ-1 | MEASURED CLAIMS — every delivered criterion is a command run in this worktree plus a count. A relayed count is not a measurement. | yes |
| REQ-2 | NO UNMEASURED PRODUCT RISK — the worktree must stay integration-ready for the Phase-5 collision-ordered landing; a product edit needs a case that fails before it and passes after it. | yes |
| REQ-3 | CARD INTENT — SC-C3's smoothness clause is either answered by a shipped, measured mechanism or recorded as an explicit residual with the reason it is residual. | yes |
| REQ-4 | LOCAL ONLY — commits stay local; no push to any remote. | yes |
| REQ-5 | BUDGET OBSERVABILITY — per-unit token state is in `temp/fleet/fleet_progress.jsonl` and a YELLOW/RED handoff is derivable from that log alone, without the agent's memory. | yes |
| REQ-6 | ENVIRONMENT TRUTH — the named gate commands must actually run here; a missing instrument is reported as a measured blocker, never inferred around. | yes |
| REQ-7 | NO CROSS-WORKTREE CONTAMINATION — no writes outside this worktree (shared dependency tree, sibling worktrees, parent repo). | yes |

## R2 — Admissibility filter (applied BEFORE any utility ranking)

A candidate that fails a hard requirement is inadmissible and never enters the ranking. The filter is
recorded with its evidence, not with a score.

| Candidate | REQ-1 | REQ-2 | REQ-3 | REQ-4 | REQ-5 | REQ-6 | REQ-7 | Admissible |
|---|---|---|---|---|---|---|---|---|
| A verify-only | pass | pass (zero product edits) | pass, weak form (mechanisms measured, score not re-scored) | pass | pass only with a monitor built alongside | pass | pass | **YES** |
| B authored polish | fail for the claim it makes — "smoother" has no instrument in this repo; its own case can only assert what the new code wrote | fail — product risk with no countervailing measurement, and `rebuildPanel` (`js/dom/layer_manager.js:325-332`) replaces the panel node, killing the FLIP branch it assumes | pass (strong form) | pass | n/a | pass | pass | **NO** |
| C external builders | fail — counts are relayed from a child process, not run here | fail — an unsupervised Builder is the one actor that can land an unmeasured edit | pass | pass | pass (strong form) | pass | fail — nested processes race the dependency tree and the git index | **NO** |

Coverage, per candidate, stated as "which requirement does this answer / which does it leave
uncovered" — the set is orthogonal because no two candidates answer the same requirement and one
requirement (REQ-3's strong form) is answered only by an inadmissible candidate, which is a finding
about the requirement, not a tie.

## Candidate A — verify-only certification

ADMITTED. Answers REQ-1, REQ-2, REQ-4, REQ-6, REQ-7 outright. Leaves REQ-3 in its strong reading
uncovered (recorded as a residual, with the measured reason: no score-re-measure instrument exists in
this repo) and needs REQ-5's monitor built as an instrument rather than inherited from the delivery.

**Verdict:** ADOPTED — it is the only candidate that is measured end to end in this worktree and adds
no risk to a tree that has to land in a collision-ordered queue.

## Candidate B — authored polish

INADMISSIBLE (filter above): its central claim cannot be measured by any instrument this repo
carries, and the motion it presupposes is falsified by the rebuild that replaces the panel node.

**Verdict:** NOT ADMITTED — a second mechanism for an already-shipped observable, paid for with
landing risk the criterion does not ask for.

## Candidate C — spawn external Builders per AC

INADMISSIBLE (filter above): the budget protocol it implements is the right *shape*, but a
subordinate's self-reported token figure is not a measurement, and nested processes in one worktree
break the isolation the fleet design rests on.

**Verdict:** NOT SELECTED — its process shape is retained as the CONTRACT the JSONL log and handoff
must satisfy, not as the means of executing this delivery.

## Comparison (entered after every attribution; carries no verdict)

The three candidates are not rivals on one axis. A answers "is it true here"; B answers "is it
smoother"; C answers "who runs it". The measurement decides: B's smoothness claim has no instrument,
C's budget watch has no telemetry floor (`vendor/lanes.yaml` says `calibrated: false` and names the
instruments that do not yet exist), and A's measurement exists today in the form of the owning spec.
The adopted composition is therefore A's substance with C's contract: run the counts here, and record
them in the per-unit log plus a handoff generator whose output is derived from that log.
