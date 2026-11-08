# Candidate G — card-level AC derivation for BEYOND-13

## The decision

The tracker card is one sentence. `metadata.json` carries seven *Manager process* ACs (AC-1..AC-7),
which say nothing about what the AI network-error feature must prove. Before any Builder is spawned,
this Manager must state what "BEYOND-13 is delivered" means as falsifiable criteria.

## Options considered

**G1 — Card text only.** Card: `BEYOND-13 [UX Gap] SC-J2 AI network error handling — retry inferred
not tested` (`conductor/tracks/orchestrator_backlog_sweep_20261101/TRACE.md:40`). One AC: "the retry
is tested". Cheapest, and unusable — "tested" is satisfiable by a test that asserts nothing, which is
precisely the defect the card names.

**G2 — Feature re-implementation.** Treat the card as greenfield and rebuild the network-error
surface. Wrong on the record: `ac3c72f` (2026-10-26, `ux_quick_wins_20261025` Phase 2 / its AC-4)
already shipped the retry — `js/ai_arrange.js:1179 runArrange` (retry wrapper),
`js/ai_arrange.js:1215 showAiRefusal` (the `Retry` control, `.be-ai-refusal-retry`), and
`js/background.js` passing `retryable`/`retryAfterSeconds` through the wire. Re-implementing would be
regression work dressed as progress.

**G3 — Reconstruction from card + shipped record + coverage audit (ADOPTED).** Read the card, read
what `ac3c72f` claimed, then measure which of those claims has a command behind it today. The audit
result is measured, not assumed:

| Claim in the shipped record | Vehicle today | Measured |
|---|---|---|
| transport failures are classified `network`, flagged `retryable`, with an actionable message | `test/browser_e2e/byok_relay.spec.js` (3 network cases) | run in this worktree: **3 passing (36s)** |
| the refusal dialog offers Retry for a retryable class and not for a non-retryable one | `test/unit/ai_arrange.test.js:1495` (jsdom) | unit suite |
| the retry re-dials with the SAME instruction and reports the retry's own outcome | `test/unit/ai_arrange.test.js:1495` (jsdom) | unit suite |
| **the retry works at the PRODUCT surface in a real browser** | **none** — `byok_relay.spec.js:581`'s own comment says the dialog "lives in `js/ai_arrange.js`'s refusal dialog, which this spec does not mount" | **absent** |

That last row is the card's sentence, restated with a file:line. The gap is real and it is not the
feature, it is the proof.

## Adopted criteria (verbatim into `spec.md` §7 and `verification.md`)

- **B-AC-1 CLASSIFY** — a failed transport dial is reported as error class `network`, `retryable:true`,
  with a user-actionable message that carries no credential.
- **B-AC-2 OFFER** — the refusal surface offers EXACTLY ONE Retry control for a retryable class
  (labelled `Retry in <n>s` when the worker supplies `retryAfterSeconds`), and NONE for a class a
  second dial cannot fix.
- **B-AC-3 SAME ASK** — the Retry re-dials with the SAME instruction, capabilities and target, and the
  outcome the surface reports is the retry's own, not the failure that opened the dialog.
- **B-AC-4 BROWSER PROOF** — in a real Chromium page against the real extension, a transport failure
  reaches the user as that refusal and its Retry leads to a SECOND dial that reaches the provider.

## Rejected rival + cost

Without **G3** (i.e. on G1 alone) this track would close on "a spec file exists". Cost: the card stays
exactly as filed — retry inferred, not tested — while the tracker says Done. That is the failure class
the backlog sweep exists to remove. G2's cost is worse: a rewrite of a shipped surface with no failing
case to justify it.
