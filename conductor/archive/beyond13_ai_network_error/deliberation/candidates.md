# Deliberation index — beyond13_ai_network_error (Manager M-13)

Deliberation: **required**. The track's metadata declares `inherited_per_ac` (the orchestrator's
deliberation B fixed the *granularity*: one Builder per per-AC unit). That inheritance settles HOW
MANY units exist, not the six decisions this Manager still has to answer for ITSELF:

1. what the card's acceptance criteria ARE,
2. which vehicle proves the one the card calls untested,
3. what a Builder is in this worktree,
4. how a Builder's budget is measured,
5. what "guard suite green" means for a suite that takes hours,
6. what shape the evidence takes.

Each decision has a rival that a reasonable Manager could have picked, and each adoption states the
cost of the rival it rejected (`counterfactual_ledger.md`). Verdicts are sealed into `metadata.json`
(`deliberation_verdicts`) and `plan.md` Phase 0.

## Candidates

| Candidate | Decision point | File | Verdict |
|-----------|----------------|------|---------|
| G | Card-level AC derivation (what BEYOND-13 must prove) | `candidate_g_card_ac_derivation.md` | ADOPTED: four B-ACs reconstructed from the card text + the shipped AC-4 record, with the *untested* leg named explicitly |
| H | Test vehicle for the "retry inferred not tested" gap | `candidate_h_retry_test_vehicle.md` | ADOPTED: new browser-e2e spec driving the PRODUCT path (panel row → prompt → refusal → Retry → second dial) |
| I | What a Builder is / where it runs | `candidate_i_builder_spawn_shape.md` | ADOPTED: external `reasonix.exe run` session in a workspace OUTSIDE the repo, worktree as `--add-dir`, builder writes files only (Manager commits) |
| J | Builder budget measurement + YELLOW/RED | `candidate_j_budget_measurement.md` | ADOPTED: `--metrics <json>` per Builder run, lane thresholds from the fleet lane table, interrupt = kill + Manager-written handoff; YELLOW/RED exercised on a simulated Builder |
| K | Guard-suite scope (AC-5) | `candidate_k_guard_scope.md` | ADOPTED: `npm run lint` + full unit suite + the BEYOND-13 owning e2e specs, with the pre-existing red baseline recorded verbatim rather than "fixed" |
| L | Evidence shape (AC-6) | `candidate_l_evidence_shape.md` | ADOPTED: `verification.md` rows of command + exit + count, tree-oid pinned; no inference from reading code |

## Evaluation matrix

| Dimension \ Candidate | G | H | I | J | K | L |
|---|---|---|---|---|---|---|
| Matches the card text verbatim | yes (gap sentence is the AC) | yes ("not tested") | n/a | n/a | n/a | n/a |
| Falsifiable by a command + count | yes (4 commands) | yes (passing count) | yes (metrics json) | yes (token counts) | yes (passing/failing) | yes (per-row command) |
| Fails safely | over-claims if a leg is dropped | spec can be written to pass trivially → mitigated by asserting the SECOND dial's body | a Builder outside the repo cannot pollute the worktree's git state | thresholds are exact, not vibes | pre-existing reds could mask a regression → mitigated by baseline list | a claim without a count is rejected |
| Reuses repo precedent | ux_quick_wins AC-4 record + TRACE card list | `byok_relay.spec.js` + `byok_arrange_roundtrip.spec.js` + `_helpers/inject.js` probes | `fleet/launch_tracks.py` / `wait-recover.ps1` | `--metrics` flag; `fleet-monitor.ps1` lane table | `npm run lint`, `npm test`, `npm run test:e2e:<spec>` | TRACE evidence-manifest tree rule |
| Cost if wrong | re-derives ACs, no product damage | a green spec that proves nothing (the exact defect the card complains about) | lease contention starves the Builder | RED arrives unannounced | hours-long suite blocks the fleet | unverifiable close |

## Seal

Six candidates, each with a recorded rival and its rejection cost. Verdicts: 6/6 ADOPTED.
No candidate was carried as `not_carried` — the "single-answer nomination" escape in plan.md 0.1 does
not apply: the card's own wording ("inferred **not tested**") makes the vehicle choice contested.
