# Counterfactual ledger — beyond13_ai_network_error (M-13)

What each adopted verdict buys, priced as what happens WITHOUT it. Companion to `candidates.md`
(matrix) and the six candidate files.

| Candidate | Adopted | Rejected rival | Cost of the rival |
|---|---|---|---|
| G | 4 card-level B-ACs reconstructed from card text + the shipped `ac3c72f` record + a coverage audit | G1 card-text-only / G2 re-implement | G1: the track can close on "a spec file exists" while the card's sentence ("inferred not tested") stays true — the sweep's failure class, with Done stamped on it. G2: rewriting a shipped surface with no failing case to justify it; regression risk with zero diagnostic value. |
| H | New `ai_network_retry.spec.js` driving the product path, with a negative case + dial count | H1 deepen jsdom / H2 extend `byok_relay.spec.js` | H1: a green unit case standing in for a browser-transport claim; jsdom has no service worker, so "the retry reaches the provider" is unwitnessable there. H2: one 700-line spec owning two services, a `before` hook seeding a key for cases that never dial, and the file's stated scope rewritten to save ~20 lines. |
| I | External `reasonix.exe run`, session dir outside the repo, worktree via `--add-dir`; Builder writes, Manager commits | I1 in-context subagent / I2 session dir inside the worktree | I1: token spend lands on the Manager's own lane, so the budget protocol measures the measurer — the fleet's external-process premise (operator mandate) silently dropped. I2: Builder scratch, session files and possible `--dir` writes land in the tree about to be committed; `npm run lint` scope creep; the evidence tree stops being byte-identical to the implementation tree. |
| J | `--metrics` JSON per Builder run read at every poll; YELLOW ≥120,000 (80 % of soft 150k), RED ≥240,000; kill + Manager-written handoff; path exercised on a simulated Builder | J1 log-byte estimate / J2 `session show --json` only | J1: bytes-per-token varies by tool output; the verdict becomes prose. J2: a poll can miss the peak and read a session that already exited, so the handoff quotes a number nobody can reproduce. |
| K | `npm run lint` + full unit (with the pinned pre-existing red baseline) + the three owning e2e specs, one per mocha process | K1 run every e2e / K2 lint+unit only | K1: hours of shared live-site exposure per worktree (the sweep measured 5–8 min for ONE spec), and host `READY_SELECTOR` flakes that read as product bugs. K2: AC-5 flipped on a suite that never ran. |
| L | Row-per-AC table: command, exit, count, tree oid | L1 narrative / L2 count without tree | L1: forbidden by the plan's own evidence rule. L2: a certificate that outlives its tree — Phase 5 would land a diff whose evidence describes different bytes (the sweep's manifest tree-rule lesson). |

## Residual risks this ledger does NOT buy out

1. **The other ~57 browser-e2e specs are not run in this worktree.** Named in `verification.md` as an
   explicit non-claim; the fleet plan assigns guard-per-landing to Orchestrator Phase 5.
2. **A real (not simulated) YELLOW/RED interrupt is not filmed.** The simulate path runs the same
   threshold arithmetic and the same kill+handoff commands; what it cannot prove is that a Builder at
   120k tokens mid-edit is safely resumable from the generated handoff.
3. **`--metrics` schema drift.** `reasonix run --metrics` is the vendor's flag; the probe reads the
   two token keys defensively and stores the raw file next to its verdict so a schema change is visible
   rather than silently misread.
