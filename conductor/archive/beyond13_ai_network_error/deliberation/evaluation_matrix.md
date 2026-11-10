# Evaluation matrix — beyond13_ai_network_error (M-13)

Standalone extraction of the matrix summarized in `candidates.md`.

| Dimension \ Candidate | G (AC derivation) | H (test vehicle) | I (Builder shape) | J (budget) | K (guard scope) | L (evidence) |
|---|---|---|---|---|---|---|
| Matches the card text verbatim | yes — the gap sentence becomes B-AC-4 | yes — "not tested" is answered with a run | n/a — process decision | n/a | n/a | n/a |
| Falsifiable by command + count | yes — 4 commands, 4 counts | yes — passing count + dial count = 2 | yes — metrics JSON exists or not | yes — token counts vs 120k/240k | yes — passing/failing per suite | yes — one command per row |
| Fails safely | over-claims only if a leg is dropped (all 4 pinned) | can pass vacuously → mitigated by the negative case + on-the-wire instruction assertion | a Builder cannot pollute the worktree's git state | thresholds are exact, not adjectival | a pre-existing red could mask a regression → mitigated by pinned baseline | a claim without a count is rejected on sight |
| Reuses repo precedent | `ux_quick_wins` AC-4 record; TRACE card list | `byok_relay.spec.js` worker-fetch injection; `byok_arrange_roundtrip.spec.js` product-path probes; `_helpers/inject.js` seam | `fleet/launch_tracks.py`, `fleet/wait-recover.ps1` (`--dir` + `--add-dir` + `--permission-mode yolo`) | `reasonix run --metrics`; `fleet-monitor.ps1` lane table; `vendor/lanes.yaml` | `npm run lint` / `npx mocha test/unit` / `npm run test:e2e:*`; one-spec-per-process rule | TRACE evidence-manifest tree rule |
| Cost if the verdict is wrong | ACs re-derived; no product damage | a green spec that proves nothing — the defect the card names | lease contention starves the Builder (measured twice in the sweep) | RED arrives unannounced | the multi-hour suite blocks all 11 worktrees | an unverifiable "integration-ready" |

## Per-candidate options and verdicts

| Candidate | Adopted | Rivals rejected (cost) |
|---|---|---|
| G | reconstruct 4 B-ACs from card + shipped record + coverage audit | card-text-only (closes on a file's existence), re-implement (rewrites a shipped surface with no failing case) |
| H | new product-path browser spec + negative case + dial count | deepen jsdom (unwitnessable transport claim), extend `byok_relay.spec.js` (two services in one file, key seeded for cases that never dial) |
| I | external session outside the repo, worktree via `--add-dir`; Builder writes / Manager commits | in-context subagent (budget measures the measurer), session inside the worktree (scratch in the commit set, lint scope creep) |
| J | `--metrics` read every poll; YELLOW 120k / RED 240k; kill + Manager-written handoff; simulated exercise | log-byte estimate (prose verdict), `session show --json` alone (misses the peak, reads a dead session) |
| K | lint + full unit (pinned baseline) + 3 owning e2e specs, one per process | full e2e (hours × 11 worktrees, host flakes read as product bugs), lint+unit only (AC-5 on a suite that never ran) |
| L | command + exit + count + tree oid per AC | narrative (forbidden), count without tree (evidence outliving its tree) |

Verdicts: 6/6 ADOPTED.
